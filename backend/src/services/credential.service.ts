import { ethers } from 'ethers';
import config from '../config';
import logger from '../config/logger';
import { databaseService } from './database.service';
import { blockchainService } from './blockchain.service';
import { 
  IssueCredentialData, 
  CredentialMetadata, 
  VerifyCredentialRequest,
  CredentialSearchFilters 
} from '../types';

export class CredentialService {
  /**
   * Issue a new credential to a student
   * This involves both blockchain transaction and database storage
   */
  async issueCredential(
    issuerUserId: string,
    credentialData: IssueCredentialData
  ): Promise<{
    success: boolean;
    credential?: any;
    transactionHash?: string;
    error?: string;
  }> {
    try {
      const { 
        studentWalletAddress, 
        credentialType, 
        institutionName,
        courseName,
        dateIssued,
        expirationDate,
        metadata 
      } = credentialData;

      // Validate issuer permissions
      const issuer = await databaseService.getUserById(issuerUserId);
      if (!issuer || issuer.userType !== 'ISSUER') {
        return {
          success: false,
          error: 'Only authorized issuers can issue credentials',
        };
      }

      // Validate student exists
      const student = await databaseService.getUserByWallet(studentWalletAddress);
      if (!student) {
        return {
          success: false,
          error: 'Student wallet address not found in system',
        };
      }

      // Generate credential hash for blockchain
      const credentialHash = this.generateCredentialHash({
        studentWalletAddress,
        credentialType,
        institutionName,
        courseName,
        dateIssued,
        issuerWallet: issuer.walletAddress,
      });

      // Issue credential on blockchain
      const blockchainResult = await blockchainService.issueCredential(
        studentWalletAddress,
        credentialType,
        credentialHash
      );

      if (!blockchainResult.success) {
        return {
          success: false,
          error: `Blockchain transaction failed: ${blockchainResult.error}`,
        };
      }

      // Store credential in database
      const credential = await databaseService.createCredential({
        credentialHash,
        holderAddress: studentWalletAddress.toLowerCase(),
        issuerAddress: issuer.walletAddress.toLowerCase(),
        metadata: JSON.stringify({
          credentialType,
          institutionName,
          courseName,
          dateIssued,
          expirationDate,
          ...metadata,
        }),
        blockchainTxHash: blockchainResult.txHash!,
      });

      // Log activity
      await databaseService.createActivityLog({
        type: 'CREDENTIAL_ISSUED',
        description: `Credential issued: ${credentialType} for ${courseName} to ${studentWalletAddress}`,
        userId: issuer.id,
      });

      logger.info(`Credential issued successfully: ${credential.id}`, {
        credentialId: credential.id,
        issuer: issuer.walletAddress,
        student: studentWalletAddress,
        transactionHash: blockchainResult.txHash,
      });

      return {
        success: true,
        credential,
        transactionHash: blockchainResult.txHash,
      };
    } catch (error: any) {
      logger.error('Issue credential error:', error);
      return {
        success: false,
        error: 'An error occurred while issuing the credential',
      };
    }
  }

  /**
   * Get all credentials for a specific user
   */
  async getUserCredentials(
    userId: string,
    filters?: CredentialSearchFilters
  ): Promise<{
    success: boolean;
    credentials?: any[];
    error?: string;
  }> {
    try {
      const credentials = await databaseService.getUserCredentials(userId, filters);

      // Parse metadata for each credential
      const parsedCredentials = credentials.map((cred: any) => ({
        ...cred,
        metadata: typeof cred.metadata === 'string' ? JSON.parse(cred.metadata) : cred.metadata,
      }));

      return {
        success: true,
        credentials: parsedCredentials,
      };
    } catch (error: any) {
      logger.error('Get user credentials error:', error);
      return {
        success: false,
        error: 'Failed to retrieve user credentials',
      };
    }
  }

  /**
   * Get a specific credential by ID
   */
  async getCredentialById(
    credentialId: string,
    requestingUserId: string
  ): Promise<{
    success: boolean;
    credential?: any;
    error?: string;
  }> {
    try {
      const credential = await databaseService.getCredentialById(credentialId);
      
      if (!credential) {
        return {
          success: false,
          error: 'Credential not found',
        };
      }

      // Check if user has permission to view this credential
      const requestingUser = await databaseService.getUserById(requestingUserId);
      if (!requestingUser) {
        return {
          success: false,
          error: 'User not found',
        };
      }

      // Allow access if: student owns it, issuer created it, or admin
      const hasAccess = 
        credential.holderAddress.toLowerCase() === requestingUser.walletAddress.toLowerCase() ||
        credential.issuerAddress.toLowerCase() === requestingUser.walletAddress.toLowerCase() ||
        requestingUser.userType === 'ADMIN';

      if (!hasAccess) {
        return {
          success: false,
          error: 'Insufficient permissions to view this credential',
        };
      }

      // Parse metadata
      const parsedCredential = {
        ...credential,
        metadata: typeof credential.metadata === 'string' ? JSON.parse(credential.metadata) : credential.metadata,
      };

      return {
        success: true,
        credential: parsedCredential,
      };
    } catch (error: any) {
      logger.error('Get credential by ID error:', error);
      return {
        success: false,
        error: 'Failed to retrieve credential',
      };
    }
  }

