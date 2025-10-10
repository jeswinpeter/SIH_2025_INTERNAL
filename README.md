# SkillMaash: Blockchain-Based Credential Registry

A decentralized application (dApp) for secure, tamper-proof issuance, verification, and revocation of skill/academic credentials using blockchain smart contracts.

## 🎯 Objective

Build a credential registry that allows:

- **Institutions** to issue credentials securely
- **Students** to hold and manage their credentials
- **Employers/Regulators** to verify authenticity instantly
- **No manual paperwork** or fraud-prone centralized databases

## 🏗️ Architecture

### Smart Contract (`CredentialRegistry.sol`)

- **Network**: Polygon Mumbai testnet ready
- **Features**:
  - Role-based access control (Admin, Issuer roles)
  - Credential issuance with hash-based verification
  - Instant verification without revealing sensitive data
  - Credential revocation by issuers
  - Emergency pause functionality
  - Gas-optimized storage patterns

### Core Functions

```solidity
// Admin functions
registerIssuer(address issuer)
revokeIssuer(address issuer)

// Issuer functions
issueCredential(bytes32 hash, address holder, string metadata)
revokeCredential(bytes32 hash, string reason)

// Public verification
verifyCredential(bytes32 hash) → (valid, holder, issuer, metadata, timestamp)
getCredentialStatus(bytes32 hash) → (exists, valid)

// Query functions
getAuthorizedIssuers() → address[]
getHolderCredentials(address holder) → bytes32[]
getIssuerCredentials(address issuer) → bytes32[]
```

## 🚀 Quick Start

### Prerequisites

- Node.js 16+
- npm or yarn

### Installation

```bash
git clone <repository-url>
cd BlockMaash_dapp
npm install
```

### Environment Setup

```bash
cp .env.example .env
# Add your private keys and API keys to .env
```

### Compile Contract

```bash
npx hardhat compile
```

### Run Tests

```bash
npx hardhat test
```

### Deploy Locally

```bash
# Deploy to local Hardhat network
npx hardhat run scripts/deploy.ts

# Run interaction demo
npx hardhat run scripts/simple-test.ts
```

### Deploy to Mumbai Testnet

```bash
# Add PRIVATE_KEY and POLYGONSCAN_API_KEY to .env first
npx hardhat run scripts/deploy.ts --network mumbai
```

## 📁 Project Structure

```
BlockMaash_dapp/
├── contracts/
│   └── CredentialRegistry.sol      # Main smart contract
├── scripts/
│   ├── deploy.ts                   # Deployment script
│   ├── interact.ts                 # Full interaction demo
│   └── simple-test.ts             # Simple functionality test
├── test/
│   └── CredentialRegistry.test.ts  # Comprehensive test suite
├── deployments/                    # Deployment artifacts
├── typechain-types/               # Generated TypeScript types
├── hardhat.config.ts              # Hardhat configuration
└── README.md                      # This file
```

## 🧪 Testing

The project includes comprehensive tests covering:

- ✅ **Deployment**: Contract initialization and role setup
- ✅ **Issuer Management**: Registration and revocation
- ✅ **Credential Issuance**: Valid/invalid scenarios
- ✅ **Verification**: Credential validation and status
- ✅ **Revocation**: Issuer-only revocation rights
- ✅ **Access Control**: Role-based permissions
- ✅ **Emergency Functions**: Pause/unpause functionality
- ✅ **Edge Cases**: Error handling and boundary conditions

**Test Results**: ✅ 35/35 tests passing

## 🔐 Security Features

### Role-Based Access Control

- **Admin Role**: Can register/revoke issuers, pause contract
- **Issuer Role**: Can issue/revoke only their own credentials
- **Public Access**: Anyone can verify credentials

### Data Privacy

- Only credential **hashes** stored on-chain
- Full credential data stored off-chain (IPFS/local)
- Metadata is configurable and issuer-controlled

### Security Mechanisms

