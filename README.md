# 🏆 BlockMaash DApp - Blockchain Credential Registry

A comprehensive decentralized application for secure institutional credential management with advanced verification systems.

## 🎯 **Overview**

BlockMaash is a full-stack web application that enables institutions to issue, manage, and verify digital credentials with blockchain security. The platform features a sophisticated institution verification system, comprehensive credential management, and user-friendly interfaces.

### ✨ **Key Features**

- 🏛️ **Institution Portal** - Complete registration, verification, and credential management
- 🔐 **Multi-Step Verification** - Document upload, accreditation proof, and authority validation
- 📊 **Real-time Dashboard** - Credential statistics, issuance tracking, and status monitoring
- 🌐 **Blockchain Integration** - Tamper-proof credential storage and verification
- 🔒 **JWT Authentication** - Secure user sessions with token management
- 📱 **Responsive Design** - Mobile-optimized interface
- 🧪 **Testing Mode** - Complete offline functionality for development and demos
- ⚡ **Role-Based Access** - Admin, Institution, and Student dashboards
- 🔍 **Credential Verification** - Public verification system with hash-based lookup
- 📈 **Dynamic Analytics** - Real-time statistics and reporting

## 🏗️ **Architecture**

### **Frontend Stack**

- **React 19** + **TypeScript** - Modern, type-safe UI development
- **TailwindCSS** - Utility-first styling framework
- **React Router** - Client-side navigation
- **Axios** - HTTP client for API communication
- **React Hot Toast** - User notification system

### **Backend Stack**

- **Node.js** + **Express** - RESTful API server
- **TypeScript** - Type safety across the application
- **Prisma ORM** - Database abstraction and migrations
- **SQLite** (dev) / **PostgreSQL** (prod) - Database storage
- **JWT** - Authentication and authorization
- **Winston** - Structured logging system

### **Blockchain Layer**

- **Solidity** smart contracts on **Polygon Network**
- **Hardhat** development environment
- **ethers.js** for blockchain interaction
- **Contract Address**: `0xA1B7563567dF04ee5AE830ed9e3892d274a3EbA8` (Amoy Testnet)

## 🚀 **Quick Start**

### **Prerequisites**

- Node.js 18+
- npm or yarn
- Git

### **Installation**

1. **Clone the repository**

```bash
git clone https://github.com/VasudevNairP/BlockMaash_dapp.git
cd BlockMaash_dapp
```

2. **Install dependencies**

```bash
# Install root dependencies (for blockchain)
npm install

# Install backend dependencies
cd backend
npm install

# Install frontend dependencies
cd ../frontend
npm install
```

3. **Environment Setup**

```bash
# Backend (.env)
cd backend
cp .env.example .env
# Edit .env with your configuration

# Frontend (.env)
cd ../frontend
# Add your environment variables
```

4. **Database Setup**

```bash
cd backend
npx prisma generate
npx prisma migrate dev
```

5. **Start the Application**

```bash
# Terminal 1: Start Backend
cd backend
npm run dev

# Terminal 2: Start Frontend
cd frontend
npm start
```

6. **Access the Application**

- Frontend: http://localhost:3000
- Backend API: http://localhost:5001

## 🧪 **Testing Mode (No Backend Required)**

BlockMaash includes a comprehensive testing mode that allows you to explore all features without running the backend server:

### **Quick Testing Setup**

1. **Start Frontend Only**
```bash
cd frontend
npm start
# Visit http://localhost:3000
```

2. **Enable Testing Mode**
- Click "Enable testing mode" on the login page
- Use role-based login buttons:
  - **Admin Dashboard** - Platform management & user oversight
  - **Institution Dashboard** - Issue credentials & manage students
  - **Student Dashboard** - View & verify credentials

### **Testing Features Available**

✅ **Complete Authentication Flow** - No backend required  
✅ **Sample Data Generation** - Realistic test credentials  
✅ **Cross-Dashboard Integration** - Credentials flow between roles  
✅ **Real-time Analytics** - Dashboard stats update dynamically  
✅ **Credential Verification** - Full verification system  
✅ **Institution Tools** - Generate credentials with custom student data  
✅ **Persistent Storage** - Test data saved across sessions  

