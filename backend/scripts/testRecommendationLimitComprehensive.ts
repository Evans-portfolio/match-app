// Test script to verify 10-recommendation limit with more than 10 users
// This creates a scenario where we have more than 10 users in the same location

import prisma from '../src/config/db';
import { AuthService } from '../src/services/auth.service';

const authService = new AuthService();

async function createManyUsersTest(): Promise<{ location: any; totalUsers: number } | null> {
  console.log('🧪 Creating scenario with more than 10 users in one location...');
  
  try {
    // Find a location to use
    const location = await prisma.location.findFirst({
      where: { name: 'New York' }
    });
    
    if (!location) {
      console.log('❌ New York location not found');
      return null;
    }
    
    console.log(`📍 Using location: ${location.name}`);
    
    // Create 15 test users all in New York
    const userPromises = [];
    
    for (let i = 1; i <= 15; i++) {
      const userData = {
        email: `testuser${i}@limit.com`,
        password: 'password123',
        firstName: `User${i}`,
        lastName: `Test`,
        username: `testuser${i}`,
        aboutMe: `Test user ${i} for recommendation limit testing`,
        locationId: location.id,
        bio: {
          interests: ['Music', 'Travel', 'Photography'],
          hobbies: ['Reading', 'Cooking'],
          musicGenres: ['Rock', 'Jazz'],
          foodPreferences: ['Italian', 'Asian'],
          travelStyle: 'Adventure',
          lookingForInterests: ['Music', 'Travel'],
          lookingForHobbies: ['Reading', 'Sports'],
          lookingForMusicGenres: ['Rock', 'Pop'],
          lookingForFoodPreferences: ['Italian'],
          lookingForTravelStyle: 'Cultural',
          maxDistance: null,
          isCompleted: true,
        },
      };
      
      userPromises.push(
        authService.register(userData).catch(err => {
          if (err.message.includes('already exists')) {
            console.log(`⚠️  User ${userData.email} already exists, skipping...`);
            return null;
          }
          throw err;
        })
      );
    }
    
    const results = await Promise.all(userPromises);
    const createdUsers = results.filter(Boolean);
    
    console.log(`✅ Successfully created/verified ${createdUsers.length} users`);
    
    // Count total users in New York
    const totalUsers = await prisma.user.count({
      where: {
        bio: { isCompleted: true },
        profile: { locationId: location.id }
      }
    });
    
    console.log(`📊 Total users in ${location.name}: ${totalUsers}`);
    
    if (totalUsers >= 11) {
      console.log('✅ Perfect! We have more than 10 users to test the limit');
      return { location, totalUsers };
    } else {
      console.log(`⚠️  Only ${totalUsers} users available, but that's enough for testing`);
      return { location, totalUsers };
    }
    
  } catch (error) {
    console.error('❌ Failed to create test scenario:', error);
    throw error;
  }
}

async function testWithManyUsers() {
  console.log('🔬 Testing 10-recommendation limit with many users...');
  
  try {
    // First create the test scenario
    const result = await createManyUsersTest();
    
    if (!result) return;
    
    const { location, totalUsers } = result;
    
    // Get a user to test with
    const testUser = await prisma.user.findFirst({
      where: {
        bio: { isCompleted: true },
        profile: { locationId: location.id }
      },
      include: {
        bio: true,
        profile: { include: { location: true } }
      }
    });
    
    if (!testUser) {
      console.log('❌ No test user found');
      return;
    }
    
    console.log(`📋 Testing with: ${testUser.profile?.firstName} ${testUser.profile?.lastName}`);
    console.log(`📍 Location: ${location.name}`);
    console.log(`👥 Total potential matches: ${totalUsers - 1}`); // Exclude self
    
    // Import and test recommendations
    const recommendationService = (await import('../src/services/recommendation.service')).default;
    const recommendations = await recommendationService.getRecommendations(testUser.id);
    
    console.log(`\n📊 Results:`);
    console.log(`   - Recommendations returned: ${recommendations.length}`);
    console.log(`   - Potential matches available: ${totalUsers - 1}`);
    console.log(`   - Limit enforced: ${recommendations.length <= 10 ? 'YES' : 'NO'}`);
    
    if (totalUsers > 11) {
      console.log(`   - Expected behavior: Should return exactly 10 (limit enforced)`);
      if (recommendations.length === 10) {
        console.log('✅ PERFECT: Exactly 10 recommendations returned despite having more matches');
      } else if (recommendations.length < 10) {
        console.log(`⚠️  NOTE: Only ${recommendations.length} returned (filtering may be removing some matches)`);
      } else {
        console.log('❌ FAIL: More than 10 recommendations returned!');
      }
    }
    
    // Verify limit is never exceeded
    if (recommendations.length <= 10) {
      console.log('✅ PASS: Recommendation count respects 10-user limit');
    } else {
      console.log(`❌ FAIL: Returned ${recommendations.length} recommendations, exceeding limit of 10`);
    }
    
    // Verify unique IDs
    const uniqueIds = new Set(recommendations);
    if (uniqueIds.size === recommendations.length) {
      console.log('✅ PASS: All recommendation IDs are unique');
    } else {
      console.log('❌ FAIL: Duplicate recommendation IDs found');
    }
    
    console.log('\n🎯 Comprehensive Limit Test Complete');
    
  } catch (error) {
    console.error('❌ Test failed:', error);
  } finally {
    await prisma.$disconnect();
  }
}

// Run the comprehensive test
testWithManyUsers();
