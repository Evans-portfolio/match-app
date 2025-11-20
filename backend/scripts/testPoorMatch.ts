/**
 * Test Script: Verify poor matches are NOT recommended
 *
 * This script creates two users with obviously poor matching characteristics
 * and verifies that they are NOT recommended to each other.
 *
 * Test Criteria:
 * - User A and User B have completely different interests, hobbies, music, food, travel
 * - No overlap in any biographical data
 * - Should result in 0% match score
 * - Should NOT appear in each other's recommendations
 */

import prisma from '../src/config/db';
import { calculateMutualScore, isWeakMatch } from '../src/utils/scoring.utils';
import { RecommendationService } from '../src/services/recommendation.service';
import bcrypt from 'bcrypt';

async function testPoorMatch() {
  console.log('╔════════════════════════════════════════════════════════════╗');
  console.log('║  TEST: Refuse to Recommend Obviously Poor Matches         ║');
  console.log('╚════════════════════════════════════════════════════════════╝\n');

  try {
    // Step 1: Clean up any existing test users
    console.log('Step 1: Cleaning up existing test users...');
    await prisma.user.deleteMany({
      where: {
        email: {
          in: ['poor-match-user-a@test.com', 'poor-match-user-b@test.com']
        }
      }
    });
    console.log('✓ Cleanup complete\n');

    // Step 2: Create User A with specific interests
    console.log('Step 2: Creating User A...');
    const hashedPassword = await bcrypt.hash('TestPassword123', 10);

    // Get a location (Helsinki)
    const location = await prisma.location.findFirst({
      where: { name: 'Helsinki' }
    });

    if (!location) {
      throw new Error('Location not found. Please ensure locations are seeded.');
    }

    const userA = await prisma.user.create({
      data: {
        email: 'poor-match-user-a@test.com',
        password: hashedPassword,
        profile: {
          create: {
            firstName: 'Alice',
            lastName: 'Anderson',
            username: 'alice_test',
            aboutMe: 'Tech enthusiast who loves coding',
            locationId: location.id,
          }
        },
        bio: {
          create: {
            interests: ['programming', 'technology', 'artificial intelligence', 'robotics'],
            hobbies: ['coding', 'gaming', 'reading sci-fi'],
            musicGenres: ['electronic', 'techno', 'dubstep'],
            foodPreferences: ['vegan', 'asian fusion', 'sushi'],
            travelStyle: 'urban explorer',
            lookingForInterests: ['technology', 'science'],
            lookingForHobbies: ['gaming'],
            lookingForMusicGenres: ['electronic'],
            lookingForFoodPreferences: ['vegan'],
            lookingForTravelStyle: 'urban explorer',
            isCompleted: true,
          }
        }
      },
      include: {
        profile: true,
        bio: true,
      }
    });

    console.log('✓ User A created:');
    console.log(`  - Interests: ${userA.bio!.interests.join(', ')}`);
    console.log(`  - Hobbies: ${userA.bio!.hobbies.join(', ')}`);
    console.log(`  - Music: ${userA.bio!.musicGenres.join(', ')}`);
    console.log(`  - Food: ${userA.bio!.foodPreferences.join(', ')}`);
    console.log(`  - Travel: ${userA.bio!.travelStyle}\n`);

    // Step 3: Create User B with COMPLETELY DIFFERENT interests
    console.log('Step 3: Creating User B (completely opposite interests)...');

    const userB = await prisma.user.create({
      data: {
        email: 'poor-match-user-b@test.com',
        password: hashedPassword,
        profile: {
          create: {
            firstName: 'Bob',
            lastName: 'Baker',
            username: 'bob_test',
            aboutMe: 'Nature lover and outdoor enthusiast',
            locationId: location.id,
          }
        },
        bio: {
          create: {
            interests: ['hiking', 'camping', 'wildlife photography', 'gardening'],
            hobbies: ['mountain climbing', 'fishing', 'birdwatching'],
            musicGenres: ['country', 'folk', 'bluegrass'],
            foodPreferences: ['organic', 'farm-to-table', 'barbecue'],
            travelStyle: 'wilderness adventure',
            lookingForInterests: ['outdoors', 'nature'],
            lookingForHobbies: ['hiking'],
            lookingForMusicGenres: ['country'],
            lookingForFoodPreferences: ['organic'],
            lookingForTravelStyle: 'wilderness adventure',
            isCompleted: true,
          }
        }
      },
      include: {
        profile: true,
        bio: true,
      }
    });

    console.log('✓ User B created:');
    console.log(`  - Interests: ${userB.bio!.interests.join(', ')}`);
    console.log(`  - Hobbies: ${userB.bio!.hobbies.join(', ')}`);
    console.log(`  - Music: ${userB.bio!.musicGenres.join(', ')}`);
    console.log(`  - Food: ${userB.bio!.foodPreferences.join(', ')}`);
    console.log(`  - Travel: ${userB.bio!.travelStyle}\n`);

    // Step 4: Calculate match scores
    console.log('Step 4: Calculating match scores...');

    const mutualScore = calculateMutualScore(userA.bio!, userB.bio!);
    const isPoorMatch = isWeakMatch(mutualScore);

    console.log(`✓ Mutual match score: ${mutualScore}%`);
    console.log(`✓ Is weak match (< 30%): ${isPoorMatch}`);
    console.log(`✓ Minimum threshold: 30%\n`);

    // Step 5: Test recommendations
    console.log('Step 5: Testing recommendations...');

    const recommendationService = new RecommendationService();

    // Get recommendations for User A
    const recommendationsForA = await recommendationService.getRecommendations(userA.id);
    const userBInARecommendations = recommendationsForA.includes(userB.id);

    console.log(`✓ User B in User A's recommendations: ${userBInARecommendations}`);

    // Get recommendations for User B
    const recommendationsForB = await recommendationService.getRecommendations(userB.id);
    const userAInBRecommendations = recommendationsForB.includes(userA.id);

    console.log(`✓ User A in User B's recommendations: ${userAInBRecommendations}\n`);

    // Step 6: Verify results
    console.log('Step 6: Test Results');
    console.log('═══════════════════════════════════════════════════════════');

    let allTestsPassed = true;

    // Test 1: Match score should be very low (ideally 0%)
    if (mutualScore === 0) {
      console.log('✅ PASS: Match score is 0% (perfect poor match)');
    } else if (mutualScore < 30) {
      console.log(`✅ PASS: Match score is ${mutualScore}% (below 30% threshold)`);
    } else {
      console.log(`❌ FAIL: Match score is ${mutualScore}% (should be below 30%)`);
      allTestsPassed = false;
    }

    // Test 2: Should be classified as weak match
    if (isPoorMatch) {
      console.log('✅ PASS: Correctly identified as weak match');
    } else {
      console.log('❌ FAIL: Should be identified as weak match');
      allTestsPassed = false;
    }

    // Test 3: User B should NOT be recommended to User A
    if (!userBInARecommendations) {
      console.log('✅ PASS: User B NOT recommended to User A');
    } else {
      console.log('❌ FAIL: User B was recommended to User A (should not be)');
      allTestsPassed = false;
    }

    // Test 4: User A should NOT be recommended to User B
    if (!userAInBRecommendations) {
      console.log('✅ PASS: User A NOT recommended to User B');
    } else {
      console.log('❌ FAIL: User A was recommended to User B (should not be)');
      allTestsPassed = false;
    }

    console.log('═══════════════════════════════════════════════════════════');

    if (allTestsPassed) {
      console.log('\n🎉 ALL TESTS PASSED! Poor matches are correctly filtered.\n');
    } else {
      console.log('\n⚠️  SOME TESTS FAILED. Poor match filtering may need adjustment.\n');
    }

    // Step 7: Cleanup
    console.log('Step 7: Cleaning up test users...');
    await prisma.user.deleteMany({
      where: {
        email: {
          in: ['poor-match-user-a@test.com', 'poor-match-user-b@test.com']
        }
      }
    });
    console.log('✓ Test users removed\n');

    process.exit(allTestsPassed ? 0 : 1);

  } catch (error) {
    console.error('❌ Error running test:', error);
    process.exit(1);
  }
}

// Run the test
testPoorMatch();
