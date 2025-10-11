const axios = require('axios');

const BASE_URL = 'http://localhost:5001/api';

// Test user credentials - you should replace these with actual test data
const TEST_ISSUER_WALLET = '0xc76e47b5ba60792a93417b3afd7146a200ad50d1';
const TEST_ADMIN_WALLET = '0x742d35Cc6635Cb8532951357855d7D4E7b79b397'; // Replace with your admin wallet

let issuerToken = '';
let adminToken = '';

async function testInstitutionAPIs() {
  console.log('🏢 Testing Institution Portal APIs...\n');

  try {
    // Step 1: Get authentication tokens (simulate login)
    console.log('📝 Step 1: Getting authentication tokens...');
    
    // For testing, we'll simulate having tokens
    // In real scenario, these would come from the MetaMask login flow
    const nonce1 = await axios.post(`${BASE_URL}/auth/request-nonce`, {
      walletAddress: TEST_ISSUER_WALLET
    });
    
    console.log('✅ Nonce requested for issuer');

    // Step 2: Register Institution
    console.log('\n📝 Step 2: Registering Institution...');
    
    try {
      const registerResponse = await axios.post(`${BASE_URL}/institutions/register`, {
        name: 'Tech University',
        email: 'contact@techuniversity.edu',
        website: 'https://techuniversity.edu',
        description: 'Leading technology university',
        address: '123 Tech Street, Silicon Valley, CA',
        contactPerson: 'Dr. John Smith'
      }, {
        headers: {
          'Authorization': `Bearer ${issuerToken}`,
          'Content-Type': 'application/json'
        }
      });
      
      console.log('✅ Institution registered:', registerResponse.data.data?.name);
    } catch (error) {
      if (error.response?.status === 409) {
        console.log('ℹ️ Institution already registered');
      } else {
        console.log('❌ Registration failed:', error.response?.data?.message || error.message);
      }
    }

    // Step 3: Get Institution Profile
    console.log('\n📝 Step 3: Getting Institution Profile...');
    
    try {
      const profileResponse = await axios.get(`${BASE_URL}/institutions/profile`, {
        headers: {
          'Authorization': `Bearer ${issuerToken}`
        }
      });
      
      console.log('✅ Profile retrieved:', {
        name: profileResponse.data.data?.name,
        email: profileResponse.data.data?.email,
        isAuthorized: profileResponse.data.data?.isAuthorized
      });
    } catch (error) {
      console.log('❌ Profile fetch failed:', error.response?.data?.message || error.message);
    }

    // Step 4: Request Authorization
    console.log('\n📝 Step 4: Requesting Authorization...');
    
    try {
      const authRequestResponse = await axios.post(`${BASE_URL}/institutions/request-authorization`, {}, {
        headers: {
          'Authorization': `Bearer ${issuerToken}`
        }
      });
      
      console.log('✅ Authorization requested:', authRequestResponse.data.message);
    } catch (error) {
      console.log('❌ Authorization request failed:', error.response?.data?.message || error.message);
    }

    // Step 5: Check Authorization Status
    console.log('\n📝 Step 5: Checking Authorization Status...');
    
    try {
      const statusResponse = await axios.get(`${BASE_URL}/institutions/authorization-status`, {
        headers: {
          'Authorization': `Bearer ${issuerToken}`
        }
      });
      
      console.log('✅ Authorization status:', {
        isAuthorized: statusResponse.data.data?.isAuthorized,
        blockchainAuthorized: statusResponse.data.data?.blockchainAuthorized,
        requestedAt: statusResponse.data.data?.authorizationRequestedAt
      });
    } catch (error) {
      console.log('❌ Status check failed:', error.response?.data?.message || error.message);
    }

    // Step 6: Test Analytics (requires authorization)
    console.log('\n📝 Step 6: Testing Analytics...');
    
    try {
      const analyticsResponse = await axios.get(`${BASE_URL}/institutions/analytics`, {
        headers: {
          'Authorization': `Bearer ${issuerToken}`
        }
      });
      
      console.log('✅ Analytics retrieved:', {
        totalCredentials: analyticsResponse.data.data?.totalCredentialsIssued,
        studentsServed: analyticsResponse.data.data?.studentsServed
      });
    } catch (error) {
      console.log('❌ Analytics failed:', error.response?.data?.message || error.message);
    }

    // Step 7: Test Issued Credentials
    console.log('\n📝 Step 7: Testing Issued Credentials...');
    
    try {
      const credentialsResponse = await axios.get(`${BASE_URL}/institutions/credentials/issued`, {
        headers: {
          'Authorization': `Bearer ${issuerToken}`
        }
      });
      
      console.log('✅ Issued credentials:', {
        count: credentialsResponse.data.data?.credentials?.length || 0,
        pagination: credentialsResponse.data.data?.pagination
      });
    } catch (error) {
      console.log('❌ Issued credentials failed:', error.response?.data?.message || error.message);
    }

    // Admin Functions (if you have admin token)
    console.log('\n🔐 Testing Admin Functions...');
    
    if (adminToken) {
      // Get all institutions
      try {
        const allInstitutionsResponse = await axios.get(`${BASE_URL}/admin/institutions`, {
          headers: {
            'Authorization': `Bearer ${adminToken}`
          }
        });
        
        console.log('✅ All institutions retrieved:', {
          count: allInstitutionsResponse.data.data?.institutions?.length || 0
        });
      } catch (error) {
        console.log('❌ Admin institutions failed:', error.response?.data?.message || error.message);
      }

      // Get platform stats
      try {
        const statsResponse = await axios.get(`${BASE_URL}/admin/stats`, {
          headers: {
            'Authorization': `Bearer ${adminToken}`
          }
        });
        
        console.log('✅ Platform stats retrieved:', {
          totalUsers: statsResponse.data.data?.platform?.totalUsers,
          totalInstitutions: statsResponse.data.data?.platform?.totalInstitutions
        });
      } catch (error) {
        console.log('❌ Platform stats failed:', error.response?.data?.message || error.message);
      }
    } else {
      console.log('ℹ️ Admin token not available - skipping admin tests');
    }

  } catch (error) {
    console.error('❌ Test failed:', error.message);
  }

  console.log('\n🎉 Institution API tests completed!');
}

// Helper function to test without authentication (for endpoints that might not require it)
async function testPublicEndpoints() {
  console.log('\n🌐 Testing Public Institution Endpoints...');
  
  // Test health check
  try {
    const healthResponse = await axios.get(`${BASE_URL}/../health`);
    console.log('✅ Health check:', healthResponse.data.message);
  } catch (error) {
    console.log('❌ Health check failed:', error.message);
  }
}

// Run tests
console.log('Starting Institution Portal API Tests...\n');

// Note: This test script assumes you have authentication tokens
// In a real test, you would implement the full MetaMask signature flow
console.log('⚠️ Note: This test requires valid authentication tokens');
console.log('For full testing, implement MetaMask signature authentication\n');

testPublicEndpoints();
testInstitutionAPIs();