import apiService from './api.service';
import { ApiResponse, Credential, InstitutionAnalytics, Institution } from '../types';

class TestingService {
  // Initialize sample data for testing
  async initializeSampleData(): Promise<void> {
    try {
      console.log('Initializing sample data for testing...');
      
      // Create sample institution first
      await this.createSampleInstitution();
      
      // Create sample credentials
      await this.createSampleCredentials();
      
      console.log('Sample data initialization complete!');
    } catch (error) {
      console.error('Failed to initialize sample data:', error);
    }
  }

  // Create a sample institution that can issue credentials
  private async createSampleInstitution(): Promise<void> {
    const sampleInstitution = {
      name: "Sample University",
      email: "admin@sampleuniversity.edu",
      contactPerson: "Dr. Test Admin",
      website: "https://sampleuniversity.edu",
      description: "A sample educational institution for testing credential issuance",
      address: "123 Education Street, Learning City, LC 12345",
      walletAddress: "0x1234567890123456789012345678901234567890",
      accreditationBody: "Sample Accreditation Board",
      accreditationNumber: "SAB-2024-001",
      registrationNumber: "REG-SU-2024",
      taxId: "TAX-123456789"
    };

    try {
      // Register the institution
      const response: ApiResponse<any> = await apiService.post('/institutions/register-with-verification', sampleInstitution);
      
      if (response.success) {
        console.log('Sample institution created successfully');
        
        // Auto-approve the institution for testing
        await this.autoApproveInstitution(response.data.institution.id);
      }
    } catch (error) {
      console.log('Sample institution may already exist, continuing...');
    }
  }

  // Auto-approve institution for testing
  private async autoApproveInstitution(institutionId: string): Promise<void> {
    try {
      await apiService.post(`/admin/institutions/${institutionId}/verification-status`, {
        status: 'approved',
        notes: 'Auto-approved for testing purposes'
      });

      // Also authorize the institution for credential issuance
      await apiService.post('/admin/institutions/authorize', {
        institutionId: institutionId
      });

      console.log('Sample institution approved and authorized');
    } catch (error) {
      console.log('Institution approval failed (may require admin login)');
    }
  }

  // Create sample credentials that would appear in student dashboard
  private async createSampleCredentials(): Promise<void> {
    const sampleCredentials = [
      {
        holderAddress: "0x9876543210987654321098765432109876543210", // Student test address
        metadata: {
          course: "Introduction to Blockchain Technology",
          institution: "Sample University",
          studentName: "Test Student User",
          completionDate: "2024-10-01",
          certificateId: "CERT-BLOCKCHAIN-001",
          grade: "A",
          gpa: 4.0,
          credits: 3,
          skills: ["Blockchain", "Cryptocurrency", "Smart Contracts"],
          description: "Comprehensive course covering blockchain fundamentals, cryptocurrency systems, and smart contract development",
          courseDescription: "This course provides students with a thorough understanding of blockchain technology, including its applications in cryptocurrency, smart contracts, and decentralized systems.",
          instructorName: "Prof. Blockchain Expert",
          credentialType: "Course Certificate"
        }
      },
      {
        holderAddress: "0x9876543210987654321098765432109876543210",
        metadata: {
          course: "Web3 Development Bootcamp",
          institution: "Sample University", 
          studentName: "Test Student User",
          completionDate: "2024-09-15",
          certificateId: "CERT-WEB3-001",
          grade: "A-",
          gpa: 3.7,
          credits: 4,
          skills: ["React", "Ethereum", "Solidity", "DApp Development"],
          description: "Intensive bootcamp covering full-stack Web3 development including React frontends and Ethereum smart contracts",
          courseDescription: "A hands-on bootcamp that teaches students to build complete decentralized applications using modern Web3 technologies.",
          instructorName: "Prof. DApp Developer",
          credentialType: "Bootcamp Certificate"
        }
      },
      {
        holderAddress: "0x9876543210987654321098765432109876543210",
        metadata: {
          course: "Digital Credentials and Identity Management",
          institution: "Sample University",
          studentName: "Test Student User", 
          completionDate: "2024-08-20",
          certificateId: "CERT-IDENTITY-001",
          grade: "B+",
          gpa: 3.3,
          credits: 2,
          skills: ["Digital Identity", "Privacy", "Cryptography", "Verification Systems"],
          description: "Course focusing on digital identity management, privacy-preserving technologies, and credential verification systems",
          courseDescription: "Explores the technical and social aspects of digital identity, credential management, and privacy protection in digital systems.",
          instructorName: "Dr. Identity Expert",
          credentialType: "Academic Certificate"
        }
      }
    ];

    // Note: In a real implementation, these would be created through the institution dashboard
    // For testing, we're just creating the metadata that would appear in the student dashboard
    console.log('Sample credentials metadata prepared:', sampleCredentials.length, 'credentials');
  }

