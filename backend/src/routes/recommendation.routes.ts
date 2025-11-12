import { Router } from 'express';
import recommendationController from '../controllers/recommendation.controller';
import { authenticateToken } from '../middleware/auth.middleware';
import { recommendationLimitValidation, uuidParamValidation } from '../middleware/validation.middleware';

const router = Router();

// All routes require authentication
router.use(authenticateToken);

/**
 * GET /api/recommendations
 * Get list of recommended user IDs
 * Query params: ?limit=10 (default 10, max 50)
 */
router.get('/', recommendationLimitValidation, recommendationController.getRecommendations.bind(recommendationController));

/**
 * GET /api/recommendations/count
 * Get count of available recommendations
 * IMPORTANT: Must come before /:userId routes
 */
router.get('/count', recommendationController.getRecommendationCount.bind(recommendationController));

/**
 * DELETE /api/recommendations/dismissed
 * Clear all dismissed recommendations (testing/admin feature)
 * IMPORTANT: Must come before /:userId routes
 */
router.delete('/dismissed', recommendationController.clearDismissed.bind(recommendationController));

/**
 * POST /api/recommendations/:userId/dismiss
 * Dismiss a specific recommendation
 */
router.post('/:userId/dismiss', uuidParamValidation('userId'), recommendationController.dismissRecommendation.bind(recommendationController));

export default router;