import { ethers } from 'ethers';
import apiService from './api.service';
import { AuthResponse, NonceResponse, User } from '../types';

class AuthService {
  // Get nonce for wallet signature
  async getNonce(walletAddress: string): Promise<{ message: string; timestamp: number }> {
    try {
      const response: NonceResponse = await apiService.get(
        `/auth/nonce/${walletAddress}`
      );
      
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
      if (!window.ethereum) {
        throw new Error('MetaMask is not installed');
      }

      const provider = new ethers.BrowserProvider(window.ethereum);
      const signer = await provider.getSigner();
      const signature = await signer.signMessage(message);
      
      return signature;
    } catch (error) {
      console.error('Sign message error:', error);
      throw error;
    }
  }

  // Login with wallet signature
  async login(walletAddress: string, signature: string, message: string, timestamp: number): Promise<User> {
    try {
      const response: AuthResponse = await apiService.post('/auth/login', {
        walletAddress,
        signature,
        message,
        timestamp,
      });

      if (!response.success || !response.data) {
        throw new Error(response.message || 'Login failed');
      }

      // Store tokens
      apiService.setAuthToken(response.data.accessToken);
      localStorage.setItem('refreshToken', response.data.refreshToken);
      
      return response.data.user;
    } catch (error) {
      console.error('Login error:', error);
      throw error;
    }
  }

  // Complete MetaMask login flow
  async loginWithMetaMask(): Promise<User> {
    try {
      if (!window.ethereum) {
        throw new Error('MetaMask is not installed. Please install MetaMask to continue.');
      }

      // Request account access
      const accounts = await window.ethereum.request({
        method: 'eth_requestAccounts',
      });

      if (!accounts || accounts.length === 0) {
        throw new Error('No accounts found. Please connect your MetaMask wallet.');
      }

      const walletAddress = accounts[0];

      // Get nonce and timestamp
      const nonceData = await this.getNonce(walletAddress);

      // Sign message
      const signature = await this.signMessage(nonceData.message);

      // Login
      const user = await this.login(walletAddress, signature, nonceData.message, nonceData.timestamp);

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
      // Decode and check token validity (24 hour expiry)
      const decoded = JSON.parse(Buffer.from(token, 'base64').toString());
      const tokenAge = Date.now() - decoded.timestamp;
      const isValid = tokenAge < 24 * 60 * 60 * 1000; // 24 hours
      
      if (!isValid) {
        apiService.removeAuthToken();
        return false;
      }
      
      return true;
    } catch (error) {
      apiService.removeAuthToken();
      return false;
    }
  }
}

const authService = new AuthService();
export default authService;