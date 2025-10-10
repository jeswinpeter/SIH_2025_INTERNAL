import { Request, Response } from 'express';
import { AuthenticatedRequest } from '../types';
import { institutionService } from '../services/institution.service';
import { blockchainService } from '../services/blockchain.service';
import logger from '../config/logger';

export class InstitutionController {
  /**
   * Register a new institution
   */
  async registerInstitution(req: AuthenticatedRequest, res: Response): Promise<void> {
    try {
      const { name, email, website, description, address, contactPerson } = req.body;
      const walletAddress = req.user!.walletAddress;

      // Validate required fields
      if (!name || !email || !contactPerson) {
        res.status(400).json({
          success: false,
          message: 'Name, email, and contact person are required'
        });
        return;
      }

      // Check if institution already exists for this wallet
      const existingInstitution = await institutionService.getInstitutionByWallet(walletAddress);
      if (existingInstitution) {
        res.status(409).json({
          success: false,
          message: 'Institution already registered for this wallet address'
        });
        return;
      }

      // Create institution
      const institution = await institutionService.createInstitution({
        walletAddress,
        name,
        email,
        website,
        description,
        address,
        contactPerson,
        isAuthorized: false,
        createdAt: new Date()
      });

      logger.info(`Institution registered: ${name} (${walletAddress})`);

      res.status(201).json({
        success: true,
        message: 'Institution registered successfully',
        data: {
          id: institution.id,
          name: institution.name,
          email: institution.email,
          isAuthorized: institution.isAuthorized,
          createdAt: institution.createdAt
        }
      });
    } catch (error) {
      logger.error('Error registering institution:', error);
      res.status(500).json({
        success: false,
        message: 'Failed to register institution'
      });
    }
  }

  /**
   * Get institution profile
   */
  async getProfile(req: AuthenticatedRequest, res: Response): Promise<void> {
    try {
      const walletAddress = req.user!.walletAddress;

      const institution = await institutionService.getInstitutionByWallet(walletAddress);
      if (!institution) {
        res.status(404).json({
          success: false,
          message: 'Institution not found'
        });
        return;
      }

      res.json({
        success: true,
        data: institution
      });
    } catch (error) {
      logger.error('Error fetching institution profile:', error);
      res.status(500).json({
        success: false,
        message: 'Failed to fetch institution profile'
      });
    }
  }

  /**
   * Update institution profile
   */
  async updateProfile(req: AuthenticatedRequest, res: Response): Promise<void> {
    try {
      const walletAddress = req.user!.walletAddress;
      const updates = req.body;

      // Remove fields that shouldn't be updated directly
      delete updates.id;
      delete updates.walletAddress;
      delete updates.isAuthorized;
      delete updates.createdAt;

      const institution = await institutionService.updateInstitution(walletAddress, updates);
      if (!institution) {
        res.status(404).json({
          success: false,
          message: 'Institution not found'
        });
        return;
      }

      logger.info(`Institution profile updated: ${walletAddress}`);

      res.json({
        success: true,
        message: 'Institution profile updated successfully',
        data: institution
      });
    } catch (error) {
      logger.error('Error updating institution profile:', error);
      res.status(500).json({
        success: false,
        message: 'Failed to update institution profile'
      });
    }
  }

  /**
   * Request issuer authorization
   */
  async requestAuthorization(req: AuthenticatedRequest, res: Response): Promise<void> {
    try {
      const walletAddress = req.user!.walletAddress;

      const institution = await institutionService.getInstitutionByWallet(walletAddress);
      if (!institution) {
        res.status(404).json({
          success: false,
          message: 'Institution not found. Please register first.'
        });
        return;
      }

      if (institution.isAuthorized) {
        res.status(400).json({
          success: false,
          message: 'Institution is already authorized'
        });
        return;
      }

      // Update authorization request timestamp
      await institutionService.updateInstitution(walletAddress, {
        authorizationRequestedAt: new Date()
      });

      logger.info(`Authorization requested by institution: ${institution.name} (${walletAddress})`);

      res.json({
        success: true,
        message: 'Authorization request submitted successfully. Please wait for admin approval.'
      });
    } catch (error) {
      logger.error('Error requesting authorization:', error);
      res.status(500).json({
        success: false,
        message: 'Failed to request authorization'
      });
    }
  }

  /**
   * Get authorization status
   */
  async getAuthorizationStatus(req: AuthenticatedRequest, res: Response): Promise<void> {
    try {
      const walletAddress = req.user!.walletAddress;

      const institution = await institutionService.getInstitutionByWallet(walletAddress);
      if (!institution) {
        res.status(404).json({
          success: false,
          message: 'Institution not found'
        });
        return;
      }

      // Check blockchain authorization status
      let blockchainAuthorized = false;
      try {
        blockchainAuthorized = await blockchainService.isIssuerAuthorized(walletAddress);
      } catch (error) {
        logger.warn('Failed to check blockchain authorization status:', error);
      }

      res.json({
        success: true,
        data: {
          isAuthorized: institution.isAuthorized,
          blockchainAuthorized,
          authorizationRequestedAt: institution.authorizationRequestedAt,
          authorizedAt: institution.authorizedAt
        }
      });
    } catch (error) {
      logger.error('Error fetching authorization status:', error);
      res.status(500).json({
        success: false,
        message: 'Failed to fetch authorization status'
      });
    }
  }

  /**
   * Get credentials issued by institution
   */
  async getIssuedCredentials(req: AuthenticatedRequest, res: Response): Promise<void> {
    try {
      const walletAddress = req.user!.walletAddress;
      const { page = 1, limit = 10, credentialType } = req.query;

      const institution = await institutionService.getInstitutionByWallet(walletAddress);
      if (!institution) {
        res.status(404).json({
          success: false,
          message: 'Institution not found'
        });
        return;
      }

      if (!institution.isAuthorized) {
        res.status(403).json({
          success: false,
          message: 'Institution is not authorized to view issued credentials'
        });
        return;
      }

      const credentials = await institutionService.getIssuedCredentials(
        walletAddress,
        {
          page: Number(page),
          limit: Number(limit),
          credentialType: credentialType as string
        }
      );

      res.json({
        success: true,
        data: credentials
      });
    } catch (error) {
      logger.error('Error fetching issued credentials:', error);
      res.status(500).json({
        success: false,
        message: 'Failed to fetch issued credentials'
      });
    }
  }

  /**
   * Get institution analytics
   */
  async getAnalytics(req: AuthenticatedRequest, res: Response): Promise<void> {
    try {
      const walletAddress = req.user!.walletAddress;

      const institution = await institutionService.getInstitutionByWallet(walletAddress);
      if (!institution) {
        res.status(404).json({
          success: false,
          message: 'Institution not found'
        });
        return;
      }

      if (!institution.isAuthorized) {
        res.status(403).json({
          success: false,
          message: 'Institution is not authorized to view analytics'
        });
        return;
      }

      const analytics = await institutionService.getInstitutionAnalytics(walletAddress);

      res.json({
        success: true,
        data: analytics
      });
    } catch (error) {
      logger.error('Error fetching institution analytics:', error);
      res.status(500).json({
        success: false,
        message: 'Failed to fetch analytics'
      });
    }
  }
}

export const institutionController = new InstitutionController();