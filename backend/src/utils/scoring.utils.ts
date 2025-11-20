import { Bio } from '@prisma/client';

/**
 * EXCEPTIONAL MATCHING ALGORITHM
 *
 * Key improvements over basic matching:
 * 1. Bidirectional scoring - ensures mutual compatibility
 * 2. Preference boosting - rewards matches that align with "looking for" criteria
 * 3. Weighted categories - prioritizes important attributes (interests > food)
 * 4. User-customizable weights - allows users to specify importance of each category
 * 5. Normalization - converts raw scores to 0-100 scale for fair comparison
 *
 * Algorithm Philosophy:
 * - Not just "do they match me?" but "do we match each other?"
 * - Quality over quantity - better to show fewer great matches than many mediocre ones
 * - User preferences matter - what they're looking for is weighted higher
 * - Personalized matching - users control what matters most to them
 */

/**
 * Calculate match score between two users based on their bio data
 * Now includes user-defined preference weights (1-10 scale)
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

  // Get user's preference weights (1-10 scale, default 5)
  // These allow users to customize what matters most to them
  const interestsWeight = userBio.interestsWeight ?? 5;
  const hobbiesWeight = userBio.hobbiesWeight ?? 5;
  const musicGenresWeight = userBio.musicGenresWeight ?? 5;
  const foodPreferencesWeight = userBio.foodPreferencesWeight ?? 5;
  const travelStyleWeight = userBio.travelStyleWeight ?? 5;

  // Base points per match for each category
  // These are multiplied by the user's preference weight
  const BASE_POINTS_PER_MATCH = 1;
  const BASE_TRAVEL_POINTS = 2; // Travel is worth 2 base points (binary match)

  // 1. Interests matching (base: 1 point per match * user weight)
  const interestMatches = countMatches(userBio.interests, candidateBio.interests);
  const interestScore = interestMatches * BASE_POINTS_PER_MATCH * interestsWeight;
  score += interestScore;
  const maxInterestMatches = Math.min(userBio.interests.length, candidateBio.interests.length);
  maxPossibleScore += maxInterestMatches * BASE_POINTS_PER_MATCH * interestsWeight;

  // 2. Hobbies matching (base: 1 point per match * user weight)
  const hobbyMatches = countMatches(userBio.hobbies, candidateBio.hobbies);
  const hobbyScore = hobbyMatches * BASE_POINTS_PER_MATCH * hobbiesWeight;
  score += hobbyScore;
  const maxHobbyMatches = Math.min(userBio.hobbies.length, candidateBio.hobbies.length);
  maxPossibleScore += maxHobbyMatches * BASE_POINTS_PER_MATCH * hobbiesWeight;

  // 3. Music genres matching (base: 1 point per match * user weight)
  const musicMatches = countMatches(userBio.musicGenres, candidateBio.musicGenres);
  const musicScore = musicMatches * BASE_POINTS_PER_MATCH * musicGenresWeight;
  score += musicScore;
  const maxMusicMatches = Math.min(userBio.musicGenres.length, candidateBio.musicGenres.length);
  maxPossibleScore += maxMusicMatches * BASE_POINTS_PER_MATCH * musicGenresWeight;

  // 4. Food preferences matching (base: 1 point per match * user weight)
  const foodMatches = countMatches(userBio.foodPreferences, candidateBio.foodPreferences);
  const foodScore = foodMatches * BASE_POINTS_PER_MATCH * foodPreferencesWeight;
  score += foodScore;
  const maxFoodMatches = Math.min(userBio.foodPreferences.length, candidateBio.foodPreferences.length);
  maxPossibleScore += maxFoodMatches * BASE_POINTS_PER_MATCH * foodPreferencesWeight;

  // 5. Travel style matching (base: 2 points * user weight if exact match)
  if (userBio.travelStyle && candidateBio.travelStyle &&
      userBio.travelStyle === candidateBio.travelStyle) {
    score += BASE_TRAVEL_POINTS * travelStyleWeight;
  }
  if (userBio.travelStyle && candidateBio.travelStyle) {
    maxPossibleScore += BASE_TRAVEL_POINTS * travelStyleWeight;
  }

  // PREFERENCE BOOSTING
  // If user specified what they're looking for, reward candidates who match
  // This is weighted 1.5x higher because it's what the user explicitly wants
  // Also applies the user's preference weight for each category
  const PREFERENCE_BOOST = 1.5;

  if (userBio.lookingForInterests.length > 0) {
    const lookingForMatches = countMatches(userBio.lookingForInterests, candidateBio.interests);
    score += lookingForMatches * BASE_POINTS_PER_MATCH * interestsWeight * PREFERENCE_BOOST;
  }

  if (userBio.lookingForHobbies.length > 0) {
    const lookingForHobbyMatches = countMatches(userBio.lookingForHobbies, candidateBio.hobbies);
    score += lookingForHobbyMatches * BASE_POINTS_PER_MATCH * hobbiesWeight * PREFERENCE_BOOST;
  }

  if (userBio.lookingForMusicGenres.length > 0) {
    const lookingForMusicMatches = countMatches(userBio.lookingForMusicGenres, candidateBio.musicGenres);
    score += lookingForMusicMatches * BASE_POINTS_PER_MATCH * musicGenresWeight * PREFERENCE_BOOST;
  }

  if (userBio.lookingForFoodPreferences.length > 0) {
    const lookingForFoodMatches = countMatches(userBio.lookingForFoodPreferences, candidateBio.foodPreferences);
    score += lookingForFoodMatches * BASE_POINTS_PER_MATCH * foodPreferencesWeight * PREFERENCE_BOOST;
  }

  if (userBio.lookingForTravelStyle && candidateBio.travelStyle &&
      userBio.lookingForTravelStyle === candidateBio.travelStyle) {
    score += BASE_TRAVEL_POINTS * travelStyleWeight * PREFERENCE_BOOST;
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