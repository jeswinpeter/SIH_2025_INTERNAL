import { Request, Response } from 'express';
import { credentialService } from '../services/credential.service';
import { AuthRequest } from '../types';
import logger from '../config/logger';

export class CredentialController {
  /**
   * Issue a new credential
   * POST /api/credentials/issue
   */
  async issueCredential(req: AuthRequest, res: Response): Promise<void> {
    try {
      const { 
        studentWalletAddress, 
        credentialType, 
        institutionName,
        courseName,
        dateIssued,
        expirationDate,
        metadata 
      } = req.body;

      // Validate required fields
      if (!studentWalletAddress || !credentialType || !institutionName || !courseName || !dateIssued) {
        res.status(400).json({
          success: false,
          message: 'Missing required fields: studentWalletAddress, credentialType, institutionName, courseName, dateIssued',
        });
        return;
      }

      // Validate wallet address format
      if (!/^0x[a-fA-F0-9]{40}$/.test(studentWalletAddress)) {
        res.status(400).json({
          success: false,
          message: 'Invalid wallet address format',
        });
        return;
      }

      const result = await credentialService.issueCredential(req.user!.id, {
        studentWalletAddress,
        credentialType,
        institutionName,
        courseName,
        dateIssued,
        expirationDate,
        metadata,
      });

      if (result.success) {
        res.status(201).json({
          success: true,
          message: 'Credential issued successfully',
          data: {
            credential: result.credential,
            transactionHash: result.transactionHash,
          },
        });
      } else {
        res.status(400).json({
          success: false,
          message: result.error,
        });
      }
    } catch (error: any) {
      logger.error('Issue credential controller error:', error);
      res.status(500).json({
        success: false,
        message: 'Internal server error',
      });
    }
  }

  /**
   * Get my credentials (current user)
   * GET /api/credentials/my
   */
  async getMyCredentials(req: AuthRequest, res: Response): Promise<void> {
    try {
      const { 
        credentialType, 
        status, 
        dateFrom, 
        dateTo 
      } = req.query;

      const filters = {
        credentialType: credentialType as string,
        status: status as string,
        dateFrom: dateFrom as string,
        dateTo: dateTo as string,
      };

      const result = await credentialService.getUserCredentials(req.user!.id, filters);

      if (result.success) {
        res.json({
          success: true,
          message: 'Your credentials retrieved successfully',
          data: {
            credentials: result.credentials,
            count: result.credentials?.length || 0,
          },
        });
      } else {
        res.status(400).json({
          success: false,
          message: result.error,
        });
      }
    } catch (error: any) {
      logger.error('Get my credentials controller error:', error);
      res.status(500).json({
        success: false,
        message: 'Internal server error',
      });
    }
  }

  /**
   * Get specific credential by ID
   * GET /api/credentials/:id
   */
  async getCredentialById(req: AuthRequest, res: Response): Promise<void> {
    try {
      const { id } = req.params;

      if (!id) {
        res.status(400).json({
          success: false,
          message: 'Credential ID is required',
        });
        return;
      }

      const result = await credentialService.getCredentialById(id, req.user!.id);

      if (result.success) {
        res.json({
          success: true,
          message: 'Credential retrieved successfully',
          data: {
            credential: result.credential,
          },
        });
      } else {
        const statusCode = result.error?.includes('not found') ? 404 : 
                          result.error?.includes('permissions') ? 403 : 400;
        res.status(statusCode).json({
          success: false,
          message: result.error,
        });
      }
    } catch (error: any) {
      logger.error('Get credential by ID controller error:', error);
      res.status(500).json({
        success: false,
        message: 'Internal server error',
      });
    }
  }

  /**
   * Verify a credential's authenticity
   * POST /api/credentials/verify
   */
  async verifyCredential(req: Request, res: Response): Promise<void> {
    try {
      const { credentialId, credentialHash, verifierInfo } = req.body;

      if (!credentialId || !credentialHash) {
        res.status(400).json({
          success: false,
          message: 'credentialId and credentialHash are required',
        });
        return;
      }

      const result = await credentialService.verifyCredential({
        credentialId,
        credentialHash,
        verifierInfo,
      });

      if (result.success) {
        res.json({
          success: true,
          message: 'Credential verification completed',
          data: {
            isValid: result.isValid,
            details: result.details,
          },
        });
      } else {
        res.status(400).json({
          success: false,
          message: result.error,
        });
      }
    } catch (error: any) {
      logger.error('Verify credential controller error:', error);
      res.status(500).json({
        success: false,
        message: 'Internal server error',
      });
    }
  }

  /**
   * Search credentials with filters
   * GET /api/credentials/search
   */
  async searchCredentials(req: AuthRequest, res: Response): Promise<void> {
    try {
      const {
        credentialType,
        institution,
        status,
        dateFrom,
        dateTo,
        page = 1,
        limit = 10,
      } = req.query;

      const filters = {
        credentialType: credentialType as string,
        institution: institution as string,
        status: status as string,
        dateFrom: dateFrom as string,
        dateTo: dateTo as string,
        page: parseInt(page as string) || 1,
        limit: parseInt(limit as string) || 10,
      };

      const result = await credentialService.searchCredentials(filters, req.user!.id);

      if (result.success) {
        res.json({
          success: true,
          message: 'Credentials search completed',
          data: {
            credentials: result.credentials,
            pagination: result.pagination,
          },
        });
      } else {
        res.status(400).json({
          success: false,
          message: result.error,
        });
      }
    } catch (error: any) {
      logger.error('Search credentials controller error:', error);
      res.status(500).json({
        success: false,
        message: 'Internal server error',
      });
    }
  }

  /**
   * Revoke a credential
   * PUT /api/credentials/:id/revoke
   */
  async revokeCredential(req: AuthRequest, res: Response): Promise<void> {
    try {
      const { id } = req.params;
      const { reason } = req.body;

      if (!id) {
        res.status(400).json({
          success: false,
          message: 'Credential ID is required',
        });
        return;
      }

      if (!reason) {
        res.status(400).json({
          success: false,
          message: 'Revocation reason is required',
        });
        return;
      }

      const result = await credentialService.revokeCredential(id, req.user!.id, reason);

      if (result.success) {
        res.json({
          success: true,
          message: 'Credential revoked successfully',
        });
      } else {
        const statusCode = result.error?.includes('not found') ? 404 : 
                          result.error?.includes('permissions') ? 403 : 400;
        res.status(statusCode).json({
          success: false,
          message: result.error,
        });
      }
    } catch (error: any) {
      logger.error('Revoke credential controller error:', error);
      res.status(500).json({
        success: false,
        message: 'Internal server error',
      });
    }
  }
}

export const credentialController = new CredentialController();