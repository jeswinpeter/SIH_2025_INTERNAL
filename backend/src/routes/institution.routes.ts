import { Router } from 'express';
import { institutionController } from '../controllers/institution.controller';
import { authenticate } from '../middleware/auth.middleware';

const router = Router();

/**
 * Institution Management Routes
 * All routes require authentication
 */

// Institution registration and profile management
router.post('/register', authenticate, institutionController.registerInstitution);
router.post('/register-with-verification', authenticate, institutionController.registerInstitutionWithVerification);
router.get('/profile', authenticate, institutionController.getProfile);
router.put('/profile', authenticate, institutionController.updateProfile);

// Verification management  
router.get('/verification-status', authenticate, institutionController.getVerificationStatus);
router.post('/:id/upload-documents', authenticate, institutionController.uploadVerificationDocuments);

// Authorization management
router.post('/request-authorization', authenticate, institutionController.requestAuthorization);
router.get('/authorization-status', authenticate, institutionController.getAuthorizationStatus);

// Institution dashboard
router.get('/credentials/issued', authenticate, institutionController.getIssuedCredentials);
router.get('/analytics', authenticate, institutionController.getAnalytics);

export default router;