import { ethers } from 'ethers';
import config from '../config';
import logger from '../config/logger';

// Your contract ABI (from the artifacts)
const CREDENTIAL_REGISTRY_ABI = [
  // Role management
  "function DEFAULT_ADMIN_ROLE() view returns (bytes32)",
  "function ADMIN_ROLE() view returns (bytes32)", 
  "function ISSUER_ROLE() view returns (bytes32)",
  "function hasRole(bytes32 role, address account) view returns (bool)",
  "function grantRole(bytes32 role, address account)",
  "function revokeRole(bytes32 role, address account)",
  
  // Issuer management
  "function registerIssuer(address issuer)",
  "function revokeIssuer(address issuer)",
  "function getAuthorizedIssuers() view returns (address[])",
  "function isIssuerAuthorized(address issuer) view returns (bool)",
  
  // Credential management
  "function issueCredential(bytes32 credentialHash, address holder, string metadata)",
  "function revokeCredential(bytes32 credentialHash)",
  "function verifyCredential(bytes32 credentialHash) view returns (tuple(bool isValid, address holder, address issuer, string metadata, uint256 issuedAt, bool exists))",
  "function credentials(bytes32) view returns (tuple(bytes32 credentialHash, address holder, address issuer, string metadata, uint256 issuedAt, bool isValid, bool exists))",
  
  // Holder and issuer queries
  "function holderCredentials(address holder, uint256 index) view returns (bytes32)",
  "function issuerCredentials(address issuer, uint256 index) view returns (bytes32)",
  
  // Statistics
  "function getTotalCredentialsCount() view returns (uint256)",
  
  // Contract management
  "function pause()",
  "function unpause()",
  "function paused() view returns (bool)",
  
  // Events
  "event IssuerRegistered(address indexed issuer, address indexed admin)",
  "event IssuerRevoked(address indexed issuer, address indexed admin)",
  "event CredentialIssued(bytes32 indexed credentialHash, address indexed holder, address indexed issuer, string metadata)",
  "event CredentialRevoked(bytes32 indexed credentialHash, address indexed revoker)",
  "event CredentialVerified(bytes32 indexed credentialHash, address indexed verifier)"
];

export class BlockchainService {
  private provider: ethers.JsonRpcProvider;
  private wallet: ethers.Wallet;
  private contract: ethers.Contract;

  constructor() {
    this.provider = new ethers.JsonRpcProvider(config.RPC_URL);
    this.wallet = new ethers.Wallet(config.PRIVATE_KEY, this.provider);
    this.contract = new ethers.Contract(config.CONTRACT_ADDRESS, CREDENTIAL_REGISTRY_ABI, this.wallet);
  }

  // Get contract instance for read operations (no wallet needed)
  public getReadOnlyContract(): ethers.Contract {
    return new ethers.Contract(config.CONTRACT_ADDRESS, CREDENTIAL_REGISTRY_ABI, this.provider);
  }

  // Admin functions
  async registerIssuer(issuerAddress: string): Promise<{ success: boolean; txHash?: string; error?: string }> {
    try {
      logger.info(`Registering issuer: ${issuerAddress}`);
      
      // Check if already an issuer
      const isAlreadyIssuer = await this.contract.isIssuerAuthorized(issuerAddress);
      if (isAlreadyIssuer) {
        return { success: false, error: 'Address is already an authorized issuer' };
      }

      const tx = await this.contract.registerIssuer(issuerAddress);
      await tx.wait();
      
      logger.info(`Issuer registered successfully. TX: ${tx.hash}`);
      return { success: true, txHash: tx.hash };
    } catch (error: any) {
      logger.error('Error registering issuer:', error);
      return { success: false, error: error.message };
    }
  }

  async revokeIssuer(issuerAddress: string): Promise<{ success: boolean; txHash?: string; error?: string }> {
    try {
      logger.info(`Revoking issuer: ${issuerAddress}`);
      
      const tx = await this.contract.revokeIssuer(issuerAddress);
      await tx.wait();
      
      logger.info(`Issuer revoked successfully. TX: ${tx.hash}`);
      return { success: true, txHash: tx.hash };
    } catch (error: any) {
      logger.error('Error revoking issuer:', error);
      return { success: false, error: error.message };
    }
  }

  // Issuer functions
  async issueCredential(
    credentialHash: string, 
    holderAddress: string, 
    metadata: string
  ): Promise<{ success: boolean; txHash?: string; error?: string }> {
    try {
      logger.info(`Issuing credential: ${credentialHash} to ${holderAddress}`);
      
      // Check if credential already exists
      const credential = await this.contract.credentials(credentialHash);
      if (credential.exists) {
        return { success: false, error: 'Credential with this hash already exists' };
      }

      const tx = await this.contract.issueCredential(credentialHash, holderAddress, metadata);
      await tx.wait();
      
      logger.info(`Credential issued successfully. TX: ${tx.hash}`);
      return { success: true, txHash: tx.hash };
    } catch (error: any) {
      logger.error('Error issuing credential:', error);
      return { success: false, error: error.message };
    }
  }

