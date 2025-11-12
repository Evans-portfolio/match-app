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
      res.status(403).json({
        error: 'You do not have permission to view this profile',
        message:
          'Profiles are only viewable if you are connected, have a pending connection request, or they appear in your recommendations',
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