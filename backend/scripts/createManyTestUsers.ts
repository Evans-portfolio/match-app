import prisma from '../src/config/db';
import { hashPassword } from '../src/utils/bcrypt.utils';

async function createManyTestUsers() {
  console.log('🧪 Creating many test users in the same location for recommendation limit testing...');
  
  try {
    // Find a location to use (let's use Helsinki)
    const location = await prisma.location.findFirst({
      where: { name: 'Helsinki' }
    });
    
    if (!location) {
      console.log('❌ Helsinki location not found');
      return;
    }
    
    console.log(`📍 Using location: ${location.name}`);
    
    // Create 20 test users all in Helsinki with similar interests
    const users = [];
    const hashedPassword = await hashPassword('password123');
    
    for (let i = 1; i <= 20; i++) {
      const userData = {
        id: `test-user-${i.toString().padStart(2, '0')}`,
        email: `testuser${i}@matchtest.com`,
        password: hashedPassword,
        profile: {
          create: {
            firstName: `TestUser${i}`,
            lastName: `Demo`,
            username: `testuser${i}`,
            aboutMe: `Test user ${i} for recommendation limit testing. I love music and travel!`,
            locationId: location.id,
          }
        },
        bio: {
          create: {
            interests: ['Music', 'Travel', 'Photography', 'Reading'],
            hobbies: ['Cooking', 'Hiking', 'Gaming', 'Dancing'],
            musicGenres: ['Rock', 'Jazz', 'Electronic'],
            foodPreferences: ['Italian', 'Asian', 'Mediterranean'],
            travelStyle: i % 2 === 0 ? 'Adventure' : 'Cultural',
            lookingForInterests: ['Music', 'Travel', 'Art'],
            lookingForHobbies: ['Reading', 'Sports', 'Cooking'],
            lookingForMusicGenres: ['Rock', 'Pop', 'Jazz'],
            lookingForFoodPreferences: ['Italian', 'Mexican'],
            lookingForTravelStyle: 'Adventure',
            maxDistance: null, // Use city-based matching
            isCompleted: true,
          }
        }
      };
      
      users.push(userData);
    }
    
    // Create users one by one to handle duplicates gracefully
    let createdCount = 0;
    let skippedCount = 0;
    
    for (const userData of users) {
      try {
        await prisma.user.create({
          data: userData,
        });
        console.log(`✅ Created user: ${userData.profile.create.firstName} (${userData.email})`);
        createdCount++;
      } catch (error: any) {
        if (error.code === 'P2002') {
          console.log(`⚠️  User ${userData.email} already exists, skipping...`);
          skippedCount++;
        } else {
          console.error(`❌ Failed to create user ${userData.email}:`, error.message);
        }
      }
    }
    
    console.log(`\n📊 Summary:`);
    console.log(`   - Created: ${createdCount} new users`);
    console.log(`   - Skipped: ${skippedCount} existing users`);
    
    // Count total users in Helsinki
    const totalUsers = await prisma.user.count({
      where: {
        bio: { isCompleted: true },
        profile: { locationId: location.id }
      }
    });
    
    console.log(`   - Total users in ${location.name}: ${totalUsers}`);
    
    if (totalUsers > 10) {
      console.log(`✅ Perfect! We now have ${totalUsers} users in ${location.name} - enough to test the 10-recommendation limit!`);
    } else {
      console.log(`⚠️  Only ${totalUsers} users in ${location.name}. You may want to run this script again or check other locations.`);
    }
    
  } catch (error) {
    console.error('❌ Failed to create test users:', error);
  } finally {
    await prisma.$disconnect();
  }
}

// Run the script
createManyTestUsers();
