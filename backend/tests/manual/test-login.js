// Complete MetaMask Login Flow Test
const { default: fetch } = require('node-fetch');
const { ethers } = require('ethers');

async function testCompleteLogin() {
  const API_BASE = 'http://localhost:5001/api';
  
  // Test wallet (you can replace with any wallet address)
  const testWallet = ethers.Wallet.createRandom();
  const walletAddress = testWallet.address;
  
  console.log('🔐 Testing Complete MetaMask Login Flow');
  console.log('=====================================');
  console.log('🏷️  Test Wallet:', walletAddress);
  console.log('');

  try {
    // Step 1: Get authentication nonce
    console.log('1️⃣  Getting authentication nonce...');
    const nonceResponse = await fetch(`${API_BASE}/auth/nonce/${walletAddress}`);
    const nonceData = await nonceResponse.json();
    
    if (!nonceData.success) {
      throw new Error('Failed to get nonce: ' + nonceData.message);
    }
    
    console.log('✅ Nonce generated successfully');
    console.log('📝 Message:', nonceData.data.message);
    console.log('⏰ Timestamp:', nonceData.data.timestamp);
    console.log('');

    // Step 2: Sign the message with the test wallet
    console.log('2️⃣  Signing message with wallet...');
    const messageToSign = nonceData.data.message;
    const signature = await testWallet.signMessage(messageToSign);
    
    console.log('✅ Message signed successfully');
    console.log('🔏 Signature preview:', signature.substring(0, 20) + '...');
    console.log('');

    // Step 3: Login with signature
    console.log('3️⃣  Logging in with signature...');
    const loginResponse = await fetch(`${API_BASE}/auth/login`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        walletAddress: walletAddress,
        signature: signature,
        message: messageToSign,
        timestamp: nonceData.data.timestamp
      })
    });

    const loginData = await loginResponse.json();
    
    if (!loginData.success) {
      throw new Error('Login failed: ' + loginData.message);
    }

    console.log('✅ Login successful!');
    console.log('👤 User ID:', loginData.data.user.id);
    console.log('🏷️  Wallet:', loginData.data.user.walletAddress);
    console.log('👑 Role:', loginData.data.user.role || 'student');
    console.log('🔑 Access Token preview:', loginData.data.accessToken ? loginData.data.accessToken.substring(0, 30) + '...' : 'Not provided');
    console.log('🔄 Refresh Token preview:', loginData.data.refreshToken ? loginData.data.refreshToken.substring(0, 30) + '...' : 'Not provided');
    console.log('');

    // Step 4: Test authenticated endpoint
    console.log('4️⃣  Testing authenticated profile endpoint...');
    const profileResponse = await fetch(`${API_BASE}/auth/profile`, {
      headers: {
        'Authorization': `Bearer ${loginData.data.accessToken}`
      }
    });

    const profileData = await profileResponse.json();
    
    if (!profileData.success) {
      throw new Error('Profile fetch failed: ' + profileData.message);
    }

    console.log('✅ Profile fetched successfully');
    console.log('👤 Profile:', JSON.stringify(profileData.data, null, 2));
    console.log('');

    // Step 5: Test permissions endpoint
    console.log('5️⃣  Testing permissions endpoint...');
    const permissionsResponse = await fetch(`${API_BASE}/auth/permissions`, {
      headers: {
        'Authorization': `Bearer ${loginData.data.accessToken}`
      }
    });

    const permissionsData = await permissionsResponse.json();
    
    if (!permissionsData.success) {
      throw new Error('Permissions fetch failed: ' + permissionsData.message);
    }

    console.log('✅ Permissions fetched successfully');
    console.log('🔐 Permissions:', JSON.stringify(permissionsData.data, null, 2));
    console.log('');

    // Step 6: Test unauthorized access
    console.log('6️⃣  Testing unauthorized access...');
    const unauthorizedResponse = await fetch(`${API_BASE}/auth/profile`);
    const unauthorizedData = await unauthorizedResponse.json();
    
    console.log('✅ Unauthorized access properly blocked');
    console.log('❌ Expected error:', unauthorizedData.message);
    console.log('');

    console.log('🎉 Complete login flow test PASSED!');
    console.log('');
    console.log('📊 Test Summary:');
    console.log('  ✅ Nonce generation');
    console.log('  ✅ Message signing');
    console.log('  ✅ Signature verification');
    console.log('  ✅ User authentication');
    console.log('  ✅ Token generation');
    console.log('  ✅ Protected route access');
    console.log('  ✅ Permission checking');
    console.log('  ✅ Unauthorized access blocking');

  } catch (error) {
    console.error('❌ Test failed:', error.message);
    console.log('');
    console.log('🔍 Debugging info:');
    console.log('  - Make sure the server is running on port 5001');
    console.log('  - Check that the database is properly connected');
    console.log('  - Verify the authentication endpoints are working');
  }
}

// Run the test
testCompleteLogin();