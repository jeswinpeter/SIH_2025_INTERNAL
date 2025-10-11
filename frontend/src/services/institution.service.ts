import apiService from './api.service';
import { Institution, InstitutionAnalytics, ApiResponse } from '../types';
import testingService from './testing.service';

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
      // Check if we're in testing mode
      const isTestingMode = localStorage.getItem('testing_mode') === 'true';
      if (isTestingMode) {
        return testingService.getSampleInstitution();
      }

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
      // Check if we're in testing mode
      const isTestingMode = localStorage.getItem('testing_mode') === 'true';
      if (isTestingMode) {
        return {
          isAuthorized: true,
          blockchainAuthorized: true,
          authorizationRequestedAt: new Date('2023-01-15T10:00:00Z'),
          authorizedAt: new Date('2023-01-16T14:30:00Z')
        };
      }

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
      // Check if we're in testing mode
      const isTestingMode = localStorage.getItem('testing_mode') === 'true';
      if (isTestingMode) {
        return testingService.getSampleInstitutionAnalytics();
      }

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

  // Issue a new credential
  async issueCredential(credentialData: {
    holderAddress: string;
    metadata: any;
  }): Promise<any> {
    try {
      const response: any = await apiService.post('/credentials/issue', credentialData);
      
      if (!response.success) {
        throw new Error(response.message || 'Failed to issue credential');
      }
      
      return response.data;
    } catch (error) {
      console.error('Issue credential error:', error);
      throw error;
    }
  }

  // Register institution with verification
  async registerInstitutionWithVerification(data: {
    name: string;
    email: string;
    contactPerson: string;
    website?: string;
    description?: string;
    address?: string;
    logo?: string;
    accreditationBody: string;
    accreditationNumber: string;
    registrationNumber: string;
    taxId?: string;
  }): Promise<any> {
    try {
      const response: any = await apiService.post('/institutions/register-with-verification', data);
      
      if (!response.success) {
        throw new Error(response.message || 'Failed to register institution');
      }
      
      return response.data.institution;
    } catch (error) {
      console.error('Register institution with verification error:', error);
      throw error;
    }
  }

  // Upload verification documents
  async uploadVerificationDocuments(institutionId: string, documents: Array<{
    type: string;
    name: string;
    file: File;
  }>): Promise<any> {
    try {
      const formData = new FormData();
      
      documents.forEach((doc, index) => {
        formData.append(`documents[${index}][type]`, doc.type);
        formData.append(`documents[${index}][name]`, doc.name);
        formData.append(`documents[${index}][file]`, doc.file);
      });

      const response = await fetch(`${process.env.REACT_APP_API_URL}/institutions/${institutionId}/upload-documents`, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${localStorage.getItem('accessToken')}`,
        },
        body: formData,
      });

      const data = await response.json();
      
      if (!data.success) {
        throw new Error(data.message || 'Failed to upload documents');
      }
      
      return data;
    } catch (error) {
      console.error('Upload verification documents error:', error);
      throw error;
    }
  }

  // Get verification status
  async getVerificationStatus(): Promise<{
    status: string;
    documents: any[];
    submittedAt?: string;
    reviewedAt?: string;
    notes?: string;
  }> {
    try {
      const response: any = await apiService.get('/institutions/verification-status');
      
      if (!response.success) {
        throw new Error(response.message || 'Failed to get verification status');
      }
      
      return response.data;
    } catch (error) {
      console.error('Get verification status error:', error);
      throw error;
    }
  }
}

const institutionService = new InstitutionService();
export default institutionService;