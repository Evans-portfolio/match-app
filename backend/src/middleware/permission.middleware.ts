import { Request, Response, NextFunction } from 'express';
import userService from '../services/user.service';

/**
 * Middleware to check if user can view another user's profile
 * Used for routes like /api/users/:id, /api/users/:id/profile, /api/users/:id/bio
 */
export const canViewProfile = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const requesterId = req.userId!;
    const targetUserId = req.params.id;

    // Check if requester has permission to view target user's profile
    const hasPermission = await userService.canViewProfile(requesterId, targetUserId);

    if (!hasPermission) {
      // Per requirement #40: Return 404 instead of 403 to prevent bad actors from
      // distinguishing between "does not exist" and "has blocked the user"
      res.status(404).json({
        error: 'User not found',
      });
      return;
    }

    next();
  } catch (error) {
    next(error);
  }
};

/**
 * Middleware to check if user can only access their own resource
 * Used for routes where user should only access their own data
 */
export const canAccessOwnResource = (
  req: Request,
  res: Response,
  next: NextFunction
): void => {
  const requesterId = req.userId!;
  const resourceUserId = req.params.userId || req.params.id;

  if (requesterId !== resourceUserId) {
    res.status(403).json({
      error: 'You can only access your own resources',
    });
    return;
  }

  next();
};