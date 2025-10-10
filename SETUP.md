# SkillMaash DApp - Project Setup Guide

## 📋 Prerequisites

- **Node.js**: >= 18.0.0
- **npm**: >= 8.0.0
- **MetaMask**: Browser extension
- **Git**: For cloning the repository

## 🚀 Quick Setup

### 1. Clone Repository

```bash
git clone https://github.com/VasudevNairP/BlockMaash_dapp.git
cd BlockMaash_dapp
```

### 2. Backend Setup

```bash
cd backend
npm install
cp .env.example .env
# Edit .env with your configuration
npm run db:generate
npm run db:push
npm run dev
```

### 3. Frontend Setup

```bash
cd ../frontend
npm install
npm start
```

## 📦 Dependencies

### Backend Dependencies

- **Express.js**: Web framework
- **Prisma**: Database ORM
- **Ethers.js**: Blockchain interaction
- **JWT**: Authentication
- **Winston**: Logging
- **Helmet**: Security
- **CORS**: Cross-origin requests
- **TypeScript**: Type safety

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
- **Debug Page**: http://localhost:3000/debug

## 🧪 Testing

1. Install MetaMask browser extension
2. Switch to Polygon Amoy testnet
3. Get test MATIC from faucet
4. Connect wallet on http://localhost:3000/debug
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

1. **Port already in use**: Kill processes on ports 3000/5001
2. **MetaMask not detected**: Install MetaMask extension
3. **Database errors**: Run `npm run db:push` in backend
4. **CORS errors**: Check ALLOWED_ORIGINS in backend .env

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
```