  async revokeCredential(credentialHash: string): Promise<{ success: boolean; txHash?: string; error?: string }> {
    try {
      logger.info(`Revoking credential: ${credentialHash}`);
      
      const tx = await this.contract.revokeCredential(credentialHash);
      await tx.wait();
      
      logger.info(`Credential revoked successfully. TX: ${tx.hash}`);
      return { success: true, txHash: tx.hash };
    } catch (error: any) {
      logger.error('Error revoking credential:', error);
      return { success: false, error: error.message };
    }
  }

  // Read functions (anyone can call)
  async verifyCredential(credentialHash: string): Promise<{
    isValid: boolean;
    holder: string;
    issuer: string;
    metadata: any;
    issuedAt: Date;
    exists: boolean;
  } | null> {
    try {
      const readOnlyContract = this.getReadOnlyContract();
      const result = await readOnlyContract.verifyCredential(credentialHash);
      
      return {
        isValid: result.isValid,
        holder: result.holder,
        issuer: result.issuer,
        metadata: JSON.parse(result.metadata),
        issuedAt: new Date(Number(result.issuedAt) * 1000),
        exists: result.exists
      };
    } catch (error: any) {
      logger.error('Error verifying credential:', error);
      return null;
    }
  }

  async getCredentialDetails(credentialHash: string) {
    try {
      const readOnlyContract = this.getReadOnlyContract();
      const credential = await readOnlyContract.credentials(credentialHash);
      
      if (!credential.exists) {
        return null;
      }

      return {
        credentialHash: credential.credentialHash,
        holder: credential.holder,
        issuer: credential.issuer,
        metadata: JSON.parse(credential.metadata),
        issuedAt: new Date(Number(credential.issuedAt) * 1000),
        isValid: credential.isValid,
        exists: credential.exists
      };
    } catch (error: any) {
      logger.error('Error getting credential details:', error);
      return null;
    }
  }

  async getAuthorizedIssuers(): Promise<string[]> {
    try {
      const readOnlyContract = this.getReadOnlyContract();
      return await readOnlyContract.getAuthorizedIssuers();
    } catch (error: any) {
      logger.error('Error getting authorized issuers:', error);
      return [];
    }
  }

  async isIssuerAuthorized(address: string): Promise<boolean> {
    try {
      const readOnlyContract = this.getReadOnlyContract();
      return await readOnlyContract.isIssuerAuthorized(address);
    } catch (error: any) {
      logger.error('Error checking issuer authorization:', error);
      return false;
    }
  }

  async getTotalCredentialsCount(): Promise<number> {
    try {
      const readOnlyContract = this.getReadOnlyContract();
      const count = await readOnlyContract.getTotalCredentialsCount();
      return Number(count);
    } catch (error: any) {
      logger.error('Error getting total credentials count:', error);
      return 0;
    }
  }

  async getHolderCredentials(holderAddress: string): Promise<string[]> {
    try {
      const readOnlyContract = this.getReadOnlyContract();
      const credentials: string[] = [];
      let index = 0;
      
      // Get all credentials for holder (loop until error)
      while (true) {
        try {
          const credentialHash = await readOnlyContract.holderCredentials(holderAddress, index);
          if (credentialHash && credentialHash !== ethers.ZeroHash) {
            credentials.push(credentialHash);
            index++;
          } else {
            break;
          }
        } catch {
          break;
        }
      }
      
      return credentials;
    } catch (error: any) {
      logger.error('Error getting holder credentials:', error);
      return [];
    }
  }

  async getIssuerCredentials(issuerAddress: string): Promise<string[]> {
    try {
      const readOnlyContract = this.getReadOnlyContract();
      const credentials: string[] = [];
      let index = 0;
      
      // Get all credentials for issuer (loop until error)
      while (true) {
        try {
          const credentialHash = await readOnlyContract.issuerCredentials(issuerAddress, index);
          if (credentialHash && credentialHash !== ethers.ZeroHash) {
            credentials.push(credentialHash);
            index++;
          } else {
            break;
          }
        } catch {
          break;
        }
      }
      
      return credentials;
    } catch (error: any) {
      logger.error('Error getting issuer credentials:', error);
      return [];
    }
  }

  // Utility functions
  async isContractPaused(): Promise<boolean> {
    try {
      const readOnlyContract = this.getReadOnlyContract();
      return await readOnlyContract.paused();
    } catch (error: any) {
      logger.error('Error checking if contract is paused:', error);
      return false;
    }
  }

  async hasAdminRole(address: string): Promise<boolean> {
    try {
      const readOnlyContract = this.getReadOnlyContract();
      const adminRole = await readOnlyContract.DEFAULT_ADMIN_ROLE();
      return await readOnlyContract.hasRole(adminRole, address);
    } catch (error: any) {
      logger.error('Error checking admin role:', error);
      return false;
    }
  }

  // Generate credential hash from metadata
  generateCredentialHash(metadata: any): string {
    const metadataString = typeof metadata === 'string' ? metadata : JSON.stringify(metadata);
    return ethers.keccak256(ethers.toUtf8Bytes(metadataString));
  }

  // Get network info
  async getNetworkInfo() {
    try {
      const network = await this.provider.getNetwork();
      const blockNumber = await this.provider.getBlockNumber();
      
      return {
        chainId: Number(network.chainId),
        name: network.name,
        blockNumber,
        contractAddress: config.CONTRACT_ADDRESS
      };
    } catch (error: any) {
      logger.error('Error getting network info:', error);
      return null;
    }
  }
}

// Export singleton instance
export const blockchainService = new BlockchainService();