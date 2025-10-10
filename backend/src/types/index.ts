import { Request } from 'express';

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

// Institution Types
export interface Institution {
  id: string;
  userId: string;
  name: string;
  description?: string;
  website?: string;
  logo?: string;
  verificationStatus: VerificationStatus;
  isBlockchainRegistered: boolean;
  registrationDocuments?: string[];
  createdAt: Date;
  updatedAt: Date;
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
  course: string;
  institution: string;
  studentName: string;
  grade?: string;
  completionDate: string;
  certificateId: string;
  skills?: string[];
  description?: string;
  imageUrl?: string;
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