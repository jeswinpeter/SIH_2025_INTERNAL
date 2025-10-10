import { Request, Response, NextFunction } from 'express';
import { authService } from '../services/auth.simple';
import { AuthRequest } from '../types';
import logger from '../config/logger';

// Extract JWT token from request headers
export const extractToken = (req: Request): string | null => {
  const authHeader = req.headers.authorization;
  
  if (!authHeader) {
    return null;
  }

  // Support both "Bearer token" and "token" formats
  const parts = authHeader.split(' ');
  if (parts.length === 2 && parts[0] === 'Bearer') {
    return parts[1];
  } else if (parts.length === 1) {
    return parts[0];
  }

  return null;
};

// Basic authentication middleware
export const authenticate = async (
  req: AuthRequest,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const token = extractToken(req);

    if (!token) {
      res.status(401).json({
        success: false,
        message: 'Access token is required',
      });
      return;
    }

    const decoded = authService.verifyAccessToken(token);

    if (!decoded) {
      res.status(401).json({
        success: false,
        message: 'Invalid or expired token',
      });
      return;
    }

    // Validate user still exists and is active
    const validation = await authService.validateUserPermission(decoded.userId);
    
    if (!validation.valid) {
      res.status(401).json({
        success: false,
        message: validation.error || 'User validation failed',
      });
      return;
    }

    // Attach user info to request
    req.user = {
      id: decoded.userId,
      walletAddress: decoded.walletAddress,
      userType: decoded.userType,
    };

    next();
  } catch (error: any) {
    logger.error('Authentication middleware error:', error);
    res.status(500).json({
      success: false,
      message: 'Authentication error',
    });
  }
};

// Optional authentication (doesn't fail if no token)
export const optionalAuth = async (
  req: AuthRequest,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const token = extractToken(req);

    if (token) {
      const decoded = authService.verifyAccessToken(token);
      
      if (decoded) {
        const validation = await authService.validateUserPermission(decoded.userId);
        
        if (validation.valid) {
          req.user = {
            id: decoded.userId,
            walletAddress: decoded.walletAddress,
            userType: decoded.userType,
          };
        }
      }
    }

    next();
  } catch (error: any) {
    logger.error('Optional authentication middleware error:', error);
    next(); // Continue even if authentication fails
  }
};

// Role-based authorization middleware
export const authorize = (allowedRoles: string[]) => {
  return async (req: AuthRequest, res: Response, next: NextFunction): Promise<void> => {
    try {
      if (!req.user) {
        res.status(401).json({
          success: false,
          message: 'Authentication required',
        });
        return;
      }

      const userRole = req.user.userType;

      // Admin can access everything
      if (userRole === 'ADMIN' || allowedRoles.includes(userRole)) {
        next();
        return;
      }

      res.status(403).json({
        success: false,
        message: 'Insufficient permissions',
      });
    } catch (error: any) {
      logger.error('Authorization middleware error:', error);
      res.status(500).json({
        success: false,
        message: 'Authorization error',
      });
    }
  };
};

// Blockchain issuer authorization (checks both database and blockchain)
export const authorizeIssuer = async (
  req: AuthRequest,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    if (!req.user) {
      res.status(401).json({
        success: false,
        message: 'Authentication required',
      });
      return;
    }

    const { walletAddress, userType } = req.user;

    // Admin can always act as issuer
    if (userType === 'ADMIN') {
      next();
      return;
    }

    // Check if user type is issuer
    if (userType !== 'ISSUER') {
      res.status(403).json({
        success: false,
        message: 'Issuer role required',
      });
      return;
    }

    // Verify on blockchain
    const isAuthorizedOnBlockchain = await authService.validateIssuerPermission(walletAddress);
    
    if (!isAuthorizedOnBlockchain) {
      res.status(403).json({
        success: false,
        message: 'Not authorized as issuer on blockchain',
      });
      return;
    }

    next();
  } catch (error: any) {
    logger.error('Issuer authorization middleware error:', error);
    res.status(500).json({
      success: false,
      message: 'Authorization error',
    });
  }
};

// Blockchain admin authorization
export const authorizeAdmin = async (
  req: AuthRequest,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    if (!req.user) {
      res.status(401).json({
        success: false,
        message: 'Authentication required',
      });
      return;
    }

    const { walletAddress, userType } = req.user;

    // Check if user type is admin
    if (userType !== 'ADMIN') {
      res.status(403).json({
        success: false,
        message: 'Admin role required',
      });
      return;
    }

    // Verify on blockchain
    const isAdminOnBlockchain = await authService.validateAdminPermission(walletAddress);
    
    if (!isAdminOnBlockchain) {
      res.status(403).json({
        success: false,
        message: 'Not authorized as admin on blockchain',
      });
      return;
    }

    next();
  } catch (error: any) {
    logger.error('Admin authorization middleware error:', error);
    res.status(500).json({
      success: false,
      message: 'Authorization error',
    });
  }
};

// Wallet ownership verification (user can only access their own data)
export const authorizeWalletOwner = (walletAddressParam: string = 'walletAddress') => {
  return async (req: AuthRequest, res: Response, next: NextFunction): Promise<void> => {
    try {
      if (!req.user) {
        res.status(401).json({
          success: false,
          message: 'Authentication required',
        });
        return;
      }

      const requestedWallet = req.params[walletAddressParam] || req.body[walletAddressParam];
      const userWallet = req.user.walletAddress;

      // Admin can access any wallet
      if (req.user.userType === 'ADMIN') {
        next();
        return;
      }

      // Check if user is accessing their own data
      if (requestedWallet.toLowerCase() !== userWallet.toLowerCase()) {
        res.status(403).json({
          success: false,
          message: 'You can only access your own data',
        });
        return;
      }

      next();
    } catch (error: any) {
      logger.error('Wallet owner authorization middleware error:', error);
      res.status(500).json({
        success: false,
        message: 'Authorization error',
      });
    }
  };
};

// Rate limiting per user
export const rateLimitPerUser = (windowMs: number, maxRequests: number) => {
  const userRequests = new Map<string, { count: number; resetTime: number }>();

  return async (req: AuthRequest, res: Response, next: NextFunction): Promise<void> => {
    try {
      // Use IP for unauthenticated requests, user ID for authenticated
      const identifier = req.user?.id || req.ip || 'anonymous';
      const now = Date.now();

      // Clean up old entries
      for (const [key, value] of userRequests.entries()) {
        if (now > value.resetTime) {
          userRequests.delete(key);
        }
      }

      const userLimit = userRequests.get(identifier);

      if (!userLimit) {
        userRequests.set(identifier, { count: 1, resetTime: now + windowMs });
        next();
        return;
      }

      if (now > userLimit.resetTime) {
        userRequests.set(identifier, { count: 1, resetTime: now + windowMs });
        next();
        return;
      }

      if (userLimit.count >= maxRequests) {
        res.status(429).json({
          success: false,
          message: 'Too many requests. Please try again later.',
        });
        return;
      }

      userLimit.count++;
      next();
    } catch (error: any) {
      logger.error('Rate limiting middleware error:', error);
      next(); // Continue on error
    }
  };
};