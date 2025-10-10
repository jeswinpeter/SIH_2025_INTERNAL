import { Router } from 'express';
import { authController } from '../controllers/auth.controller';
import { authenticate, optionalAuth, rateLimitPerUser } from '../middleware/auth.middleware';

const router = Router();

// Rate limiting for auth endpoints
const authRateLimit = rateLimitPerUser(15 * 60 * 1000, 10); // 10 requests per 15 minutes
const loginRateLimit = rateLimitPerUser(15 * 60 * 1000, 5); // 5 login attempts per 15 minutes

/**
 * @route   GET /api/auth/nonce/:walletAddress
 * @desc    Get authentication nonce for wallet signature
 * @access  Public
 */
router.get('/nonce/:walletAddress', authRateLimit, authController.getNonce);

/**
 * @route   POST /api/auth/login
 * @desc    Login with wallet signature
 * @access  Public
 */
router.post('/login', loginRateLimit, authController.login);

/**
 * @route   POST /api/auth/refresh
 * @desc    Refresh access token
 * @access  Public
 */
router.post('/refresh', authRateLimit, authController.refreshToken);

/**
 * @route   POST /api/auth/logout
 * @desc    Logout user
 * @access  Private
 */
router.post('/logout', optionalAuth, authController.logout);

/**
 * @route   GET /api/auth/profile
 * @desc    Get current user profile
 * @access  Private
 */
router.get('/profile', authenticate, authController.getProfile);

/**
 * @route   PUT /api/auth/profile
 * @desc    Update user profile
 * @access  Private
 */
router.put('/profile', authenticate, authController.updateProfile);

/**
 * @route   PUT /api/auth/email
 * @desc    Update user email
 * @access  Private
 */
router.put('/email', authenticate, authController.updateEmail);

/**
 * @route   GET /api/auth/permissions
 * @desc    Verify user permissions
 * @access  Private
 */
router.get('/permissions', authenticate, authController.verifyPermissions);

export default router;