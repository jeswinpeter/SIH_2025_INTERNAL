import { Router } from 'express';
import { adminController } from '../controllers/admin.controller';
import { authenticate, authorizeAdmin } from '../middleware/auth.middleware';

const router = Router();

/**
 * Admin Routes
 * All routes require admin authentication
 */

// Dashboard and statistics
router.get('/dashboard-stats', authenticate, authorizeAdmin, adminController.getDashboardStats);
router.get('/analytics', authenticate, authorizeAdmin, adminController.getPlatformAnalytics);
router.get('/stats', authenticate, authorizeAdmin, adminController.getPlatformStats);

// Institution management
router.get('/institutions', authenticate, authorizeAdmin, adminController.getAllInstitutions);
router.get('/institutions/:institutionId', authenticate, authorizeAdmin, adminController.getInstitutionDetails);
router.post('/institutions/:institutionId/verification-status', authenticate, authorizeAdmin, adminController.updateVerificationStatus);
router.post('/institutions/authorize', authenticate, authorizeAdmin, adminController.authorizeInstitution);
router.post('/institutions/revoke', authenticate, authorizeAdmin, adminController.revokeInstitutionAuthorization);

// Document management
router.post('/documents/review', authenticate, authorizeAdmin, adminController.reviewDocument);

// User management
router.get('/users', authenticate, authorizeAdmin, adminController.getUsers);

// Admin management
router.get('/admins', authenticate, authorizeAdmin, adminController.getAdmins);
router.post('/admins/add', authenticate, authorizeAdmin, adminController.addAdmin);
router.post('/admins/remove', authenticate, authorizeAdmin, adminController.removeAdmin);

// Blockchain management
router.get('/blockchain/issuers', authenticate, authorizeAdmin, adminController.getBlockchainIssuers);

export default router;