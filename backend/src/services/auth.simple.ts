import { ethers } from 'ethers';
import config from '../config';
import logger from '../config/logger';
import { databaseService } from './database.service';
import { LoginRequest } from '../types';

// Simple JWT alternative using base64 encoding (for development)
export class AuthService {
  // Generate a nonce message for wallet signature
  generateNonceMessage(walletAddress: string, timestamp: number): string {
    return `Welcome to SkillMaash!\n\nSign this message to authenticate your wallet.\n\nWallet: ${walletAddress}\nTimestamp: ${timestamp}\n\nThis request will not trigger a blockchain transaction or cost any gas fees.`;
  }

  // Verify MetaMask signature
  async verifySignature(
    message: string,
    signature: string,
    expectedAddress: string
  ): Promise<boolean> {
    try {
      // Recover the address from the signature
      const recoveredAddress = ethers.verifyMessage(message, signature);
      
      // Compare addresses (case-insensitive)
      const isValid = recoveredAddress.toLowerCase() === expectedAddress.toLowerCase();
      
      logger.info(`Signature verification: ${isValid ? 'SUCCESS' : 'FAILED'}`, {
        expectedAddress,
        recoveredAddress,
      });
      
      return isValid;
    } catch (error: any) {
      logger.error('Signature verification error:', error);
      return false;
    }
  }

  // Validate timestamp (message should not be older than 5 minutes)
  validateTimestamp(timestamp: number): boolean {
    const now = Date.now();
    const fiveMinutes = 5 * 60 * 1000; // 5 minutes in milliseconds
    const diff = Math.abs(now - timestamp);
    
    return diff <= fiveMinutes;
  }

  // Generate simple token (base64 encoded for development)
  generateTokens(user: any): { accessToken: string; refreshToken: string } {
    const payload = {
      userId: user.id,
      walletAddress: user.walletAddress,
      userType: user.userType,
      timestamp: Date.now(),
    };

    const accessToken = Buffer.from(JSON.stringify(payload)).toString('base64');
    const refreshToken = Buffer.from(JSON.stringify({...payload, type: 'refresh'})).toString('base64');

    return { accessToken, refreshToken };
  }

  // Verify simple token
  verifyAccessToken(token: string): any | null {
    try {
      const decoded = JSON.parse(Buffer.from(token, 'base64').toString());
      
      // Check if token is not too old (24 hours)
      const tokenAge = Date.now() - decoded.timestamp;
      if (tokenAge > 24 * 60 * 60 * 1000) {
        return null;
      }
      
      return decoded;
    } catch (error: any) {
      logger.warn('Access token verification failed:', error.message);
      return null;
    }
  }

  // Main login function
  async login(loginData: LoginRequest): Promise<{
    success: boolean;
    user?: any;
    accessToken?: string;
    refreshToken?: string;
    error?: string;
  }> {
    try {
      const { walletAddress, signature, message, timestamp } = loginData;

      // Validate timestamp
      if (!this.validateTimestamp(timestamp)) {
        return {
          success: false,
          error: 'Message timestamp is too old. Please try again.',
        };
      }

      // Verify signature
      const isValidSignature = await this.verifySignature(
        message,
        signature,
        walletAddress
      );

      if (!isValidSignature) {
        return {
          success: false,
          error: 'Invalid signature. Please check your wallet and try again.',
        };
      }

      // Check if user exists, if not create them
      let user = await databaseService.findUserByWallet(walletAddress);
      
      if (!user) {
        // Determine user type - check if this is the admin wallet
        const userType = walletAddress.toLowerCase() === config.ADMIN_WALLET.toLowerCase() ? 'ADMIN' : 'STUDENT';
        
        // Create new user
        user = await databaseService.createUser({
          walletAddress,
          userType,
        });

        // Create default profile
        await databaseService.createOrUpdateProfile(user.id, {
          isPublic: true,
        });

        logger.info(`New user created: ${walletAddress} with role: ${userType}`);
      } else {
        // Check if this user should be admin but isn't yet
        if (walletAddress.toLowerCase() === config.ADMIN_WALLET.toLowerCase() && user.userType !== 'ADMIN') {
          user = await databaseService.updateUser(user.id, { userType: 'ADMIN' });
          logger.info(`User promoted to admin: ${walletAddress}`);
        }
        
        // Update last login
        await databaseService.updateUserLastLogin(user.id);
      }

      // Generate tokens
      const { accessToken, refreshToken } = this.generateTokens(user);

      // Log activity
      await databaseService.createActivityLog({
        type: 'LOGIN',
        description: `User logged in with wallet ${walletAddress}`,
        userId: user.id,
      });

      logger.info(`User login successful: ${walletAddress}`);

      return {
        success: true,
        user,
        accessToken,
        refreshToken,
      };
    } catch (error: any) {
      logger.error('Login error:', error);
      return {
        success: false,
        error: 'An error occurred during login. Please try again.',
      };
    }
  }

  // Get nonce for wallet signature
  async getNonce(walletAddress: string): Promise<{
    success: boolean;
    message?: string;
    timestamp?: number;
    error?: string;
  }> {
    try {
      const timestamp = Date.now();
      const message = this.generateNonceMessage(walletAddress, timestamp);

      return {
        success: true,
        message,
        timestamp,
      };
    } catch (error: any) {
      logger.error('Get nonce error:', error);
      return {
        success: false,
        error: 'Failed to generate authentication message',
      };
    }
  }

  // Validate user permissions
  async validateUserPermission(
    userId: string,
    requiredRole?: string
  ): Promise<{ valid: boolean; user?: any; error?: string }> {
    try {
      const user = await databaseService.findUserById(userId);
      
      if (!user) {
        return { valid: false, error: 'User not found' };
      }

      if (!user.isActive) {
        return { valid: false, error: 'User account is inactive' };
      }

      if (requiredRole && user.userType !== requiredRole && user.userType !== 'ADMIN') {
        return { valid: false, error: 'Insufficient permissions' };
      }

      return { valid: true, user };
    } catch (error: any) {
      logger.error('Permission validation error:', error);
      return { valid: false, error: 'Permission validation failed' };
    }
  }

  // Check if user is authorized issuer on blockchain
  async validateIssuerPermission(walletAddress: string): Promise<boolean> {
    try {
      const { blockchainService } = await import('./blockchain.service');
      return await blockchainService.isIssuerAuthorized(walletAddress);
    } catch (error: any) {
      logger.error('Issuer permission validation error:', error);
      return false;
    }
  }

  // Check if user is admin on blockchain
  async validateAdminPermission(walletAddress: string): Promise<boolean> {
    try {
      const { blockchainService } = await import('./blockchain.service');
      return await blockchainService.hasAdminRole(walletAddress);
    } catch (error: any) {
      logger.error('Admin permission validation error:', error);
      return false;
    }
  }

  // Logout function (for activity logging)
  async logout(userId: string): Promise<void> {
    try {
      await databaseService.createActivityLog({
        type: 'LOGOUT',
        description: 'User logged out',
        userId,
      });

      logger.info(`User logged out: ${userId}`);
    } catch (error: any) {
      logger.error('Logout error:', error);
    }
  }
}

// Export singleton instance
export const authService = new AuthService();