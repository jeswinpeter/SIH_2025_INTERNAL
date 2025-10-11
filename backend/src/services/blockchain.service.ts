import logger from '../config/logger';
import config from '../config';

export class BlockchainService {
  constructor() {
    logger.info('🔄 Blockchain service running in mock mode for development');
  }

  // Mock implementations for development
  async registerIssuer(issuerAddress: string): Promise<{ success: boolean; txHash?: string; error?: string }> {
    logger.info(`Mock: Registering issuer: ${issuerAddress}`);
    return { success: true, txHash: '0x1234567890abcdef' };
  }

  async revokeIssuer(issuerAddress: string): Promise<{ success: boolean; txHash?: string; error?: string }> {
    logger.info(`Mock: Revoking issuer: ${issuerAddress}`);
    return { success: true, txHash: '0x1234567890abcdef' };
  }

  async issueCredential(
    credentialHash: string, 
    holderAddress: string, 
    metadata: string
  ): Promise<{ success: boolean; txHash?: string; error?: string }> {
    logger.info(`Mock: Issuing credential: ${credentialHash} to ${holderAddress}`);
    return { success: true, txHash: '0x1234567890abcdef' };
  }

  async revokeCredential(credentialHash: string): Promise<{ success: boolean; txHash?: string; error?: string }> {
    logger.info(`Mock: Revoking credential: ${credentialHash}`);
    return { success: true, txHash: '0x1234567890abcdef' };
  }

  async verifyCredential(credentialHash: string): Promise<any> {
    logger.info(`Mock: Verifying credential: ${credentialHash}`);
    return {
      isValid: true,
      holder: '0x1234567890123456789012345678901234567890',
      issuer: '0x0987654321098765432109876543210987654321',
      metadata: { test: 'data' },
      issuedAt: new Date(),
      exists: true
    };
  }

  async getCredentialDetails(credentialHash: string) {
    logger.info(`Mock: Getting credential details: ${credentialHash}`);
    return {
      credentialHash,
      holder: '0x1234567890123456789012345678901234567890',
      issuer: '0x0987654321098765432109876543210987654321',
      metadata: { test: 'data' },
      issuedAt: new Date(),
      isValid: true,
      exists: true
    };
  }

  async getAuthorizedIssuers(): Promise<string[]> {
    return ['0x1234567890123456789012345678901234567890'];
  }

  async isIssuerAuthorized(address: string): Promise<boolean> {
    return true;
  }

  async getTotalCredentialsCount(): Promise<number> {
    return 42;
  }

  async getHolderCredentials(holderAddress: string): Promise<string[]> {
    return ['0xabcdef1234567890'];
  }

  async getIssuerCredentials(issuerAddress: string): Promise<string[]> {
    return ['0xabcdef1234567890'];
  }

  async isContractPaused(): Promise<boolean> {
    return false;
  }

  async hasAdminRole(address: string): Promise<boolean> {
    // In mock mode, only the configured admin wallet has admin role
    const isAdmin = address.toLowerCase() === config.ADMIN_WALLET.toLowerCase();
    logger.info(`Mock: Admin role check for ${address}: ${isAdmin}`);
    return isAdmin;
  }

  generateCredentialHash(metadata: any): string {
    return '0xabcdef1234567890abcdef1234567890abcdef1234567890abcdef1234567890';
  }

  async getNetworkInfo() {
    return {
      chainId: 80002,
      name: 'polygon-amoy',
      blockNumber: 12345678,
      contractAddress: '0xA1B7563567dF04ee5AE830ed9e3892d274a3EbA8'
    };
  }
}

// Export singleton instance
export const blockchainService = new BlockchainService();