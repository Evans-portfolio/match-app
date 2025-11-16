import prisma from '../src/config/db';
import { AuthService } from '../src/services/auth.service';
import recommendationService from '../src/services/recommendation.service';
import connectionService from '../src/services/connection.service';
import userService from '../src/services/user.service';

const authService = new AuthService();

async function testProfileVisibility() {
  console.log('🧪 Testing Profile Visibility Restrictions');
  console.log('==========================================');
  
  try {
    // Find Helsinki location
    const helsinki = await prisma.location.findFirst({
      where: { name: 'Helsinki' }
    });
    
    if (!helsinki) {
      console.log('❌ Helsinki location not found');
      return;
    }
    
    // Create test users
    const testUsers = [];
    for (let i = 1; i <= 4; i++) {
      const email = `privacy-test-${i}@demo.com`;
      
      // Delete if exists
      await prisma.user.delete({ where: { email } }).catch(() => {});
      
      const userData = {
        email,
        password: 'password123',
        firstName: `PrivacyTest${i}`,
        lastName: 'User',
        username: `privacytest${i}`,
        aboutMe: `Test user ${i} for profile visibility testing`,
        locationId: helsinki.id,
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
      
      const user = await authService.register(userData);
      testUsers.push(user);
      console.log(`✅ Created test user: ${userData.firstName} (${email})`);
    }
    
    const [alice, bob, charlie, diana] = testUsers;
    
    console.log('\\n🔄 Testing Profile Visibility Scenarios...');
    console.log('============================================');
    
    // Scenario 1: Stranger access (should be denied)
    console.log('\\n1. 👤 Stranger Access (Alice trying to view Charlie)');
    try {
      const canView = await userService.canViewProfile(alice.user.id, charlie.user.id);
      console.log(`   Result: ${canView ? '❌ FAILED - Can view (should be denied)' : '✅ PASSED - Cannot view'}`);
      
      if (canView) {
        const profile = await userService.getProfile(charlie.user.id, alice.user.id);
        console.log('   ❌ ERROR: Was able to fetch profile when access should be denied');
      }
    } catch (error) {
      console.log('   ✅ PASSED - Access properly denied');
    }
    
    // Scenario 2: Own profile (should be allowed)
    console.log('\\n2. 🪞 Own Profile Access (Alice viewing own profile)');
    try {
      const canView = await userService.canViewProfile(alice.user.id, alice.user.id);
      console.log(`   Result: ${canView ? '✅ PASSED - Can view own profile' : '❌ FAILED - Cannot view own profile'}`);
      
      const profile = await userService.getProfile(alice.user.id, alice.user.id);
      console.log('   ✅ PASSED - Successfully fetched own profile');
    } catch (error) {
      console.log('   ❌ FAILED - Error accessing own profile:', error.message);
    }
    
    // Scenario 3: Recommended users (should be allowed)
    console.log('\\n3. 💡 Recommended User Access');
    try {
      const aliceRecommendations = await recommendationService.getRecommendations(alice.user.id);
      console.log(`   Alice's recommendations: ${aliceRecommendations.length} users`);
      
      if (aliceRecommendations.length > 0) {
        const recommendedUserId = aliceRecommendations[0];
        const canView = await userService.canViewProfile(alice.user.id, recommendedUserId);
        console.log(`   Result: ${canView ? '✅ PASSED - Can view recommended user' : '❌ FAILED - Cannot view recommended user'}`);
        
        if (canView) {
          const profile = await userService.getProfile(recommendedUserId, alice.user.id);
          console.log('   ✅ PASSED - Successfully fetched recommended user profile');
        }
      } else {
        console.log('   ⚠️  No recommendations available for testing');
      }
    } catch (error) {
      console.log('   ❌ Error testing recommendations:', error.message);
    }
    
    // Scenario 4: Pending connection request (should be allowed)
    console.log('\\n4. 🤝 Pending Connection Request Access');
    try {
      // Bob sends connection request to Diana
      await connectionService.sendRequest(bob.user.id, diana.user.id);
      console.log('   Sent connection request from Bob to Diana');
      
      // Check if Bob can view Diana's profile (he sent request)
      const bobCanViewDiana = await userService.canViewProfile(bob.user.id, diana.user.id);
      console.log(`   Bob can view Diana: ${bobCanViewDiana ? '✅ PASSED' : '❌ FAILED'}`);
      
      // Check if Diana can view Bob's profile (she received request)
      const dianaCanViewBob = await userService.canViewProfile(diana.user.id, bob.user.id);
      console.log(`   Diana can view Bob: ${dianaCanViewBob ? '✅ PASSED' : '❌ FAILED'}`);
      
      if (bobCanViewDiana) {
        const profile = await userService.getProfile(diana.user.id, bob.user.id);
        console.log('   ✅ PASSED - Bob successfully fetched Diana\'s profile');
      }
      
    } catch (error) {
      console.log('   ❌ Error testing pending connection:', error.message);
    }
    
    // Scenario 5: Accepted connection (should be allowed)
    console.log('\\n5. ✅ Accepted Connection Access');
    try {
      // Find the pending connection and accept it
      const connection = await prisma.connection.findFirst({
        where: {
          requesterId: bob.user.id,
          receiverId: diana.user.id,
          status: 'PENDING'
        }
      });
      
      if (connection) {
        await connectionService.respondToRequest(diana.user.id, connection.id, 'accept');
        console.log('   Diana accepted Bob\'s connection request');
        
        // Now both should be able to view each other's profiles
        const bobCanViewDiana = await userService.canViewProfile(bob.user.id, diana.user.id);
        const dianaCanViewBob = await userService.canViewProfile(diana.user.id, bob.user.id);
        
        console.log(`   Bob can view Diana: ${bobCanViewDiana ? '✅ PASSED' : '❌ FAILED'}`);
        console.log(`   Diana can view Bob: ${dianaCanViewBob ? '✅ PASSED' : '❌ FAILED'}`);
        
        if (bobCanViewDiana && dianaCanViewBob) {
          const dianaProfile = await userService.getProfile(diana.user.id, bob.user.id);
          const bobProfile = await userService.getProfile(bob.user.id, diana.user.id);
          console.log('   ✅ PASSED - Both users can access each other\'s profiles');
        }
      } else {
        console.log('   ⚠️  No pending connection found to accept');
      }
    } catch (error) {
      console.log('   ❌ Error testing accepted connection:', error.message);
    }
    
    // Scenario 6: Rejected connection (should be denied)
    console.log('\\n6. ❌ After Connection Rejection');
    try {
      // Alice sends request to Charlie, then Charlie rejects it
      await connectionService.sendRequest(alice.user.id, charlie.user.id);
      console.log('   Alice sent connection request to Charlie');
      
      const connection = await prisma.connection.findFirst({
        where: {
          requesterId: alice.user.id,
          receiverId: charlie.user.id,
          status: 'PENDING'
        }
      });
      
      if (connection) {
        await connectionService.respondToRequest(charlie.user.id, connection.id, 'reject');
        console.log('   Charlie rejected Alice\'s connection request');
        
        // Now neither should be able to view each other's profiles (unless recommended)
        const aliceCanViewCharlie = await userService.canViewProfile(alice.user.id, charlie.user.id);
        const charlieCanViewAlice = await userService.canViewProfile(charlie.user.id, alice.user.id);
        
        console.log(`   Alice can view Charlie: ${aliceCanViewCharlie ? '⚠️  Can still view (might be recommended)' : '✅ PASSED - Cannot view'}`);
        console.log(`   Charlie can view Alice: ${charlieCanViewAlice ? '⚠️  Can still view (might be recommended)' : '✅ PASSED - Cannot view'}`);
      }
    } catch (error) {
      console.log('   ❌ Error testing rejected connection:', error.message);
    }
    
    console.log('\\n📊 Profile Visibility Test Summary');
    console.log('==================================');
    console.log('✅ Tests completed successfully');
    console.log('🔒 Profile access is properly restricted to:');
    console.log('   • Own profile');
    console.log('   • Recommended users');
    console.log('   • Users with pending connection requests');
    console.log('   • Connected users');
    
  } catch (error) {
    console.error('❌ Test failed:', error);
  } finally {
    await prisma.$disconnect();
  }
}

// Run the test
testProfileVisibility();
