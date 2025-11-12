import { Router } from 'express';
import userController from '../controllers/user.controller';
import { authenticateToken } from '../middleware/auth.middleware';
import { canViewProfile } from '../middleware/permission.middleware';
import { updateProfileValidation, updateBioValidation, uuidParamValidation } from '../middleware/validation.middleware';

const router = Router();

// All routes require authentication
router.use(authenticateToken);

/**
 * GET /api/users/me
 * Get current user info (shortcut)
 * IMPORTANT: Must come before /:id routes to avoid 'me' being treated as an id
 */
router.get('/me', userController.getMe.bind(userController));

/**
 * GET /api/users/me/profile
 * Get current user profile
 */
router.get('/me/profile', userController.getMyProfile.bind(userController));

/**
 * GET /api/users/me/bio
 * Get current user bio
 */
router.get('/me/bio', userController.getMyBio.bind(userController));

/**
 * GET /api/users/me/profile/completion
 * Check if profile is completed
 */
router.get('/me/profile/completion', userController.checkProfileCompletion.bind(userController));

/**
 * PUT /api/users/me/profile
 * Update current user profile
 */
router.put('/me/profile', updateProfileValidation, userController.updateProfile.bind(userController));

/**
 * PUT /api/users/me/bio
 * Update current user bio
 */
router.put('/me/bio', updateBioValidation, userController.updateBio.bind(userController));

/**
 * POST /api/users/me/profile/picture
 * Upload profile picture
 */
router.post('/me/profile/picture', userController.uploadProfilePicture.bind(userController));

/**
 * DELETE /api/users/me/profile/picture
 * Remove profile picture
 */
router.delete('/me/profile/picture', userController.removeProfilePicture.bind(userController));

/**
 * GET /api/users/:id
 * Get user basic info (name, profile picture)
 * Requires permission to view profile
 */
router.get('/:id', uuidParamValidation('id'), canViewProfile, userController.getUser.bind(userController));

/**
 * GET /api/users/:id/profile
 * Get user profile (about me info)
 * Requires permission to view profile
 */
router.get('/:id/profile', uuidParamValidation('id'), canViewProfile, userController.getUserProfile.bind(userController));

/**
 * GET /api/users/:id/bio
 * Get user bio (biographical data)
 * Requires permission to view profile
 */
router.get('/:id/bio', uuidParamValidation('id'), canViewProfile, userController.getUserBio.bind(userController));

export default router;