### **Testing Workflows**

1. **Institution Workflow**:
   - Login as Institution → Generate student credentials → View analytics
   
2. **Student Workflow**:
   - Login as Student → View credentials → Copy verification hashes
   
3. **Verification Workflow**:
   - Navigate to `/verify` → Paste credential hash → View verification results

4. **Admin Workflow**:
   - Login as Admin → Manage institutions → View platform statistics

## 📁 **Project Structure**

```
BlockMaash_dapp/
├── backend/                    # Node.js + Express API
│   ├── src/
│   │   ├── controllers/        # API route handlers
│   │   ├── services/          # Business logic & blockchain
│   │   ├── middleware/        # Authentication & validation
│   │   ├── config/           # Configuration & logging
│   │   └── types/            # TypeScript interfaces
│   ├── prisma/               # Database schema & migrations
│   └── package.json
├── frontend/                   # React + TypeScript UI
│   ├── src/
│   │   ├── components/        # Reusable UI components
│   │   ├── pages/            # Application pages
│   │   ├── services/         # API communication
│   │   ├── hooks/            # Custom React hooks
│   │   └── types/            # TypeScript interfaces
│   └── package.json
├── contracts/                  # Solidity smart contracts
├── scripts/                   # Deployment & interaction scripts
├── test/                      # Smart contract tests
└── README.md
```

## 🔥 **Core Features**

### **Institution Management**

- ✅ Multi-step registration process
- ✅ Document verification system
- ✅ Accreditation validation
- ✅ Institution dashboard
- ✅ Profile management

### **Credential System**

- ✅ Credential issuance workflow
- ✅ Blockchain-backed verification
- ✅ Batch credential management
- ✅ Status tracking (issued, verified, revoked)
- ✅ Metadata management

### **Verification System**

- ✅ Multi-document upload support
- ✅ Accreditation certificate validation
- ✅ Educational authority verification
- ✅ Status tracking (pending, approved, rejected)
- ✅ Rejection reason management

### **Security & Authentication**

- ✅ JWT-based authentication
- ✅ Role-based access control
- ✅ Token expiry management
- ✅ Secure API endpoints
- ✅ Input validation & sanitization

## 🔌 **API Endpoints**

### **Authentication**

```
POST /api/auth/register     # User registration
POST /api/auth/login        # User login
POST /api/auth/refresh      # Token refresh
POST /api/auth/logout       # User logout
```

### **Institutions**

```
POST /api/institutions/register              # Institution registration
GET  /api/institutions/profile               # Get institution profile
PUT  /api/institutions/profile               # Update institution profile
POST /api/institutions/verification         # Submit for verification
GET  /api/institutions/verification/status  # Check verification status
POST /api/institutions/verification/documents # Upload verification documents
GET  /api/institutions/analytics            # Institution analytics
```

### **Credentials**

```
POST /api/credentials/issue    # Issue new credential
GET  /api/credentials/issued   # Get issued credentials
GET  /api/credentials/:id      # Get credential details
PUT  /api/credentials/:id      # Update credential
DELETE /api/credentials/:id    # Revoke credential
```

## 🌐 **Blockchain Integration**

### **Smart Contract Features**

- **Role-based Access Control** - Admin and Issuer roles
- **Credential Issuance** - Hash-based verification system
- **Instant Verification** - Public verification without sensitive data
- **Credential Revocation** - Issuer-controlled revocation
- **Emergency Controls** - Pause functionality for security

### **Contract Interaction**

```bash
# Deploy to testnet
npm run deploy:amoy

# Interact with deployed contract
npm run interact

# Run local tests
npm test
```

## 🔧 **Development**

### **Backend Development**

```bash
cd backend
npm run dev          # Start development server
npm run build        # Build for production
npm run test         # Run tests
npm run db:migrate   # Run database migrations
npm run db:studio    # Open Prisma Studio
```

### **Frontend Development**

