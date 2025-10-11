import apiService from './api.service';
import { Credential, ApiResponse } from '../types';
import testingService from './testing.service';

class CredentialService {
  // Issue a new credential (issuer only)
  async issueCredential(credentialData: {
    holderAddress: string;
    metadata: any;
  }): Promise<Credential> {
    try {
      const response: ApiResponse<Credential> = await apiService.post(
        '/credentials/issue',
        credentialData
      );

      if (!response.success || !response.data) {
        throw new Error(response.message || 'Failed to issue credential');
      }

      return response.data;
    } catch (error) {
      console.error('Issue credential error:', error);
      throw error;
    }
  }

  // Get user's credentials
  async getUserCredentials(walletAddress?: string, page = 1, limit = 10): Promise<{
    credentials: Credential[];
    pagination: any;
  }> {
    try {
      // Check if we're in testing mode
      const isTestingMode = localStorage.getItem('testing_mode') === 'true';
      if (isTestingMode) {
        const sampleCredentials = testingService.getSampleCredentials();
        
        // Get dynamically generated test credentials from localStorage
        const testCredentials = JSON.parse(localStorage.getItem('test_credentials') || '[]');
        
        // Get the current user's wallet address from localStorage
        const userData = JSON.parse(localStorage.getItem('user_data') || '{}');
        const currentUserWallet = userData.walletAddress;
        
        // Filter test credentials for current user only
        const userTestCredentials = testCredentials.filter((cred: any) => 
          cred.holderAddress && currentUserWallet && 
          cred.holderAddress.toLowerCase() === currentUserWallet.toLowerCase()
        );
        
        // Convert test credentials to the same format as sample credentials
        const formattedTestCredentials = userTestCredentials.map((cred: any, index: number) => ({
          id: `test-cred-${Date.now()}-${index}`,
          holderAddress: cred.holderAddress,
          issuerAddress: '0x1234567890123456789012345678901234567890', // Sample institution address
          metadata: cred.metadata,
          blockchainTxHash: `0x${Math.random().toString(16).substring(2, 42)}`, // Mock hash
          isRevoked: false,
          createdAt: new Date(),
          issuer: {
            id: 'inst_001',
            name: cred.metadata.institution || 'Sample University',
            logo: 'https://example.com/logo.png'
          }
        }));
        
        // For the student dashboard, only show credentials for the current user
        // Sample credentials are already filtered in testingService.getSampleCredentials()
        let allCredentials = [];
        if (currentUserWallet) {
          // Filter sample credentials for current user
          const userSampleCredentials = sampleCredentials.filter((cred: any) => 
            cred.holderAddress && 
            cred.holderAddress.toLowerCase() === currentUserWallet.toLowerCase()
          );
          allCredentials = [...userSampleCredentials, ...formattedTestCredentials];
        } else {
          // If no current user, show all (for admin/institution view)
          allCredentials = [...sampleCredentials, ...formattedTestCredentials];
        }
        
        return {
          credentials: allCredentials,
          pagination: {
            page: 1,
            limit: 10,
            total: allCredentials.length,
            totalPages: Math.ceil(allCredentials.length / 10)
          }
        };
      }

      // Use the /my endpoint which requires authentication
      const url = `/credentials/my?page=${page}&limit=${limit}`;

      const response: any = await apiService.get(url);

      if (!response.success) {
        throw new Error(response.message || 'Failed to get credentials');
      }

      return response.data;
    } catch (error) {
      console.error('Get user credentials error:', error);
      throw error;
    }
  }

  // Verify a credential
  async verifyCredential(credentialHash: string): Promise<{
    isValid: boolean;
    credential?: any;
    blockchain?: any;
  }> {
    try {
      // Check if we're in testing mode
      const isTestingMode = localStorage.getItem('testing_mode') === 'true';
      if (isTestingMode) {
        // Get all available credentials in testing mode
        const sampleCredentials = testingService.getSampleCredentials();
        const testCredentials = JSON.parse(localStorage.getItem('test_credentials') || '[]');
        
        // Convert test credentials to the same format as sample credentials
        const formattedTestCredentials = testCredentials.map((cred: any, index: number) => ({
          id: `test-cred-${Date.now()}-${index}`,
          holderAddress: cred.holderAddress,
          issuerAddress: '0x1234567890123456789012345678901234567890',
          metadata: cred.metadata,
          blockchainTxHash: `0x${Math.random().toString(16).substring(2, 42)}`,
          isRevoked: false,
          createdAt: new Date(),
          issuer: {
            id: 'inst_001',
            name: cred.metadata.institution || 'Sample University',
            logo: 'https://example.com/logo.png'
          }
        }));
        
        const allCredentials = [...sampleCredentials, ...formattedTestCredentials];
        
        // Try to find a credential that matches the hash
        // In testing mode, we'll accept the credential ID, transaction hash, or a partial match
        const matchedCredential = allCredentials.find(cred => 
          cred.id === credentialHash ||
          cred.blockchainTxHash === credentialHash ||
          cred.blockchainTxHash?.toLowerCase().includes(credentialHash.toLowerCase()) ||
          cred.id.toLowerCase().includes(credentialHash.toLowerCase())
        );
        
        if (matchedCredential) {
          return {
            isValid: true,
            credential: matchedCredential,
            blockchain: {
              transactionHash: matchedCredential.blockchainTxHash,
              blockNumber: Math.floor(Math.random() * 1000000) + 18000000,
              gasUsed: '85000',
              status: 'confirmed',
              timestamp: matchedCredential.createdAt
            }
          };
        } else {
          return {
            isValid: false,
            credential: null,
            blockchain: null
          };
        }
      }

      const response: any = await apiService.post('/credentials/verify', {
        credentialHash,
      });

      if (!response.success) {
        throw new Error(response.message || 'Failed to verify credential');
      }

      return response.data;
    } catch (error) {
      console.error('Verify credential error:', error);
      throw error;
    }
  }

  // Search credentials
  async searchCredentials(filters: {
    credentialType?: string;
    institution?: string;
    page?: number;
    limit?: number;
  } = {}): Promise<{
    credentials: Credential[];
    pagination: any;
  }> {
    try {
      const queryParams = new URLSearchParams();
      
      Object.entries(filters).forEach(([key, value]) => {
        if (value !== undefined && value !== '') {
          queryParams.append(key, value.toString());
        }
      });

      const response: any = await apiService.get(
        `/credentials/search?${queryParams.toString()}`
      );

      if (!response.success) {
        throw new Error(response.message || 'Failed to search credentials');
      }

      return response.data;
    } catch (error) {
      console.error('Search credentials error:', error);
      throw error;
    }
  }

  // Revoke a credential (issuer only)
  async revokeCredential(credentialId: string): Promise<void> {
    try {
      const response: ApiResponse = await apiService.delete(
        `/credentials/${credentialId}/revoke`
      );

      if (!response.success) {
        throw new Error(response.message || 'Failed to revoke credential');
      }
    } catch (error) {
      console.error('Revoke credential error:', error);
      throw error;
    }
  }

  // Get credential by ID
  async getCredentialById(credentialId: string): Promise<Credential> {
    try {
      const response: ApiResponse<Credential> = await apiService.get(
        `/credentials/${credentialId}`
      );

      if (!response.success || !response.data) {
        throw new Error(response.message || 'Failed to get credential');
      }

      return response.data;
    } catch (error) {
      console.error('Get credential error:', error);
      throw error;
    }
  }
}

const credentialService = new CredentialService();
export default credentialService;