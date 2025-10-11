// Simple JavaScript test for authentication
const { default: fetch } = require('node-fetch');

async function testAuth() {
  const API_BASE = 'http://localhost:5001/api';
  const walletAddress = '0x2a8ACFF1384a2428a40FC96Bf5b6051B12086EC0';
  
  console.log('🔐 Testing SkillMaash Authentication');
  console.log('===================================');
  
  try {
    // Test 1: Get nonce
    console.log('1️⃣  Testing nonce endpoint...');
    const nonceResponse = await fetch(`${API_BASE}/auth/nonce/${walletAddress}`);
    const nonceData = await nonceResponse.json();
    
    console.log('✅ Nonce Response:', nonceData.success ? 'SUCCESS' : 'FAILED');
    if (nonceData.success) {
      console.log('📝 Message preview:', nonceData.data.message.substring(0, 50) + '...');
      console.log('⏰ Timestamp:', new Date(nonceData.data.timestamp).toLocaleString());
    }
    console.log('');

    // Test 2: Health check
    console.log('2️⃣  Testing health endpoint...');
    const healthResponse = await fetch(`${API_BASE}/../health`);
    const healthData = await healthResponse.json();
    
    console.log('✅ Health Response:', healthData.success ? 'SUCCESS' : 'FAILED');
    console.log('📊 Environment:', healthData.environment);
    console.log('');

    // Test 3: Blockchain test
    console.log('3️⃣  Testing blockchain connectivity...');
    const testResponse = await fetch(`${API_BASE}/test`);
    const testData = await testResponse.json();
    
    console.log('✅ Blockchain Test:', testData.success ? 'SUCCESS' : 'FAILED');
    if (testData.success) {
      console.log('🔗 Network:', testData.blockchain.network);
      console.log('📄 Contract:', testData.blockchain.contract);
      console.log('📊 Total Credentials:', testData.blockchain.totalCredentials);
    }
    console.log('');

    console.log('🎉 Basic API tests completed successfully!');
    console.log('');
    console.log('📋 Authentication Endpoints Available:');
    console.log('  GET  /api/auth/nonce/:walletAddress - Get auth nonce');
    console.log('  POST /api/auth/login - Login with signature');
    console.log('  GET  /api/auth/profile - Get user profile (auth required)');
    console.log('  PUT  /api/auth/profile - Update profile (auth required)');
    console.log('  GET  /api/auth/permissions - Check permissions (auth required)');

  } catch (error) {
    console.error('❌ Test failed:', error.message);
  }
}

testAuth();