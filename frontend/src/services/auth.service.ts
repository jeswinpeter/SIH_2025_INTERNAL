import apiService from './api.service';
import { AuthResponse, NonceResponse, User } from '../types';

class AuthService {
  // Test if MetaMask is responsive
  private async testMetaMaskResponsiveness(): Promise<boolean> {
    try {
      if (!window.ethereum) return false;
      
      // Quick test with very short timeout
      await Promise.race([
        window.ethereum.request({ method: 'eth_accounts' }),
        new Promise((_, reject) => 
          setTimeout(() => reject(new Error('Not responsive')), 2000)
        )
      ]);
      return true;
    } catch {
      return false;
    }
  }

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

      // Get current accounts with timeout
      const accounts = await Promise.race([
        window.ethereum.request({
          method: 'eth_accounts',
        }),
        new Promise((_, reject) => 
          setTimeout(() => reject(new Error('MetaMask connection timeout')), 5000)
        )
      ]) as string[];

      if (!accounts || accounts.length === 0) {
        throw new Error('No accounts found. Please connect MetaMask first.');
      }

      const account = accounts[0];
      console.log('Signing with account:', account);

      // Use personal_sign method directly for better compatibility with timeout
      console.log('Requesting signature via personal_sign...');
      const signature = await Promise.race([
        window.ethereum.request({
          method: 'personal_sign',
          params: [message, account],
        }),
        new Promise((_, reject) => 
          setTimeout(() => reject(new Error('Signature request timeout - please approve the signature in MetaMask')), 20000)
        )
      ]) as string;
      
      console.log('Message signed successfully:', signature);
      return signature;
      
    } catch (error: any) {
      console.error('Sign message error:', error);
      
      // Provide more specific error messages
      if (error.code === 4001 || error.code === 'ACTION_REJECTED') {
        throw new Error('Signature rejected by user. Please try again and approve the signature request.');
      } else if (error.code === -32603) {
        throw new Error('MetaMask internal error. Please refresh the page and try again.');
      } else if (error.message?.includes('User denied') || error.message?.includes('rejected')) {
        throw new Error('Signature rejected. Please approve the signature request in MetaMask.');
      } else if (error.message?.includes('timeout')) {
        throw new Error('Signature request timeout. Please ensure MetaMask is unlocked and try again.');
      }
      
      throw new Error(`Signature failed: ${error.message || 'Unknown error'}`);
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

      // Test MetaMask responsiveness first
      console.log('Testing MetaMask responsiveness...');
      const isResponsive = await this.testMetaMaskResponsiveness();
      if (!isResponsive) {
        throw new Error('MetaMask is not responding. Please ensure MetaMask is unlocked and refresh the page.');
      }

      // Request account access first with shorter timeout
      console.log('Requesting account access...');
      const accounts = await Promise.race([
        window.ethereum.request({
          method: 'eth_requestAccounts',
        }),
        new Promise((_, reject) => 
          setTimeout(() => reject(new Error('MetaMask connection timeout - please check if MetaMask is unlocked and try again')), 8000)
        )
      ]) as string[];

      if (!accounts || accounts.length === 0) {
        throw new Error('No accounts found. Please connect your MetaMask wallet.');
      }

      const walletAddress = accounts[0];
      console.log('Connected wallet:', walletAddress);

      // Skip network check for now to avoid complications
      console.log('Skipping network check for development...');

      // Get nonce and timestamp
      console.log('Getting nonce...');
      const nonceData = await this.getNonce(walletAddress);
      console.log('Received nonce data:', nonceData);

      // Request signature for login message directly (skip test signature)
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
      // Check if we're in testing mode (either via testing_mode flag or presence of test auth data)
      const isTestingMode = localStorage.getItem('testing_mode') === 'true' || 
                           (localStorage.getItem('auth_token') && localStorage.getItem('user_data'));
      
      if (isTestingMode) {
        // Clear all test-related localStorage items
        localStorage.removeItem('test_user');
        localStorage.removeItem('testing_mode');
        localStorage.removeItem('auth_token');
        localStorage.removeItem('refresh_token');
        localStorage.removeItem('user_data');
        return;
      }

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
      // Check if we're in testing mode (either via testing_mode flag or presence of test auth data)
      const isTestingMode = localStorage.getItem('testing_mode') === 'true' || 
                           (localStorage.getItem('auth_token') && localStorage.getItem('user_data'));
      
      console.log('AuthService.getProfile: Testing mode:', isTestingMode);
      
      if (isTestingMode) {
        // Try to get test user data from either source
        let testUserData = localStorage.getItem('test_user');
        if (!testUserData) {
          testUserData = localStorage.getItem('user_data');
        }
        
        console.log('AuthService.getProfile: Test user data found:', !!testUserData);
        
        if (testUserData) {
          const userData = JSON.parse(testUserData);
          console.log('AuthService.getProfile: Returning test user:', userData);
          return userData;
        }
        console.error('AuthService.getProfile: No test user data found in testing mode');
        throw new Error('No test user data found');
      }

      console.log('AuthService.getProfile: Making API call...');
      const response: any = await apiService.get('/auth/profile');
      
      if (!response.success || !response.data?.user) {
        throw new Error('Failed to get user profile');
      }
      
      return response.data.user;
    } catch (error) {
      console.error('Get profile error:', error);
      // If we're in testing mode and there's an error, don't throw - return a basic error
      const isTestingMode = localStorage.getItem('testing_mode') === 'true';
      if (isTestingMode) {
        console.error('AuthService.getProfile: Error in testing mode, check localStorage data');
      }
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
    // Check if we're in testing mode (either via testing_mode flag or presence of test auth data)
    const isTestingMode = localStorage.getItem('testing_mode') === 'true' || 
                         (localStorage.getItem('auth_token') && localStorage.getItem('user_data'));
    
    console.log('AuthService.isAuthenticated: Testing mode:', isTestingMode);
    
    if (isTestingMode) {
      // Check for test user data (either test_user or user_data)
      const testUser = localStorage.getItem('test_user') || localStorage.getItem('user_data');
      const authToken = localStorage.getItem('auth_token');
      const result = !!(testUser && authToken);
      console.log('AuthService.isAuthenticated: Test mode result:', result, { testUser: !!testUser, authToken: !!authToken });
      return result;
    }

    const token = apiService.getAuthToken();
    if (!token) {
      console.log('AuthService.isAuthenticated: No token found');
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
      
      console.log('AuthService.isAuthenticated: Valid JWT token');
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