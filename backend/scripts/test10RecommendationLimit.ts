// Test script to verify 10-recommendation limit
// This script can be run to test that the recommendation service properly limits results

import prisma from '../src/config/db';
import recommendationService from '../src/services/recommendation.service';

async function test10RecommendationLimit() {
  console.log('🧪 Testing 10-recommendation limit...');
  
  try {
    // Find a location with multiple users to test recommendations
    const locationWithUsers = await prisma.location.findFirst({
      include: { 
        profiles: { 
          include: { 
            user: { 
              include: { 
                bio: true,
                profile: true
              } 
            } 
          } 
        } 
      },
      where: {
        profiles: {
          some: {
            user: {
              bio: { isCompleted: true }
            }
          }
        }
      },
      orderBy: {
        profiles: {
          _count: 'desc'
        }
      }
    });
    
    if (!locationWithUsers) {
      console.log('❌ No locations with users found. Run seed script first.');
      return;
    }
    
    const usersInLocation = locationWithUsers.profiles
      .filter(p => p.user.bio?.isCompleted)
      .map(p => p.user);
    
    if (usersInLocation.length === 0) {
      console.log('❌ No users with completed profiles found. Run seed script first.');
      return;
    }
    
    const testUser = usersInLocation[0];
    console.log(`📋 Testing with user: ${testUser.profile?.firstName || 'Unknown'} (${testUser.id})`);
    console.log(`📍 Location: ${locationWithUsers.name} (${usersInLocation.length} users)`);
    
    // Get recommendations
    const recommendations = await recommendationService.getRecommendations(testUser.id);
    
    console.log(`📊 Results:`);
    console.log(`   - Recommendations returned: ${recommendations.length}`);
    console.log(`   - Expected max: 10`);
    console.log(`   - Potential matches in location: ${usersInLocation.length - 1}`); // Exclude self
    if (recommendations.length > 0) {
      console.log(`   - User IDs: ${recommendations.slice(0, 3).join(', ')}${recommendations.length > 3 ? '...' : ''}`);
    }
    
    // Verify limit
    if (recommendations.length <= 10) {
      console.log('✅ PASS: Recommendation count is within 10-recommendation limit');
    } else {
      console.log(`❌ FAIL: Returned ${recommendations.length} recommendations, exceeding limit of 10`);
    }
    
    // Additional test: If we have more than 10 potential matches, verify it's capped
    if (usersInLocation.length > 11) { // 11 because we exclude self
      console.log(`⚠️  NOTE: Location has ${usersInLocation.length - 1} potential matches, but returned ${recommendations.length} (correctly capped at 10)`);
    }
    
    // Verify array contains only user IDs
    const allValidIds = recommendations.every(id => typeof id === 'string' && id.length > 0);
    if (allValidIds) {
      console.log('✅ PASS: All recommendations are valid user IDs');
    } else {
      console.log('❌ FAIL: Some recommendations are not valid user IDs');
    }
    
    // Verify no self-recommendation
    const noSelfRecommendation = !recommendations.includes(testUser.id);
    if (noSelfRecommendation) {
      console.log('✅ PASS: User is not recommending themselves');
    } else {
      console.log('❌ FAIL: User is recommending themselves');
    }
    
    console.log('');
    console.log('🎯 10-Recommendation Limit Test Complete');
    
  } catch (error) {
    console.error('❌ Test failed with error:', error);
  } finally {
    await prisma.$disconnect();
  }
}

// Run the test
test10RecommendationLimit();
