import { PrismaClient } from '@prisma/client';
import logger from '../config/logger';

class DatabaseService {
  private prisma: PrismaClient;

  constructor() {
    this.prisma = new PrismaClient({
      log: ['warn', 'error'],
    });
  }

  async connect() {
    try {
      await this.prisma.$connect();
      logger.info('Database connected successfully');
    } catch (error) {
      logger.error('Database connection failed:', error);
      throw error;
    }
  }

  async disconnect() {
    await this.prisma.$disconnect();
    logger.info('Database disconnected');
  }

  // User operations
  async createUser(data: {
    walletAddress: string;
    email?: string;
    userType?: string;
  }) {
    return this.prisma.user.create({
      data: {
        walletAddress: data.walletAddress.toLowerCase(),
        email: data.email?.toLowerCase(),
        userType: data.userType || 'STUDENT',
      },
      include: {
        profile: true,
        institution: true,
      },
    });
  }

  async findUserByWallet(walletAddress: string) {
    return this.prisma.user.findUnique({
      where: { walletAddress: walletAddress.toLowerCase() },
      include: {
        profile: true,
        institution: true,
      },
    });
  }

  async findUserById(id: string) {
    return this.prisma.user.findUnique({
      where: { id },
      include: {
        profile: true,
        institution: true,
      },
    });
  }

  async updateUser(id: string, data: any) {
    return this.prisma.user.update({
      where: { id },
      data,
      include: {
        profile: true,
        institution: true,
      },
    });
  }

  async updateUserLastLogin(id: string) {
    return this.prisma.user.update({
      where: { id },
      data: { lastLoginAt: new Date() },
    });
  }

  // Profile operations
  async createOrUpdateProfile(userId: string, data: any) {
    return this.prisma.userProfile.upsert({
      where: { userId },
      update: data,
      create: { userId, ...data },
    });
  }

  // Institution operations (basic methods for compatibility)
  async createInstitution(data: {
    userId: string;
    name: string;
    email: string;
    contactPerson: string;
    description?: string;
    website?: string;
    logo?: string;
    address?: string;
  }) {
    return this.prisma.institution.create({
      data: {
        ...data,
        isAuthorized: false
      },
      include: {
        user: {
          include: {
            profile: true,
          },
        },
      },
    });
  }

  async findInstitutionByUserId(userId: string) {
    return this.prisma.institution.findUnique({
      where: { userId },
      include: {
        user: {
          include: {
            profile: true,
          },
        },
      },
    });
  }

  async updateInstitution(userId: string, data: any) {
    return this.prisma.institution.update({
      where: { userId },
      data,
      include: {
        user: {
          include: {
            profile: true,
          },
        },
      },
    });
  }

  async getPendingInstitutions() {
    return this.prisma.institution.findMany({
      where: { 
        isAuthorized: false,
        authorizationRequestedAt: { not: null }
      },
      include: {
        user: {
          include: {
            profile: true,
          },
        },
      },
      orderBy: { createdAt: 'desc' },
    });
  }

  async getAllInstitutions(page: number = 1, limit: number = 10) {
    const skip = (page - 1) * limit;
    
    const [institutions, total] = await Promise.all([
      this.prisma.institution.findMany({
        skip,
        take: limit,
        include: {
          user: {
            include: {
              profile: true,
            },
          },
        },
        orderBy: { createdAt: 'desc' },
      }),
      this.prisma.institution.count(),
    ]);

    return {
      institutions,
      pagination: {
        page,
        limit,
        total,
        totalPages: Math.ceil(total / limit),
        hasNext: page * limit < total,
        hasPrev: page > 1,
      },
    };
  }

  // Credential operations
  async createCredential(data: {
    credentialHash: string;
    holderAddress: string;
    issuerAddress: string;
    metadata: string;
    blockchainTxHash?: string;
  }) {
    return this.prisma.credential.create({
      data: {
        credentialHash: data.credentialHash,
        holderAddress: data.holderAddress.toLowerCase(),
        issuerAddress: data.issuerAddress.toLowerCase(),
        metadata: data.metadata,
        blockchainTxHash: data.blockchainTxHash,
      },
      include: {
        holder: {
          include: {
            profile: true,
          },
        },
        issuer: {
          include: {
            profile: true,
            institution: true,
          },
        },
      },
    });
  }

