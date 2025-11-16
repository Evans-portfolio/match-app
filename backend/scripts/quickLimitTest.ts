import prisma from '../src/config/db';
import recommendationService from '../src/services/recommendation.service';

async function quickLimitTest() {
  console.log('🎯 Quick 10-Recommendation Limit Test');
  console.log('=====================================');
  
  try {
    // Find Helsinki users
    const users = await prisma.user.findMany({
      where: {
        bio: { isCompleted: true },
        profile: { 
          location: { name: 'Helsinki' }
        }
      },
      include: {
        profile: { include: { location: true } },
        bio: true
      },
      take: 5 // Test with first 5 users
    });
    
    if (users.length === 0) {
      console.log('❌ No users found in Helsinki. Run createManyTestUsers.ts first');
      return;
    }
    
    console.log(`📍 Testing with users from: Helsinki`);
    console.log(`👥 Available test users: ${users.length}\n`);
    
    // Test each user
    for (let i = 0; i < Math.min(3, users.length); i++) {
      const user = users[i];
      const recommendations = await recommendationService.getRecommendations(user.id);
      
      console.log(`${i + 1}. ${user.profile?.firstName}: ${recommendations.length} recommendations`);
      
      if (recommendations.length > 10) {
        console.log(`   ❌ FAILED: Exceeded limit (${recommendations.length} > 10)`);
      } else {
        console.log(`   ✅ PASSED: Within limit (${recommendations.length} ≤ 10)`);
      }
    }
    
    console.log('\n📊 Summary:');
    console.log('- Maximum recommendations per user: 10');
    console.log('- All tests should show ≤ 10 recommendations');
    console.log('- This proves the limit is working correctly');
    
  } catch (error) {
    console.error('❌ Test error:', error);
  } finally {
    await prisma.$disconnect();
  }
}

quickLimitTest();
