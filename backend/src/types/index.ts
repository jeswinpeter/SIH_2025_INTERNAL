import { Request } from 'express';

// Express Request Extensions
export interface AuthenticatedRequest extends Request {
  user?: User;
}

// User Types
export interface User {
  id: string;
  walletAddress: string;
  email?: string;
  userType: UserType;
  profile?: UserProfile;
  createdAt: Date;
  updatedAt: Date;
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
}

export enum UserType {
  STUDENT = 'STUDENT',
  ISSUER = 'ISSUER',
  ADMIN = 'ADMIN'
}

// Credential Types
export interface IssueCredentialData {
  studentWalletAddress: string;
  credentialType: string;
  institutionName: string;
  courseName: string;
  dateIssued: string;
  expirationDate?: string;
  metadata?: CredentialMetadata;
}

export interface VerifyCredentialRequest {
  credentialId: string;
  credentialHash: string;
  verifierInfo?: string;
}

export interface CredentialSearchFilters {
  userId?: string;
  credentialType?: string;
  institution?: string;
  status?: string;
  dateFrom?: string;
  dateTo?: string;
  page?: number;
  limit?: number;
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

export interface InstitutionCreateData {
  walletAddress: string;
  name: string;
  email: string;
  website?: string;
  description?: string;
  address?: string;
  contactPerson: string;
  isAuthorized: boolean;
  createdAt: Date;
}

export interface InstitutionUpdateData {
  name?: string;
  email?: string;
  website?: string;
  description?: string;
  address?: string;
  contactPerson?: string;
  logo?: string;
  verificationStatus?: string;
  verificationNotes?: string;
  reviewedAt?: Date;
  authorizationRequestedAt?: Date;
  authorizedAt?: Date;
  updatedAt?: Date;
}

export interface InstitutionAnalytics {
  totalCredentialsIssued: number;
  credentialsByType: Record<string, number>;
  recentIssuances: number;
  studentsServed: number;
}

export enum VerificationStatus {
  PENDING = 'pending',
  APPROVED = 'approved',
  REJECTED = 'rejected'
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
  updatedAt: Date;
}

export interface CredentialMetadata {
  // Course information
  course?: string;
  institution?: string;
  studentName?: string;
  completionDate?: string;
  certificateId?: string;
  
  // Academic details
  grade?: string;
  gpa?: number;
  credits?: number;
  skills?: string[];
  
  // Additional information
  description?: string;
  courseDescription?: string;
  instructorName?: string;
  imageUrl?: string;
  
  // Flexible metadata
  [key: string]: any;
}

// Verification Types
export interface Verification {
  id: string;
  credentialHash: string;
  verifierAddress?: string;
  verifierIp?: string;
  verificationResult: VerificationResult;
  verifiedAt: Date;
}

export interface VerificationResult {
  isValid: boolean;
  holder: string;
  issuer: string;
  metadata: CredentialMetadata;
  issuedAt: Date;
  isRevoked: boolean;
}

// Authentication Types
export interface AuthRequest extends Request {
  user?: {
    id: string;
    walletAddress: string;
    userType: UserType;
  };
}

export interface JWTPayload {
  userId: string;
  walletAddress: string;
  userType: UserType;
  iat?: number;
  exp?: number;
}

export interface LoginRequest {
  walletAddress: string;
  signature: string;
  message: string;
  timestamp: number;
}

// API Response Types
export interface ApiResponse<T = any> {
  success: boolean;
  message: string;
  data?: T;
  error?: string;
  pagination?: PaginationInfo;
}

export interface PaginationInfo {
  page: number;
  limit: number;
  total: number;
  totalPages: number;
  hasNext: boolean;
  hasPrev: boolean;
}

export interface PaginationQuery {
  page?: number;
  limit?: number;
  sortBy?: string;
  sortOrder?: 'asc' | 'desc';
  search?: string;
}

// Blockchain Types
export interface BlockchainCredential {
  credentialHash: string;
  holder: string;
  issuer: string;
  metadata: string;
  issuedAt: bigint;
  isValid: boolean;
  exists: boolean;
}

export interface ContractEventLog {
  transactionHash: string;
  blockNumber: number;
  event: string;
  args: any[];
  timestamp: Date;
}

// Email Types
export interface EmailTemplate {
  to: string;
  subject: string;
  template: string;
  data: Record<string, any>;
}

// File Upload Types
export interface UploadedFile {
  fieldname: string;
  originalname: string;
  encoding: string;
  mimetype: string;
  destination: string;
  filename: string;
  path: string;
  size: number;
}

// Statistics Types
export interface DashboardStats {
  totalCredentials: number;
  totalIssuers: number;
  totalStudents: number;
  totalVerifications: number;
  recentActivity: ActivityLog[];
}

export interface ActivityLog {
  id: string;
  type: ActivityType;
  description: string;
  userId?: string;
  metadata?: Record<string, any>;
  createdAt: Date;
}

export enum ActivityType {
  CREDENTIAL_ISSUED = 'credential_issued',
  CREDENTIAL_VERIFIED = 'credential_verified',
  CREDENTIAL_REVOKED = 'credential_revoked',
  ISSUER_REGISTERED = 'issuer_registered',
  USER_REGISTERED = 'user_registered'
}

// Error Types
export interface AppError extends Error {
  statusCode: number;
  isOperational: boolean;
}

export interface ValidationError {
  field: string;
  message: string;
  value?: any;
}