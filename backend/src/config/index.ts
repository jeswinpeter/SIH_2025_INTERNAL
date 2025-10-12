import dotenv from 'dotenv';
import path from 'path';

// Load environment variables
dotenv.config();

interface Config {
  // Server Configuration
  NODE_ENV: string;
  PORT: number;
  
  // Database Configuration
  DATABASE_URL: string;
  
  // JWT Configuration
  JWT_SECRET: string;
  JWT_EXPIRE: string;
  JWT_REFRESH_SECRET: string;
  JWT_REFRESH_EXPIRE: string;
  
  // Blockchain Configuration
  BLOCKCHAIN_NETWORK: string;
  RPC_URL: string;
  CONTRACT_ADDRESS: string;
  PRIVATE_KEY: string;
  
  // Redis Configuration
  REDIS_URL: string;
  
  // Email Configuration
  SMTP_HOST: string;
  SMTP_PORT: number;
  SMTP_USER: string;
  SMTP_PASS: string;
  
  // File Upload Configuration
  MAX_FILE_SIZE: number;
  UPLOAD_PATH: string;
  
  // Security Configuration
  BCRYPT_ROUNDS: number;
  RATE_LIMIT_WINDOW: number;
  RATE_LIMIT_MAX: number;
  
  // Logging Configuration
  LOG_LEVEL: string;
  LOG_FILE: string;
  
  // CORS Configuration
  ALLOWED_ORIGINS: string[];
  
  // Admin Configuration
  ADMIN_WALLET: string;
}

const config: Config = {
  NODE_ENV: process.env.NODE_ENV || 'development',
  PORT: parseInt(process.env.PORT || '5000', 10),
  
  DATABASE_URL: process.env.DATABASE_URL || '',
  
  JWT_SECRET: process.env.JWT_SECRET || 'fallback-secret-key',
  JWT_EXPIRE: process.env.JWT_EXPIRE || '7d',
  JWT_REFRESH_SECRET: process.env.JWT_REFRESH_SECRET || 'fallback-refresh-secret',
  JWT_REFRESH_EXPIRE: process.env.JWT_REFRESH_EXPIRE || '30d',
  
  BLOCKCHAIN_NETWORK: process.env.BLOCKCHAIN_NETWORK || 'amoy',
  RPC_URL: process.env.RPC_URL || 'https://rpc-amoy.polygon.technology/',
  CONTRACT_ADDRESS: process.env.CONTRACT_ADDRESS || '0xA1B7563567dF04ee5AE830ed9e3892d274a3EbA8',
  PRIVATE_KEY: process.env.PRIVATE_KEY || '',
  
  REDIS_URL: process.env.REDIS_URL || 'redis://localhost:6379',
  
  SMTP_HOST: process.env.SMTP_HOST || 'smtp.gmail.com',
  SMTP_PORT: parseInt(process.env.SMTP_PORT || '587', 10),
  SMTP_USER: process.env.SMTP_USER || '',
  SMTP_PASS: process.env.SMTP_PASS || '',
  
  MAX_FILE_SIZE: parseInt(process.env.MAX_FILE_SIZE || '5242880', 10), // 5MB
  UPLOAD_PATH: process.env.UPLOAD_PATH || 'uploads/',
  
  BCRYPT_ROUNDS: parseInt(process.env.BCRYPT_ROUNDS || '12', 10),
  RATE_LIMIT_WINDOW: parseInt(process.env.RATE_LIMIT_WINDOW || '1', 10), // 1 minute for development
  RATE_LIMIT_MAX: parseInt(process.env.RATE_LIMIT_MAX || '1000', 10), // 1000 requests per minute for development
  
  LOG_LEVEL: process.env.LOG_LEVEL || 'info',
  LOG_FILE: process.env.LOG_FILE || 'logs/app.log',
  
  ALLOWED_ORIGINS: (process.env.ALLOWED_ORIGINS || 'http://localhost:3000').split(','),
  
  ADMIN_WALLET: process.env.ADMIN_WALLET || '0x2a8ACFF1384a2428a40FC96Bf5b6051B12086EC0',
};

// Validation for required environment variables
const requiredEnvVars = [
  'DATABASE_URL',
  'JWT_SECRET',
  'CONTRACT_ADDRESS',
  'PRIVATE_KEY'
];

const missingEnvVars = requiredEnvVars.filter(envVar => !process.env[envVar]);

if (missingEnvVars.length > 0) {
  throw new Error(`Missing required environment variables: ${missingEnvVars.join(', ')}`);
}

export default config;