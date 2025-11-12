/**
 * Fix existing users without profiles or bios
 * This script ensures all users have a profile and bio record
 */

import prisma from '../src/config/db';
import type {} from '@prisma/client';

async function fixExistingUsers() {
  try {
    console.log('🔍 Checking for users without profiles or bios...\n');

    // Get all users
    const users = await prisma.user.findMany({
      include: {
        profile: true,
        bio: true,
      },
    });

    console.log(`Found ${users.length} total users\n`);

    let fixedProfiles = 0;
    let fixedBios = 0;

    for (const user of users) {
      // Create profile if missing
      if (!user.profile) {
        console.log(`Creating profile for user ${user.email}...`);
        
        // Generate a unique username from email
        const username = user.email.split('@')[0] + '_' + user.id.substring(0, 8);
        
        await prisma.profile.create({
          data: {
            userId: user.id,
            firstName: '',
            lastName: '',
            username,
          },
        });
        fixedProfiles++;
      }

      // Create bio if missing
      if (!user.bio) {
        console.log(`Creating bio for user ${user.email}...`);
        await prisma.bio.create({
          data: {
            userId: user.id,
            interests: [],
            hobbies: [],
            musicGenres: [],
            foodPreferences: [],
            travelStyle: null,
            lookingForInterests: [],
            lookingForHobbies: [],
            lookingForMusicGenres: [],
            lookingForFoodPreferences: [],
            lookingForTravelStyle: null,
            isCompleted: false,
          },
        });
        fixedBios++;
      }
    }

    console.log('\n✅ Migration complete!');
    console.log(`   - Created ${fixedProfiles} missing profiles`);
    console.log(`   - Created ${fixedBios} missing bios`);
    
    await prisma.$disconnect();
  } catch (error) {
    console.error('❌ Error:', error);
    await prisma.$disconnect();
    throw error;
  }
}

fixExistingUsers();