import { Router } from 'express';
import { credentialController } from '../controllers/credential.controller';
import { authenticate, authorize, authorizeIssuer } from '../middleware/auth.middleware';

const router = Router();

/**
 * @route   POST /api/credentials/issue
 * @desc    Issue a new credential (Issuer only)
 * @access  Private (Issuer)
 */
router.post('/issue', 
  authenticate, 
  authorizeIssuer, 
  credentialController.issueCredential.bind(credentialController)
);

/**
 * @route   GET /api/credentials/my
 * @desc    Get current user's credentials
 * @access  Private
 */
router.get('/my', 
  authenticate, 
  credentialController.getMyCredentials.bind(credentialController)
);

/**
 * @route   GET /api/credentials/search
 * @desc    Search credentials with filters
 * @access  Private
 */
router.get('/search', 
  authenticate, 
  credentialController.searchCredentials.bind(credentialController)
);

/**
 * @route   GET /api/credentials/:id
 * @desc    Get specific credential by ID
 * @access  Private
 */
router.get('/:id', 
  authenticate, 
  credentialController.getCredentialById.bind(credentialController)
);

/**
 * @route   POST /api/credentials/verify
 * @desc    Verify a credential's authenticity (Public endpoint)
 * @access  Public
 */
router.post('/verify', 
  credentialController.verifyCredential.bind(credentialController)
);

/**
 * @route   PUT /api/credentials/:id/revoke
 * @desc    Revoke a credential (Issuer or Admin only)
 * @access  Private (Issuer/Admin)
 */
router.put('/:id/revoke', 
  authenticate, 
  credentialController.revokeCredential.bind(credentialController)
);

export default router;