  async findCredentialByHash(credentialHash: string) {
    return this.prisma.credential.findUnique({
      where: { credentialHash },
      include: {
        holder: {
          include: {
            profile: true,
          },
        },
        issuer: {
          include: {
            profile: true,
            institution: true,
          },
        },
        verifications: {
          orderBy: { verifiedAt: 'desc' },
          take: 10,
        },
      },
    });
  }

  async getCredentialsByHolder(holderAddress: string, page: number = 1, limit: number = 10) {
    const skip = (page - 1) * limit;
    
    const [credentials, total] = await Promise.all([
      this.prisma.credential.findMany({
        where: { holderAddress: holderAddress.toLowerCase() },
        skip,
        take: limit,
        include: {
          issuer: {
            include: {
              profile: true,
              institution: true,
            },
          },
        },
        orderBy: { createdAt: 'desc' },
      }),
      this.prisma.credential.count({
        where: { holderAddress: holderAddress.toLowerCase() },
      }),
    ]);

    return {
      credentials,
      pagination: {
        page,
        limit,
        total,
        totalPages: Math.ceil(total / limit),
        hasNext: page * limit < total,
        hasPrev: page > 1,
      },
    };
  }

  async getCredentialsByIssuer(issuerAddress: string, page: number = 1, limit: number = 10) {
    const skip = (page - 1) * limit;
    
    const [credentials, total] = await Promise.all([
      this.prisma.credential.findMany({
        where: { issuerAddress: issuerAddress.toLowerCase() },
        skip,
        take: limit,
        include: {
          holder: {
            include: {
              profile: true,
            },
          },
        },
        orderBy: { createdAt: 'desc' },
      }),
      this.prisma.credential.count({
        where: { issuerAddress: issuerAddress.toLowerCase() },
      }),
    ]);

    return {
      credentials,
      pagination: {
        page,
        limit,
        total,
        totalPages: Math.ceil(total / limit),
        hasNext: page * limit < total,
        hasPrev: page > 1,
      },
    };
  }

  async revokeCredential(credentialHash: string, reason?: string) {
    return this.prisma.credential.update({
      where: { credentialHash },
      data: {
        isRevoked: true,
        revokedAt: new Date(),
        revokedReason: reason,
      },
    });
  }

  // Verification operations
  async createVerification(data: {
    credentialHash: string;
    verifierAddress?: string;
    verifierIp?: string;
    verificationResult: string;
    userAgent?: string;
  }) {
    return this.prisma.verification.create({
      data: {
        credentialHash: data.credentialHash,
        verifierAddress: data.verifierAddress?.toLowerCase(),
        verifierIp: data.verifierIp,
        verificationResult: data.verificationResult,
        userAgent: data.userAgent,
      },
    });
  }

  async getVerificationsByCredential(credentialHash: string, page: number = 1, limit: number = 10) {
    const skip = (page - 1) * limit;
    
    return this.prisma.verification.findMany({
      where: { credentialHash },
      skip,
      take: limit,
      include: {
        verifier: {
          include: {
            profile: true,
          },
        },
      },
      orderBy: { verifiedAt: 'desc' },
    });
  }

  // Activity log operations
  async createActivityLog(data: {
    type: string;
    description: string;
    userId?: string;
    metadata?: string;
    ipAddress?: string;
    userAgent?: string;
  }) {
    return this.prisma.activityLog.create({
      data,
    });
  }

  async getActivityLogs(page: number = 1, limit: number = 20) {
    const skip = (page - 1) * limit;
    
    return this.prisma.activityLog.findMany({
      skip,
      take: limit,
      include: {
        user: {
          include: {
            profile: true,
          },
        },
      },
      orderBy: { createdAt: 'desc' },
    });
  }

  // Statistics
  async getDashboardStats() {
    const [totalCredentials, totalUsers, totalIssuers, totalVerifications] = await Promise.all([
      this.prisma.credential.count(),
      this.prisma.user.count(),
      this.prisma.user.count({ where: { userType: 'ISSUER' } }),
      this.prisma.verification.count(),
    ]);

    const recentActivity = await this.prisma.activityLog.findMany({
      take: 10,
      include: {
        user: {
          include: {
            profile: true,
          },
        },
      },
      orderBy: { createdAt: 'desc' },
    });

    return {
      totalCredentials,
      totalUsers,
      totalIssuers,
      totalVerifications,
      recentActivity,
    };
  }

