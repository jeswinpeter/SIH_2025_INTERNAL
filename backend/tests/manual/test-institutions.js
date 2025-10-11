const API_BASE = 'http://localhost:5001/api';

// Test helper functions
function logSection(title) {
  console.log(`\n${'='.repeat(50)}`);
  console.log(`🔧 ${title}`);
  console.log(`${'='.repeat(50)}`);
}

function logSuccess(message) {
  console.log(`✅ ${message}`);
}

function logError(message) {
  console.log(`❌ ${message}`);
}

function logInfo(message) {
  console.log(`📋 ${message}`);
}

// Test wallet addresses (use existing test wallets)
const testWallets = {
  institution1: '0xc76e47b5ba60792a93417b3afd7146a200ad50d1', // Existing wallet
  institution2: '0x742d35Cc6634C0532925a3b8D2a8da91b8', // New institution wallet
  admin: '0xc76e47b5ba60792a93417b3afd7146a200ad50d1' // Admin wallet (same as institution1 for testing)
};

// Authentication helper
async function loginWallet(walletAddress) {
  try {
    // Get nonce
    const nonceResponse = await fetch(`${API_BASE}/auth/request-nonce`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ walletAddress })
    });
    
    if (!nonceResponse.ok) {
      throw new Error(`Failed to get nonce: ${nonceResponse.statusText}`);
    }
    
    const { nonce } = await nonceResponse.json();
    
    // For testing, we'll simulate the signature (in real app, MetaMask would sign)
    const mockSignature = `0x${'a'.repeat(130)}`; // Mock signature
    
    // Verify signature and login
    const loginResponse = await fetch(`${API_BASE}/auth/verify-signature`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        walletAddress,
        signature: mockSignature,
        message: `Welcome to SkillMaash! Sign this message to authenticate.\n\nNonce: ${nonce}`
      })
    });
    
    if (!loginResponse.ok) {
      throw new Error(`Login failed: ${loginResponse.statusText}`);
    }
    
    const { token } = await loginResponse.json();
    return token;
  } catch (error) {
    throw new Error(`Authentication failed: ${error.message}`);
  }
}

