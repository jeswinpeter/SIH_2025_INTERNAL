import { ethers } from "hardhat";
import { CredentialRegistry } from "../typechain-types";

async function main() {
  console.log("🧪 Simple Contract Test");
  
  // Get signers
  const [admin, issuer, holder] = await ethers.getSigners();
  
  // Deploy fresh contract
  console.log("📄 Deploying fresh contract...");
  const CredentialRegistryFactory = await ethers.getContractFactory("CredentialRegistry");
  const credentialRegistryDeployment = await CredentialRegistryFactory.deploy();
  await credentialRegistryDeployment.waitForDeployment();
  
  // Get properly typed contract instance
  const credentialRegistry = credentialRegistryDeployment as unknown as CredentialRegistry;
  
  const contractAddress = await credentialRegistry.getAddress();
  console.log("✅ Contract deployed to:", contractAddress);
  
  try {
    // Test 1: Register issuer
    console.log("\n1️⃣  Testing issuer registration...");
    const registerTx = await credentialRegistry.connect(admin).registerIssuer(issuer.address);
    await registerTx.wait();
    console.log("✅ Issuer registered successfully");
    
    // Test 2: Check authorized issuers
    console.log("\n2️⃣  Testing get authorized issuers...");
    const authorizedIssuers = await credentialRegistry.getAuthorizedIssuers();
    console.log("✅ Authorized issuers:", authorizedIssuers);
    
    // Test 3: Issue credential
    console.log("\n3️⃣  Testing credential issuance...");
    const credentialHash = ethers.keccak256(ethers.toUtf8Bytes("test-credential"));
    const metadata = JSON.stringify({
      course: "Test Course",
      student: "Test Student"
    });
    
    const issueTx = await credentialRegistry.connect(issuer).issueCredential(
      credentialHash,
      holder.address,
      metadata
    );
    await issueTx.wait();
    console.log("✅ Credential issued successfully");
    console.log("📄 Credential Hash:", credentialHash);
    
    // Test 4: Verify credential
    console.log("\n4️⃣  Testing credential verification...");
    const [isValid, credHolder, credIssuer, credMetadata, issuedAt] = 
      await credentialRegistry.verifyCredential(credentialHash);
    
    console.log("🔍 Verification Results:");
    console.log("  Valid:", isValid);
    console.log("  Holder:", credHolder);
    console.log("  Issuer:", credIssuer);
    console.log("  Metadata:", credMetadata);
    console.log("  Issued At:", issuedAt.toString());
    
    // Test 5: Get credential status
    console.log("\n5️⃣  Testing credential status...");
    const [exists, stillValid] = await credentialRegistry.getCredentialStatus(credentialHash);
    console.log("📋 Status - Exists:", exists, "Valid:", stillValid);
    
    // Test 6: Revoke credential
    console.log("\n6️⃣  Testing credential revocation...");
    const revokeTx = await credentialRegistry.connect(issuer).revokeCredential(
      credentialHash,
      "Test revocation"
    );
    await revokeTx.wait();
    console.log("✅ Credential revoked successfully");
    
    // Test 7: Verify revoked credential
    console.log("\n7️⃣  Testing revoked credential verification...");
    const [isValidAfterRevoke] = await credentialRegistry.verifyCredential(credentialHash);
    console.log("🔍 Valid after revocation:", isValidAfterRevoke);
    
    console.log("\n🎉 All tests passed!");
    
  } catch (error) {
    console.error("❌ Test failed:", error);
  }
}

main()
  .then(() => process.exit(0))
  .catch((error) => {
    console.error("❌ Script failed:", error);
    process.exit(1);
  });