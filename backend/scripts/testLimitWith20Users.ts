import prisma from '../src/config/db';
import recommendationService from '../src/services/recommendation.service';

async function testRecommendationLimitWith20Plus() {
  console.log('🧪 Testing 10-recommendation limit with 20+ users in same location...');
  
  try {
    // Find Helsinki location and users
    const location = await prisma.location.findFirst({
      where: { name: 'Helsinki' },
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
      }
    });
    
    if (!location) {
      console.log('❌ Helsinki location not found');
      return;
    }
    
    const usersInHelsinki = location.profiles
      .filter(p => p.user.bio?.isCompleted)
      .map(p => p.user);
    
    console.log(`📍 Location: ${location.name}`);
    console.log(`👥 Total users with completed bios: ${usersInHelsinki.length}`);
    
    if (usersInHelsinki.length < 11) {
      console.log(`⚠️  Only ${usersInHelsinki.length} users available. Need more users for proper testing.`);
    }
    
    // Test with the first user
    const testUser = usersInHelsinki[0];
    if (!testUser) {
      console.log('❌ No test user found');
      return;
    }
    
    console.log(`\n📋 Testing with: ${testUser.profile?.firstName} ${testUser.profile?.lastName}`);
    console.log(`📧 Email: ${testUser.email}`);
    
    // Get recommendations
    console.log('\n🔍 Fetching recommendations...');
    const startTime = Date.now();
    const recommendations = await recommendationService.getRecommendations(testUser.id);
    const endTime = Date.now();
    
    console.log(`⏱️  Query took: ${endTime - startTime}ms`);
    
    console.log(`\n📊 Results:`);
    console.log(`   🎯 Recommendations returned: ${recommendations.length}`);
    console.log(`   👥 Total potential matches: ${usersInHelsinki.length - 1}`); // Exclude self
    console.log(`   📏 Limit setting: 10`);
    console.log(`   ✅ Limit respected: ${recommendations.length <= 10 ? 'YES' : 'NO'}`);
    
    if (recommendations.length > 0) {
      console.log(`   📝 Sample recommendation IDs: ${recommendations.slice(0, 3).join(', ')}${recommendations.length > 3 ? '...' : ''}`);
    }
    
    // Detailed analysis
    console.log(`\n🔬 Analysis:`);
    
    if (usersInHelsinki.length > 11) {
      if (recommendations.length === 10) {
        console.log('✅ PERFECT: Returned exactly 10 recommendations despite having more potential matches');
        console.log(`   🎯 Available: ${usersInHelsinki.length - 1}, Returned: 10, Limit: Working correctly`);
      } else if (recommendations.length < 10) {
        console.log(`⚠️  FILTERED: Only ${recommendations.length} returned out of ${usersInHelsinki.length - 1} potential`);
        console.log('   📌 This could be due to:');
        console.log('      - Quality filtering (weak matches removed)');
        console.log('      - Already connected users excluded');
        console.log('      - Already dismissed users excluded');
      } else {
        console.log('❌ FAIL: Exceeded 10-recommendation limit!');
      }
    } else {
      console.log(`ℹ️  INFO: Have ${usersInHelsinki.length - 1} potential matches, returned ${recommendations.length}`);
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
    
    // Verify no self-recommendation
    if (!recommendations.includes(testUser.id)) {
      console.log('✅ PASS: User is not recommending themselves');
    } else {
      console.log('❌ FAIL: User is recommending themselves');
    }
    
    // Test with another user to verify consistency
    if (usersInHelsinki.length > 1) {
      const testUser2 = usersInHelsinki[1];
      console.log(`\n🔄 Testing with second user: ${testUser2.profile?.firstName}...`);
      
      const recommendations2 = await recommendationService.getRecommendations(testUser2.id);
      console.log(`   📊 Second user recommendations: ${recommendations2.length}`);
      
      if (recommendations2.length <= 10) {
        console.log('✅ PASS: Second user also respects limit');
      } else {
        console.log('❌ FAIL: Second user exceeds limit');
      }
    }
    
    console.log('\n🎉 Recommendation Limit Test Complete!');
    
  } catch (error) {
    console.error('❌ Test failed with error:', error);
  } finally {
    await prisma.$disconnect();
  }
}

// Run the test
testRecommendationLimitWith20Plus();