```bash
cd frontend
npm start            # Start development server
npm run build        # Build for production
npm run test         # Run tests
npm run type-check   # TypeScript type checking
```

### **Blockchain Development**

```bash
npx hardhat compile     # Compile contracts
npx hardhat test        # Run contract tests
npx hardhat node       # Start local blockchain
npm run deploy:local    # Deploy to local network
```

## 📊 **Current Status**

### ✅ **Completed Features**

- [x] Complete frontend application with React + TypeScript
- [x] Full backend API with Express + Prisma
- [x] Institution registration and verification system
- [x] Multi-step document verification process
- [x] JWT authentication and authorization
- [x] Blockchain integration with smart contracts
- [x] Comprehensive error handling and logging
- [x] Responsive design with TailwindCSS
- [x] **Testing Mode** - Complete offline functionality
- [x] **Role-Based Dashboards** - Admin, Institution, Student interfaces
- [x] **Dynamic Credential Generation** - Real-time credential creation
- [x] **Cross-Dashboard Integration** - Seamless data flow between roles
- [x] **Credential Verification System** - Hash-based verification workflow
- [x] **Sample Data Services** - Realistic test data generation

### 🔄 **In Development**

- [ ] Analytics dashboard enhancements
- [ ] Admin panel for platform management
- [ ] Enhanced verification with QR codes
- [ ] Mobile app optimization
- [ ] Advanced credential templates
- [ ] Bulk credential import/export
- [ ] Email notification system
- [ ] Advanced search and filtering

## 🧪 **Testing**

The project includes comprehensive testing:

### **Smart Contract Tests**

- ✅ 35/35 contract tests passing
- Coverage: Deployment, roles, issuance, verification, revocation
- Edge cases and error handling

### **Backend Tests**

- API endpoint testing
- Database integration tests
- Authentication flow testing

### **Frontend Tests**

- Component unit tests
- Integration testing
- User workflow testing

## 🚀 **Deployment**

### **Production Environment**

```bash
# Backend deployment
cd backend
npm run build
npm start

# Frontend deployment
cd frontend
npm run build
# Serve build folder with nginx/apache
```

### **Environment Variables**

```bash
# Backend .env
DATABASE_URL="your_database_url"
JWT_SECRET="your_jwt_secret"
BLOCKCHAIN_RPC_URL="your_rpc_url"
CONTRACT_ADDRESS="0xA1B7563567dF04ee5AE830ed9e3892d274a3EbA8"

# Frontend .env
REACT_APP_API_URL="your_backend_url"
REACT_APP_CONTRACT_ADDRESS="0xA1B7563567dF04ee5AE830ed9e3892d274a3EbA8"
```

## 🔐 **Security**

### **Authentication & Authorization**

- JWT-based authentication with refresh tokens
- Role-based access control (Student, Institution, Admin)
- Secure password hashing with bcrypt
- Input validation and sanitization

### **Blockchain Security**

- Smart contract audited design patterns
- Role-based access control on-chain
- Emergency pause functionality
- Hash-based credential verification

### **Data Protection**

- Sensitive data encrypted in database
- CORS protection for API endpoints
- Rate limiting on authentication routes
- Secure file upload with validation

## 📚 **Documentation**

- **SETUP.md** - Detailed setup instructions
- **API Documentation** - Comprehensive API reference
- **Smart Contract Docs** - Contract interaction guide
- **User Guide** - End-user documentation

## 🤝 **Contributing**

1. Fork the repository
2. Create a feature branch (`git checkout -b feature/amazing-feature`)
3. Commit your changes (`git commit -m 'Add amazing feature'`)
4. Push to the branch (`git push origin feature/amazing-feature`)
5. Open a Pull Request

## 📄 **License**

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

## 🙏 **Acknowledgments**

- OpenZeppelin for secure smart contract patterns
- Polygon for scalable blockchain infrastructure
- React and Node.js communities for excellent frameworks
- Prisma for database tooling

## 📞 **Support**

For support and questions:

- Create an issue in this repository
- Check the documentation in the `/docs` folder
- Review the test files for usage examples

---

**Built with ❤️ for secure, decentralized credential management**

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
