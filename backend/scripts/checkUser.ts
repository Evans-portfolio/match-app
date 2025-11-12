/**
 * Script to check user data in the database
 * Usage: npx ts-node scripts/checkUser.ts <email>
 */

import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

async function checkUser(email: string) {
  try {
    const user = await prisma.user.findUnique({
      where: { email },
      include: {
        profile: {
          include: {
            location: true,
          },
        },
        bio: true,
      },
    });

    if (!user) {
      console.log(`❌ User not found: ${email}`);
      return;
    }

    console.log('\n✅ User found:');
    console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');
    console.log('📧 Email:', user.email);
    console.log('🆔 ID:', user.id);
    console.log('📅 Created:', user.createdAt);
    
    console.log('\n👤 Profile:');
    console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');
    if (user.profile) {
      console.log('  Username:', user.profile.username || '(not set)');
      console.log('  First Name:', user.profile.firstName || '(not set)');
      console.log('  Last Name:', user.profile.lastName || '(not set)');
      console.log('  About Me:', user.profile.aboutMe || '(not set)');
      console.log('  Profile Picture:', user.profile.profilePicture || '(not set)');
      console.log('  Location ID:', user.profile.locationId || '(not set)');
      
      if (user.profile.location) {
        console.log('\n📍 Location:');
        console.log('  Name:', user.profile.location.name);
        console.log('  Country:', user.profile.location.country || '(not set)');
        console.log('  Region:', user.profile.location.region || '(not set)');
        console.log('  Type:', user.profile.location.type);
        if (user.profile.location.latitude && user.profile.location.longitude) {
          console.log('  Coordinates:', `${user.profile.location.latitude}, ${user.profile.location.longitude}`);
        }
      }
    } else {
      console.log('  ⚠️  No profile data');
    }

    console.log('\n📝 Bio:');
    console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');
    if (user.bio) {
      console.log('  Interests:', user.bio.interests.length > 0 ? user.bio.interests.join(', ') : '(none)');
      console.log('  Hobbies:', user.bio.hobbies.length > 0 ? user.bio.hobbies.join(', ') : '(none)');
      console.log('  Music Genres:', user.bio.musicGenres.length > 0 ? user.bio.musicGenres.join(', ') : '(none)');
      console.log('  Food Preferences:', user.bio.foodPreferences.length > 0 ? user.bio.foodPreferences.join(', ') : '(none)');
      console.log('  Travel Style:', user.bio.travelStyle || '(not set)');
      console.log('  Max Distance:', user.bio.maxDistance ? `${user.bio.maxDistance} km` : '(not set)');
      console.log('  Is Completed:', user.bio.isCompleted ? '✅ Yes' : '❌ No');
    } else {
      console.log('  ⚠️  No bio data');
    }
    
    console.log('\n━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━\n');

  } catch (error) {
    console.error('Error:', error);
  } finally {
    await prisma.$disconnect();
  }
}

const email = process.argv[2];

if (!email) {
  console.log('Usage: npx ts-node scripts/checkUser.ts <email>');
  console.log('Example: npx ts-node scripts/checkUser.ts joseph2@example.com');
  process.exit(1);
}

checkUser(email);