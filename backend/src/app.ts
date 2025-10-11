import express, { Application, Request, Response, NextFunction } from 'express';
import cors from 'cors';
import helmet from 'helmet';
import compression from 'compression';
import morgan from 'morgan';
import rateLimit from 'express-rate-limit';
import path from 'path';

import config from './config';
import logger from './config/logger';

// Import routes
import authRoutes from './routes/auth.routes';
import credentialRoutes from './routes/credential.routes';
import institutionRoutes from './routes/institution.routes';
import adminRoutes from './routes/admin.routes';
// import userRoutes from './routes/user.routes';
// import issuerRoutes from './routes/issuer.routes';

// Import middleware (will create these next)
// import { errorHandler } from './middleware/error.middleware';
// import { notFound } from './middleware/notFound.middleware';

class App {
  public app: Application;

  constructor() {
    this.app = express();
    this.initializeMiddleware();
    this.initializeRoutes();
    this.initializeErrorHandling();
  }

  private initializeMiddleware(): void {
    // Security middleware with development-friendly CSP
    if (process.env.NODE_ENV === 'production') {
      this.app.use(helmet({
        contentSecurityPolicy: {
          directives: {
            defaultSrc: ["'self'"],
            styleSrc: ["'self'", "'unsafe-inline'"],
            scriptSrc: ["'self'"],
            imgSrc: ["'self'", "data:", "https:"],
            connectSrc: ["'self'", "https:"],
            fontSrc: ["'self'", "https:", "data:"],
            frameSrc: ["'self'"],
            objectSrc: ["'none'"],
          },
        },
      }));
    } else {
      // Development mode - disable CSP to allow dev tools, hot reloading, etc.
      this.app.use(helmet({
        contentSecurityPolicy: false,
      }));
    }

    // CORS configuration
    this.app.use(cors({
      origin: config.ALLOWED_ORIGINS,
      credentials: true,
      methods: ['GET', 'POST', 'PUT', 'DELETE', 'PATCH', 'OPTIONS'],
      allowedHeaders: ['Content-Type', 'Authorization', 'x-wallet-address'],
    }));

    // Rate limiting
    const limiter = rateLimit({
      windowMs: config.RATE_LIMIT_WINDOW * 60 * 1000, // Convert to milliseconds
      max: config.RATE_LIMIT_MAX,
      message: {
        success: false,
        message: 'Too many requests from this IP, please try again later.',
      },
      standardHeaders: true,
      legacyHeaders: false,
    });
    this.app.use('/api', limiter);

    // Compression middleware
    this.app.use(compression());

    // Body parsing middleware
    this.app.use(express.json({ limit: '10mb' }));
    this.app.use(express.urlencoded({ extended: true, limit: '10mb' }));

    // Logging middleware
    if (config.NODE_ENV === 'development') {
      this.app.use(morgan('combined'));
    } else {
      this.app.use(morgan('combined', {
        stream: {
          write: (message: string) => {
            logger.info(message.trim());
          }
        }
      }));
    }

    // Static files
    this.app.use('/uploads', express.static(path.join(__dirname, '../uploads')));

    // Health check
    this.app.get('/health', (req: Request, res: Response) => {
      res.status(200).json({
        success: true,
        message: 'SkillMaash Backend API is running',
        timestamp: new Date().toISOString(),
        environment: config.NODE_ENV,
        version: process.env.npm_package_version || '1.0.0',
      });
    });
  }

  private initializeRoutes(): void {
    // API routes
    this.app.use('/api/auth', authRoutes);
    this.app.use('/api/credentials', credentialRoutes);
    this.app.use('/api/institutions', institutionRoutes);
    this.app.use('/api/admin', adminRoutes);
    // this.app.use('/api/users', userRoutes);
    // this.app.use('/api/issuers', issuerRoutes);

    // Temporary route for testing
    this.app.get('/api/test', async (req: Request, res: Response) => {
      try {
        const { blockchainService } = await import('./services/blockchain.service');
        const networkInfo = await blockchainService.getNetworkInfo();
        const totalCredentials = await blockchainService.getTotalCredentialsCount();
        const authorizedIssuers = await blockchainService.getAuthorizedIssuers();
        
        res.json({
          success: true,
          message: 'SkillMaash API is working!',
          blockchain: {
            network: config.BLOCKCHAIN_NETWORK,
            contract: config.CONTRACT_ADDRESS,
            networkInfo,
            totalCredentials,
            authorizedIssuers: authorizedIssuers.length,
          },
        });
      } catch (error: any) {
        res.status(500).json({
          success: false,
          message: 'Blockchain connection error',
          error: error.message,
        });
      }
    });

    // Root route
    this.app.get('/', (req: Request, res: Response) => {
      res.json({
        success: true,
        message: 'Welcome to SkillMaash Blockchain Credential Registry API',
        version: '1.0.0',
        documentation: '/api/docs',
        health: '/health',
      });
    });
  }

  private initializeErrorHandling(): void {
    // 404 handler
    this.app.use('*', (req: Request, res: Response) => {
      res.status(404).json({
        success: false,
        message: `Route ${req.originalUrl} not found`,
      });
    });

    // Global error handler
    this.app.use((err: any, req: Request, res: Response, next: NextFunction) => {
      logger.error(err.stack);

      const statusCode = err.statusCode || 500;
      const message = config.NODE_ENV === 'production' 
        ? 'Something went wrong!' 
        : err.message;

      res.status(statusCode).json({
        success: false,
        message,
        ...(config.NODE_ENV === 'development' && { stack: err.stack }),
      });
    });
  }

  public listen(): void {
    this.app.listen(config.PORT, () => {
      logger.info(`🚀 SkillMaash Backend API listening on port ${config.PORT}`);
      logger.info(`📊 Environment: ${config.NODE_ENV}`);
      logger.info(`🔗 Blockchain Network: ${config.BLOCKCHAIN_NETWORK}`);
      logger.info(`📄 Contract Address: ${config.CONTRACT_ADDRESS}`);
      logger.info(`🌐 Health Check: http://localhost:${config.PORT}/health`);
    });
  }
}

export default App;