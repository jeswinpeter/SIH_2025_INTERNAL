import { Response } from 'express';
import { AuthenticatedRequest } from '../types';
import { institutionService } from '../services/institution.service';
import { blockchainService } from '../services/blockchain.service';
import { databaseService } from '../services/database.service';
import config from '../config';
import logger from '../config/logger';

export class AdminController {
  /**
   * Get all institutions (admin only)
   */
  async getAllInstitutions(req: AuthenticatedRequest, res: Response): Promise<void> {
    try {
      const { page = 1, limit = 10, isAuthorized } = req.query;

      const filters = {
        page: Number(page),
        limit: Number(limit),
        ...(isAuthorized !== undefined && { 
          isAuthorized: isAuthorized === 'true' 
        })
      };

      const result = await institutionService.getAllInstitutions(filters);

      res.json({
        success: true,
        data: result
      });
    } catch (error) {
      logger.error('Error fetching institutions:', error);
      res.status(500).json({
        success: false,
        message: 'Failed to fetch institutions'
      });
    }
  }

  /**
   * Authorize institution (admin only)
   */
  async authorizeInstitution(req: AuthenticatedRequest, res: Response): Promise<void> {
    try {
      const { walletAddress } = req.body;

      if (!walletAddress) {
        res.status(400).json({
          success: false,
          message: 'Wallet address is required'
        });
        return;
      }

      // First authorize in database
      const institution = await institutionService.authorizeInstitution(walletAddress);
      if (!institution) {
        res.status(404).json({
          success: false,
          message: 'Institution not found'
        });
        return;
      }

      // Then register on blockchain
      try {
        const txHash = await blockchainService.registerIssuer(walletAddress);
        logger.info(`Institution authorized on blockchain: ${walletAddress}, tx: ${txHash}`);
      } catch (blockchainError) {
        logger.error('Blockchain registration failed:', blockchainError);
        
        // Revert database authorization if blockchain fails
        await institutionService.revokeInstitutionAuthorization(walletAddress);
        
        res.status(500).json({
          success: false,
          message: 'Failed to register issuer on blockchain'
        });
        return;
      }

      logger.info(`Institution authorized: ${institution.name} (${walletAddress})`);

      res.json({
        success: true,
        message: 'Institution authorized successfully',
        data: institution
      });
    } catch (error) {
      logger.error('Error authorizing institution:', error);
      res.status(500).json({
        success: false,
        message: 'Failed to authorize institution'
      });
    }
  }

  /**
   * Revoke institution authorization (admin only)
   */
  async revokeInstitutionAuthorization(req: AuthenticatedRequest, res: Response): Promise<void> {
    try {
      const { walletAddress } = req.body;

      if (!walletAddress) {
        res.status(400).json({
          success: false,
          message: 'Wallet address is required'
        });
        return;
      }

      // First revoke on blockchain
      try {
        const txHash = await blockchainService.revokeIssuer(walletAddress);
        logger.info(`Institution revoked on blockchain: ${walletAddress}, tx: ${txHash}`);
      } catch (blockchainError) {
        logger.error('Blockchain revocation failed:', blockchainError);
        res.status(500).json({
          success: false,
          message: 'Failed to revoke issuer on blockchain'
        });
        return;
      }

      // Then revoke in database
      const institution = await institutionService.revokeInstitutionAuthorization(walletAddress);
      if (!institution) {
        res.status(404).json({
          success: false,
          message: 'Institution not found'
        });
        return;
      }

      logger.info(`Institution authorization revoked: ${institution.name} (${walletAddress})`);

      res.json({
        success: true,
        message: 'Institution authorization revoked successfully',
        data: institution
      });
    } catch (error) {
      logger.error('Error revoking institution authorization:', error);
      res.status(500).json({
        success: false,
        message: 'Failed to revoke institution authorization'
      });
    }
  }

  /**
   * Get blockchain issuer information (admin only)
   */
  async getBlockchainIssuers(req: AuthenticatedRequest, res: Response): Promise<void> {
    try {
      const authorizedIssuers = await blockchainService.getAuthorizedIssuers();
      
      res.json({
        success: true,
        data: {
          authorizedIssuers,
          totalCount: authorizedIssuers.length
        }
      });
    } catch (error) {
      logger.error('Error fetching blockchain issuers:', error);
      res.status(500).json({
        success: false,
        message: 'Failed to fetch blockchain issuers'
      });
    }
  }