  // Search functions
  async searchCredentials(searchTerm: string, page: number = 1, limit: number = 10) {
    const skip = (page - 1) * limit;
    
    return this.prisma.credential.findMany({
      where: {
        OR: [
          { credentialHash: { contains: searchTerm } },
          { metadata: { contains: searchTerm } },
        ],
      },
      skip,
      take: limit,
      include: {
        holder: {
          include: {
            profile: true,
          },
        },
        issuer: {
          include: {
            profile: true,
            institution: true,
          },
        },
      },
      orderBy: { createdAt: 'desc' },
    });
  }

  // Cleanup old rate limits
  async cleanupOldRateLimits() {
    const oneHourAgo = new Date(Date.now() - 60 * 60 * 1000);
    return this.prisma.rateLimit.deleteMany({
      where: {
        resetTime: {
          lt: oneHourAgo,
        },
      },
    });
  }

  // Aliases and additional methods for credential service
  async getUserById(id: string) {
    return this.findUserById(id);
  }

  async getUserByWallet(walletAddress: string) {
    return this.findUserByWallet(walletAddress);
  }

  async getCredentialById(id: string) {
    return this.prisma.credential.findUnique({
      where: { id },
      include: {
        holder: {
          include: {
            profile: true,
          },
        },
        issuer: {
          include: {
            profile: true,
          },
        },
      },
    });
  }

  async getUserCredentials(userId: string, filters?: any) {
    // Get user first to get wallet address
    const user = await this.findUserById(userId);
    if (!user) return [];

    const where: any = {
      OR: [
        { holderAddress: user.walletAddress },
        { issuerAddress: user.walletAddress },
      ],
    };

    if (filters?.status && filters.status === 'REVOKED') {
      where.isRevoked = true;
    } else if (filters?.status && filters.status === 'ACTIVE') {
      where.isRevoked = false;
    }

    return this.prisma.credential.findMany({
      where,
      include: {
        holder: {
          include: {
            profile: true,
          },
        },
        issuer: {
          include: {
            profile: true,
          },
        },
      },
      orderBy: {
        createdAt: 'desc',
      },
    });
  }

  async updateCredential(id: string, data: any) {
    return this.prisma.credential.update({
      where: { id },
      data,
    });
  }

  async searchCredentialsAdvanced(filters: any) {
    const where: any = {};
    const page = filters.page || 1;
    const limit = filters.limit || 10;
    const skip = (page - 1) * limit;

    if (filters.userId) {
      const user = await this.findUserById(filters.userId);
      if (user) {
        where.OR = [
          { holderAddress: user.walletAddress },
          { issuerAddress: user.walletAddress },
        ];
      }
    }

    if (filters.status && filters.status === 'REVOKED') {
      where.isRevoked = true;
    } else if (filters.status && filters.status === 'ACTIVE') {
      where.isRevoked = false;
    }

    const [credentials, total] = await Promise.all([
      this.prisma.credential.findMany({
        where,
        include: {
          holder: {
            include: {
              profile: true,
            },
          },
          issuer: {
            include: {
              profile: true,
            },
          },
        },
        orderBy: {
          createdAt: 'desc',
        },
        skip,
        take: limit,
      }),
      this.prisma.credential.count({ where }),
    ]);

    return {
      credentials,
      pagination: {
        page,
        limit,
        total,
        pages: Math.ceil(total / limit),
      },
    };
  }

  async createVerificationLog(data: {
    credentialId: string;
    verifierInfo: string;
    isValid: boolean;
    verificationDate: Date;
  }) {
    // Get credential to get the hash
    const credential = await this.getCredentialById(data.credentialId);
    if (!credential) throw new Error('Credential not found');

    return this.prisma.verification.create({
      data: {
        credentialHash: credential.credentialHash,
        verifierAddress: data.verifierInfo,
        verifierIp: '',
        verificationResult: JSON.stringify({
          isValid: data.isValid,
          holder: credential.holderAddress,
          issuer: credential.issuerAddress,
          metadata: credential.metadata,
          issuedAt: credential.createdAt,
          isRevoked: credential.isRevoked,
        }),
        verifiedAt: data.verificationDate,
      },
    });
  }

