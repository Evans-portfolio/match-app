import { Request, Response, NextFunction } from 'express';
import userService from '../services/user.service';
import { upload } from '../utils/file.utils';

export class UserController {
  /**
   * GET /api/users/:id
   * Get user basic info (name, profile picture)
   */
  async getUser(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const { id } = req.params;
      const requesterId = req.userId!;

      const user = await userService.getUserById(id, requesterId);

      res.status(200).json(user);
    } catch (error) {
      if (error instanceof Error && error.message === 'User not found') {
        res.status(404).json({ error: 'User not found' });
        return;
      }
      next(error);
    }
  }

  /**
   * GET /api/users/:id/profile
   * Get user profile (about me info)
   */
  async getUserProfile(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const { id } = req.params;
      const requesterId = req.userId!;

      const profile = await userService.getProfile(id, requesterId);

      res.status(200).json(profile);
    } catch (error) {
      if (error instanceof Error && error.message === 'User not found') {
        res.status(404).json({ error: 'User not found' });
        return;
      }
      next(error);
    }
  }

  /**
   * GET /api/users/:id/bio
   * Get user bio (biographical data)
   */
  async getUserBio(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const { id } = req.params;
      const requesterId = req.userId!;

      const bio = await userService.getBio(id, requesterId);

      res.status(200).json(bio);
    } catch (error) {
      if (error instanceof Error && error.message === 'Bio not found') {
        res.status(404).json({ error: 'Bio not found' });
        return;
      }
      next(error);
    }
  }

  /**
   * GET /api/me
   * Get current user info (shortcut)
   */
  async getMe(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const userId = req.userId!;

      const user = await userService.getUserById(userId, userId);

      res.status(200).json(user);
    } catch (error) {
      next(error);
    }
  }

  /**
   * GET /api/me/profile
   * Get current user profile
   */
  async getMyProfile(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const userId = req.userId!;
      console.log('🔍 Backend getMyProfile - START:', { userId });

      console.log('🔍 Backend getMyProfile - Fetching profile...');
      const profile = await userService.getProfile(userId, userId);
      console.log('🔍 Backend getMyProfile - Profile fetched:', profile);

      console.log('🔍 Backend getMyProfile - Fetching bio...');
      let bio = null;
      try {
        bio = await userService.getBio(userId, userId);
        console.log('🔍 Backend getMyProfile - Bio fetched:', bio);
      } catch (bioError) {
        console.log('� Backend getMyProfile - Bio fetch error:', bioError);
        // Bio not found is okay - user might not have filled it yet
      }
      
      const responseData = {
        ...profile,
        bio,
      };

      console.log('🔍 Backend getMyProfile - Final Response:', {
        userId,
        responseData,
        hasFirstName: !!profile.firstName,
        hasLastName: !!profile.lastName,
        hasUsername: !!profile.username,
        hasBio: !!bio,
        bioValue: bio,
      });

      res.status(200).json(responseData);
    } catch (error) {
      console.log('🔴 Backend getMyProfile - Error:', error);
      next(error);
    }
  }

  /**
   * GET /api/me/bio
   * Get current user bio
   */
  async getMyBio(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const userId = req.userId!;

      const bio = await userService.getBio(userId, userId);

      res.status(200).json(bio);
    } catch (error) {
      next(error);
    }
  }

  /**
   * PUT /api/me/profile
   * Update current user profile
   */
  async updateProfile(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const userId = req.userId!;
      const data = req.body;

      const profile = await userService.updateProfile(userId, data);

      res.status(200).json({
        message: 'Profile updated successfully',
        profile,
      });
    } catch (error) {
      next(error);
    }
  }

  /**
   * PUT /api/me/bio
   * Update current user bio
   */
  async updateBio(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const userId = req.userId!;
      const data = req.body;

      // Validate that at least 5 fields are provided and non-empty
      const fields = [
        { name: 'interests', value: data.interests },
        { name: 'hobbies', value: data.hobbies },
        { name: 'musicGenres', value: data.musicGenres },
        { name: 'foodPreferences', value: data.foodPreferences },
        { name: 'travelStyle', value: data.travelStyle },
      ];

      const filledFields = fields.filter(field => {
        if (Array.isArray(field.value)) {
          return field.value.length > 0;
        }
        return field.value !== null && field.value !== undefined && field.value !== '';
      });

      if (filledFields.length < 5) {
        const emptyFields = fields
          .filter(f => !filledFields.includes(f))
          .map(f => f.name);
        
        res.status(400).json({
          error: 'Bio must have at least 5 fields filled',
          details: `You have ${filledFields.length} of 5 required fields filled. Empty fields: ${emptyFields.join(', ')}`,
          filledCount: filledFields.length,
          requiredCount: 5,
          emptyFields,
        });
        return;
      }

      const bio = await userService.updateBio(userId, data);

      res.status(200).json({
        message: 'Bio updated successfully',
        bio,
      });
    } catch (error) {
      next(error);
    }
  }

  /**
   * POST /api/me/profile/picture
   * Upload profile picture
   */
  async uploadProfilePicture(req: Request, res: Response, next: NextFunction): Promise<void> {
    // Use multer middleware
    upload.single('profilePicture')(req, res, async (err) => {
      try {
        if (err) {
          res.status(400).json({ error: err.message });
          return;
        }

        if (!req.file) {
          res.status(400).json({ error: 'No file uploaded' });
          return;
        }

        const userId = req.userId!;
        const result = await userService.uploadProfilePicture(userId, req.file.filename);

        res.status(200).json({
          message: 'Profile picture uploaded successfully',
          ...result,
        });
      } catch (error) {
        next(error);
      }
    });
  }

  /**
   * DELETE /api/me/profile/picture
   * Remove profile picture
   */
  async removeProfilePicture(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const userId = req.userId!;

      const result = await userService.removeProfilePicture(userId);

      res.status(200).json(result);
    } catch (error) {
      next(error);
    }
  }

  /**
   * GET /api/me/profile/completion
   * Check if profile is completed
   */
  async checkProfileCompletion(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const userId = req.userId!;

      const isCompleted = await userService.checkProfileCompletion(userId);

      res.status(200).json({ isCompleted });
    } catch (error) {
      next(error);
    }
  }
}

export default new UserController();