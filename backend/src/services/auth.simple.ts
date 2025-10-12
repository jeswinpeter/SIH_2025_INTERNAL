import { ethers } from 'ethers';
import jwt from 'jsonwebtoken';
import { databaseService } from './database.service';
import { LoginRequest, UserType } from '../types';
import logger from '../config/logger';

export interface LoginResponse {
  success: boolean;
  error?: string;
  user?: {
    id: string;
    walletAddress: string;
    userType: UserType;
    profile?: any;
    institution?: any;
  };
  accessToken?: string;
  refreshToken?: string;
}

export interface NonceResponse {
  success: boolean;
  error?: string;
  message?: string;
  timestamp?: number;
}

export class AuthService {
  private nonceCache: Map<string, { message: string; timestamp: number }> = new Map();
  private jwtSecret = process.env.JWT_SECRET || 'fallback-secret-key';

  async getNonce(walletAddress: string): Promise<NonceResponse> {
    try {
      const timestamp = Date.now();
      const message = this.generateNonceMessage(walletAddress, timestamp);
      
      this.nonceCache.set(walletAddress.toLowerCase(), { message, timestamp });
      
      if (this.nonceCache.size > 100) {
        const entries = Array.from(this.nonceCache.entries());
        const toDelete = entries.slice(0, -100);
        toDelete.forEach(([key]) => this.nonceCache.delete(key));
      }

      return {
        success: true,
        message,
        timestamp
      };
    } catch (error: any) {
      logger.error('Get nonce error:', error);
      return {
        success: false,
        error: 'Failed to generate nonce'
      };
    }
  }

  generateNonceMessage(walletAddress: string, timestamp: number): string {
    return `Welcome to SkillMaash!\n\nSign this message to authenticate your wallet.\n\nWallet: ${walletAddress}\nTimestamp: ${timestamp}\n\nThis request will not trigger a blockchain transaction or cost any gas fees.`;
  }

  async login(loginRequest: LoginRequest): Promise<LoginResponse> {
    try {
      const { walletAddress, signature, message, timestamp } = loginRequest;
      
      const storedNonce = this.nonceCache.get(walletAddress.toLowerCase());
      if (!storedNonce || storedNonce.message !== message || storedNonce.timestamp !== timestamp) {
        return {
          success: false,
          error: 'Invalid or expired nonce'
        };
      }

      try {
        const recoveredAddress = ethers.verifyMessage(message, signature);
        if (recoveredAddress.toLowerCase() !== walletAddress.toLowerCase()) {
          return {
            success: false,
            error: 'Invalid signature'
          };
        }
      } catch (error) {
        logger.error('Signature verification error:', error);
        return {
          success: false,
          error: 'Invalid signature format'
        };
      }

      this.nonceCache.delete(walletAddress.toLowerCase());

      let user = await databaseService.findUserByWallet(walletAddress);
      if (!user) {
        user = await databaseService.createUser({
          walletAddress,
          userType: UserType.STUDENT
        });
      }

      await databaseService.updateUserLastLogin(user.id);

      const accessToken = jwt.sign(
        {
          userId: user.id,
          walletAddress: user.walletAddress,
          userType: user.userType
        },
        this.jwtSecret,
        { expiresIn: '24h' }
      );

      const refreshToken = jwt.sign(
        {
          userId: user.id,
          type: 'refresh'
        },
        this.jwtSecret,
        { expiresIn: '7d' }
      );

      return {
        success: true,
        user: {
          id: user.id,
          walletAddress: user.walletAddress,
          userType: user.userType as UserType,
          profile: user.profile,
          institution: user.institution
        },
        accessToken,
        refreshToken
      };
    } catch (error: any) {
      logger.error('Login error:', error);
      return {
        success: false,
        error: 'Login failed'
      };
    }
  }

  async logout(userId: string): Promise<void> {
    try {
      logger.info(`User ${userId} logged out`);
    } catch (error: any) {
      logger.error('Logout error:', error);
    }
  }

  async validateIssuerPermission(walletAddress: string): Promise<boolean> {
    try {
      const user = await databaseService.findUserByWallet(walletAddress);
      return user?.userType === UserType.ISSUER || user?.userType === UserType.ADMIN;
    } catch (error: any) {
      logger.error('Error validating issuer permission:', error);
      return false;
    }
  }

  async validateAdminPermission(walletAddress: string): Promise<boolean> {
    try {
      const user = await databaseService.findUserByWallet(walletAddress);
      return user?.userType === UserType.ADMIN;
    } catch (error: any) {
      logger.error('Error validating admin permission:', error);
      return false;
    }
  }

  verifyToken(token: string): { userId: string; walletAddress: string; userType: UserType } | null {
    try {
      const decoded = jwt.verify(token, this.jwtSecret) as any;
      return {
        userId: decoded.userId,
        walletAddress: decoded.walletAddress,
        userType: decoded.userType as UserType
      };
    } catch (error: any) {
      logger.error('Token verification error:', error);
      return null;
    }
  }

  verifyAccessToken(token: string): { userId: string; walletAddress: string; userType: UserType } | null {
    return this.verifyToken(token);
  }

  async validateUserPermission(userId: string): Promise<{ valid: boolean; error?: string }> {
    try {
      const user = await databaseService.findUserById(userId);
      if (!user) {
        return { valid: false, error: 'User not found' };
      }
      if (!user.isActive) {
        return { valid: false, error: 'User account is inactive' };
      }
      return { valid: true };
    } catch (error: any) {
      logger.error('Error validating user permission:', error);
      return { valid: false, error: 'User validation failed' };
    }
  }
}

export const authService = new AuthService();