  // Get Prisma client for raw queries if needed
  get client() {
    return this.prisma;
  }

  // User management methods for admin panel
  async getAllUsers(filters: {
    page?: number;
    limit?: number;
    userType?: string;
    search?: string;
    isActive?: boolean;
  } = {}) {
    const {
      page = 1,
      limit = 10,
      userType,
      search,
      isActive
    } = filters;

    const offset = (page - 1) * limit;
    const where: any = {};

    if (userType && userType !== 'ALL') {
      where.userType = userType;
    }

    if (search) {
      where.OR = [
        { walletAddress: { contains: search, mode: 'insensitive' } },
        { email: { contains: search, mode: 'insensitive' } }
      ];
    }

    if (isActive !== undefined) {
      where.isActive = isActive;
    }

    const [users, total] = await Promise.all([
      this.prisma.user.findMany({
        where,
        include: {
          profile: true,
          institution: true,
          _count: {
            select: {
              credentials: true
            }
          }
        },
        orderBy: { createdAt: 'desc' },
        skip: offset,
        take: limit
      }),
      this.prisma.user.count({ where })
    ]);

    return {
      users,
      total,
      page,
      totalPages: Math.ceil(total / limit)
    };
  }

  async getAdminUsers() {
    return this.prisma.user.findMany({
      where: { userType: 'ADMIN' },
      include: {
        profile: true,
        _count: {
          select: {
            credentials: true
          }
        }
      },
      orderBy: { createdAt: 'desc' }
    });
  }

  // Platform statistics methods
  async getPlatformStats() {
    const [
      totalUsers,
      totalInstitutions,
      authorizedInstitutions,
      totalCredentials,
      activeUsers,
      recentLogins
    ] = await Promise.all([
      this.prisma.user.count(),
      this.prisma.institution.count(),
      this.prisma.institution.count({ where: { isAuthorized: true } }),
      this.prisma.credential.count(),
      this.prisma.user.count({ where: { isActive: true } }),
      this.prisma.user.count({
        where: {
          lastLoginAt: {
            gte: new Date(Date.now() - 30 * 24 * 60 * 60 * 1000) // Last 30 days
          }
        }
      })
    ]);

    // Get user type breakdown
    const userTypeStats = await this.prisma.user.groupBy({
      by: ['userType'],
      _count: {
        id: true
      }
    });

    // Get institution type breakdown (if institutions have types)
    const institutionStats = await this.prisma.institution.findMany({
      select: {
        isAuthorized: true
      }
    });

    // Get monthly growth data for the last 6 months
    const sixMonthsAgo = new Date();
    sixMonthsAgo.setMonth(sixMonthsAgo.getMonth() - 6);

    const monthlyUserGrowth = await this.prisma.$queryRaw`
      SELECT 
        DATE_TRUNC('month', "createdAt") as month,
        COUNT(*)::int as count
      FROM "User" 
      WHERE "createdAt" >= ${sixMonthsAgo}
      GROUP BY DATE_TRUNC('month', "createdAt")
      ORDER BY month
    `;

    const monthlyInstitutionGrowth = await this.prisma.$queryRaw`
      SELECT 
        DATE_TRUNC('month', "createdAt") as month,
        COUNT(*)::int as count
      FROM "Institution" 
      WHERE "createdAt" >= ${sixMonthsAgo}
      GROUP BY DATE_TRUNC('month', "createdAt")
      ORDER BY month
    `;

    return {
      platform: {
        totalUsers,
        totalInstitutions,
        authorizedInstitutions,
        totalCredentials,
        activeUsers,
        recentLogins
      },
      userTypes: userTypeStats.reduce((acc: any, stat) => {
        acc[stat.userType] = stat._count.id;
        return acc;
      }, {}),
      growth: {
        users: monthlyUserGrowth,
        institutions: monthlyInstitutionGrowth
      }
    };
  }
}

// Export singleton instance
export const databaseService = new DatabaseService();