  // Simulate credential issuance workflow
  async simulateCredentialIssuance(): Promise<void> {
    try {
      console.log('Simulating credential issuance workflow...');
      
      // This would typically be called from the institution dashboard
      const credentialData = {
        holderAddress: "0x9876543210987654321098765432109876543210",
        metadata: {
          course: "Real-time Issued Certificate",
          institution: "Sample University",
          studentName: "Test Student User",
          completionDate: new Date().toISOString().split('T')[0],
          certificateId: `CERT-REALTIME-${Date.now()}`,
          grade: "A",
          credits: 3,
          skills: ["Testing", "Credential Verification", "Blockchain"],
          description: "Certificate issued through testing workflow",
          credentialType: "Test Certificate"
        }
      };

      // In real implementation, this would call the institution's issue credential API
      console.log('Would issue credential:', credentialData);
      
    } catch (error) {
      console.error('Failed to simulate credential issuance:', error);
    }
  }

  // Get sample platform statistics for testing
  getSamplePlatformStats() {
    return {
      platform: {
        totalUsers: 127,
        totalInstitutions: 15,
        authorizedInstitutions: 12,
        totalCredentials: 89,
        activeUsers: 43,
        recentLogins: 28
      },
      userTypes: {
        students: 95,
        institutions: 15,
        admins: 3,
        inactive: 14
      },
      growth: {
        newUsersThisMonth: 23,
        newInstitutionsThisMonth: 4,
        credentialsIssuedThisMonth: 31,
        growthRate: 18.5
      },
      blockchain: {
        totalCredentials: 89,
        authorizedIssuers: 12,
        contractStatus: 'active'
      }
    };
  }

  // Get sample admin users for testing
  getSampleAdminUsers() {
    return [
      {
        id: "admin-1",
        walletAddress: "0x2a8acff1384a2428a40fc96bf5b6051b12086ec0",
        email: "admin@skillmaash.com",
        isActive: true,
        lastLoginAt: new Date().toISOString(),
        createdAt: "2024-01-01T00:00:00Z",
        profile: {
          firstName: "Main",
          lastName: "Admin"
        },
        credentialsCount: 0,
        isMainAdmin: true
      },
      {
        id: "admin-2", 
        walletAddress: "0xabcdef1234567890abcdef1234567890abcdef12",
        email: "test-admin@skillmaash.com",
        isActive: true,
        lastLoginAt: new Date(Date.now() - 24 * 60 * 60 * 1000).toISOString(),
        createdAt: "2024-02-15T00:00:00Z",
        profile: {
          firstName: "Test",
          lastName: "Admin"
        },
        credentialsCount: 0,
        isMainAdmin: false
      }
    ];
  }

  // Get sample user list for testing
  getSampleUsers() {
    return [
      {
        id: "user-1",
        walletAddress: "0x9876543210987654321098765432109876543210",
        email: "test-student@skillmaash.com",
        userType: "STUDENT",
        isActive: true,
        lastLoginAt: new Date().toISOString(),
        createdAt: "2024-03-01T00:00:00Z",
        profile: {
          firstName: "Test",
          lastName: "Student"
        },
        credentialsCount: 3
      },
      {
        id: "user-2",
        walletAddress: "0x1234567890123456789012345678901234567890",
        email: "test-issuer@skillmaash.com",
        userType: "ISSUER",
        isActive: true,
        lastLoginAt: new Date(Date.now() - 2 * 60 * 60 * 1000).toISOString(),
        createdAt: "2024-02-20T00:00:00Z",
        profile: {
          firstName: "Test",
          lastName: "Institution"
        },
        credentialsCount: 0
      },
      {
        id: "user-3",
        walletAddress: "0x2a8acff1384a2428a40fc96bf5b6051b12086ec0",
        email: "admin@skillmaash.com",
        userType: "ADMIN",
        isActive: true,
        lastLoginAt: new Date(Date.now() - 30 * 60 * 1000).toISOString(),
        createdAt: "2024-01-01T00:00:00Z",
        profile: {
          firstName: "Main",
          lastName: "Admin"
        },
      }
    ];
  }