  /**
   * Get platform statistics (admin only)
   */
  async getPlatformStats(req: AuthenticatedRequest, res: Response): Promise<void> {
    try {
      // Get comprehensive platform stats
      const platformStats = await databaseService.getPlatformStats();

      // Get blockchain stats
      const totalCredentials = await blockchainService.getTotalCredentialsCount();
      const authorizedIssuers = await blockchainService.getAuthorizedIssuers();

      res.json({
        success: true,
        data: {
          platform: platformStats.platform,
          userTypes: platformStats.userTypes,
          growth: platformStats.growth,
          blockchain: {
            totalCredentials,
            authorizedIssuers: authorizedIssuers.length,
            contractStatus: 'active'
          }
        }
      });
    } catch (error) {
      logger.error('Error fetching platform stats:', error);
      res.status(500).json({
        success: false,
        message: 'Failed to fetch platform statistics'
      });
    }
  }

  /**
   * Get dashboard statistics
   */
  async getDashboardStats(req: AuthenticatedRequest, res: Response): Promise<void> {
    try {
      // Get basic counts
      const totalInstitutions = await institutionService.getInstitutionCount();
      const pendingVerifications = await institutionService.getInstitutionCount({ verificationStatus: 'pending' });
      const approvedInstitutions = await institutionService.getInstitutionCount({ verificationStatus: 'approved' });
      const rejectedApplications = await institutionService.getInstitutionCount({ verificationStatus: 'rejected' });
      
      // TODO: Get these from credential service when implemented
      const totalCredentialsIssued = 0;
      const activeUsers = 0;

      res.json({
        success: true,
        data: {
          totalInstitutions,
          pendingVerifications,
          approvedInstitutions,
          rejectedApplications,
          totalCredentialsIssued,
          activeUsers
        }
      });
    } catch (error) {
      logger.error('Error fetching dashboard stats:', error);
      res.status(500).json({
        success: false,
        message: 'Failed to fetch dashboard statistics'
      });
    }
  }

  /**
   * Get institution details for admin review
   */
  async getInstitutionDetails(req: AuthenticatedRequest, res: Response): Promise<void> {
    try {
      const { institutionId } = req.params;

      const institution = await institutionService.getInstitutionById(institutionId);
      if (!institution) {
        res.status(404).json({
          success: false,
          message: 'Institution not found'
        });
        return;
      }

      // TODO: Get documents when document service is implemented
      const documents: any[] = [];

      const institutionDetails = {
        ...institution,
        documents,
        documentsCount: documents.length
      };

      res.json({
        success: true,
        data: institutionDetails
      });
    } catch (error) {
      logger.error('Error fetching institution details:', error);
      res.status(500).json({
        success: false,
        message: 'Failed to fetch institution details'
      });
    }
  }

  /**
   * Update institution verification status
   */
  async updateVerificationStatus(req: AuthenticatedRequest, res: Response): Promise<void> {
    try {
      const { institutionId } = req.params;
      const { status, notes } = req.body;

      if (!status) {
        res.status(400).json({
          success: false,
          message: 'Verification status is required'
        });
        return;
      }

      const validStatuses = ['pending', 'under_review', 'approved', 'rejected'];
      if (!validStatuses.includes(status)) {
        res.status(400).json({
          success: false,
          message: 'Invalid verification status'
        });
        return;
      }

      const institution = await institutionService.updateInstitution(institutionId, {
        verificationStatus: status,
        verificationNotes: notes,
        reviewedAt: new Date()
      });

      if (!institution) {
        res.status(404).json({
          success: false,
          message: 'Institution not found'
        });
        return;
      }

      logger.info(`Institution verification status updated: ${institutionId} -> ${status}`);

      res.json({
        success: true,
        message: 'Verification status updated successfully',
        data: institution
      });
    } catch (error) {
      logger.error('Error updating verification status:', error);
      res.status(500).json({
        success: false,
        message: 'Failed to update verification status'
      });
    }
  }

