import { Request, Response } from 'express';
import { authService } from '../services/auth.simple';
import { databaseService } from '../services/database.service';
import { AuthRequest } from '../types';
import logger from '../config/logger';

export class AuthController {
  // Get authentication nonce for wallet signature
  async getNonce(req: Request, res: Response): Promise<void> {
    try {
      const { walletAddress } = req.params;

      if (!walletAddress) {
        res.status(400).json({
          success: false,
          message: 'Wallet address is required',
        });
        return;
      }

      // Validate wallet address format
      if (!/^0x[a-fA-F0-9]{40}$/.test(walletAddress)) {
        res.status(400).json({
          success: false,
          message: 'Invalid wallet address format',
        });
        return;
      }

      const result = await authService.getNonce(walletAddress);

      if (!result.success) {
        res.status(500).json({
          success: false,
          message: result.error,
        });
        return;
      }

      res.json({
        success: true,
        message: 'Authentication nonce generated successfully',
        data: {
          message: result.message,
          timestamp: result.timestamp,
        },
      });
    } catch (error: any) {
      logger.error('Get nonce error:', error);
      res.status(500).json({
        success: false,
        message: 'Failed to generate authentication nonce',
      });
    }
  }

  // Login with wallet signature
  async login(req: Request, res: Response): Promise<void> {
    try {
      const { walletAddress, signature, message, timestamp } = req.body;

      // Validation
      if (!walletAddress || !signature || !message || !timestamp) {
        res.status(400).json({
          success: false,
          message: 'Missing required fields: walletAddress, signature, message, timestamp',
        });
        return;
      }

      // Validate wallet address format
      if (!/^0x[a-fA-F0-9]{40}$/.test(walletAddress)) {
        res.status(400).json({
          success: false,
          message: 'Invalid wallet address format',
        });
        return;
      }

      const result = await authService.login({
        walletAddress,
        signature,
        message,
        timestamp,
      });

      if (!result.success) {
        res.status(401).json({
          success: false,
          message: result.error,
        });
        return;
      }

      res.json({
        success: true,
        message: 'Login successful',
        data: {
          user: {
            id: result.user!.id,
            walletAddress: result.user!.walletAddress,
            userType: result.user!.userType,
            profile: result.user!.profile,
            institution: result.user!.institution,
          },
          accessToken: result.accessToken,
          refreshToken: result.refreshToken,
        },
      });
    } catch (error: any) {
      logger.error('Login error:', error);
      res.status(500).json({
        success: false,
        message: 'Login failed',
      });
    }
  }

  // Refresh access token
  async refreshToken(req: Request, res: Response): Promise<void> {
    try {
      const { refreshToken } = req.body;

      if (!refreshToken) {
        res.status(400).json({
          success: false,
          message: 'Refresh token is required',
        });
        return;
      }

      // For now, just return a success message
      // In production, implement proper refresh token logic
      res.json({
        success: true,
        message: 'Token refresh not implemented yet',
        data: {
          accessToken: refreshToken, // Temporary placeholder
        },
      });
    } catch (error: any) {
      logger.error('Refresh token error:', error);
      res.status(500).json({
        success: false,
        message: 'Failed to refresh token',
      });
    }
  }

  // Logout
  async logout(req: AuthRequest, res: Response): Promise<void> {
    try {
      if (req.user) {
        await authService.logout(req.user.id);
      }

      res.json({
        success: true,
        message: 'Logout successful',
      });
    } catch (error: any) {
      logger.error('Logout error:', error);
      res.status(500).json({
        success: false,
        message: 'Logout failed',
      });
    }
  }

  // Get current user profile
  async getProfile(req: AuthRequest, res: Response): Promise<void> {
    try {
      if (!req.user) {
        res.status(401).json({
          success: false,
          message: 'Authentication required',
        });
        return;
      }

      const user = await databaseService.findUserById(req.user.id);

      if (!user) {
        res.status(404).json({
          success: false,
          message: 'User not found',
        });
        return;
      }

      res.json({
        success: true,
        message: 'User profile retrieved successfully',
        data: {
          user: {
            id: user.id,
            walletAddress: user.walletAddress,
            email: user.email,
            userType: user.userType,
            isActive: user.isActive,
            lastLoginAt: user.lastLoginAt,
            createdAt: user.createdAt,
            profile: user.profile,
            institution: user.institution,
          },
        },
      });
    } catch (error: any) {
      logger.error('Get profile error:', error);
      res.status(500).json({
        success: false,
        message: 'Failed to get user profile',
      });
    }
  }

  // Update user profile
  async updateProfile(req: AuthRequest, res: Response): Promise<void> {
    try {
      if (!req.user) {
        res.status(401).json({
          success: false,
          message: 'Authentication required',
        });
        return;
      }

      const { firstName, lastName, bio, website, linkedin, twitter, isPublic } = req.body;

      const updatedProfile = await databaseService.createOrUpdateProfile(req.user.id, {
        firstName,
        lastName,
        bio,
        website,
        linkedin,
        twitter,
        isPublic: isPublic !== undefined ? isPublic : true,
      });

      res.json({
        success: true,
        message: 'Profile updated successfully',
        data: {
          profile: updatedProfile,
        },
      });
    } catch (error: any) {
      logger.error('Update profile error:', error);
      res.status(500).json({
        success: false,
        message: 'Failed to update profile',
      });
    }
  }

  // Update user email
  async updateEmail(req: AuthRequest, res: Response): Promise<void> {
    try {
      if (!req.user) {
        res.status(401).json({
          success: false,
          message: 'Authentication required',
        });
        return;
      }

      const { email } = req.body;

      if (!email) {
        res.status(400).json({
          success: false,
          message: 'Email is required',
        });
        return;
      }

      // Basic email validation
      const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
      if (!emailRegex.test(email)) {
        res.status(400).json({
          success: false,
          message: 'Invalid email format',
        });
        return;
      }

      const updatedUser = await databaseService.updateUser(req.user.id, { email });

      res.json({
        success: true,
        message: 'Email updated successfully',
        data: {
          user: {
            id: updatedUser.id,
            email: updatedUser.email,
          },
        },
      });
    } catch (error: any) {
      if (error.code === 'P2002') {
        res.status(400).json({
          success: false,
          message: 'Email is already in use',
        });
        return;
      }

      logger.error('Update email error:', error);
      res.status(500).json({
        success: false,
        message: 'Failed to update email',
      });
    }
  }

  // Verify user permissions (utility endpoint)
  async verifyPermissions(req: AuthRequest, res: Response): Promise<void> {
    try {
      if (!req.user) {
        res.status(401).json({
          success: false,
          message: 'Authentication required',
        });
        return;
      }

      const { walletAddress } = req.user;

      // Check blockchain permissions
      const [isIssuer, isAdmin] = await Promise.all([
        authService.validateIssuerPermission(walletAddress),
        authService.validateAdminPermission(walletAddress),
      ]);

      res.json({
        success: true,
        message: 'Permissions verified',
        data: {
          permissions: {
            isAuthenticated: true,
            userType: req.user.userType,
            isBlockchainIssuer: isIssuer,
            isBlockchainAdmin: isAdmin,
          },
        },
      });
    } catch (error: any) {
      logger.error('Verify permissions error:', error);
      res.status(500).json({
        success: false,
        message: 'Failed to verify permissions',
      });
    }
  }
}

// Export singleton instance
export const authController = new AuthController();