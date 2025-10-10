import apiService from './api.service';
import { Institution, InstitutionAnalytics, ApiResponse } from '../types';

class InstitutionService {
  // Register institution
  async registerInstitution(institutionData: {
    name: string;
    email: string;
    website?: string;
    description?: string;
    address?: string;
    contactPerson: string;
  }): Promise<Institution> {
    try {
      const response: ApiResponse<Institution> = await apiService.post(
        '/institutions/register',
        institutionData
      );

      if (!response.success || !response.data) {
        throw new Error(response.message || 'Failed to register institution');
      }

      return response.data;
    } catch (error) {
      console.error('Register institution error:', error);
      throw error;
    }
  }

  // Get institution profile
  async getProfile(): Promise<Institution> {
    try {
      const response: ApiResponse<Institution> = await apiService.get(
        '/institutions/profile'
      );

      if (!response.success || !response.data) {
        throw new Error(response.message || 'Failed to get institution profile');
      }

      return response.data;
    } catch (error) {
      console.error('Get institution profile error:', error);
      throw error;
    }
  }

  // Update institution profile
  async updateProfile(updateData: Partial<Institution>): Promise<Institution> {
    try {
      const response: ApiResponse<Institution> = await apiService.put(
        '/institutions/profile',
        updateData
      );

      if (!response.success || !response.data) {
        throw new Error(response.message || 'Failed to update institution profile');
      }

      return response.data;
    } catch (error) {
      console.error('Update institution profile error:', error);
      throw error;
    }
  }

  // Request authorization
  async requestAuthorization(): Promise<void> {
    try {
      const response: ApiResponse = await apiService.post(
        '/institutions/request-authorization'
      );

      if (!response.success) {
        throw new Error(response.message || 'Failed to request authorization');
      }
    } catch (error) {
      console.error('Request authorization error:', error);
      throw error;
    }
  }

  // Get authorization status
  async getAuthorizationStatus(): Promise<{
    isAuthorized: boolean;
    blockchainAuthorized: boolean;
    authorizationRequestedAt?: Date;
    authorizedAt?: Date;
  }> {
    try {
      const response: any = await apiService.get(
        '/institutions/authorization-status'
      );

      if (!response.success || !response.data) {
        throw new Error(response.message || 'Failed to get authorization status');
      }

      return response.data;
    } catch (error) {
      console.error('Get authorization status error:', error);
      throw error;
    }
  }

  // Get issued credentials
  async getIssuedCredentials(filters: {
    page?: number;
    limit?: number;
    credentialType?: string;
  } = {}): Promise<{
    credentials: any[];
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
        `/institutions/credentials/issued?${queryParams.toString()}`
      );

      if (!response.success || !response.data) {
        throw new Error(response.message || 'Failed to get issued credentials');
      }

      return response.data;
    } catch (error) {
      console.error('Get issued credentials error:', error);
      throw error;
    }
  }

  // Get institution analytics
  async getAnalytics(): Promise<InstitutionAnalytics> {
    try {
      const response: ApiResponse<InstitutionAnalytics> = await apiService.get(
        '/institutions/analytics'
      );

      if (!response.success || !response.data) {
        throw new Error(response.message || 'Failed to get institution analytics');
      }

      return response.data;
    } catch (error) {
      console.error('Get institution analytics error:', error);
      throw error;
    }
  }
}

const institutionService = new InstitutionService();
export default institutionService;