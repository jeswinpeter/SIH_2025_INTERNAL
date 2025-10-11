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
        return {
          credentials: sampleCredentials,
          pagination: {
            page: 1,
            limit: 10,
            total: sampleCredentials.length,
            totalPages: 1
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