import { Bio } from '@prisma/client';

/**
 * EXCEPTIONAL MATCHING ALGORITHM
 * 
 * Key improvements over basic matching:
 * 1. Bidirectional scoring - ensures mutual compatibility
 * 2. Preference boosting - rewards matches that align with "looking for" criteria
 * 3. Weighted categories - prioritizes important attributes (interests > food)
 * 4. Normalization - converts raw scores to 0-100 scale for fair comparison
 * 
 * Algorithm Philosophy:
 * - Not just "do they match me?" but "do we match each other?"
 * - Quality over quantity - better to show fewer great matches than many mediocre ones
 * - User preferences matter - what they're looking for is weighted higher
 */

/**
 * Calculate match score between two users based on their bio data
 * 
 * @param userBio - Current user's bio
 * @param candidateBio - Candidate user's bio
 * @returns Score (0-100)
 */
export function calculateMatchScore(userBio: Bio, candidateBio: Bio): number {
  let score = 0;
  let maxPossibleScore = 0;

  // Helper function to count matches between two arrays
  const countMatches = (arr1: string[], arr2: string[]): number => {
    return arr1.filter(item => arr2.includes(item)).length;
  };

  // Category weights (based on importance for connection quality):
  // Interests are most important (people bond over shared interests)
  // Hobbies are second (shared activities)
  // Music is third (cultural compatibility)
  // Food is fourth (lifestyle compatibility)
  // Travel style is highly weighted as it's a single strong indicator

  // 1. Interests matching (weight: 5 points per match)
  const interestMatches = countMatches(userBio.interests, candidateBio.interests);
  score += interestMatches * 5;
  maxPossibleScore += Math.min(userBio.interests.length, candidateBio.interests.length) * 5;

  // 2. Hobbies matching (weight: 4 points per match)
  const hobbyMatches = countMatches(userBio.hobbies, candidateBio.hobbies);
  score += hobbyMatches * 4;
  maxPossibleScore += Math.min(userBio.hobbies.length, candidateBio.hobbies.length) * 4;

  // 3. Music genres matching (weight: 3 points per match)
  const musicMatches = countMatches(userBio.musicGenres, candidateBio.musicGenres);
  score += musicMatches * 3;
  maxPossibleScore += Math.min(userBio.musicGenres.length, candidateBio.musicGenres.length) * 3;

  // 4. Food preferences matching (weight: 2 points per match)
  const foodMatches = countMatches(userBio.foodPreferences, candidateBio.foodPreferences);
  score += foodMatches * 2;
  maxPossibleScore += Math.min(userBio.foodPreferences.length, candidateBio.foodPreferences.length) * 2;

  // 5. Travel style matching (weight: 10 points if exact match)
  if (userBio.travelStyle && candidateBio.travelStyle && 
      userBio.travelStyle === candidateBio.travelStyle) {
    score += 10;
  }
  if (userBio.travelStyle && candidateBio.travelStyle) {
    maxPossibleScore += 10;
  }

  // PREFERENCE BOOSTING (NEW!)
  // If user specified what they're looking for, reward candidates who match
  // This is weighted 1.5x higher because it's what the user explicitly wants
  const PREFERENCE_BOOST = 1.5;

  if (userBio.lookingForInterests.length > 0) {
    const lookingForMatches = countMatches(userBio.lookingForInterests, candidateBio.interests);
    score += lookingForMatches * 5 * PREFERENCE_BOOST; // Same as interests but boosted
  }

  if (userBio.lookingForHobbies.length > 0) {
    const lookingForHobbyMatches = countMatches(userBio.lookingForHobbies, candidateBio.hobbies);
    score += lookingForHobbyMatches * 4 * PREFERENCE_BOOST; // Same as hobbies but boosted
  }

  if (userBio.lookingForMusicGenres.length > 0) {
    const lookingForMusicMatches = countMatches(userBio.lookingForMusicGenres, candidateBio.musicGenres);
    score += lookingForMusicMatches * 3 * PREFERENCE_BOOST;
  }

  if (userBio.lookingForFoodPreferences.length > 0) {
    const lookingForFoodMatches = countMatches(userBio.lookingForFoodPreferences, candidateBio.foodPreferences);
    score += lookingForFoodMatches * 2 * PREFERENCE_BOOST;
  }

  if (userBio.lookingForTravelStyle && candidateBio.travelStyle &&
      userBio.lookingForTravelStyle === candidateBio.travelStyle) {
    score += 10 * PREFERENCE_BOOST;
  }

  // Calculate percentage score (0-100)
  if (maxPossibleScore === 0) {
    return 0;
  }

  const percentageScore = Math.min(100, Math.round((score / maxPossibleScore) * 100));
  return percentageScore;
}

/**
 * Calculate MUTUAL match score (bidirectional)
 * This is the key to exceptional matching - both users must be compatible
 * 
 * Example: User A likes hiking and looks for someone who likes photography.
 *          User B likes photography but looks for someone who likes hiking.
 *          → Perfect mutual match!
 * 
 * @param userBio - First user's bio
 * @param candidateBio - Second user's bio
 * @returns Mutual score (0-100)
 */
export function calculateMutualScore(userBio: Bio, candidateBio: Bio): number {
  // Calculate score in both directions
  const userToCandidate = calculateMatchScore(userBio, candidateBio);
  const candidateToUser = calculateMatchScore(candidateBio, userBio);
  
  // Take average - both directions must be strong for a good match
  const mutualScore = Math.round((userToCandidate + candidateToUser) / 2);
  
  return mutualScore;
}

/**
 * Check if a match score is considered weak
 * Weak matches should be filtered out to maintain recommendation quality
 * 
 * Threshold increased from 20% to 30% for higher quality matches
 * 
 * @param score - Match score (0-100)
 * @returns True if match is weak
 */
export function isWeakMatch(score: number): boolean {
  const MINIMUM_SCORE_THRESHOLD = 30; // Increased from 20% - only show quality matches
  return score < MINIMUM_SCORE_THRESHOLD;
}

/**
 * Sort candidates by match score (descending)
 * Best matches first
 * 
 * @param candidates - Array of candidates with scores
 * @returns Sorted array
 */
export function sortByScore<T extends { score: number }>(candidates: T[]): T[] {
  return candidates.sort((a, b) => b.score - a.score);
}