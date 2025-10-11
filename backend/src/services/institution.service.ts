import { PrismaClient } from '@prisma/client';
import { 
  Institution, 
  InstitutionCreateData, 
  InstitutionUpdateData, 
  InstitutionAnalytics 
} from '../types';
import logger from '../config/logger';

export class InstitutionService {
  private prisma: PrismaClient;

  constructor() {
    this.prisma = new PrismaClient();
  }

  /**
   * Create a new institution
   */
  async createInstitution(data: InstitutionCreateData): Promise<Institution> {
    try {
      // First, ensure the user exists and update their type to ISSUER
      const user = await this.prisma.user.upsert({
        where: { walletAddress: data.walletAddress },
        create: {
          walletAddress: data.walletAddress,
          email: data.email,
          userType: 'ISSUER'
        },
        update: {
          userType: 'ISSUER',
          email: data.email
        }
      });

      // Create institution
      const institution = await this.prisma.institution.create({
        data: {
          userId: user.id,
          name: data.name,
          email: data.email,
          website: data.website,
          description: data.description,
          address: data.address,
          contactPerson: data.contactPerson,
          isAuthorized: data.isAuthorized
        }
      });

      return this.mapToInstitution(institution, user.walletAddress);
    } catch (error) {
      logger.error('Error creating institution:', error);
      throw new Error('Failed to create institution');
    }
  }

  /**
   * Get institution by wallet address
   */
  async getInstitutionByWallet(walletAddress: string): Promise<Institution | null> {
    try {
      const user = await this.prisma.user.findUnique({
        where: { walletAddress },
        include: { institution: true }
      });

      if (!user?.institution) {
        return null;
      }

      return this.mapToInstitution(user.institution, walletAddress);
    } catch (error) {
      logger.error('Error fetching institution by wallet:', error);
      return null;
    }
  }

  /**
   * Update institution
   */
  async updateInstitution(
    walletAddress: string, 
    updates: InstitutionUpdateData
  ): Promise<Institution | null> {
    try {
      const user = await this.prisma.user.findUnique({
        where: { walletAddress },
        include: { institution: true }
      });

      if (!user?.institution) {
        return null;
      }

      const institution = await this.prisma.institution.update({
        where: { id: user.institution.id },
        data: {
          ...updates,
          updatedAt: new Date()
        }
      });

      return this.mapToInstitution(institution, walletAddress);
    } catch (error) {
      logger.error('Error updating institution:', error);
      throw new Error('Failed to update institution');
    }
  }

  /**
   * Get credentials issued by institution
   */
  async getIssuedCredentials(
    walletAddress: string,
    filters: {
      page?: number;
      limit?: number;
      credentialType?: string;
    } = {}
  ) {
    try {
      const { page = 1, limit = 10, credentialType } = filters;
      const skip = (page - 1) * limit;

      const whereClause: any = {
        issuerAddress: walletAddress
      };

      if (credentialType) {
        whereClause.metadata = {
          contains: `"credentialType":"${credentialType}"`
        };
      }

      const [credentials, total] = await Promise.all([
        this.prisma.credential.findMany({
          where: whereClause,
          skip,
          take: limit,
          orderBy: { createdAt: 'desc' }
        }),
        this.prisma.credential.count({
          where: whereClause
        })
      ]);

      return {
        credentials: credentials.map(cred => ({
          ...cred,
          metadata: JSON.parse(cred.metadata)
        })),
        pagination: {
          page,
          limit,
          total,
          totalPages: Math.ceil(total / limit)
        }
      };
    } catch (error) {
      logger.error('Error fetching issued credentials:', error);
      throw new Error('Failed to fetch issued credentials');
    }
  }