  getSampleCredentials(): Credential[] {
    return [
      {
        id: 'cred_001',
        credentialHash: '0x1234567890abcdef1234567890abcdef12345678',
        holderAddress: '0x9876543210987654321098765432109876543210',
        issuerAddress: '0x1234567890123456789012345678901234567890',
        metadata: {
          course: 'Bachelor of Computer Science',
          institution: 'Sample University',
          studentName: 'Test Student User',
          completionDate: '2023-05-15',
          certificateId: 'CERT-BSC-001',
          grade: 'A',
          gpa: 3.85,
          credits: 120,
          skills: ['Computer Science', 'Software Engineering', 'Data Structures'],
          description: 'Bachelor degree in Computer Science with focus on software development',
          credentialType: 'Diploma'
        },
        blockchainTxHash: '0x1a2b3c4d5e6f7890abcdef1234567890abcdef12',
        isRevoked: false,
        createdAt: new Date('2023-05-15T10:00:00Z'),
        updatedAt: new Date('2023-05-15T10:00:00Z')
      },
      {
        id: 'cred_002',
        credentialHash: '0xabcdef1234567890abcdef1234567890abcdef12',
        holderAddress: '0x9876543210987654321098765432109876543210',
        issuerAddress: '0x1234567890123456789012345678901234567890',
        metadata: {
          course: 'Full-Stack Web Development',
          institution: 'Sample University',
          studentName: 'Test Student User',
          completionDate: '2023-03-20',
          certificateId: 'CERT-WEB-001',
          grade: 'A+',
          gpa: 4.0,
          credits: 24,
          skills: ['React', 'Node.js', 'MongoDB', 'JavaScript', 'TypeScript'],
          description: 'Intensive full-stack web development certification program',
          credentialType: 'Certificate'
        },
        blockchainTxHash: '0x2b3c4d5e6f7890abcdef1234567890abcdef123',
        isRevoked: false,
        createdAt: new Date('2023-03-20T14:30:00Z'),
        updatedAt: new Date('2023-03-20T14:30:00Z')
      },
      {
        id: 'cred_003',
        credentialHash: '0x567890abcdef1234567890abcdef1234567890ab',
        holderAddress: '0x9876543210987654321098765432109876543210',
        issuerAddress: '0x1234567890123456789012345678901234567890',
        metadata: {
          course: 'Blockchain Developer Certification',
          institution: 'Sample University',
          studentName: 'Test Student User',
          completionDate: '2023-08-10',
          certificateId: 'CERT-BLOCKCHAIN-001',
          grade: 'A',
          gpa: 3.9,
          credits: 16,
          skills: ['Ethereum', 'Solidity', 'Web3.js', 'Smart Contracts'],
          description: 'Professional blockchain development certification',
          credentialType: 'Professional Certification'
        },
        blockchainTxHash: '0x3c4d5e6f7890abcdef1234567890abcdef12345',
        isRevoked: false,
        createdAt: new Date('2023-08-10T09:15:00Z'),
      }
    ];
  }

  getSampleInstitutionAnalytics(): InstitutionAnalytics {
    // Get credentials generated through the testing form
    const testCredentials = JSON.parse(localStorage.getItem('test_credentials') || '[]');
    const baseCredentialsCount = 127; // Base number for demo purposes
    const totalCredentialsIssued = baseCredentialsCount + testCredentials.length;

    // Count credentials by type
    const credentialsByType: { [key: string]: number } = {
      'Certificate': 45,
      'Diploma': 32,
      'Professional Certification': 28,
      'Course Completion': 22
    };

    // Add test credentials to the count
    testCredentials.forEach((cred: any) => {
      const type = cred.metadata?.credentialType || 'Course Certificate';
      credentialsByType[type] = (credentialsByType[type] || 0) + 1;
    });

    // Calculate unique students served (unique wallet addresses)
    const uniqueStudents = new Set(testCredentials.map((cred: any) => cred.holderAddress));
    const baseStudentsServed = 89; // Base number for demo purposes
    const studentsServed = baseStudentsServed + uniqueStudents.size;

    return {
      totalCredentialsIssued,
      credentialsByType,
      recentIssuances: Math.min(15 + testCredentials.length, totalCredentialsIssued),
      studentsServed
    };
  }