  /**
   * Verify a credential's authenticity
   */
  async verifyCredential(
    verifyRequest: VerifyCredentialRequest
  ): Promise<{
    success: boolean;
    isValid?: boolean;
    details?: any;
    error?: string;
  }> {
    try {
      const { credentialId, credentialHash } = verifyRequest;

      // Get credential from database
      const credential = await databaseService.getCredentialById(credentialId);
      if (!credential) {
        return {
          success: false,
          error: 'Credential not found',
        };
      }

      // Verify hash matches
      if (credential.credentialHash !== credentialHash) {
        return {
          success: true,
          isValid: false,
          details: { reason: 'Credential hash mismatch' },
        };
      }

      // Verify on blockchain
      const blockchainVerification = await blockchainService.verifyCredential(
        credential.holderAddress
      );

      if (!blockchainVerification) {
        return {
          success: false,
          error: 'Blockchain verification failed',
        };
      }

      // Check if credential is still active and not expired
      const isActive = !credential.isRevoked;
      const metadata = typeof credential.metadata === 'string' ? 
        JSON.parse(credential.metadata) : credential.metadata;
      
      const isNotExpired = !metadata.expirationDate || 
                          new Date() <= new Date(metadata.expirationDate);

      const isValid = blockchainVerification.isValid && isActive && isNotExpired;

      // Log verification attempt
      await databaseService.createVerificationLog({
        credentialId: credential.id,
        verifierInfo: verifyRequest.verifierInfo || 'Anonymous',
        isValid,
        verificationDate: new Date(),
      });

      return {
        success: true,
        isValid,
        details: {
          credential: {
            id: credential.id,
            type: metadata.credentialType,
            institution: metadata.institutionName,
            course: metadata.courseName,
            dateIssued: metadata.dateIssued,
            expirationDate: metadata.expirationDate,
            holderName: credential.holder.profile?.firstName && credential.holder.profile?.lastName
              ? `${credential.holder.profile.firstName} ${credential.holder.profile.lastName}`
              : 'Name not provided',
          },
          blockchain: {
            transactionHash: credential.blockchainTxHash,
            verified: blockchainVerification.isValid,
          },
          status: {
            isActive,
            isNotExpired,
            expirationDate: metadata.expirationDate,
          },
        },
      };
    } catch (error: any) {
      logger.error('Verify credential error:', error);
      return {
        success: false,
        error: 'Failed to verify credential',
      };
    }
  }

  /**
   * Search credentials with filters
   */
  async searchCredentials(
    filters: CredentialSearchFilters,
    requestingUserId: string
  ): Promise<{
    success: boolean;
    credentials?: any[];
    pagination?: any;
    error?: string;
  }> {
    try {
      const requestingUser = await databaseService.getUserById(requestingUserId);
      if (!requestingUser) {
        return {
          success: false,
          error: 'User not found',
        };
      }

      // Only admin can search all credentials, others can only search their own
      if (requestingUser.userType !== 'ADMIN') {
        filters.userId = requestingUserId;
      }

      const result = await databaseService.searchCredentialsAdvanced(filters);

      // Parse metadata for each credential
      const parsedCredentials = result.credentials.map((cred: any) => ({
        ...cred,
        metadata: typeof cred.metadata === 'string' ? JSON.parse(cred.metadata) : cred.metadata,
      }));

      return {
        success: true,
        credentials: parsedCredentials,
        pagination: result.pagination,
      };
    } catch (error: any) {
      logger.error('Search credentials error:', error);
      return {
        success: false,
        error: 'Failed to search credentials',
      };
    }
  }

  /**
   * Revoke a credential (mark as inactive)
   */
  async revokeCredential(
    credentialId: string,
    revokingUserId: string,
    reason: string
  ): Promise<{
    success: boolean;
    error?: string;
  }> {
    try {
      const credential = await databaseService.getCredentialById(credentialId);
      if (!credential) {
        return {
          success: false,
          error: 'Credential not found',
        };
      }

      const revokingUser = await databaseService.getUserById(revokingUserId);
      if (!revokingUser) {
        return {
          success: false,
          error: 'User not found',
        };
      }

      // Only issuer or admin can revoke credentials
      const canRevoke = 
        credential.issuerAddress.toLowerCase() === revokingUser.walletAddress.toLowerCase() ||
        revokingUser.userType === 'ADMIN';

      if (!canRevoke) {
        return {
          success: false,
          error: 'Insufficient permissions to revoke this credential',
        };
      }

      // Update credential status
      await databaseService.updateCredential(credentialId, {
        isRevoked: true,
        revokedAt: new Date(),
        revokedReason: reason,
      });

      // Log activity
      await databaseService.createActivityLog({
        type: 'CREDENTIAL_REVOKED',
        description: `Credential revoked: ${reason}`,
        userId: revokingUserId,
      });

      logger.info(`Credential revoked: ${credentialId}`, {
        credentialId,
        revokingUser: revokingUser.walletAddress,
        reason,
      });

      return {
        success: true,
      };
    } catch (error: any) {
      logger.error('Revoke credential error:', error);
      return {
        success: false,
        error: 'Failed to revoke credential',
      };
    }
  }

  /**
   * Generate a hash for the credential data
   */
  private generateCredentialHash(data: {
    studentWalletAddress: string;
    credentialType: string;
    institutionName: string;
    courseName: string;
    dateIssued: string;
    issuerWallet: string;
  }): string {
    const dataString = JSON.stringify({
      student: data.studentWalletAddress.toLowerCase(),
      type: data.credentialType,
      institution: data.institutionName,
      course: data.courseName,
      issued: data.dateIssued,
      issuer: data.issuerWallet.toLowerCase(),
    });

    return ethers.keccak256(ethers.toUtf8Bytes(dataString));
  }
}

export const credentialService = new CredentialService();