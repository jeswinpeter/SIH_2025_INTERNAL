import { ethers } from "hardhat";

// Your deployed contract address on Amoy testnet
const CONTRACT_ADDRESS = "0xA1B7563567dF04ee5AE830ed9e3892d274a3EbA8";

import hre from "hardhat";

async function demonstrateUsage() {
  console.log("🚀 Starting Credential Registry Demonstration...\n");

  try {
    // 1. Deploy the contract (or connect to existing)
    console.log("📦 Deploying CredentialRegistry contract...");
    
    const CredentialRegistry = await hre.ethers.getContractFactory("CredentialRegistry");
  const deployedContract = CredentialRegistry.attach(CONTRACT_ADDRESS);
  const contract = deployedContract as any; // Type assertion for demo purposes
  
  // Get signers (we'll use your account for all roles in this demo)
  const [admin] = await hre.ethers.getSigners();
  const issuer = admin; // Using same account as issuer for demo
  const holder = admin; // Using same account as holder for demo
  
  console.log("👤 Admin (you):", admin.address);
  console.log("🏛️  Issuer (demo - same as admin):", issuer.address);
  console.log("🎓 Credential Holder (demo - same as admin):", holder.address);
  console.log("");

  try {
    // Step 1: Check current state
    console.log("📊 Current State:");
    const totalCredentials = await contract.getTotalCredentialsCount();
    const authorizedIssuers = await contract.getAuthorizedIssuers();
    console.log(`  - Total credentials: ${totalCredentials}`);
    console.log(`  - Authorized issuers: ${authorizedIssuers.length}`);
    console.log("");

    // Step 2: Register an issuer (Admin only)
    console.log("🔑 Step 1: Registering issuer...");
    const isAlreadyIssuer = await contract.isIssuerAuthorized(issuer.address);
    
    if (!isAlreadyIssuer) {
      const tx = await contract.connect(admin).registerIssuer(issuer.address);
      await tx.wait();
      console.log("✅ Issuer registered!");
    } else {
      console.log("ℹ️  Issuer already registered");
    }
    console.log("");

    // Step 3: Issue a credential (Issuer only)
    console.log("📜 Step 2: Issuing a credential...");
    
    const credentialData = {
      course: "Blockchain Development Fundamentals",
      institution: "SkillMaash Academy",
      studentName: "Alice Johnson",
      grade: "A+",
      completionDate: "2024-01-15",
      certificateId: "SKM-2024-001",
      skills: ["Solidity", "Smart Contracts", "Web3", "DeFi"]
    };

    const metadataJSON = JSON.stringify(credentialData);
    const credentialHash = ethers.keccak256(ethers.toUtf8Bytes(metadataJSON));
    
    console.log("🆔 Credential Hash:", credentialHash);
    
    // Check if credential already exists
    const credential = await contract.credentials(credentialHash);
    
    if (!credential.exists) {
      const tx = await contract.connect(issuer).issueCredential(
        credentialHash,
        holder.address,
        metadataJSON
      );
      await tx.wait();
      console.log("✅ Credential issued successfully!");
    } else {
      console.log("ℹ️  Credential already exists");
    }
    console.log("");

    // Step 4: Verify the credential (Anyone can do this)
    console.log("🔍 Step 3: Verifying the credential...");
    
    const verification = await contract.verifyCredential(credentialHash);
    console.log("📋 Verification Results:");
    console.log(`  - Valid: ${verification.isValid}`);
    console.log(`  - Holder: ${verification.holder}`);
    console.log(`  - Issuer: ${verification.issuer}`);
    console.log(`  - Issued At: ${new Date(Number(verification.issuedAt) * 1000).toISOString()}`);
    console.log(`  - Metadata: ${JSON.stringify(JSON.parse(verification.metadata), null, 2)}`);
    console.log("");

    // Step 5: Get holder's credentials
    console.log("🎓 Step 4: Getting holder's credentials...");
    const holderCredentials = await contract.holderCredentials(holder.address, 0);
    console.log(`📄 Holder has credential: ${holderCredentials}`);
    console.log("");

    // Step 6: Final state
    console.log("📈 Final State:");
    const finalCredentials = await contract.getTotalCredentialsCount();
    const finalIssuers = await contract.getAuthorizedIssuers();
    console.log(`  - Total credentials: ${finalCredentials}`);
    console.log(`  - Authorized issuers: ${finalIssuers.length}`);
    console.log("");

    console.log("🎉 Usage demonstration completed successfully!");
    console.log("🔗 View on PolygonScan: https://amoy.polygonscan.com/address/" + CONTRACT_ADDRESS);

  } catch (error) {
    console.error("❌ Error during demonstration:", error);
  }
}

// For web3 frontend developers
function showFrontendExample() {
  console.log("\n💻 Frontend Integration Example:");
  console.log("==================================");
  
  const frontendCode = `
// React + ethers.js example
import { ethers } from "ethers";

const CONTRACT_ADDRESS = "${CONTRACT_ADDRESS}";
const CONTRACT_ABI = [...]; // Your contract ABI

// Connect to MetaMask
async function connectWallet() {
  const provider = new ethers.BrowserProvider(window.ethereum);
  const signer = await provider.getSigner();
  const contract = new ethers.Contract(CONTRACT_ADDRESS, CONTRACT_ABI, signer);
  return contract;
}

// Verify a credential
async function verifyCredential(credentialHash) {
  const contract = await connectWallet();
  const result = await contract.verifyCredential(credentialHash);
  
  return {
    isValid: result.isValid,
    holder: result.holder,
    issuer: result.issuer,
    metadata: JSON.parse(result.metadata),
    issuedAt: new Date(Number(result.issuedAt) * 1000)
  };
}

// Usage in React component
function CredentialVerifier() {
  const [credential, setCredential] = useState(null);
  
  const handleVerify = async (hash) => {
    try {
      const result = await verifyCredential(hash);
      setCredential(result);
    } catch (error) {
      console.error("Verification failed:", error);
    }
  };
  
  return (
    <div>
      <input 
        placeholder="Enter credential hash"
        onChange={(e) => handleVerify(e.target.value)}
      />
      {credential && (
        <div>
          <h3>Credential Details</h3>
          <p>Valid: {credential.isValid ? "✅" : "❌"}</p>
          <p>Holder: {credential.holder}</p>
          <p>Course: {credential.metadata.course}</p>
        </div>
      )}
    </div>
  );
}
`;
  
  console.log(frontendCode);
}

demonstrateUsage()
  .then(() => {
    showFrontendExample();
    process.exit(0);
  })
  .catch((error) => {
    console.error(error);
    process.exit(1);
  });