  /**
   * Review document (placeholder - will be implemented when document service is ready)
   */
  async reviewDocument(req: AuthenticatedRequest, res: Response): Promise<void> {
    try {
      const { documentId, status, rejectionReason } = req.body;

      if (!documentId || !status) {
        res.status(400).json({
          success: false,
          message: 'Document ID and status are required'
        });
        return;
      }

      const validStatuses = ['approved', 'rejected'];
      if (!validStatuses.includes(status)) {
        res.status(400).json({
          success: false,
          message: 'Invalid document status'
        });
        return;
      }

      if (status === 'rejected' && !rejectionReason) {
        res.status(400).json({
          success: false,
          message: 'Rejection reason is required for rejected documents'
        });
        return;
      }

      // TODO: Implement document review when document service is ready
      logger.info(`Document review: ${documentId} -> ${status}`);

      res.json({
        success: true,
        message: `Document ${status} successfully`
      });
    } catch (error) {
      logger.error('Error reviewing document:', error);
      res.status(500).json({
        success: false,
        message: 'Failed to review document'
      });
    }
  }

  /**
   * Get platform analytics
   */
  async getPlatformAnalytics(req: AuthenticatedRequest, res: Response): Promise<void> {
    try {
      // TODO: Implement actual analytics when credential service is ready
      const mockAnalytics = {
        credentialsIssued: [
          { date: '2024-01-01', count: 5 },
          { date: '2024-01-02', count: 8 },
          { date: '2024-01-03', count: 12 },
        ],
        institutionRegistrations: [
          { date: '2024-01-01', count: 2 },
          { date: '2024-01-02', count: 1 },
          { date: '2024-01-03', count: 3 },
        ],
        userActivity: [
          { date: '2024-01-01', activeUsers: 15 },
          { date: '2024-01-02', activeUsers: 18 },
          { date: '2024-01-03', activeUsers: 22 },
        ],
        topInstitutions: [
          { name: 'University A', credentialsIssued: 50 },
          { name: 'College B', credentialsIssued: 30 },
          { name: 'Institute C', credentialsIssued: 25 },
        ]
      };

      res.json({
        success: true,
        data: mockAnalytics
      });
    } catch (error) {
      logger.error('Error fetching platform analytics:', error);
      res.status(500).json({
        success: false,
        message: 'Failed to fetch platform analytics'
      });
    }
  }

  /**
   * Get users list
   */
  async getUsers(req: AuthenticatedRequest, res: Response): Promise<void> {
    try {
      const { 
        page = 1, 
        limit = 10, 
        userType, 
        search,
        isActive 
      } = req.query;

      const result = await databaseService.getAllUsers({
        page: Number(page),
        limit: Number(limit),
        userType: userType as string,
        search: search as string,
        isActive: isActive ? isActive === 'true' : undefined
      });

      res.json({
        success: true,
        data: {
          users: result.users.map((user) => ({
            id: user.id,
            walletAddress: user.walletAddress,
            email: user.email,
            userType: user.userType,
            isActive: user.isActive,
            lastLoginAt: user.lastLoginAt,
            createdAt: user.createdAt,
            profile: user.profile,
            institution: user.institution,
            credentialsCount: user._count?.credentials || 0
          })),
          pagination: {
            page: result.page,
            limit: Number(limit),
            total: result.total,
            totalPages: result.totalPages
          }
        }
      });
    } catch (error) {
      logger.error('Error fetching users:', error);
      res.status(500).json({
        success: false,
        message: 'Failed to fetch users'
      });
    }
  }