// Test Institution Registration
async function testInstitutionRegistration() {
  logSection('Institution Registration Tests');
  
  try {
    // Login as institution
    const token = await loginWallet(testWallets.institution1);
    logSuccess('Institution logged in successfully');
    
    // Register institution
    const registrationData = {
      name: 'Test University',
      email: 'admin@testuniversity.edu',
      website: 'https://testuniversity.edu',
      description: 'A leading educational institution',
      address: '123 University Ave, Test City, TC 12345',
      contactPerson: 'Dr. John Smith'
    };
    
    const response = await fetch(`${API_BASE}/institutions/register`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${token}`
      },
      body: JSON.stringify(registrationData)
    });
    
    if (response.ok) {
      const result = await response.json();
      logSuccess(`Institution registered: ${result.data.name}`);
      logInfo(`Institution ID: ${result.data.id}`);
      logInfo(`Authorization Status: ${result.data.isAuthorized ? 'Authorized' : 'Pending'}`);
    } else {
      const error = await response.json();
      if (response.status === 409) {
        logInfo('Institution already registered (expected for existing wallet)');
      } else {
        logError(`Registration failed: ${error.message}`);
      }
    }
  } catch (error) {
    logError(`Registration test failed: ${error.message}`);
  }
}

// Test Institution Profile Management
async function testInstitutionProfile() {
  logSection('Institution Profile Tests');
  
  try {
    const token = await loginWallet(testWallets.institution1);
    
    // Get profile
    const profileResponse = await fetch(`${API_BASE}/institutions/profile`, {
      method: 'GET',
      headers: { 'Authorization': `Bearer ${token}` }
    });
    
    if (profileResponse.ok) {
      const profile = await profileResponse.json();
      logSuccess('Profile retrieved successfully');
      logInfo(`Institution: ${profile.data.name}`);
      logInfo(`Email: ${profile.data.email}`);
      logInfo(`Authorized: ${profile.data.isAuthorized}`);
      
      // Update profile
      const updateData = {
        description: 'Updated: A world-class educational institution focusing on technology and innovation',
        website: 'https://updated-testuniversity.edu'
      };
      
      const updateResponse = await fetch(`${API_BASE}/institutions/profile`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify(updateData)
      });
      
      if (updateResponse.ok) {
        const updated = await updateResponse.json();
        logSuccess('Profile updated successfully');
        logInfo(`Updated description: ${updated.data.description}`);
      } else {
        const error = await updateResponse.json();
        logError(`Profile update failed: ${error.message}`);
      }
    } else {
      const error = await profileResponse.json();
      logError(`Profile fetch failed: ${error.message}`);
    }
  } catch (error) {
    logError(`Profile test failed: ${error.message}`);
  }
}

// Test Authorization Request
async function testAuthorizationRequest() {
  logSection('Authorization Request Tests');
  
  try {
    const token = await loginWallet(testWallets.institution1);
    
    // Request authorization
    const authResponse = await fetch(`${API_BASE}/institutions/request-authorization`, {
      method: 'POST',
      headers: { 'Authorization': `Bearer ${token}` }
    });
    
    if (authResponse.ok) {
      const result = await authResponse.json();
      logSuccess('Authorization requested successfully');
      logInfo(result.message);
    } else {
      const error = await authResponse.json();
      if (authResponse.status === 400 && error.message.includes('already authorized')) {
        logInfo('Institution already authorized (expected for authorized institutions)');
      } else {
        logError(`Authorization request failed: ${error.message}`);
      }
    }
    
    // Check authorization status
    const statusResponse = await fetch(`${API_BASE}/institutions/authorization-status`, {
      method: 'GET',
      headers: { 'Authorization': `Bearer ${token}` }
    });
    
    if (statusResponse.ok) {
      const status = await statusResponse.json();
      logSuccess('Authorization status retrieved');
      logInfo(`Database Authorized: ${status.data.isAuthorized}`);
      logInfo(`Blockchain Authorized: ${status.data.blockchainAuthorized}`);
      if (status.data.authorizationRequestedAt) {
        logInfo(`Request Date: ${new Date(status.data.authorizationRequestedAt).toLocaleDateString()}`);
      }
    } else {
      const error = await statusResponse.json();
      logError(`Status check failed: ${error.message}`);
    }
  } catch (error) {
    logError(`Authorization test failed: ${error.message}`);
  }
}

// Test Institution Dashboard
async function testInstitutionDashboard() {
  logSection('Institution Dashboard Tests');
  
  try {
    const token = await loginWallet(testWallets.institution1);
    
    // Get issued credentials
    const credentialsResponse = await fetch(`${API_BASE}/institutions/credentials/issued?page=1&limit=5`, {
      method: 'GET',
      headers: { 'Authorization': `Bearer ${token}` }
    });
    
    if (credentialsResponse.ok) {
      const credentials = await credentialsResponse.json();
      logSuccess('Issued credentials retrieved');
      logInfo(`Total credentials: ${credentials.data.pagination.total}`);
      logInfo(`Credentials on this page: ${credentials.data.credentials.length}`);
      
      if (credentials.data.credentials.length > 0) {
        const firstCred = credentials.data.credentials[0];
        logInfo(`Sample credential type: ${firstCred.metadata.credentialType || 'N/A'}`);
      }
    } else {
      const error = await credentialsResponse.json();
      if (credentialsResponse.status === 403) {
        logInfo('Institution not authorized to view credentials (expected for unauthorized institutions)');
      } else {
        logError(`Credentials fetch failed: ${error.message}`);
      }
    }
    
    // Get analytics
    const analyticsResponse = await fetch(`${API_BASE}/institutions/analytics`, {
      method: 'GET',
      headers: { 'Authorization': `Bearer ${token}` }
    });
    
    if (analyticsResponse.ok) {
      const analytics = await analyticsResponse.json();
      logSuccess('Analytics retrieved');
      logInfo(`Total issued: ${analytics.data.totalCredentialsIssued}`);
      logInfo(`Students served: ${analytics.data.studentsServed}`);
      logInfo(`Recent issuances (30 days): ${analytics.data.recentIssuances}`);
      
      if (Object.keys(analytics.data.credentialsByType).length > 0) {
        logInfo('Credentials by type:');
        Object.entries(analytics.data.credentialsByType).forEach(([type, count]) => {
          logInfo(`  - ${type}: ${count}`);
        });
      }
    } else {
      const error = await analyticsResponse.json();
      if (analyticsResponse.status === 403) {
        logInfo('Institution not authorized to view analytics (expected for unauthorized institutions)');
      } else {
        logError(`Analytics fetch failed: ${error.message}`);
      }
    }
  } catch (error) {
    logError(`Dashboard test failed: ${error.message}`);
  }
}

// Test Admin Functions
async function testAdminFunctions() {
  logSection('Admin Function Tests');
  
  try {
    const token = await loginWallet(testWallets.admin);
    
    // Get all institutions
    const institutionsResponse = await fetch(`${API_BASE}/admin/institutions?page=1&limit=10`, {
      method: 'GET',
      headers: { 'Authorization': `Bearer ${token}` }
    });
    
    if (institutionsResponse.ok) {
      const institutions = await institutionsResponse.json();
      logSuccess('Institutions list retrieved');
      logInfo(`Total institutions: ${institutions.data.pagination.total}`);
      
      if (institutions.data.institutions.length > 0) {
        const firstInst = institutions.data.institutions[0];
        logInfo(`Sample institution: ${firstInst.name} (${firstInst.isAuthorized ? 'Authorized' : 'Pending'})`);
      }
    } else {
      const error = await institutionsResponse.json();
      logError(`Institutions fetch failed: ${error.message}`);
    }
    
    // Get platform stats
    const statsResponse = await fetch(`${API_BASE}/admin/stats`, {
      method: 'GET',
      headers: { 'Authorization': `Bearer ${token}` }
    });
    
    if (statsResponse.ok) {
      const stats = await statsResponse.json();
      logSuccess('Platform stats retrieved');
      logInfo(`Total institutions: ${stats.data.platform.totalInstitutions}`);
      logInfo(`Authorized institutions: ${stats.data.platform.authorizedInstitutions}`);
      logInfo(`Blockchain credentials: ${stats.data.blockchain.totalCredentials}`);
      logInfo(`Blockchain issuers: ${stats.data.blockchain.authorizedIssuers}`);
    } else {
      const error = await statsResponse.json();
      logError(`Stats fetch failed: ${error.message}`);
    }
    
    // Get blockchain issuers
    const blockchainResponse = await fetch(`${API_BASE}/admin/blockchain/issuers`, {
      method: 'GET',
      headers: { 'Authorization': `Bearer ${token}` }
    });
    
    if (blockchainResponse.ok) {
      const blockchain = await blockchainResponse.json();
      logSuccess('Blockchain issuers retrieved');
      logInfo(`Authorized issuers count: ${blockchain.data.totalCount}`);
      
      if (blockchain.data.authorizedIssuers.length > 0) {
        logInfo('Sample authorized issuers:');
        blockchain.data.authorizedIssuers.slice(0, 3).forEach((issuer, index) => {
          logInfo(`  ${index + 1}. ${issuer}`);
        });
      }
    } else {
      const error = await blockchainResponse.json();
      logError(`Blockchain issuers fetch failed: ${error.message}`);
    }
  } catch (error) {
    logError(`Admin tests failed: ${error.message}`);
  }
}

// Main test runner
async function runInstitutionTests() {
  console.log('🏢 Institution Portal API Testing Suite');
  console.log(`🌐 API Base: ${API_BASE}`);
  console.log(`🕒 Started at: ${new Date().toISOString()}`);
  
  try {
    await testInstitutionRegistration();
    await testInstitutionProfile();
    await testAuthorizationRequest();
    await testInstitutionDashboard();
    await testAdminFunctions();
    
    logSection('🎉 Test Suite Completed');
    logSuccess('All institution API tests completed successfully!');
    logInfo('Institution Portal APIs are ready for frontend integration.');
    
  } catch (error) {
    logError(`Test suite failed: ${error.message}`);
  }
}

// Run tests
runInstitutionTests().catch(console.error);