import apiService from './api.service';
import { AuthResponse, NonceResponse, User } from '../types';

class AuthService {
  // Get nonce for wallet signature
  async getNonce(walletAddress: string): Promise<{ message: string; timestamp: number }> {
    try {
      console.log('Getting nonce for wallet:', walletAddress);
      const response: NonceResponse = await apiService.get(
        `/auth/nonce/${walletAddress}`
      );
      
      console.log('Nonce response:', response);
      
      if (!response.success || !response.data?.message || !response.data?.timestamp) {
        throw new Error('Failed to get nonce');
      }
      
      return {
        message: response.data.message,
        timestamp: response.data.timestamp
      };
    } catch (error) {
      console.error('Get nonce error:', error);
      throw error;
    }
  }

  // Sign message with MetaMask
  async signMessage(message: string): Promise<string> {
    try {
      console.log('Signing message:', message);
      
      if (!window.ethereum) {
        throw new Error('MetaMask is not installed');
      }

      // Get current accounts
      const accounts = await window.ethereum.request({
        method: 'eth_accounts',
      });

      if (!accounts || accounts.length === 0) {
        throw new Error('No accounts found. Please connect MetaMask first.');
      }

      const account = accounts[0];
      console.log('Signing with account:', account);

      // Use personal_sign method directly for better compatibility
      console.log('Requesting signature via personal_sign...');
      const signature = await window.ethereum.request({
        method: 'personal_sign',
        params: [message, account],
      });
      
      console.log('Message signed successfully:', signature);
      return signature;
      
    } catch (error: any) {
      console.error('Sign message error:', error);
      
      // Provide more specific error messages
      if (error.code === 4001) {
        throw new Error('Signature rejected by user. Please try again and approve the signature request.');
      } else if (error.code === -32603) {
        throw new Error('MetaMask internal error. Please refresh the page and try again.');
      } else if (error.message?.includes('User denied')) {
        throw new Error('Signature rejected. Please approve the signature request in MetaMask.');
      }
      
      throw error;
    }
  }

  // Login with wallet signature
  async login(walletAddress: string, signature: string, message: string, timestamp: number): Promise<User> {
    try {
      console.log('Sending login request with:', { walletAddress, signature, message, timestamp });
      
      const response: AuthResponse = await apiService.post('/auth/login', {
        walletAddress,
        signature,
        message,
        timestamp,
      });

      console.log('Login response:', response);

      if (!response.success || !response.data) {
        throw new Error(response.message || 'Login failed');
      }

      // Store tokens
      console.log('Storing tokens...');
      apiService.setAuthToken(response.data.accessToken);
      localStorage.setItem('refreshToken', response.data.refreshToken);
      
      console.log('Login completed successfully');
      return response.data.user;
    } catch (error) {
      console.error('Login error:', error);
      throw error;
    }
  }

  // Complete MetaMask login flow
  async loginWithMetaMask(): Promise<User> {
    try {
      console.log('Starting MetaMask login flow...');
      
      if (!window.ethereum) {
        throw new Error('MetaMask is not installed. Please install MetaMask to continue.');
      }

      // Check if MetaMask is connected and on the right network
      console.log('Checking MetaMask connection...');
      
      // Check if MetaMask is available and connected
      try {
        // Try to check if MetaMask is unlocked (this may not work in all versions)
        const unlockResult = await window.ethereum.request({
          method: 'eth_accounts'
        });
        console.log('MetaMask connection check - existing accounts:', unlockResult.length);
      } catch (unlockError) {
        console.log('Could not check existing MetaMask connection:', unlockError);
      }
      
      // Request account access first
      console.log('Requesting account access...');
      const accounts = await window.ethereum.request({
        method: 'eth_requestAccounts',
      });

      if (!accounts || accounts.length === 0) {
        throw new Error('No accounts found. Please connect your MetaMask wallet.');
      }

      const walletAddress = accounts[0];
      console.log('Connected wallet:', walletAddress);

      // Check network
      const chainId = await window.ethereum.request({ method: 'eth_chainId' });
      console.log('Current chain ID:', chainId, 'Expected: 0x13882 (80002)');
      
      if (parseInt(chainId, 16) !== 80002) {
        console.log('Wrong network detected, user needs to switch to Polygon Amoy');
        // We could auto-switch here, but let's first see if this is the issue
      }

      // Get nonce and timestamp
      console.log('Getting nonce...');
      const nonceData = await this.getNonce(walletAddress);
      console.log('Received nonce data:', nonceData);

      // Test a simple signature first
      console.log('Testing simple signature...');
      try {
        const testSignature = await window.ethereum.request({
          method: 'personal_sign',
          params: ['Hello World Test', walletAddress],
        });
        console.log('Simple signature test successful:', testSignature);
      } catch (testError: any) {
        console.error('Simple signature test failed:', testError);
        throw new Error(`MetaMask signature test failed: ${testError.message}`);
      }

      // Now try the actual message signature
      console.log('Requesting signature for login message...');
      const signature = await this.signMessage(nonceData.message);
      console.log('Received signature:', signature);

      // Login
      console.log('Sending login request...');
      const user = await this.login(walletAddress, signature, nonceData.message, nonceData.timestamp);
      console.log('Login successful:', user);

      return user;
    } catch (error) {
      console.error('MetaMask login error:', error);
      throw error;
    }
  }

  // Logout
  async logout(): Promise<void> {
    try {
      await apiService.post('/auth/logout');
    } catch (error) {
      console.error('Logout error:', error);
    } finally {
      apiService.removeAuthToken();
    }
  }

  // Get current user profile
  async getProfile(): Promise<User> {
    try {
      const response: any = await apiService.get('/auth/profile');
      
      if (!response.success || !response.data?.user) {
        throw new Error('Failed to get user profile');
      }
      
      return response.data.user;
    } catch (error) {
      console.error('Get profile error:', error);
      throw error;
    }
  }

  // Update user profile
  async updateProfile(profileData: any): Promise<User> {
    try {
      const response: any = await apiService.put('/auth/profile', profileData);
      
      if (!response.success || !response.data?.user) {
        throw new Error('Failed to update profile');
      }
      
      return response.data.user;
    } catch (error) {
      console.error('Update profile error:', error);
      throw error;
    }
  }

  // Check if user is authenticated
  // Check if token is authenticated and valid
  isAuthenticated(): boolean {
    const token = apiService.getAuthToken();
    if (!token) {
      return false;
    }

    try {
      // Parse JWT token (format: header.payload.signature)
      const parts = token.split('.');
      if (parts.length !== 3) {
        console.log('Invalid JWT format');
        apiService.removeAuthToken();
        return false;
      }

      // Decode the payload (second part)
      const payload = JSON.parse(atob(parts[1]));
      
      // Check if token has expired
      if (payload.exp && payload.exp * 1000 < Date.now()) {
        console.log('Token has expired');
        apiService.removeAuthToken();
        return false;
      }
      
      return true;
    } catch (error) {
      console.error('Token validation error:', error);
      apiService.removeAuthToken();
      return false;
    }
  }
}

const authService = new AuthService();
export default authService;