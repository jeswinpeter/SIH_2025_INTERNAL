import { ethers } from "hardhat";

// Your deployed contract address on Amoy testnet
const CONTRACT_ADDRESS = "0xA1B7563567dF04ee5AE830ed9e3892d274a3EbA8";

async function main() {
  console.log("🌐 Connecting to Amoy testnet...");
  
  // Get the contract
  const CredentialRegistry = await ethers.getContractFactory("CredentialRegistry");
  const contract = CredentialRegistry.attach(CONTRACT_ADDRESS);
  
  // Get signers
  const [admin] = await ethers.getSigners();
  console.log("👤 Admin address:", admin.address);
  
  try {
    // Check if contract is deployed and accessible
    const hasAdminRole = await contract.hasRole(await contract.DEFAULT_ADMIN_ROLE(), admin.address);
    console.log("🔑 Is admin:", hasAdminRole);
    
    // Get total credentials
    const totalCredentials = await contract.getTotalCredentialsCount();
    console.log("📊 Total credentials in registry:", totalCredentials.toString());
    
    // Get authorized issuers
    const authorizedIssuers = await contract.getAuthorizedIssuers();
    console.log("🏛️  Authorized issuers:", authorizedIssuers.length);
    console.log("📋 Issuer addresses:", authorizedIssuers);
    
    console.log("\n✅ Successfully connected to your testnet contract!");
    console.log(`🔗 View on PolygonScan: https://amoy.polygonscan.com/address/${CONTRACT_ADDRESS}`);
    
  } catch (error) {
    console.error("❌ Error connecting to contract:", error);
  }
}

main()
  .then(() => process.exit(0))
  .catch((error) => {
    console.error(error);
    process.exit(1);
  });