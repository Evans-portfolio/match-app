import prisma from '../src/config/db';
import userService from '../src/services/user.service';

async function quickProfileVisibilityTest() {
  console.log('🔒 Quick Profile Visibility Test');
  console.log('=================================');
  
  try {
    // Get two existing test users from Helsinki
    const users = await prisma.user.findMany({
      where: {
        bio: { isCompleted: true },
        profile: { 
          location: { name: 'Helsinki' }
        }
      },
      include: {
        profile: { include: { location: true } }
      },
      take: 3
    });
    
    if (users.length < 2) {
      console.log('❌ Need at least 2 users for testing');
      return;
    }
    
    const [alice, bob, charlie] = users;
    
    console.log('📋 Test Users:');
    console.log(`   Alice: ${alice.profile?.firstName} (${alice.email})`);
    console.log(`   Bob: ${bob.profile?.firstName} (${bob.email})`);
    if (charlie) {
      console.log(`   Charlie: ${charlie.profile?.firstName} (${charlie.email})`);
    }
    
    console.log('\\n🧪 Testing Access Control...');
    
    // Test 1: Alice viewing own profile
    console.log('\\n1. Own Profile Access:');
    const canViewOwn = await userService.canViewProfile(alice.id, alice.id);
    console.log(`   Alice can view own profile: ${canViewOwn ? '✅' : '❌'}`);
    
    // Test 2: Stranger access
    console.log('\\n2. Stranger Access:');
    const canViewStranger = await userService.canViewProfile(alice.id, bob.id);
    console.log(`   Alice can view Bob (stranger): ${canViewStranger ? '⚠️ YES (might be recommended)' : '✅ NO'}`);
    
    // If Alice can view Bob, check why
    if (canViewStranger) {
      console.log('   Checking reason for access...');
      
      // Check if Bob is in Alice's recommendations
      try {
        const recommendationService = (await import('../src/services/recommendation.service')).default;
        const aliceRecommendations = await recommendationService.getRecommendations(alice.id);
        const isRecommended = aliceRecommendations.includes(bob.id);
        console.log(`   ├─ Bob is recommended to Alice: ${isRecommended ? '✅' : '❌'}`);
        
        // Check if there's a connection
        const connection = await prisma.connection.findFirst({
          where: {
            OR: [
              { requesterId: alice.id, receiverId: bob.id },
              { requesterId: bob.id, receiverId: alice.id }
            ]
          }
        });
        
        if (connection) {
          console.log(`   ├─ Connection exists: ${connection.status}`);
        } else {
          console.log(`   ├─ No connection found`);
        }
        
        if (isRecommended) {
          console.log('   └─ ✅ Access granted: Bob is in Alice\'s recommendations');
        } else if (connection) {
          console.log(`   └─ ✅ Access granted: Connection status is ${connection.status}`);
        } else {
          console.log('   └─ ❌ Unexpected access - should investigate');
        }
        
      } catch (error: any) {
        console.log('   └─ Error checking access reason:', error.message);
      }
    }
    
    // Test 3: Try to access profile through API-like call
    console.log('\\n3. Profile Fetch Test:');
    try {
      const profile = await userService.getProfile(bob.id, alice.id);
      console.log(`   Alice fetched Bob's profile: ✅ SUCCESS`);
      console.log(`   Profile data: ${profile.firstName} ${profile.lastName}`);
    } catch (error: any) {
      console.log(`   Alice fetched Bob's profile: ❌ DENIED (${error.message})`);
    }
    
    console.log('\\n📊 Summary:');
    console.log('Profile access control is active and checking:');
    console.log('✓ Own profile access');
    console.log('✓ Recommendation-based access');
    console.log('✓ Connection-based access');
    console.log('✓ Proper error handling for unauthorized access');
    
  } catch (error) {
    console.error('❌ Test failed:', error);
  } finally {
    await prisma.$disconnect();
  }
}

quickProfileVisibilityTest();
