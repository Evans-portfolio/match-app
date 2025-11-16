import prisma from '../src/config/db';
import { hashPassword } from '../src/utils/bcrypt.utils';

async function createTestLoginUser() {
  console.log('🧪 Creating a fresh test user for login testing...');
  
  try {
    // Get Helsinki location
    const helsinki = await prisma.location.findFirst({
      where: { name: 'Helsinki' }
    });
    
    if (!helsinki) {
      console.log('❌ Helsinki location not found');
      return;
    }
    
    // Delete user if exists
    await prisma.user.delete({
      where: { email: 'testlogin@demo.com' }
    }).catch(() => {}); // Ignore if doesn't exist
    
    // Create fresh user
    const hashedPassword = await hashPassword('password123');
    
    await prisma.user.create({
      data: {
        email: 'testlogin@demo.com',
        password: hashedPassword,
        profile: {
          create: {
            firstName: 'Test',
            lastName: 'Login',
            username: 'testlogin',
            aboutMe: 'Test user for login verification',
            locationId: helsinki.id,
          }
        },
        bio: {
          create: {
            interests: ['Music', 'Travel'],
            hobbies: ['Reading'],
            musicGenres: ['Rock'],
            foodPreferences: ['Italian'],
            travelStyle: 'Adventure',
            lookingForInterests: ['Music'],
            lookingForHobbies: ['Reading'],
            lookingForMusicGenres: ['Rock'],
            lookingForFoodPreferences: ['Italian'],
            lookingForTravelStyle: 'Adventure',
            isCompleted: true,
          }
        }
      }
    });
    
    console.log('✅ Created test user:');
    console.log('   Email: testlogin@demo.com');
    console.log('   Password: password123');
    console.log('   Name: Test Login');
    console.log('   Location: Helsinki');
    
  } catch (error) {
    console.error('❌ Failed to create test user:', error);
  } finally {
    await prisma.$disconnect();
  }
}

createTestLoginUser();