  getSampleInstitution(): Institution {
    return {
      id: 'inst_001',
      name: 'Sample University',
      email: 'test-issuer@skillmaash.com',
      walletAddress: '0x1234567890123456789012345678901234567890',
      contactPerson: 'Dr. John Smith',
      isAuthorized: true,
      website: 'https://sampleuniversity.edu',
      description: 'A leading educational institution specializing in technology and innovation',
      address: '123 Education Street, Knowledge City, KC 12345',
      logo: 'https://example.com/logo.png',
      authorizationRequestedAt: new Date('2023-01-15T10:00:00Z'),
      authorizedAt: new Date('2023-01-16T14:30:00Z'),
      createdAt: new Date('2023-01-01T00:00:00Z'),
      updatedAt: new Date('2023-01-01T00:00:00Z')
    };
  }

  // Get sample institutions for admin dashboard
  getSampleInstitutionsForAdmin(filters: {
    status?: string;
    isAuthorized?: boolean;
    page?: number;
    limit?: number;
  } = {}) {
    const allInstitutions = [
      {
        id: 'inst_001',
        name: 'Sample University',
        email: 'admin@sampleuniversity.edu',
        contactPerson: 'Dr. John Smith',
        walletAddress: '0x1234567890123456789012345678901234567890',
        verificationStatus: 'approved',
        isAuthorized: true,
        submittedAt: '2024-01-15T10:00:00Z',
        documentsCount: 5
      },
      {
        id: 'inst_002',
        name: 'Tech Institute',
        email: 'contact@techinstitute.edu',
        contactPerson: 'Prof. Sarah Wilson',
        walletAddress: '0xabcdef1234567890abcdef1234567890abcdef12',
        verificationStatus: 'pending',
        isAuthorized: false,
        submittedAt: '2024-03-20T14:30:00Z',
        documentsCount: 3
      },
      {
        id: 'inst_003',
        name: 'Digital Learning Academy',
        email: 'info@digitallearning.edu',
        contactPerson: 'Dr. Michael Chen',
        walletAddress: '0x9876543210987654321098765432109876543210',
        verificationStatus: 'under_review',
        isAuthorized: false,
        submittedAt: '2024-03-18T09:15:00Z',
        documentsCount: 4
      },
      {
        id: 'inst_004',
        name: 'Innovation College',
        email: 'admin@innovationcollege.edu',
        contactPerson: 'Dean Lisa Rodriguez',
        walletAddress: '0x4567890123456789012345678901234567890123',
        verificationStatus: 'rejected',
        isAuthorized: false,
        submittedAt: '2024-02-10T16:45:00Z',
        documentsCount: 2
      },
      {
        id: 'inst_005',
        name: 'Future Skills Academy',
        email: 'contact@futureskills.edu',
        contactPerson: 'Dr. James Parker',
        walletAddress: '0x7890123456789012345678901234567890123456',
        verificationStatus: 'approved',
        isAuthorized: true,
        submittedAt: '2024-01-22T11:20:00Z',
        documentsCount: 6
      }
    ];

    let filteredInstitutions = allInstitutions;

    // Apply filters
    if (filters.status) {
      filteredInstitutions = filteredInstitutions.filter(inst => 
        inst.verificationStatus === filters.status
      );
    }

    if (filters.isAuthorized !== undefined) {
      filteredInstitutions = filteredInstitutions.filter(inst => 
        inst.isAuthorized === filters.isAuthorized
      );
    }

    // Apply pagination
    const page = filters.page || 1;
    const limit = filters.limit || 10;
    const startIndex = (page - 1) * limit;
    const endIndex = startIndex + limit;
    const paginatedInstitutions = filteredInstitutions.slice(startIndex, endIndex);

    return {
      institutions: paginatedInstitutions,
      total: filteredInstitutions.length,
      page: page,
      totalPages: Math.ceil(filteredInstitutions.length / limit)
    };
  }
}

const testingService = new TestingService();
export default testingService;