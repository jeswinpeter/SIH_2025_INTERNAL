import apiService from './api.service';
import testingService from './testing.service';
import { ApiResponse } from '../types';

interface AdminStats {
  totalInstitutions: number;
  pendingVerifications: number;
  approvedInstitutions: number;
  rejectedApplications: number;
  totalCredentialsIssued: number;
  activeUsers: number;
}

interface InstitutionListItem {
  id: string;
  name: string;
  email: string;
  contactPerson: string;
  walletAddress: string;
  verificationStatus: string;
  isAuthorized: boolean;
  submittedAt: string;
  documentsCount?: number;
}

interface InstitutionDetails extends InstitutionListItem {
  website?: string;
  description?: string;
  address?: string;
  accreditationBody?: string;
  accreditationNumber?: string;
  registrationNumber?: string;
  taxId?: string;
  documents: Array<{
    id: string;
    type: string;
    name: string;
    url: string;
    uploadedAt: string;
    status: 'pending' | 'approved' | 'rejected';
    rejectionReason?: string;
  }>;
  verificationNotes?: string;
}

interface DocumentReviewRequest {
  documentId: string;
  status: 'approved' | 'rejected';
  rejectionReason?: string;
}

interface InstitutionAuthorizationRequest {
  institutionId: string;
  action: 'authorize' | 'revoke';
  notes?: string;
}

class AdminService {
  // Check if we should use testing mode
  private isTestingMode(): boolean {
    return localStorage.getItem('use_testing_mode') === 'true';
  }

  // Get dashboard statistics
  async getDashboardStats(): Promise<AdminStats> {
    // Use testing mode if enabled
    if (this.isTestingMode()) {
      console.log('📊 Admin Dashboard Stats - Using testing mode');
      const stats = testingService.getSamplePlatformStats();
      return {
        totalInstitutions: stats.platform.totalInstitutions,
        pendingVerifications: 8,
        approvedInstitutions: stats.platform.authorizedInstitutions,
        rejectedApplications: 3,
        totalCredentialsIssued: stats.platform.totalCredentials,
        activeUsers: stats.platform.activeUsers
      };
    }

    try {
      const response: ApiResponse<AdminStats> = await apiService.get('/admin/dashboard-stats');
      
      if (!response.success || !response.data) {
        throw new Error(response.message || 'Failed to get dashboard stats');
      }
      
      return response.data;
    } catch (error) {
      console.error('Get dashboard stats error:', error);
      
      // Fallback to testing mode on error
      console.log('📊 Admin Dashboard Stats - Falling back to testing mode due to error');
      const stats = testingService.getSamplePlatformStats();
      return {
        totalInstitutions: stats.platform.totalInstitutions,
        pendingVerifications: 8,
        approvedInstitutions: stats.platform.authorizedInstitutions,
        rejectedApplications: 3,
        totalCredentialsIssued: stats.platform.totalCredentials,
        activeUsers: stats.platform.activeUsers
      };
    }
  }

  // Get all institutions with filtering
  async getInstitutions(filters: {
    page?: number;
    limit?: number;
    status?: string;
    isAuthorized?: boolean;
    search?: string;
  } = {}): Promise<{
    institutions: InstitutionListItem[];
    total: number;
    page: number;
    totalPages: number;
  }> {
    // Use testing mode if enabled
    if (this.isTestingMode()) {
      console.log('🏛️ Admin Institutions - Using testing mode');
      return testingService.getSampleInstitutionsForAdmin(filters);
    }

    try {
      const queryParams = new URLSearchParams();
      
      if (filters.page) queryParams.append('page', filters.page.toString());
      if (filters.limit) queryParams.append('limit', filters.limit.toString());
      if (filters.status) queryParams.append('status', filters.status);
      if (filters.isAuthorized !== undefined) queryParams.append('isAuthorized', filters.isAuthorized.toString());
      if (filters.search) queryParams.append('search', filters.search);

      const response: ApiResponse<any> = await apiService.get(`/admin/institutions?${queryParams.toString()}`);
      
      if (!response.success || !response.data) {
        throw new Error(response.message || 'Failed to get institutions');
      }
      
      return response.data;
    } catch (error) {
      console.error('Get institutions error:', error);
      
      // Fallback to testing mode on error
      console.log('🏛️ Admin Institutions - Falling back to testing mode due to error');
      return testingService.getSampleInstitutionsForAdmin(filters);
    }
  }

  // Get pending institutions for dashboard
  async getPendingInstitutions(): Promise<InstitutionListItem[]> {
    try {
      const response = await this.getInstitutions({
        status: 'pending',
        limit: 10
      });
      
      return response.institutions;
    } catch (error) {
      console.error('Get pending institutions error:', error);
      
      // Return testing mode data as fallback
      const fallbackResponse = testingService.getSampleInstitutionsForAdmin({
        status: 'pending',
        limit: 10
      });
      return fallbackResponse.institutions;
    }
  }

  // Get institution details
  async getInstitutionDetails(institutionId: string): Promise<InstitutionDetails> {
    try {
      const response: ApiResponse<InstitutionDetails> = await apiService.get(`/admin/institutions/${institutionId}`);
      
      if (!response.success || !response.data) {
        throw new Error(response.message || 'Failed to get institution details');
      }
      
      return response.data;
    } catch (error) {
      console.error('Get institution details error:', error);
      throw error;
    }
  }

