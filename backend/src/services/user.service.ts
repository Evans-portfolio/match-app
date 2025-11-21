import prisma from '../config/db';
import { deleteFile, getFileUrl } from '../utils/file.utils';

export class UserService {
  /**
   * Get user by ID (basic info)
   */
  async getUserById(userId: string, requesterId: string) {
    const user = await prisma.user.findUnique({
      where: { id: userId },
      include: {
        profile: true,
      },
    });

    if (!user || !user.profile) {
      throw new Error('User not found');
    }

    // Check if requester can view this profile
    const canView = await this.canViewProfile(requesterId, userId);
    if (!canView && requesterId !== userId) {
      throw new Error('User not found'); // Return 404 instead of 403
    }

    // Return user basic info (Requirement #35: name and profile picture link)
    return {
      id: user.id,
      firstName: user.profile.firstName,
      lastName: user.profile.lastName,
      username: user.profile.username,
      profilePictureUrl: user.profile.profilePicture
        ? getFileUrl(user.profile.profilePicture)
        : null,
    };
  }

  /**
   * Get user profile (about me info)
   */
  async getProfile(userId: string, requesterId: string) {
    const user = await prisma.user.findUnique({
      where: { id: userId },
      include: {
        profile: {
          include: {
            location: true,
          },
        },
      },
    });

    if (!user || !user.profile) {
      throw new Error('User not found');
    }

    console.log('🔍 Backend userService.getProfile - DB Result:', {
      userId,
      requesterId,
      userFromDB: {
        id: user.id,
        email: user.email,
        profile: user.profile,
      },
      firstName: user.profile.firstName,
      lastName: user.profile.lastName,
      username: user.profile.username,
    });

    // Check permissions
    const canView = await this.canViewProfile(requesterId, userId);
    if (!canView && requesterId !== userId) {
      throw new Error('User not found');
    }

    const result = {
      id: user.id,
      firstName: user.profile.firstName,
      lastName: user.profile.lastName,
      username: user.profile.username,
      aboutMe: user.profile.aboutMe,
      location: user.profile.location ? {
        id: user.profile.location.id,
        name: user.profile.location.name,
        type: user.profile.location.type,
        country: user.profile.location.country,
      } : null,
      profilePicture: user.profile.profilePicture
        ? getFileUrl(user.profile.profilePicture)
        : undefined,
      // Only include email for the user's own profile
      ...(requesterId === userId && { email: user.email }),
    };

    console.log('🔍 Backend userService.getProfile - Returning:', result);

    return result;
  }

  /**
   * Get user bio (biographical data)
   */
  async getBio(userId: string, requesterId: string) {
    console.log('🔍 Backend userService.getBio - START:', { userId, requesterId });
    
    const bio = await prisma.bio.findUnique({
      where: { userId },
    });

    console.log('🔍 Backend userService.getBio - DB Result:', { 
      userId, 
      bioFound: !!bio,
      bio: bio ? {
        id: bio.id,
        interests: bio.interests,
        hobbies: bio.hobbies,
        musicGenres: bio.musicGenres,
        foodPreferences: bio.foodPreferences,
        travelStyle: bio.travelStyle,
      } : null
    });

    if (!bio) {
      console.log('🔴 Backend userService.getBio - Bio not found, throwing error');
      throw new Error('Bio not found');
    }

    // Check permissions
    const canView = await this.canViewProfile(requesterId, userId);
    if (!canView && requesterId !== userId) {
      console.log('🔴 Backend userService.getBio - Permission denied');
      throw new Error('Bio not found');
    }

    const result = {
      id: bio.id,
      interests: bio.interests,
      hobbies: bio.hobbies,
      musicGenres: bio.musicGenres,
      foodPreferences: bio.foodPreferences,
      travelStyle: bio.travelStyle,
      lookingForInterests: bio.lookingForInterests,
      lookingForHobbies: bio.lookingForHobbies,
      lookingForMusicGenres: bio.lookingForMusicGenres,
      lookingForFoodPreferences: bio.lookingForFoodPreferences,
      lookingForTravelStyle: bio.lookingForTravelStyle,
      maxDistance: bio.maxDistance,
      interestsWeight: bio.interestsWeight,
      hobbiesWeight: bio.hobbiesWeight,
      musicGenresWeight: bio.musicGenresWeight,
      foodPreferencesWeight: bio.foodPreferencesWeight,
      travelStyleWeight: bio.travelStyleWeight,
      isCompleted: bio.isCompleted,
    };

    console.log('🔍 Backend userService.getBio - Returning:', result);

    return result;
  }

