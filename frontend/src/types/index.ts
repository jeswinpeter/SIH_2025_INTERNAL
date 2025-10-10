// User Types
export interface User {
  id: string;
  walletAddress: string;
  email?: string;
  userType: 'STUDENT' | 'ISSUER' | 'ADMIN';
  isActive: boolean;
  lastLoginAt?: Date;
  createdAt: Date;
  profile?: UserProfile;
  institution?: Institution;
}

export interface UserProfile {
  id: string;
  userId: string;
  firstName?: string;
  lastName?: string;
  bio?: string;
  avatar?: string;
  website?: string;
  linkedin?: string;
  twitter?: string;
  isPublic: boolean;
  createdAt: Date;
  updatedAt: Date;
}

// Institution Types
export interface Institution {
  id: string;
  walletAddress: string;
  name: string;
  email: string;
  website?: string;
  description?: string;
  address?: string;
  contactPerson: string;
  logo?: string;
  isAuthorized: boolean;
  authorizationRequestedAt?: Date;
  authorizedAt?: Date;
  createdAt: Date;
  updatedAt?: Date;
}

// Credential Types
export interface Credential {
  id: string;
  credentialHash: string;
  holderAddress: string;
  issuerAddress: string;
  metadata: CredentialMetadata;
  blockchainTxHash?: string;
  isRevoked: boolean;
  createdAt: Date;
  updatedAt?: Date;
}

export interface CredentialMetadata {
  course?: string;
  institution?: string;
  studentName?: string;
  completionDate?: string;
  certificateId?: string;
  grade?: string;
  gpa?: number;
  credits?: number;
  skills?: string[];
  description?: string;
  courseDescription?: string;
  instructorName?: string;
  imageUrl?: string;
  credentialType?: string;
  [key: string]: any;
}

// Authentication Types
export interface AuthResponse {
  success: boolean;
  message: string;
  data?: {
    user: User;
    accessToken: string;
    refreshToken: string;
  };
}

export interface NonceResponse {
  success: boolean;
  message: string;
  data?: {
    message: string;
    timestamp: number;
  };
}

// API Response Types
export interface ApiResponse<T = any> {
  success: boolean;
  message: string;
  data?: T;
}

export interface PaginatedResponse<T> {
  success: boolean;
  data: {
    items: T[];
    pagination: {
      page: number;
      limit: number;
      total: number;
      totalPages: number;
      hasNext: boolean;
      hasPrev: boolean;
    };
  };
}

// Wallet Types
export interface WalletState {
  isConnected: boolean;
  address: string | null;
  chainId: number | null;
  isCorrectNetwork: boolean;
}

// Analytics Types
export interface InstitutionAnalytics {
  totalCredentialsIssued: number;
  credentialsByType: Record<string, number>;
  recentIssuances: number;
  studentsServed: number;
}

export interface PlatformStats {
  blockchain: {
    network: string;
    contract: string;
    totalCredentials: number;
    authorizedIssuers: number;
  };
  platform: {
    totalUsers: number;
    totalInstitutions: number;
    authorizedInstitutions: number;
    totalCredentials: number;
    activeCredentials: number;
    recentActivity: {
      newUsers: number;
      newCredentials: number;
    };
  };
}