  /**
   * Get institution analytics
   */
  async getInstitutionAnalytics(walletAddress: string): Promise<InstitutionAnalytics> {
    try {
      // Get total credentials issued
      const totalCredentialsIssued = await this.prisma.credential.count({
        where: { 
          issuerAddress: walletAddress,
          isRevoked: false
        }
      });

      // Get credentials by type
      const credentials = await this.prisma.credential.findMany({
        where: { 
          issuerAddress: walletAddress,
          isRevoked: false
        },
        select: { metadata: true }
      });

      const credentialsByType: Record<string, number> = {};
      credentials.forEach(cred => {
        try {
          const metadata = JSON.parse(cred.metadata);
          const type = metadata.credentialType || 'Unknown';
          credentialsByType[type] = (credentialsByType[type] || 0) + 1;
        } catch (e) {
          // Skip invalid metadata
        }
      });

      // Get recent issuances (last 30 days)
      const thirtyDaysAgo = new Date();
      thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);

      const recentIssuances = await this.prisma.credential.count({
        where: {
          issuerAddress: walletAddress,
          isRevoked: false,
          createdAt: {
            gte: thirtyDaysAgo
          }
        }
      });

      // Get unique students served
      const uniqueHolders = await this.prisma.credential.findMany({
        where: {
          issuerAddress: walletAddress,
          isRevoked: false
        },
        select: { holderAddress: true },
        distinct: ['holderAddress']
      });

      const studentsServed = uniqueHolders.length;

      return {
        totalCredentialsIssued,
        credentialsByType,
        recentIssuances,
        studentsServed
      };
    } catch (error) {
      logger.error('Error fetching institution analytics:', error);
      throw new Error('Failed to fetch institution analytics');
    }
  }

  /**
   * Get all institutions (admin function)
   */
  async getAllInstitutions(filters: {
    page?: number;
    limit?: number;
    isAuthorized?: boolean;
  } = {}) {
    try {
      const { page = 1, limit = 10, isAuthorized } = filters;
      const skip = (page - 1) * limit;

      const whereClause: any = {};
      if (isAuthorized !== undefined) {
        whereClause.isAuthorized = isAuthorized;
      }

      const [institutions, total] = await Promise.all([
        this.prisma.institution.findMany({
          where: whereClause,
          include: { user: true },
          skip,
          take: limit,
          orderBy: { createdAt: 'desc' }
        }),
        this.prisma.institution.count({
          where: whereClause
        })
      ]);

      return {
        institutions: institutions.map(inst => 
          this.mapToInstitution(inst, inst.user.walletAddress)
        ),
        pagination: {
          page,
          limit,
          total,
          totalPages: Math.ceil(total / limit)
        }
      };
    } catch (error) {
      logger.error('Error fetching institutions:', error);
      throw new Error('Failed to fetch institutions');
    }
  }

  /**
   * Authorize institution (admin function)
   */
  async authorizeInstitution(walletAddress: string): Promise<Institution | null> {
    try {
      const user = await this.prisma.user.findUnique({
        where: { walletAddress },
        include: { institution: true }
      });

      if (!user?.institution) {
        return null;
      }

      const institution = await this.prisma.institution.update({
        where: { id: user.institution.id },
        data: {
          isAuthorized: true,
          authorizedAt: new Date(),
          updatedAt: new Date()
        }
      });

      return this.mapToInstitution(institution, walletAddress);
    } catch (error) {
      logger.error('Error authorizing institution:', error);
      throw new Error('Failed to authorize institution');
    }
  }

  /**
   * Revoke institution authorization (admin function)
   */
  async revokeInstitutionAuthorization(walletAddress: string): Promise<Institution | null> {
    try {
      const user = await this.prisma.user.findUnique({
        where: { walletAddress },
        include: { institution: true }
      });

      if (!user?.institution) {
        return null;
      }

      const institution = await this.prisma.institution.update({
        where: { id: user.institution.id },
        data: {
          isAuthorized: false,
          authorizedAt: null,
          updatedAt: new Date()
        }
      });

      return this.mapToInstitution(institution, walletAddress);
    } catch (error) {
      logger.error('Error revoking institution authorization:', error);
      throw new Error('Failed to revoke institution authorization');
    }
  }

  /**
   * Map database institution to interface
   */
  private mapToInstitution(dbInstitution: any, walletAddress: string): Institution {
    return {
      id: dbInstitution.id,
      walletAddress,
      name: dbInstitution.name,
      email: dbInstitution.email,
      website: dbInstitution.website,
      description: dbInstitution.description,
      address: dbInstitution.address,
      contactPerson: dbInstitution.contactPerson,
      logo: dbInstitution.logo,
      isAuthorized: dbInstitution.isAuthorized,
      authorizationRequestedAt: dbInstitution.authorizationRequestedAt,
      authorizedAt: dbInstitution.authorizedAt,
      createdAt: dbInstitution.createdAt,
      updatedAt: dbInstitution.updatedAt
    };
  }

  /**
   * Create institution with verification data
   */
  async createInstitutionWithVerification(data: InstitutionCreateData & {
    accreditationBody?: string;
    accreditationNumber?: string;
    registrationNumber?: string;
    taxId?: string;
    verificationStatus?: string;
  }): Promise<Institution> {
    try {
      // First, ensure the user exists and update their type to ISSUER
      const user = await this.prisma.user.upsert({
        where: { walletAddress: data.walletAddress },
        create: {
          walletAddress: data.walletAddress,
          email: data.email,
          userType: 'ISSUER'
        },
        update: {
          userType: 'ISSUER',
          email: data.email
        }
      });

      // Create institution with verification fields
      const institution = await this.prisma.institution.create({
        data: {
          userId: user.id,
          name: data.name,
          email: data.email,
          website: data.website,
          description: data.description,
          address: data.address,
          contactPerson: data.contactPerson,
          isAuthorized: data.isAuthorized || false,
          // Add verification fields if Prisma schema supports them
          // Note: These fields need to be added to the Prisma schema
          ...(data.accreditationBody && { accreditationBody: data.accreditationBody }),
          ...(data.accreditationNumber && { accreditationNumber: data.accreditationNumber }),
          ...(data.registrationNumber && { registrationNumber: data.registrationNumber }),
          ...(data.taxId && { taxId: data.taxId }),
          ...(data.verificationStatus && { verificationStatus: data.verificationStatus }),
        }
      });

      return this.mapToInstitution(institution, user.walletAddress);
    } catch (error) {
      logger.error('Error creating institution with verification:', error);
      throw error;
    }
  }

  /**
   * Get institution count with optional filters
   */
  async getInstitutionCount(filters: {
    verificationStatus?: string;
    isAuthorized?: boolean;
  } = {}): Promise<number> {
    try {
      const whereClause: any = {};
      
      if (filters.verificationStatus) {
        whereClause.verificationStatus = filters.verificationStatus;
      }
      
      if (filters.isAuthorized !== undefined) {
        whereClause.isAuthorized = filters.isAuthorized;
      }

      const count = await this.prisma.institution.count({
        where: whereClause
      });

      return count;
    } catch (error) {
      logger.error('Error getting institution count:', error);
      throw error;
    }
  }

  /**
   * Get institution by ID
   */
  async getInstitutionById(institutionId: string): Promise<Institution | null> {
    try {
      const institution = await this.prisma.institution.findUnique({
        where: { id: institutionId },
        include: {
          user: true
        }
      });

      if (!institution) {
        return null;
      }

      return this.mapToInstitution(institution, institution.user.walletAddress);
    } catch (error) {
      logger.error('Error getting institution by ID:', error);
      throw error;
    }
  }

  /**
   * Cleanup method
   */
  async disconnect() {
    await this.prisma.$disconnect();
  }
}

export const institutionService = new InstitutionService();