  /**
   * Add new admin user
   */
  async addAdmin(req: AuthenticatedRequest, res: Response): Promise<void> {
    try {
      const { walletAddress } = req.body;

      if (!walletAddress) {
        res.status(400).json({
          success: false,
          message: 'Wallet address is required'
        });
        return;
      }

      // Validate wallet address format
      if (!/^0x[a-fA-F0-9]{40}$/.test(walletAddress)) {
        res.status(400).json({
          success: false,
          message: 'Invalid wallet address format'
        });
        return;
      }

      // Check if user exists
      let user = await databaseService.findUserByWallet(walletAddress);
      
      if (!user) {
        // Create new user with admin role
        user = await databaseService.createUser({
          walletAddress,
          userType: 'ADMIN'
        });

        // Create default profile
        await databaseService.createOrUpdateProfile(user.id, {
          isPublic: true,
        });

        logger.info(`New admin user created: ${walletAddress} by admin: ${req.user!.walletAddress}`);
      } else {
        // Check if already admin
        if (user.userType === 'ADMIN') {
          res.status(400).json({
            success: false,
            message: 'User is already an admin'
          });
          return;
        }

        // Update existing user to admin
        user = await databaseService.updateUser(user.id, { userType: 'ADMIN' });
        logger.info(`User promoted to admin: ${walletAddress} by admin: ${req.user!.walletAddress}`);
      }

      // Log admin activity
      await databaseService.createActivityLog({
        type: 'ADMIN_MANAGEMENT',
        description: `Admin role granted to ${walletAddress}`,
        userId: req.user!.id,
      });

      res.json({
        success: true,
        message: 'Admin role granted successfully',
        data: {
          user: {
            id: user.id,
            walletAddress: user.walletAddress,
            userType: user.userType,
            isActive: user.isActive,
            createdAt: user.createdAt
          }
        }
      });
    } catch (error) {
      logger.error('Error adding admin:', error);
      res.status(500).json({
        success: false,
        message: 'Failed to add admin'
      });
    }
  }

  /**
   * Remove admin role from user
   */
  async removeAdmin(req: AuthenticatedRequest, res: Response): Promise<void> {
    try {
      const { walletAddress } = req.body;

      if (!walletAddress) {
        res.status(400).json({
          success: false,
          message: 'Wallet address is required'
        });
        return;
      }

      // Prevent self-demotion
      if (walletAddress.toLowerCase() === req.user!.walletAddress.toLowerCase()) {
        res.status(400).json({
          success: false,
          message: 'Cannot remove admin role from yourself'
        });
        return;
      }

      // Check if it's the configured main admin wallet
      if (walletAddress.toLowerCase() === config.ADMIN_WALLET.toLowerCase()) {
        res.status(400).json({
          success: false,
          message: 'Cannot remove admin role from the main admin wallet'
        });
        return;
      }

      // Find user
      const user = await databaseService.findUserByWallet(walletAddress);
      
      if (!user) {
        res.status(404).json({
          success: false,
          message: 'User not found'
        });
        return;
      }

      if (user.userType !== 'ADMIN') {
        res.status(400).json({
          success: false,
          message: 'User is not an admin'
        });
        return;
      }

      // Demote to student role
      const updatedUser = await databaseService.updateUser(user.id, { userType: 'STUDENT' });

      // Log admin activity
      await databaseService.createActivityLog({
        type: 'ADMIN_MANAGEMENT',
        description: `Admin role removed from ${walletAddress}`,
        userId: req.user!.id,
      });

      logger.info(`Admin role removed from: ${walletAddress} by admin: ${req.user!.walletAddress}`);

      res.json({
        success: true,
        message: 'Admin role removed successfully',
        data: {
          user: {
            id: updatedUser.id,
            walletAddress: updatedUser.walletAddress,
            userType: updatedUser.userType,
            isActive: updatedUser.isActive,
            createdAt: updatedUser.createdAt
          }
        }
      });
    } catch (error) {
      logger.error('Error removing admin:', error);
      res.status(500).json({
        success: false,
        message: 'Failed to remove admin'
      });
    }
  }

  /**
   * Get all admin users
   */
  async getAdmins(req: AuthenticatedRequest, res: Response): Promise<void> {
    try {
      const admins = await databaseService.getAdminUsers();

      res.json({
        success: true,
        data: {
          admins: admins.map((admin) => ({
            id: admin.id,
            walletAddress: admin.walletAddress,
            email: admin.email,
            isActive: admin.isActive,
            lastLoginAt: admin.lastLoginAt,
            createdAt: admin.createdAt,
            profile: admin.profile,
            credentialsCount: admin._count?.credentials || 0,
            isMainAdmin: admin.walletAddress.toLowerCase() === config.ADMIN_WALLET.toLowerCase()
          }))
        }
      });
    } catch (error) {
      logger.error('Error fetching admins:', error);
      res.status(500).json({
        success: false,
        message: 'Failed to fetch admins'
      });
    }
  }
}

export const adminController = new AdminController();