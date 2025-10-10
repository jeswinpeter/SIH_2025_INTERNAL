import { ethers } from "hardhat";
import { CredentialRegistry } from "../typechain-types";

async function main() {
  console.log("🔧 CredentialRegistry Interaction Script");
  
  // Deploy fresh contract for this demo
  console.log("📄 Deploying fresh contract for demo...");
  const CredentialRegistryFactory = await ethers.getContractFactory("CredentialRegistry");
  const credentialRegistryDeployment = await CredentialRegistryFactory.deploy();
  await credentialRegistryDeployment.waitForDeployment();
  
  // Get properly typed contract instance
  const credentialRegistry = credentialRegistryDeployment as unknown as CredentialRegistry;
  const contractAddress = await credentialRegistry.getAddress();
  
  console.log("📍 Contract Address:", contractAddress);
  
  // Get signers
  const [admin, issuer, holder, verifier] = await ethers.getSigners();
  console.log("👑 Admin:", admin.address);
  console.log("🏛️  Issuer:", issuer.address);
  console.log("🎓 Holder:", holder.address);
  console.log("✅ Verifier:", verifier.address);
  
  console.log("\n🚀 Starting demo interaction...");
  
  try {
    // 1. Register an issuer
    console.log("\n1️⃣  Registering issuer...");
    const registerTx = await credentialRegistry.connect(admin).registerIssuer(issuer.address);
    await registerTx.wait();
    console.log("✅ Issuer registered:", issuer.address);
    
    // 2. Check authorized issuers
    console.log("\n2️⃣  Getting authorized issuers...");
    const authorizedIssuers = await credentialRegistry.getAuthorizedIssuers();
    console.log("🔍 Authorized issuers:", authorizedIssuers.length);
    
    // 3. Issue a credential
    console.log("\n3️⃣  Issuing credential...");
    const credentialData = {
      course: "Blockchain Development Fundamentals",
      institution: "SkillMaash Academy",
      studentName: "Alice Johnson",
      grade: "A+",
      completionDate: "2024-01-15",
      certificateId: "SKM-2024-001"
    };
    
    const credentialHash = ethers.keccak256(ethers.toUtf8Bytes(JSON.stringify(credentialData)));
    const metadata = JSON.stringify(credentialData);
    
    const issueTx = await credentialRegistry.connect(issuer).issueCredential(
      credentialHash,
      holder.address,
      metadata
    );
    await issueTx.wait();
    console.log("✅ Credential issued!");
    console.log("📄 Credential Hash:", credentialHash);
    
    // 4. Verify the credential
    console.log("\n4️⃣  Verifying credential...");
    const [isValid, credHolder, credIssuer, credMetadata, issuedAt] = 
      await credentialRegistry.verifyCredential(credentialHash);
    
    console.log("🔍 Verification Results:");
    console.log("  Valid:", isValid);
    console.log("  Holder:", credHolder);
    console.log("  Issuer:", credIssuer);
    console.log("  Issued At:", new Date(Number(issuedAt) * 1000).toISOString());
    console.log("  Metadata:", JSON.parse(credMetadata));
    
    // 5. Log verification (for analytics)
    const logTx = await credentialRegistry.connect(verifier).logVerification(credentialHash);
    await logTx.wait();
    console.log("📊 Verification logged by:", verifier.address);
    
    // 6. Get holder's credentials
    console.log("\n5️⃣  Getting holder's credentials...");
    const holderCredentials = await credentialRegistry.getHolderCredentials(holder.address);
    console.log("🎓 Holder's credentials:", holderCredentials.length);
    holderCredentials.forEach((hash: string, index: number) => {
      console.log(`  ${index + 1}. ${hash}`);
    });
    
    // 7. Get issuer's credentials
    console.log("\n6️⃣  Getting issuer's credentials...");
    const issuerCredentials = await credentialRegistry.getIssuerCredentials(issuer.address);
    console.log("🏛️  Issuer's credentials:", issuerCredentials.length);
    
    // 8. Get total credentials count
    const totalCount = await credentialRegistry.getTotalCredentialsCount();
    console.log("📈 Total credentials in registry:", totalCount.toString());
    
    // 9. Demonstrate revocation
    console.log("\n7️⃣  Demonstrating credential revocation...");
    const revokeTx = await credentialRegistry.connect(issuer).revokeCredential(
      credentialHash,
      "Student failed final assessment"
    );
    await revokeTx.wait();
    console.log("🚫 Credential revoked");
    
    // 10. Verify revoked credential
    console.log("\n8️⃣  Verifying revoked credential...");
    const [isValidAfterRevoke] = await credentialRegistry.verifyCredential(credentialHash);
    console.log("🔍 Valid after revocation:", isValidAfterRevoke);
    
    // 11. Get credential status
    const [exists, stillValid] = await credentialRegistry.getCredentialStatus(credentialHash);
    console.log("📋 Credential Status:");
    console.log("  Exists:", exists);
    console.log("  Valid:", stillValid);
    
    console.log("\n🎉 Demo completed successfully!");
    
    // Summary
    console.log("\n📊 Summary:");
    const finalAuthorizedIssuers = await credentialRegistry.getAuthorizedIssuers();
    console.log("- Authorized issuers:", finalAuthorizedIssuers.length);
    console.log("- Total credentials:", (await credentialRegistry.getTotalCredentialsCount()).toString());
    console.log("- Contract address:", contractAddress);
    
  } catch (error) {
    console.error("❌ Error during interaction:", error);
  }
}

main()
  .then(() => process.exit(0))
  .catch((error) => {
    console.error("❌ Script failed:", error);
    process.exit(1);
  });