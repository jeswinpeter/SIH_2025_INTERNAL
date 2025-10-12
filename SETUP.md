# 🔧 BlockMaash DApp - Complete Setup Guide

## 📋 **Prerequisites**

Ensure you have the following installed:

- **Node.js**: >= 18.0.0 ([Download](https://nodejs.org/))
- **npm**: >= 8.0.0 (comes with Node.js)
- **Git**: For version control ([Download](https://git-scm.com/))
- **MetaMask**: Browser extension ([Install](https://metamask.io/))

### **Verify Installation**

```bash
node --version    # Should be 18+
npm --version     # Should be 8+
git --version     # Any recent version
```

## 🚀 **Quick Start (5 minutes)**

### **1. Clone and Setup**

```bash
# Clone the repository
git clone https://github.com/VasudevNairP/BlockMaash_dapp.git
cd BlockMaash_dapp

# Install root dependencies (blockchain tools)
npm install
```

### **2. Backend Setup**

```bash
cd backend

# Install dependencies
npm install

# Setup environment
cp .env.example .env

# Setup database
npx prisma generate
npx prisma migrate dev

# Start backend server
npm run dev
```

**✅ Backend running at**: http://localhost:5001

### **3. Frontend Setup**

```bash
# In a new terminal
cd frontend

# Install dependencies
npm install

# Setup environment (optional)
cp .env.example .env

# Start frontend application
npm start
```

**✅ Frontend running at**: http://localhost:3000

## 🧪 **Testing Mode (Recommended for Development)**

For the fastest development experience, you can skip the backend and use testing mode:

### **Frontend-Only Setup**

```bash
# Clone repository
git clone https://github.com/VasudevNairP/BlockMaash_dapp.git
cd BlockMaash_dapp/frontend

# Install and start
npm install
npm start

# Visit http://localhost:3000
# Click "Enable testing mode" on login page
```

### **Testing Mode Features**

- ✅ **No Backend Required** - Complete offline functionality
- ✅ **Role-Based Testing** - Admin, Institution, Student dashboards
- ✅ **Sample Data Generation** - Create realistic test credentials
- ✅ **Credential Verification** - Full verification workflow
- ✅ **Cross-Dashboard Integration** - Data flows between all roles
- ✅ **Persistent Storage** - Test data saved in localStorage

## ⚙️ **Detailed Configuration**

### **Backend Environment Variables**

Edit `backend/.env` with your configuration:

```bash
# Database Configuration
DATABASE_URL="file:./dev.db"          # SQLite for development
# DATABASE_URL="postgresql://..."     # PostgreSQL for production

# JWT Configuration
JWT_SECRET="your-super-secure-jwt-secret-key-here"
JWT_EXPIRES_IN="7d"

# Server Configuration
PORT=5001
NODE_ENV="development"

# Blockchain Configuration (Optional for basic features)
POLYGON_RPC_URL="https://polygon-amoy.infura.io/v3/YOUR_PROJECT_ID"
CONTRACT_ADDRESS="0xA1B7563567dF04ee5AE830ed9e3892d274a3EbA8"
PRIVATE_KEY="your_private_key_for_deployment"  # Only needed for contract deployment

# Logging
LOG_LEVEL="info"

# CORS Configuration
FRONTEND_URL="http://localhost:3000"
```

### **Frontend Environment Variables**

Create `frontend/.env` (optional - defaults work for most development):

```bash
# API Configuration
REACT_APP_API_URL="http://localhost:5001/api"

# Blockchain Configuration
REACT_APP_CONTRACT_ADDRESS="0xA1B7563567dF04ee5AE830ed9e3892d274a3EbA8"
REACT_APP_NETWORK_NAME="polygon-amoy"

# Feature Flags
REACT_APP_ENABLE_BLOCKCHAIN="true"
REACT_APP_ENABLE_TESTING_MODE="true"
```

## 🗄️ **Database Setup**

### **Development (SQLite - Default)**

```bash
cd backend

# Generate Prisma client
npx prisma generate

# Apply database migrations
npx prisma migrate dev --name init

# (Optional) Seed database with sample data
npm run db:seed

# (Optional) Open Prisma Studio to view data
npx prisma studio
```

### **Production (PostgreSQL)**

```bash
# Update DATABASE_URL in .env to PostgreSQL connection string
DATABASE_URL="postgresql://username:password@host:port/database"

# Generate and apply migrations
npx prisma migrate deploy
npx prisma generate
```

## 🔗 **Blockchain Setup (Optional)**

The application works without blockchain functionality, but for full features:

### **Local Development**

```bash
# Start local blockchain (in new terminal)
npx hardhat node

# Deploy contract to local network
npm run deploy:local

# Test contract functionality
npm run interact
```

### **Polygon Amoy Testnet**

```bash
# Get testnet tokens from faucet
# https://faucet.polygon.technology/

# Add your private key to .env
PRIVATE_KEY="your_private_key_here"

# Deploy to testnet
npm run deploy:amoy

# Verify contract (optional)
npm run verify:amoy
```

## 📱 **Frontend Development**

### **Available Scripts**

```bash
cd frontend

npm start          # Development server (hot reload)
npm run build      # Production build
npm run test       # Run tests
npm run eject      # Eject from Create React App (not recommended)
```

### **Key Components**

- **Authentication**: Login/Register pages
- **Institution Portal**: Registration, verification, dashboard
- **Credential Management**: Issue, view, manage credentials
- **Verification System**: Multi-step document verification

## 🛠️ **Backend Development**

### **Available Scripts**

```bash
cd backend

npm run dev        # Development server with auto-restart
npm run build      # Build TypeScript to JavaScript
npm start          # Production server
npm run test       # Run tests
npm run db:migrate # Run database migrations
npm run db:studio  # Open Prisma Studio
npm run db:seed    # Seed database with sample data
```

### **API Structure**

- **Auth Routes**: `/api/auth/*` - Authentication endpoints
- **Institution Routes**: `/api/institutions/*` - Institution management
- **Credential Routes**: `/api/credentials/*` - Credential operations
- **Verification Routes**: `/api/verification/*` - Document verification

## 🧪 **Testing**

### **Run All Tests**

```bash
# Smart contract tests
npm test

# Backend API tests
cd backend && npm test

# Frontend component tests
cd frontend && npm test
```

### **Test Coverage**

```bash
# Smart contract coverage
npm run coverage

# Backend coverage
cd backend && npm run test:coverage
```

## 🚀 **Production Deployment**

### **Backend Deployment**

```bash
cd backend

# Build the application
npm run build

# Set environment to production
export NODE_ENV=production

# Start the server
npm start
```

### **Frontend Deployment**

```bash
cd frontend

# Build for production
npm run build

# The build folder contains the static files
# Deploy to your hosting platform (Vercel, Netlify, etc.)
```

### **Environment-Specific Configs**

- **Development**: SQLite, local blockchain, detailed logging
- **Staging**: PostgreSQL, testnet, moderate logging
- **Production**: PostgreSQL, mainnet, error-only logging

## 🔧 **Troubleshooting**

### **Common Issues**

**Port Already in Use**

```bash
# Kill process on port 3000 or 5001
lsof -ti:3000 | xargs kill -9
lsof -ti:5001 | xargs kill -9
```

**Database Connection Issues**

```bash
# Reset database
cd backend
rm prisma/dev.db
npx prisma migrate dev
```

**Node Modules Issues**

```bash
# Clean install
rm -rf node_modules package-lock.json
npm install
```

**TypeScript Errors**

```bash
# Regenerate types
npx prisma generate
npm run build
```

### **Performance Optimization**

**Backend**

- Use connection pooling for database
- Implement Redis for caching
- Enable gzip compression
- Use PM2 for process management

**Frontend**

- Enable code splitting
- Optimize bundle size
- Use React.memo for expensive components
- Implement lazy loading

## 📞 **Getting Help**

1. **Check the logs**: Both frontend and backend have detailed logging
2. **Review test files**: Examples of how components should work
3. **Check environment variables**: Ensure all required variables are set
4. **Database issues**: Use Prisma Studio to inspect data
5. **Blockchain issues**: Check if MetaMask is connected and on correct network

## 🎯 **Next Steps**

After setup, you can:

1. **Register** as an institution
2. **Complete verification** by uploading documents
3. **Issue credentials** to students
4. **Verify credentials** using the verification system
5. **Explore analytics** in the dashboard

**🎉 You're ready to use BlockMaash DApp!**

### Frontend Dependencies

- **React 19**: UI framework
- **TypeScript**: Type safety
- **Ethers.js**: MetaMask integration
- **Axios**: HTTP client
- **React Router**: Navigation
- **TanStack Query**: Data fetching
- **Tailwind CSS**: Styling
- **Lucide React**: Icons

## 🛠 Development Commands

### Backend

```bash
npm run dev          # Start development server
npm run build        # Build for production
npm run start        # Start production server
npm run db:migrate   # Run database migrations
npm run db:studio    # Open Prisma Studio
npm run test         # Run tests
```

### Frontend

```bash
npm start            # Start development server
npm run build        # Build for production
npm test             # Run tests
```

## 🌐 Environment Variables

### Backend (.env)

```bash
DATABASE_URL="file:./dev.db"
JWT_SECRET="your-jwt-secret"
JWT_REFRESH_SECRET="your-refresh-secret"
POLYGON_RPC_URL="https://rpc-amoy.polygon.technology"
CONTRACT_ADDRESS="0xA1B7563567dF04ee5AE830ed9e3892d274a3EbA8"
ALLOWED_ORIGINS="http://localhost:3000"
```

### Frontend (.env)

```bash
REACT_APP_API_URL="http://localhost:5001/api"
REACT_APP_CONTRACT_ADDRESS="0xA1B7563567dF04ee5AE830ed9e3892d274a3EbA8"
```

## 🔗 URLs

- **Frontend**: http://localhost:3000
- **Backend API**: http://localhost:5001/api
- **Health Check**: http://localhost:5001/health

## 🧪 Testing

### **Quick Testing (No Backend Required)**

1. Visit http://localhost:3000
2. Click "Enable testing mode"  
3. Use role-based login buttons:
   - **Admin Dashboard** - Platform management
   - **Institution Dashboard** - Issue credentials
   - **Student Dashboard** - View credentials
4. Test complete workflows offline

### **Full Backend Testing**

1. Install MetaMask browser extension
2. Switch to Polygon Amoy testnet
3. Get test MATIC from faucet
4. Connect wallet on http://localhost:3001
5. Test authentication flow

## 📁 Project Structure

```
BlockMaash_dapp/
├── backend/                 # Node.js Express API
│   ├── src/
│   │   ├── controllers/     # Route handlers
│   │   ├── middleware/      # Custom middleware
│   │   ├── routes/          # API routes
│   │   ├── services/        # Business logic
│   │   └── types/           # TypeScript types
│   ├── prisma/              # Database schema
│   └── package.json
└── frontend/                # React TypeScript app
    ├── src/
    │   ├── components/      # Reusable components
    │   ├── contexts/        # React contexts
    │   ├── pages/           # Page components
    │   ├── services/        # API services
    │   └── types/           # TypeScript types
    └── package.json
```

## 🔧 Troubleshooting

### Common Issues

1. **Port already in use**: Kill processes on ports 3001/5001
2. **MetaMask not detected**: Install MetaMask extension
3. **Database errors**: Run `npm run db:push` in backend
4. **CORS errors**: Check ALLOWED_ORIGINS in backend .env
5. **Backend connection failed**: Use testing mode for development
6. **Testing mode not showing**: Ensure NODE_ENV=development

### Debug Commands

```bash
# Check running processes
lsof -i :3000
lsof -i :5001

# Kill processes
pkill -f "node"
pkill -f "react-scripts"

# Reset database
cd backend && npx prisma db push --force-reset

# Clear browser storage (for testing mode issues)
# Open DevTools > Application > Storage > Clear storage
```

### Testing Mode Troubleshooting

If testing mode isn't working properly:

```bash
# 1. Clear browser localStorage
localStorage.clear()

# 2. Ensure development mode
process.env.NODE_ENV === 'development'

# 3. Check console for errors
# Open DevTools > Console

# 4. Restart frontend
cd frontend && npm start
```

### Backend Issues

If you're getting "Backend server is not available" errors:

1. **Use Testing Mode**: Click "Enable testing mode" on login page
2. **Start Backend**: `cd backend && npm run dev`
3. **Check Port**: Ensure backend runs on port 5001
4. **Verify Environment**: Check backend/.env configuration
