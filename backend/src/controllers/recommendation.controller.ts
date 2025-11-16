import { Request, Response, NextFunction } from 'express';
import recommendationService from '../services/recommendation.service';

export class RecommendationController {
  /**
   * GET /api/recommendations
   * Get list of recommended user IDs (maximum 10)
   */
  async getRecommendations(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const userId = req.userId!;

      const recommendationIds = await recommendationService.getRecommendations(userId);

      // Per requirement #15: "The user can see a list of no more than 10 recommendations at a time"
      // Always returns maximum 10 recommendations, containing only the id
      res.status(200).json(recommendationIds);
    } catch (error) {
      if (error instanceof Error && 
          (error.message.includes('Profile must be completed') || 
           error.message.includes('Location must be set'))) {
        res.status(403).json({ error: error.message });
        return;
      }
      next(error);
    }
  }

  /**
   * POST /api/recommendations/:userId/dismiss
   * Dismiss a recommendation
   */
  async dismissRecommendation(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const userId = req.userId!;
      const { userId: dismissedUserId } = req.params;

      if (userId === dismissedUserId) {
        res.status(400).json({ error: 'Cannot dismiss yourself' });
        return;
      }

      await recommendationService.dismissRecommendation(userId, dismissedUserId);

      res.status(200).json({
        message: 'Recommendation dismissed successfully',
      });
    } catch (error) {
      if (error instanceof Error && error.message === 'Dismissed user not found') {
        res.status(404).json({ error: 'User not found' });
        return;
      }
      next(error);
    }
  }

  /**
   * GET /api/recommendations/count
   * Get count of available recommendations
   */
  async getRecommendationCount(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const userId = req.userId!;

      const count = await recommendationService.getRecommendationCount(userId);

      res.status(200).json({ count });
    } catch (error) {
      next(error);
    }
  }

  /**
   * DELETE /api/recommendations/dismissed
   * Clear all dismissed recommendations (for testing/admin)
   */
  async clearDismissed(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const userId = req.userId!;

      await recommendationService.clearDismissed(userId);

      res.status(200).json({
        message: 'Dismissed recommendations cleared successfully',
      });
    } catch (error) {
      next(error);
    }
  }
}

export default new RecommendationController();