  /**
   * Update user profile
   */
  async updateProfile(
    userId: string,
    data: {
      firstName?: string;
      lastName?: string;
      username?: string;
      aboutMe?: string;
      locationId?: string;
    }
  ) {
    // Check if profile exists, create if not
    let profile = await prisma.profile.findUnique({
      where: { userId },
      include: {
        location: true,
      },
    });

    if (!profile) {
      profile = await prisma.profile.create({
        data: {
          userId,
          ...data,
        },
        include: {
          location: true,
        },
      });
    } else {
      profile = await prisma.profile.update({
        where: { userId },
        data,
        include: {
          location: true,
        },
      });
    }

    // Return formatted profile with location
    return {
      id: profile.id,
      userId: profile.userId,
      firstName: profile.firstName,
      lastName: profile.lastName,
      username: profile.username,
      aboutMe: profile.aboutMe,
      profilePicture: profile.profilePicture
        ? getFileUrl(profile.profilePicture)
        : undefined,
      location: profile.location ? {
        id: profile.location.id,
        name: profile.location.name,
        type: profile.location.type,
        country: profile.location.country,
      } : null,
      createdAt: profile.createdAt,
      updatedAt: profile.updatedAt,
    };
  }

  /**
   * Update user bio
   */
  async updateBio(
    userId: string,
    data: {
      interests?: string[];
      hobbies?: string[];
      musicGenres?: string[];
      foodPreferences?: string[];
      travelStyle?: string | null;
      lookingForInterests?: string[];
      lookingForHobbies?: string[];
      lookingForMusicGenres?: string[];
      lookingForFoodPreferences?: string[];
      lookingForTravelStyle?: string | null;
      maxDistance?: number | null;
      interestsWeight?: number;
      hobbiesWeight?: number;
      musicGenresWeight?: number;
      foodPreferencesWeight?: number;
      travelStyleWeight?: number;
    }
  ) {
    // Check if bio exists, create if not
    let bio = await prisma.bio.findUnique({
      where: { userId },
    });

    if (!bio) {
      bio = await prisma.bio.create({
        data: {
          userId,
          interests: data.interests || [],
          hobbies: data.hobbies || [],
          musicGenres: data.musicGenres || [],
          foodPreferences: data.foodPreferences || [],
          travelStyle: data.travelStyle || null,
          lookingForInterests: data.lookingForInterests || [],
          lookingForHobbies: data.lookingForHobbies || [],
          lookingForMusicGenres: data.lookingForMusicGenres || [],
          lookingForFoodPreferences: data.lookingForFoodPreferences || [],
          lookingForTravelStyle: data.lookingForTravelStyle || null,
          isCompleted: false, // Will be updated below
        },
      });
    } else {
      await prisma.bio.update({
        where: { userId },
        data: data,
      });
    }

    // Re-fetch the updated bio to check completion status
    const updatedBio = await prisma.bio.findUnique({
      where: { userId },
    });

    const isCompleted = this.checkBioCompletion(updatedBio!);

    // Update isCompleted flag if needed
    if (updatedBio!.isCompleted !== isCompleted) {
      bio = await prisma.bio.update({
        where: { userId },
        data: { isCompleted },
      });
    }

    return bio;
  }

