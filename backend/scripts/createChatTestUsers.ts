/**
 * Create Test Users for Connection & Chat Testing
 *
 * Creates 3 users in Helsinki with good matching characteristics
 * so they can be used to test connections and real-time chat
 */

import prisma from '../src/config/db';
import bcrypt from 'bcrypt';

async function createChatTestUsers() {
  console.log('╔════════════════════════════════════════════════════════════╗');
  console.log('║  Creating Test Users for Connection & Chat Testing        ║');
  console.log('╚════════════════════════════════════════════════════════════╝\n');

  try {
    // Get Helsinki location
    const helsinki = await prisma.location.findFirst({
      where: { name: 'Helsinki' }
    });

    if (!helsinki) {
      throw new Error('Helsinki location not found. Please seed locations first.');
    }

    const hashedPassword = await bcrypt.hash('Password123', 10);

    // Clean up existing test users
    console.log('Step 1: Cleaning up existing test users...');
    await prisma.user.deleteMany({
      where: {
        email: {
          in: [
            'alice.tech@test.com',
            'bob.music@test.com',
            'charlie.travel@test.com'
          ]
        }
      }
    });
    console.log('✓ Cleanup complete\n');

    // User 1: Alice (Tech & Photography enthusiast)
    console.log('Step 2: Creating User 1 - Alice (Tech & Photography)...');
    await prisma.user.create({
      data: {
        email: 'alice.tech@test.com',
        password: hashedPassword,
        profile: {
          create: {
            firstName: 'Alice',
            lastName: 'Johnson',
            username: 'alice_tech',
            aboutMe: 'Tech enthusiast who loves photography and exploring new places',
            locationId: helsinki.id,
          }
        },
        bio: {
          create: {
            interests: ['technology', 'photography', 'travel', 'reading', 'coffee'],
            hobbies: ['coding', 'hiking', 'photography', 'blogging'],
            musicGenres: ['indie', 'electronic', 'jazz'],
            foodPreferences: ['italian', 'japanese', 'vegetarian'],
            travelStyle: 'cultural explorer',
            lookingForInterests: ['technology', 'photography', 'travel'],
            lookingForHobbies: ['hiking', 'photography'],
            lookingForMusicGenres: ['indie', 'jazz'],
            lookingForFoodPreferences: ['italian', 'japanese'],
            lookingForTravelStyle: 'cultural explorer',
            isCompleted: true,
          }
        }
      }
    });
    console.log('✓ Alice created\n');

    // User 2: Bob (Music & Travel lover)
    console.log('Step 3: Creating User 2 - Bob (Music & Travel)...');
    await prisma.user.create({
      data: {
        email: 'bob.music@test.com',
        password: hashedPassword,
        profile: {
          create: {
            firstName: 'Bob',
            lastName: 'Smith',
            username: 'bob_music',
            aboutMe: 'Music producer and travel enthusiast. Always looking for the next adventure!',
            locationId: helsinki.id,
          }
        },
        bio: {
          create: {
            interests: ['music', 'travel', 'photography', 'art', 'culture'],
            hobbies: ['guitar', 'hiking', 'cooking', 'photography'],
            musicGenres: ['jazz', 'blues', 'indie', 'rock'],
            foodPreferences: ['italian', 'thai', 'mexican'],
            travelStyle: 'adventure seeker',
            lookingForInterests: ['music', 'travel', 'art'],
            lookingForHobbies: ['hiking', 'cooking'],
            lookingForMusicGenres: ['jazz', 'indie'],
            lookingForFoodPreferences: ['italian', 'thai'],
            lookingForTravelStyle: 'adventure seeker',
            isCompleted: true,
          }
        }
      }
    });
    console.log('✓ Bob created\n');

    // User 3: Charlie (Outdoor & Fitness enthusiast)
    console.log('Step 4: Creating User 3 - Charlie (Outdoor & Fitness)...');
    await prisma.user.create({
      data: {
        email: 'charlie.travel@test.com',
        password: hashedPassword,
        profile: {
          create: {
            firstName: 'Charlie',
            lastName: 'Davis',
            username: 'charlie_travel',
            aboutMe: 'Fitness coach and outdoor enthusiast. Love hiking and exploring nature!',
            locationId: helsinki.id,
          }
        },
        bio: {
          create: {
            interests: ['fitness', 'hiking', 'travel', 'photography', 'nature'],
            hobbies: ['hiking', 'running', 'cycling', 'photography'],
            musicGenres: ['rock', 'pop', 'electronic'],
            foodPreferences: ['healthy', 'organic', 'mediterranean'],
            travelStyle: 'adventure seeker',
            lookingForInterests: ['fitness', 'hiking', 'travel'],
            lookingForHobbies: ['hiking', 'cycling'],
            lookingForMusicGenres: ['rock', 'electronic'],
            lookingForFoodPreferences: ['healthy', 'organic'],
            lookingForTravelStyle: 'adventure seeker',
            isCompleted: true,
          }
        }
      }
    });
    console.log('✓ Charlie created\n');

    console.log('═══════════════════════════════════════════════════════════');
    console.log('✅ SUCCESS! Test users created successfully!\n');

    console.log('📧 Login Credentials (Password: Password123):\n');
    console.log('1. alice.tech@test.com');
    console.log('   👤 Alice Johnson (@alice_tech)');
    console.log('   🎯 Tech & Photography enthusiast\n');

    console.log('2. bob.music@test.com');
    console.log('   👤 Bob Smith (@bob_music)');
    console.log('   🎵 Music & Travel lover\n');

    console.log('3. charlie.travel@test.com');
    console.log('   👤 Charlie Davis (@charlie_travel)');
    console.log('   🏃 Outdoor & Fitness enthusiast\n');

    console.log('📍 All users are in: Helsinki\n');

    console.log('💡 How to Test:');
    console.log('   1. Start the app: ./manage.sh start');
    console.log('   2. Open http://localhost:5173');
    console.log('   3. Login as Alice in one browser/tab');
    console.log('   4. Login as Bob in another browser/tab (incognito)');
    console.log('   5. Check Recommendations - they should see each other!');
    console.log('   6. Send connection request');
    console.log('   7. Accept connection');
    console.log('   8. Test real-time chat! 💬\n');

    console.log('🎉 These users have overlapping interests for good matches!\n');

    await prisma.$disconnect();
    process.exit(0);

  } catch (error) {
    console.error('❌ Error creating test users:', error);
    await prisma.$disconnect();
    process.exit(1);
  }
}

createChatTestUsers();
