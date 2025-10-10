import { Router } from 'express';
import { adminController } from '../controllers/admin.controller';
import { authenticate, authorizeAdmin } from '../middleware/auth.middleware';

const router = Router();

/**
 * Admin Routes
 * All routes require admin authentication
 */

// Institution management
router.get('/institutions', authenticate, authorizeAdmin, adminController.getAllInstitutions);
router.post('/institutions/authorize', authenticate, authorizeAdmin, adminController.authorizeInstitution);
router.post('/institutions/revoke', authenticate, authorizeAdmin, adminController.revokeInstitutionAuthorization);

// Blockchain management
router.get('/blockchain/issuers', authenticate, authorizeAdmin, adminController.getBlockchainIssuers);

// Platform statistics
router.get('/stats', authenticate, authorizeAdmin, adminController.getPlatformStats);

export default router;