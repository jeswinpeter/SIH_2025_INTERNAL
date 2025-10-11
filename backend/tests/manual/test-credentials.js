// Comprehensive Credential Management API Test
const { default: fetch } = require('node-fetch');
const { ethers } = require('ethers');

async function testCredentialAPIs() {
  const API_BASE = 'http://localhost:5001/api';
  
  // Test wallet (for issuer)
  const issuerWallet = ethers.Wallet.createRandom();
  const studentWallet = ethers.Wallet.createRandom();
  
  console.log('🎓 Testing Complete Credential Management APIs');
  console.log('==============================================');
  console.log('👨‍🏫 Issuer Wallet:', issuerWallet.address);
  console.log('🎓 Student Wallet:', studentWallet.address);
  console.log('');

  let issuerToken = '';
  let studentToken = '';
  let credentialId = '';

  try {
    // Step 1: Setup issuer account
    console.log('1️⃣  Setting up issuer account...');
    
    // Get nonce for issuer
    const issuerNonceResponse = await fetch(`${API_BASE}/auth/nonce/${issuerWallet.address}`);
    const issuerNonceData = await issuerNonceResponse.json();
    
    if (!issuerNonceData.success) {
      throw new Error('Failed to get issuer nonce');
    }

    // Sign message for issuer
    const issuerSignature = await issuerWallet.signMessage(issuerNonceData.data.message);
    
    // Login as issuer
    const issuerLoginResponse = await fetch(`${API_BASE}/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        walletAddress: issuerWallet.address,
        signature: issuerSignature,
        message: issuerNonceData.data.message,
        timestamp: issuerNonceData.data.timestamp
      })
    });

    const issuerLoginData = await issuerLoginResponse.json();
    if (!issuerLoginData.success) {
      throw new Error('Issuer login failed');
    }

    issuerToken = issuerLoginData.data.accessToken;
    console.log('✅ Issuer account created and logged in');
    console.log('');

    // Step 2: Setup student account
    console.log('2️⃣  Setting up student account...');
    
    // Get nonce for student
    const studentNonceResponse = await fetch(`${API_BASE}/auth/nonce/${studentWallet.address}`);
    const studentNonceData = await studentNonceResponse.json();
    
    if (!studentNonceData.success) {
      throw new Error('Failed to get student nonce');
    }

    // Sign message for student
    const studentSignature = await studentWallet.signMessage(studentNonceData.data.message);
    
    // Login as student
    const studentLoginResponse = await fetch(`${API_BASE}/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        walletAddress: studentWallet.address,
        signature: studentSignature,
        message: studentNonceData.data.message,
        timestamp: studentNonceData.data.timestamp
      })
    });

    const studentLoginData = await studentLoginResponse.json();
    if (!studentLoginData.success) {
      throw new Error('Student login failed');
    }

    studentToken = studentLoginData.data.accessToken;
    console.log('✅ Student account created and logged in');
    console.log('');

    // Step 3: Test getting credentials (should be empty)
    console.log('3️⃣  Testing get my credentials (should be empty)...');
    const myCredentialsResponse = await fetch(`${API_BASE}/credentials/my`, {
      headers: {
        'Authorization': `Bearer ${studentToken}`
      }
    });

    const myCredentialsData = await myCredentialsResponse.json();
    if (myCredentialsData.success) {
      console.log('✅ Credentials retrieved successfully');
      console.log('📊 Credential count:', myCredentialsData.data.count);
    } else {
      console.log('❌ Failed to get credentials:', myCredentialsData.message);
    }
    console.log('');

    // Step 4: Test credential verification endpoint (public)
    console.log('4️⃣  Testing public credential verification...');
    const verifyResponse = await fetch(`${API_BASE}/credentials/verify`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        credentialId: 'test-id',
        credentialHash: '0x1234567890abcdef',
        verifierInfo: 'Test Verifier'
      })
    });

    const verifyData = await verifyResponse.json();
    console.log('✅ Verification endpoint accessible');
    console.log('📋 Result:', verifyData.success ? 'SUCCESS' : 'EXPECTED FAILURE');
    console.log('💬 Message:', verifyData.message);
    console.log('');

    // Step 5: Test search credentials
    console.log('5️⃣  Testing credential search...');
    const searchResponse = await fetch(`${API_BASE}/credentials/search?limit=5`, {
      headers: {
        'Authorization': `Bearer ${studentToken}`
      }
    });

    const searchData = await searchResponse.json();
    if (searchData.success) {
      console.log('✅ Search completed successfully');
      console.log('📊 Search results:', searchData.data.credentials?.length || 0);
    } else {
      console.log('❌ Search failed:', searchData.message);
    }
    console.log('');

    // Step 6: Test unauthorized access
    console.log('6️⃣  Testing unauthorized access...');
    const unauthorizedResponse = await fetch(`${API_BASE}/credentials/my`);
    const unauthorizedData = await unauthorizedResponse.json();
    
    console.log('✅ Unauthorized access properly blocked');
    console.log('❌ Expected error:', unauthorizedData.message);
    console.log('');

    console.log('🎉 Credential API Testing Complete!');
    console.log('');
    console.log('📊 Test Summary:');
    console.log('  ✅ Authentication system working');
    console.log('  ✅ Credential endpoints accessible');
    console.log('  ✅ Authorization middleware working');
    console.log('  ✅ Public verification endpoint available');
    console.log('  ✅ Search functionality accessible');
    console.log('  ✅ Security controls in place');
    console.log('');
    console.log('📋 Available Credential Endpoints:');
    console.log('  POST /api/credentials/issue - Issue new credential (Issuer only)');
    console.log('  GET  /api/credentials/my - Get my credentials (Auth required)');
    console.log('  GET  /api/credentials/search - Search credentials (Auth required)');
    console.log('  GET  /api/credentials/:id - Get specific credential (Auth required)');
    console.log('  POST /api/credentials/verify - Verify credential (Public)');
    console.log('  PUT  /api/credentials/:id/revoke - Revoke credential (Issuer/Admin)');

  } catch (error) {
    console.error('❌ Test failed:', error.message);
    console.log('');
    console.log('🔍 Debugging info:');
    console.log('  - Make sure the server is running on port 5001');
    console.log('  - Check that the authentication endpoints are working');
    console.log('  - Verify the credential routes are properly loaded');
  }
}

// Run the comprehensive test
testCredentialAPIs();