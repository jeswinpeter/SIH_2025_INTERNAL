import { ethers } from "hardhat";
import fs from "fs";
import path from "path";
import { CredentialRegistry } from "../typechain-types";

async function main() {
  console.log("🚀 Starting CredentialRegistry deployment...");
  
  // Get the deployer account
  const [deployer] = await ethers.getSigners();
  console.log("📍 Deploying with account:", deployer.address);
  
  // Get account balance
  const balance = await ethers.provider.getBalance(deployer.address);
  console.log("💰 Account balance:", ethers.formatEther(balance), "ETH");
  
  // Deploy the contract
  console.log("📄 Deploying CredentialRegistry contract...");
  const CredentialRegistryFactory = await ethers.getContractFactory("CredentialRegistry");
  const credentialRegistryDeployment = await CredentialRegistryFactory.deploy();
  await credentialRegistryDeployment.waitForDeployment();
  
  // Get properly typed contract instance
  const credentialRegistry = credentialRegistryDeployment as unknown as CredentialRegistry;
  const contractAddress = await credentialRegistry.getAddress();
  
  console.log("✅ CredentialRegistry deployed to:", contractAddress);
  console.log("🔗 Transaction hash:", credentialRegistryDeployment.deploymentTransaction()?.hash);
  
  // Verify deployer has admin role
  const adminRole = await credentialRegistry.ADMIN_ROLE();
  const hasAdminRole = await credentialRegistry.hasRole(adminRole, deployer.address);
  console.log("👑 Deployer has admin role:", hasAdminRole);
  
  // Save deployment info
  const deploymentInfo = {
    network: (await ethers.provider.getNetwork()).name,
    chainId: (await ethers.provider.getNetwork()).chainId.toString(),
    contractAddress: contractAddress,
    deployerAddress: deployer.address,
    transactionHash: credentialRegistryDeployment.deploymentTransaction()?.hash,
    blockNumber: credentialRegistryDeployment.deploymentTransaction()?.blockNumber?.toString(),
    timestamp: new Date().toISOString(),
    gasUsed: credentialRegistryDeployment.deploymentTransaction()?.gasLimit?.toString(),
  };
  
  // Create deployments directory if it doesn't exist
  const deploymentsDir = path.join(process.cwd(), "deployments");
  if (!fs.existsSync(deploymentsDir)) {
    fs.mkdirSync(deploymentsDir);
  }
  
  // Save deployment info to file
  const deploymentFile = path.join(deploymentsDir, `credential-registry-${Date.now()}.json`);
  fs.writeFileSync(deploymentFile, JSON.stringify(deploymentInfo, null, 2));
  console.log("📝 Deployment info saved to:", deploymentFile);
  
  // Save latest deployment info
  const latestFile = path.join(deploymentsDir, "latest.json");
  fs.writeFileSync(latestFile, JSON.stringify(deploymentInfo, null, 2));
  console.log("📝 Latest deployment info saved to:", latestFile);
  
  // Log contract interaction examples
  console.log("\n🔧 Contract Interaction Examples:");
  console.log("Register an issuer:");
  console.log(`await credentialRegistry.registerIssuer("0x...");`);
  console.log("\nIssue a credential:");
  console.log(`await credentialRegistry.issueCredential("0x...", "0x...", "metadata");`);
  console.log("\nVerify a credential:");
  console.log(`await credentialRegistry.verifyCredential("0x...");`);
  
  return {
    contract: credentialRegistry,
    address: contractAddress,
    deploymentInfo
  };
}

// We recommend this pattern to be able to use async/await everywhere
// and properly handle errors.
main()
  .then(() => process.exit(0))
  .catch((error) => {
    console.error("❌ Deployment failed:", error);
    process.exit(1);
  });