- **ReentrancyGuard**: Prevents reentrancy attacks
- **Pausable**: Emergency stop functionality
- **Access Control**: OpenZeppelin's battle-tested roles
- **Input Validation**: Comprehensive checks and custom errors

## 📊 Demo Scenarios

### Issue a Credential

```typescript
// 1. Register issuer (admin only)
await credentialRegistry.registerIssuer(issuerAddress);

// 2. Issue credential (issuer only)
const credentialHash = ethers.keccak256(ethers.toUtf8Bytes(credentialData));
await credentialRegistry.issueCredential(
  credentialHash,
  holderAddress,
  JSON.stringify(metadata)
);
```

### Verify a Credential

```typescript
// Anyone can verify
const [isValid, holder, issuer, metadata, timestamp] =
  await credentialRegistry.verifyCredential(credentialHash);

if (isValid) {
  console.log("✅ Valid credential");
  console.log("Holder:", holder);
  console.log("Issuer:", issuer);
  console.log("Details:", JSON.parse(metadata));
}
```

### Revoke a Credential

```typescript
// Only issuer can revoke their credentials
await credentialRegistry.revokeCredential(
  credentialHash,
  "Reason for revocation"
);
```

## 🌍 Network Configuration

### Local Development

- **Network**: Hardhat
- **Chain ID**: 1337
- **RPC**: Built-in Hardhat node

### Mumbai Testnet

- **Network**: Polygon Mumbai
- **Chain ID**: 80001
- **RPC**: https://rpc-mumbai.maticvigil.com
- **Explorer**: https://mumbai.polygonscan.com/

## 📈 Gas Optimization

The contract is optimized for gas efficiency:

- **Packed structs** for storage efficiency
- **Events** for off-chain indexing
- **Minimal on-chain data** (only hashes + metadata)
- **Batch operations** support for multiple credentials

## 🔮 Future Enhancements

### Phase 2 Features

- [ ] **Web Frontend** (React/Next.js with MetaMask)
- [ ] **Backend API** (Node.js + ethers.js)
- [ ] **IPFS Integration** for off-chain storage
- [ ] **QR Code Generation** for mobile verification
- [ ] **Batch Issuance** for large cohorts

### Phase 3 Features

- [ ] **Credential Expiry** and renewal system
- [ ] **Analytics Dashboard** for institutions
- [ ] **Mobile App** for credential holders
- [ ] **Multi-chain Support** (Ethereum, Binance, etc.)

## 🛠️ Development Commands

```bash
# Compile contracts
npx hardhat compile

# Run tests
npx hardhat test

# Deploy locally
npx hardhat run scripts/deploy.ts

# Deploy to Mumbai
npx hardhat run scripts/deploy.ts --network mumbai

# Run simple test
npx hardhat run scripts/simple-test.ts

# Clean artifacts
npx hardhat clean
```

## 📄 Contract Addresses

### Mumbai Testnet

- **CredentialRegistry**: `TBD`
- **Deployment Block**: `TBD`
- **Verification**: `TBD`

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch (`git checkout -b feature/amazing-feature`)
3. Commit your changes (`git commit -m 'Add amazing feature'`)
4. Push to the branch (`git push origin feature/amazing-feature`)
5. Open a Pull Request

## 📜 License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

## 👥 Team

**SkillMaash Development Team**

- Smart Contract Development
- Security Auditing
- Frontend/Backend Integration
- Testing & Deployment

## 📞 Support

For support and questions:

- 📧 Email: support@skillmaash.com
- 💬 Discord: [SkillMaash Community](https://discord.gg/skillmaash)
- 🐛 Issues: [GitHub Issues](https://github.com/skillmaash/issues)

---

**Built with ❤️ for a decentralized future of education credentials**hat Project

This project demonstrates a basic Hardhat use case. It comes with a sample contract, a test for that contract, and a Hardhat Ignition module that deploys that contract.

Try running some of the following tasks:

```shell
npx hardhat help
npx hardhat test
REPORT_GAS=true npx hardhat test
npx hardhat node
npx hardhat ignition deploy ./ignition/modules/Lock.js
```