  /**
   * Upload profile picture
   */
  async uploadProfilePicture(userId: string, filename: string) {
    const profile = await prisma.profile.findUnique({
      where: { userId },
    });

    // Delete old profile picture if exists
    if (profile?.profilePicture) {
      await deleteFile(`uploads/profiles/${profile.profilePicture}`);
    }

    await prisma.profile.update({
      where: { userId },
      data: { profilePicture: filename },
    });

    return {
      profilePicture: getFileUrl(filename),
    };
  }

  /**
   * Remove profile picture
   */
  async removeProfilePicture(userId: string) {
    const profile = await prisma.profile.findUnique({
      where: { userId },
    });

    if (profile?.profilePicture) {
      await deleteFile(`uploads/profiles/${profile.profilePicture}`);
    }

    await prisma.profile.update({
      where: { userId },
      data: { profilePicture: null },
    });

    return { message: 'Profile picture removed' };
  }

  /**
   * Check if profile is completed
   */
  async checkProfileCompletion(userId: string): Promise<boolean> {
    const profile = await prisma.profile.findUnique({
      where: { userId },
    });

    const bio = await prisma.bio.findUnique({
      where: { userId },
    });

    // Profile must have basic info
    const hasProfile = !!(
      profile &&
      profile.username &&
      profile.aboutMe
    );

    // Bio must have at least 5 fields filled
    const hasBio = !!(
      bio &&
      bio.interests.length > 0 &&
      bio.hobbies.length > 0 &&
      bio.musicGenres.length > 0 &&
      bio.foodPreferences.length > 0 &&
      bio.travelStyle
    );

    return hasProfile && hasBio;
  }

  /**
   * Check if bio data has minimum 5 fields
   */
  private checkBioCompletion(data: any): boolean {
    let fieldCount = 0;

    if (data.interests && data.interests.length > 0) fieldCount++;
    if (data.hobbies && data.hobbies.length > 0) fieldCount++;
    if (data.musicGenres && data.musicGenres.length > 0) fieldCount++;
    if (data.foodPreferences && data.foodPreferences.length > 0) fieldCount++;
    if (data.travelStyle) fieldCount++;

    return fieldCount >= 5;
  }

  /**
   * Check if requester can view a profile
   */
  async canViewProfile(requesterId: string, targetUserId: string): Promise<boolean> {
    // User can always view their own profile
    if (requesterId === targetUserId) {
      return true;
    }

    // Check if they are connected
    const connection = await prisma.connection.findFirst({
      where: {
        OR: [
          { requesterId, receiverId: targetUserId, status: 'ACCEPTED' },
          { requesterId: targetUserId, receiverId: requesterId, status: 'ACCEPTED' },
        ],
      },
    });

    if (connection) {
      return true;
    }

    // Check if there's a pending connection request (either direction)
    const pendingRequest = await prisma.connection.findFirst({
      where: {
        OR: [
          { requesterId, receiverId: targetUserId, status: 'PENDING' },
          { requesterId: targetUserId, receiverId: requesterId, status: 'PENDING' },
        ],
      },
    });

    if (pendingRequest) {
      return true;
    }

    // Check if targetUser is in requester's recommendations
    // Per task.md #22: "Profiles are viewable by other users, only if they are recommended"
    const requesterBio = await prisma.bio.findUnique({
      where: { userId: requesterId },
    });

    if (!requesterBio || !requesterBio.isCompleted) {
      return false;
    }

    // Get actual recommendations and check if target is in the list
    try {
      const recommendationService = (await import('./recommendation.service')).default;
      const recommendations = await recommendationService.getRecommendations(requesterId);
      
      // Recommendations now return array of {id: string} (Requirement #33)
      if (recommendations.some(rec => rec.id === targetUserId)) {
        return true;
      }
    } catch (error) {
      // If recommendation service fails, deny access
      console.error('Failed to check recommendations:', error);
      return false;
    }

    // No permission to view
    return false;
  }
}

export default new UserService();
