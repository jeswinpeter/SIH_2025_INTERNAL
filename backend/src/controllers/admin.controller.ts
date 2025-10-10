import { Response } from 'express';
import { AuthenticatedRequest } from '../types';
import { institutionService } from '../services/institution.service';
import { blockchainService } from '../services/blockchain.service';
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
      // Get blockchain stats
      const totalCredentials = await blockchainService.getTotalCredentialsCount();
      const authorizedIssuers = await blockchainService.getAuthorizedIssuers();

      // Get database stats (you'll need to implement these in institutionService)
      const institutionStats = await institutionService.getAllInstitutions({ limit: 1000 });
      const totalInstitutions = institutionStats.pagination.total;
      const authorizedInstitutions = await institutionService.getAllInstitutions({ 
        isAuthorized: true, 
        limit: 1000 
      });

      res.json({
        success: true,
        data: {
          blockchain: {
            totalCredentials,
            authorizedIssuers: authorizedIssuers.length
          },
          platform: {
            totalInstitutions,
            authorizedInstitutions: authorizedInstitutions.pagination.total,
            pendingAuthorizations: totalInstitutions - authorizedInstitutions.pagination.total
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
}

export const adminController = new AdminController();