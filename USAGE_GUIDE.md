# 🎯 How to Use Your CredentialRegistry Contract

Your contract is deployed at: **0xA1B7563567dF04ee5AE830ed9e3892d274a3EbA8** on Polygon Amoy Testnet

## 🚀 Quick Usage Options

### 1. **Local Testing (Development)**

```bash
# Run all functions locally
npm run interact
```

### 2. **Testnet Interaction (Live Blockchain)**

```bash
# Connect to your live contract
npx hardhat run scripts/testnet-interact.ts --network amoy
```

## 🔧 **Step-by-Step Usage Guide**

### **Step 1: Add an Issuer** (Admin only)

```typescript
// You are the admin, so you can add issuers
const issuerAddress = "0x70997970C51812dc3A010C7d01b50e0d17dc79C8"; // Example
await contract.registerIssuer(issuerAddress);
```

### **Step 2: Issue a Credential** (Issuer only)

```typescript
const credentialData = {
  course: "Blockchain Development",
  institution: "SkillMaash Academy",
  studentName: "John Doe",
  grade: "A+",
  completionDate: "2024-01-15",
  certificateId: "SKM-2024-001",
};

const holderAddress = "0x3C44CdDdB6a900fa2b585dd299e03d12FA4293BC";
const metadataJSON = JSON.stringify(credentialData);
const credentialHash = ethers.keccak256(ethers.toUtf8Bytes(metadataJSON));

await contract.issueCredential(credentialHash, holderAddress, metadataJSON);
```

### **Step 3: Verify a Credential** (Anyone)

```typescript
const verification = await contract.verifyCredential(credentialHash);
console.log("Valid:", verification.isValid);
console.log("Holder:", verification.holder);
console.log("Metadata:", verification.metadata);
```

## 🌐 **Web3 Frontend Integration**

### **With MetaMask + ethers.js**

```typescript
import { ethers } from "ethers";

// Connect to MetaMask
const provider = new ethers.BrowserProvider(window.ethereum);
const signer = await provider.getSigner();

// Your contract ABI and address
const contractAddress = "0xA1B7563567dF04ee5AE830ed9e3892d274a3EbA8";
const contract = new ethers.Contract(contractAddress, ABI, signer);

// Example: Verify a credential
async function verifyCredential(credentialHash) {
  const result = await contract.verifyCredential(credentialHash);
  return {
    isValid: result.isValid,
    holder: result.holder,
    issuer: result.issuer,
    metadata: JSON.parse(result.metadata),
  };
}
```

## 📱 **Mobile App Integration**

### **React Native + WalletConnect**

```typescript
import { ethers } from "ethers";

// Connect through WalletConnect
const provider = new ethers.JsonRpcProvider(
  "https://rpc-amoy.polygon.technology/"
);
const contract = new ethers.Contract(contractAddress, ABI, provider);

// Read-only operations (no wallet needed)
const totalCredentials = await contract.getTotalCredentialsCount();
```

## 🔍 **Blockchain Explorer**

View your contract on PolygonScan:

- **Contract:** https://amoy.polygonscan.com/address/0xA1B7563567dF04ee5AE830ed9e3892d274a3EbA8
- **Transactions:** All contract interactions are visible here
- **Verify Contract:** Use `npm run verify:amoy 0xA1B7563567dF04ee5AE830ed9e3892d274a3EbA8`

## 💡 **Real-World Use Cases**

### **For Educational Institutions**

1. Register as an issuer
2. Issue digital diplomas/certificates
3. Students can share verifiable credentials
4. Employers can instantly verify authenticity

### **For Companies**

1. Issue skill certifications
2. Create tamper-proof training records
3. Build trust with verifiable credentials
4. Reduce fraud in hiring

### **For Individuals**

1. Collect digital credentials
2. Create verifiable portfolios
3. Share achievements securely
4. Build reputation on blockchain

## 🛠 **Available Commands**

```bash
# Local development
npm run test          # Run all tests
npm run interact      # Demo all functions

# Testnet deployment
npm run deploy:amoy   # Deploy to Amoy testnet
npm run verify:amoy   # Verify contract source code

# Network interactions
npx hardhat run scripts/testnet-interact.ts --network amoy
```

## 🔐 **Security Features**

✅ **Role-based access control** (Admin, Issuer roles)
✅ **Pausable contract** (Emergency stop)
✅ **Reentrancy protection**
✅ **Tamper-proof credentials**
✅ **Revocation capabilities**
✅ **Gas optimized**

## 📋 **Next Steps**

1. **Verify your contract** for transparency
2. **Build a frontend** (React/Next.js)
3. **Add IPFS integration** for large metadata
4. **Create API endpoints** for easy integration
5. **Deploy to Polygon mainnet** when ready

Your contract is now live and ready to use! 🎉