  // Review document
  async reviewDocument(request: DocumentReviewRequest): Promise<void> {
    try {
      const response: ApiResponse = await apiService.post('/admin/documents/review', request);
      
      if (!response.success) {
        throw new Error(response.message || 'Failed to review document');
      }
    } catch (error) {
      console.error('Review document error:', error);
      throw error;
    }
  }

  // Update institution verification status
  async updateVerificationStatus(institutionId: string, status: string, notes?: string): Promise<void> {
    try {
      const response: ApiResponse = await apiService.post(`/admin/institutions/${institutionId}/verification-status`, {
        status,
        notes
      });
      
      if (!response.success) {
        throw new Error(response.message || 'Failed to update verification status');
      }
    } catch (error) {
      console.error('Update verification status error:', error);
      throw error;
    }
  }

  // Authorize or revoke institution
  async manageInstitutionAuthorization(request: InstitutionAuthorizationRequest): Promise<void> {
    try {
      const endpoint = request.action === 'authorize' 
        ? '/admin/institutions/authorize' 
        : '/admin/institutions/revoke';
        
      const response: ApiResponse = await apiService.post(endpoint, {
        institutionId: request.institutionId,
        notes: request.notes
      });
      
      if (!response.success) {
        throw new Error(response.message || `Failed to ${request.action} institution`);
      }
    } catch (error) {
      console.error(`${request.action} institution error:`, error);
      throw error;
    }
  }

  // Get platform analytics
  async getPlatformAnalytics(): Promise<{
    credentialsIssued: Array<{ date: string; count: number }>;
    institutionRegistrations: Array<{ date: string; count: number }>;
    userActivity: Array<{ date: string; activeUsers: number }>;
    topInstitutions: Array<{ name: string; credentialsIssued: number }>;
  }> {
    try {
      const response: ApiResponse<any> = await apiService.get('/admin/analytics');
      
      if (!response.success || !response.data) {
        throw new Error(response.message || 'Failed to get platform analytics');
      }
      
      return response.data;
    } catch (error) {
      console.error('Get platform analytics error:', error);
      throw error;
    }
  }

  // Get users list
  async getUsers(filters: {
    page?: number;
    limit?: number;
    userType?: string;
    search?: string;
    isActive?: boolean;
  } = {}): Promise<{
    users: Array<{
      id: string;
      walletAddress: string;
      email?: string;
      userType: string;
      isActive: boolean;
      lastLoginAt?: string;
      createdAt: string;
      profile?: any;
      institution?: any;
      credentialsCount: number;
    }>;
    pagination: {
      page: number;
      limit: number;
      total: number;
      totalPages: number;
    };
  }> {
    try {
      const queryParams = new URLSearchParams();
      
      if (filters.page) queryParams.append('page', filters.page.toString());
      if (filters.limit) queryParams.append('limit', filters.limit.toString());
      if (filters.userType) queryParams.append('userType', filters.userType);
      if (filters.search) queryParams.append('search', filters.search);
      if (filters.isActive !== undefined) queryParams.append('isActive', filters.isActive.toString());

      const response: ApiResponse<any> = await apiService.get(`/admin/users?${queryParams.toString()}`);
      
      if (!response.success || !response.data) {
        throw new Error(response.message || 'Failed to get users');
      }
      
      return response.data;
    } catch (error) {
      console.error('Get users error:', error);
      throw error;
    }
  }

  // Admin Management Methods
  async getAdmins(): Promise<{
    admins: Array<{
      id: string;
      walletAddress: string;
      email?: string;
      isActive: boolean;
      lastLoginAt?: string;
      createdAt: string;
      profile?: any;
      credentialsCount: number;
      isMainAdmin: boolean;
    }>;
  }> {
    try {
      const response: ApiResponse<any> = await apiService.get('/admin/admins');
      
      if (!response.success || !response.data) {
        throw new Error(response.message || 'Failed to get admins');
      }
      
      return response.data;
    } catch (error) {
      console.error('Get admins error:', error);
      throw error;
    }
  }

  async addAdmin(walletAddress: string): Promise<void> {
    try {
      const response: ApiResponse<any> = await apiService.post('/admin/admins/add', {
        walletAddress
      });
      
      if (!response.success) {
        throw new Error(response.message || 'Failed to add admin');
      }
    } catch (error) {
      console.error('Add admin error:', error);
      throw error;
    }
  }

  async removeAdmin(walletAddress: string): Promise<void> {
    try {
      const response: ApiResponse<any> = await apiService.post('/admin/admins/remove', {
        walletAddress
      });
      
      if (!response.success) {
        throw new Error(response.message || 'Failed to remove admin');
      }
    } catch (error) {
      console.error('Remove admin error:', error);
      throw error;
    }
  }

  // Enhanced Platform Statistics
  async getPlatformStats(): Promise<{
    platform: {
      totalUsers: number;
      totalInstitutions: number;
      authorizedInstitutions: number;
      totalCredentials: number;
      activeUsers: number;
      recentLogins: number;
    };
    userTypes: Record<string, number>;
    growth: {
      users: Array<{ month: string; count: number }>;
      institutions: Array<{ month: string; count: number }>;
    };
    blockchain: {
      totalCredentials: number;
      authorizedIssuers: number;
      contractStatus: string;
    };
  }> {
    try {
      const response: ApiResponse<any> = await apiService.get('/admin/stats');
      
      if (!response.success || !response.data) {
        throw new Error(response.message || 'Failed to get platform stats');
      }
      
      return response.data;
    } catch (error) {
      console.error('Get platform stats error:', error);
      throw error;
    }
  }
}

const adminService = new AdminService();
export default adminService;