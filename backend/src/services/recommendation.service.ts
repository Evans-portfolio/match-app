import prisma from '../config/db';
import { calculateMutualScore, sortByScore, isWeakMatch } from '../utils/scoring.utils';
import { isWithinDistance } from '../utils/distance.utils';

export class RecommendationService {
  /**
   * Get recommendations for a user
   * Returns array of objects with only ID (Requirement #33: containing only the id)
   * Maximum 10 recommendations at a time
   * Filters by location (Requirement #14) or proximity (Requirement #50)
   */
  async getRecommendations(userId: string): Promise<Array<{ id: string }>> {
    const limit = 10; // Per requirement #15: max 10 recommendations at a time
    
    // Check if user's profile is completed
    const user = await prisma.user.findUnique({
      where: { id: userId },
      include: { 
        bio: true,
        profile: {
          include: { location: true }
        }
      },
    });

    if (!user || !user.bio || !user.bio.isCompleted) {
      throw new Error('Profile must be completed to view recommendations');
    }

    // Check if user has a location set (required for location-based matching)
    if (!user.profile?.locationId) {
      throw new Error('Location must be set to receive recommendations. Please update your profile with a location.');
    }

    // Get all dismissed recommendation IDs for this user
    const dismissed = await prisma.dismissedRecommendation.findMany({
      where: { userId },
      select: { dismissedUserId: true },
    });
    const dismissedIds = dismissed.map((d) => d.dismissedUserId);

    // Get all user connections (both incoming and outgoing)
    const connections = await prisma.connection.findMany({
      where: {
        OR: [{ requesterId: userId }, { receiverId: userId }],
      },
      select: { requesterId: true, receiverId: true },
    });

    // Extract connected user IDs
    const connectedIds = connections.map((c) =>
      c.requesterId === userId ? c.receiverId : c.requesterId
    );

    // Exclude: self, dismissed users, and connected users
    const excludedIds = [userId, ...dismissedIds, ...connectedIds];

    // Check if user has proximity-based preference (bonus feature #50)
    const maxDistance = (user.bio as any).maxDistance as number | null;
    const hasLocation = user.profile?.location !== null && 
                       user.profile?.location !== undefined;
    const useProximity = maxDistance !== null && 
                        hasLocation &&
                        user.profile?.location?.latitude !== null &&
                        user.profile?.location?.longitude !== null;

    let candidates: Array<{
      id: string;
      bio: any;
      profile: any;
    }>;

    if (useProximity) {
      // Proximity-based filtering (Requirement #50)
      const userLat = user.profile!.location!.latitude!;
      const userLon = user.profile!.location!.longitude!;
      const maxDist = maxDistance!;

      // Get all users with completed bios and coordinates
      const allCandidates = await prisma.user.findMany({
        where: {
          id: { notIn: excludedIds },
          bio: { isCompleted: true },
          profile: {
            location: {
              latitude: { not: null },
              longitude: { not: null },
            },
          },
        },
        include: { 
          bio: true,
          profile: {
            include: { location: true }
          }
        },
      });

      // Filter by distance
      candidates = allCandidates.filter(candidate => {
        const candidateLat = candidate.profile?.location?.latitude ?? null;
        const candidateLon = candidate.profile?.location?.longitude ?? null;
        
        return isWithinDistance(
          userLat,
          userLon,
          candidateLat,
          candidateLon,
          maxDist
        );
      });
    } else {
      // City-based filtering (Requirement #14) - strict location enforcement
      // Users must have a location set to receive recommendations
      if (!user.profile?.locationId) {
        // No location set - return empty array to encourage location setup
        candidates = [];
      } else {
        // Filter by same city/location
        candidates = await prisma.user.findMany({
          where: {
            id: { notIn: excludedIds },
            bio: { isCompleted: true },
            profile: { locationId: user.profile.locationId },
          },
          include: { 
            bio: true,
            profile: {
              include: { location: true }
            }
          },
        });
      }
    }

    // Calculate MUTUAL match scores (bidirectional matching for better quality)
    const scored = candidates.map((candidate) => ({
      id: candidate.id,
      score: calculateMutualScore(user.bio!, candidate.bio!),
    }));

    // Filter out weak matches (score < 30%)
    const qualityMatches = scored.filter((item) => !isWeakMatch(item.score));

    // Sort by score (descending) and return top `limit` with only ID (Requirement #33)
    const sorted = sortByScore(qualityMatches);
    return sorted.slice(0, limit).map((item) => ({ id: item.id }));
  }

  /**
   * Dismiss a recommendation
   * Adds the dismissed user to the DismissedRecommendation table
   */
  async dismissRecommendation(userId: string, dismissedUserId: string): Promise<void> {
    // Validate that dismissed user exists
    const dismissedUser = await prisma.user.findUnique({
      where: { id: dismissedUserId },
    });

    if (!dismissedUser) {
      throw new Error('Dismissed user not found');
    }

    // Check if already dismissed
    const existing = await prisma.dismissedRecommendation.findUnique({
      where: {
        userId_dismissedUserId: {
          userId,
          dismissedUserId,
        },
      },
    });

    if (existing) {
      return; // Already dismissed, no-op
    }

    // Create dismissed recommendation record
    await prisma.dismissedRecommendation.create({
      data: {
        userId,
        dismissedUserId,
      },
    });
  }

  /**
   * Get the count of available recommendations
   * (Useful for UI to show "X new recommendations")
   */
  async getRecommendationCount(userId: string): Promise<number> {
    const user = await prisma.user.findUnique({
      where: { id: userId },
      include: { 
        bio: true,
        profile: {
          include: { location: true }
        }
      },
    });

    if (!user || !user.bio || !user.bio.isCompleted) {
      return 0;
    }

    const dismissed = await prisma.dismissedRecommendation.findMany({
      where: { userId },
      select: { dismissedUserId: true },
    });
    const dismissedIds = dismissed.map((d) => d.dismissedUserId);

    const connections = await prisma.connection.findMany({
      where: {
        OR: [{ requesterId: userId }, { receiverId: userId }],
      },
      select: { requesterId: true, receiverId: true },
    });

    const connectedIds = connections.map((c) =>
      c.requesterId === userId ? c.receiverId : c.requesterId
    );

    const excludedIds = [userId, ...dismissedIds, ...connectedIds];

    // Build location filter - require location to be set for recommendations
    if (!user.profile?.locationId) {
      // No location set - return 0 to encourage location setup
      return 0;
    }

    const count = await prisma.user.count({
      where: {
        id: { notIn: excludedIds },
        bio: { isCompleted: true },
        profile: { locationId: user.profile.locationId },
      },
    });

    return count;
  }

  /**
   * Clear dismissed recommendations (admin/testing feature)
   */
  async clearDismissed(userId: string): Promise<void> {
    await prisma.dismissedRecommendation.deleteMany({
      where: { userId },
    });
  }
}

export default new RecommendationService();
