import { PrismaClient } from '@prisma/client';
import { hashPassword } from '../src/utils/bcrypt.utils';

const prisma = new PrismaClient();

// Test users data with similar interests for matching
const TEST_USERS = [
  {
    email: 'alex.smith@test.com',
    firstName: 'Alex',
    lastName: 'Smith',
    username: 'alexsmith',
    aboutMe: 'Love traveling and photography. Always looking for new adventures!',
    interests: ['Travel', 'Photography', 'Music', 'Fitness', 'Cooking'],
    hobbies: ['Photography', 'Guitar', 'Running', 'Cooking'],
    musicGenres: ['Rock', 'Pop', 'Indie'],
    foodPreferences: ['Italian', 'Japanese', 'Mediterranean'],
    travelStyle: 'Adventure',
  },
  {
    email: 'sarah.johnson@test.com',
    firstName: 'Sarah',
    lastName: 'Johnson',
    username: 'sarahj',
    aboutMe: 'Photographer and music lover. Enjoy exploring new places and trying different cuisines.',
    interests: ['Photography', 'Music', 'Travel', 'Art', 'Food'],
    hobbies: ['Photography', 'Painting', 'Hiking', 'Cooking'],
    musicGenres: ['Indie', 'Alternative', 'Rock'],
    foodPreferences: ['Japanese', 'Thai', 'Mediterranean'],
    travelStyle: 'Cultural',
  },
  {
    email: 'mike.davis@test.com',
    firstName: 'Mike',
    lastName: 'Davis',
    username: 'mikedavis',
    aboutMe: 'Fitness enthusiast and tech geek. Love outdoor adventures and good music.',
    interests: ['Fitness', 'Technology', 'Music', 'Sports', 'Travel'],
    hobbies: ['Running', 'Cycling', 'Guitar', 'Programming'],
    musicGenres: ['Rock', 'Electronic', 'Hip-hop'],
    foodPreferences: ['American', 'Mexican', 'Italian'],
    travelStyle: 'Adventure',
  },
  {
    email: 'emma.wilson@test.com',
    firstName: 'Emma',
    lastName: 'Wilson',
    username: 'emmaw',
    aboutMe: 'Yoga instructor and wellness enthusiast. Love nature and peaceful places.',
    interests: ['Yoga', 'Nature', 'Meditation', 'Health', 'Reading'],
    hobbies: ['Yoga', 'Meditation', 'Gardening', 'Reading'],
    musicGenres: ['Ambient', 'Classical', 'Folk'],
    foodPreferences: ['Vegetarian', 'Mediterranean', 'Indian'],
    travelStyle: 'Wellness retreats',
  },
  {
    email: 'chris.brown@test.com',
    firstName: 'Chris',
    lastName: 'Brown',
    username: 'chrisbrown',
    aboutMe: 'Professional chef and food blogger. Always experimenting with new recipes.',
    interests: ['Cooking', 'Food', 'Travel', 'Photography', 'Writing'],
    hobbies: ['Cooking', 'Baking', 'Photography', 'Blogging'],
    musicGenres: ['Jazz', 'Soul', 'R&B'],
    foodPreferences: ['French', 'Italian', 'Japanese', 'Mediterranean'],
    travelStyle: 'Food tours',
  },
  {
    email: 'lisa.garcia@test.com',
    firstName: 'Lisa',
    lastName: 'Garcia',
    username: 'lisagarcia',
    aboutMe: 'Dance instructor and music lover. Enjoy vibrant nightlife and cultural events.',
    interests: ['Dancing', 'Music', 'Art', 'Fashion', 'Theater'],
    hobbies: ['Dancing', 'Singing', 'Drawing', 'Theater'],
    musicGenres: ['Latin', 'Pop', 'R&B', 'Reggae'],
    foodPreferences: ['Mexican', 'Spanish', 'Brazilian'],
    travelStyle: 'Cultural',
  },
  {
    email: 'david.miller@test.com',
    firstName: 'David',
    lastName: 'Miller',
    username: 'davidmiller',
    aboutMe: 'Software developer and gaming enthusiast. Love technology and sci-fi.',
    interests: ['Technology', 'Gaming', 'Programming', 'Science', 'Movies'],
    hobbies: ['Programming', 'Gaming', 'Reading', 'DIY projects'],
    musicGenres: ['Electronic', 'Ambient', 'Rock'],
    foodPreferences: ['Asian', 'Pizza', 'Burgers'],
    travelStyle: 'City trips',
  },
  {
    email: 'anna.taylor@test.com',
    firstName: 'Anna',
    lastName: 'Taylor',
    username: 'annataylor',
    aboutMe: 'Artist and creative soul. Love expressing myself through various art forms.',
    interests: ['Art', 'Design', 'Photography', 'Fashion', 'Music'],
    hobbies: ['Painting', 'Drawing', 'Photography', 'Crafts'],
    musicGenres: ['Indie', 'Alternative', 'Folk'],
    foodPreferences: ['Vegetarian', 'Organic', 'Mediterranean'],
    travelStyle: 'Cultural',
  },
  {
    email: 'james.anderson@test.com',
    firstName: 'James',
    lastName: 'Anderson',
    username: 'jamesanderson',
    aboutMe: 'Outdoor enthusiast and nature photographer. Love hiking and camping.',
    interests: ['Nature', 'Photography', 'Hiking', 'Travel', 'Sports'],
    hobbies: ['Hiking', 'Photography', 'Camping', 'Rock climbing'],
    musicGenres: ['Folk', 'Country', 'Rock'],
    foodPreferences: ['American', 'Barbecue', 'Organic'],
    travelStyle: 'Adventure',
  },
  {
    email: 'sophia.martinez@test.com',
    firstName: 'Sophia',
    lastName: 'Martinez',
    username: 'sophiam',
    aboutMe: 'Language teacher and cultural enthusiast. Love learning about different cultures.',
    interests: ['Languages', 'Culture', 'Travel', 'Education', 'Reading'],
    hobbies: ['Reading', 'Language learning', 'Travel', 'Volunteering'],
    musicGenres: ['World music', 'Classical', 'Folk'],
    foodPreferences: ['International', 'Spanish', 'Mediterranean'],
    travelStyle: 'Cultural',
  },
  {
    email: 'ryan.thomas@test.com',
    firstName: 'Ryan',
    lastName: 'Thomas',
    username: 'ryanthomas',
    aboutMe: 'Musician and audio engineer. Live for music and sound.',
    interests: ['Music', 'Technology', 'Audio', 'Performance', 'Recording'],
    hobbies: ['Guitar', 'Piano', 'Music production', 'Sound engineering'],
    musicGenres: ['Rock', 'Jazz', 'Electronic', 'Blues'],
    foodPreferences: ['Italian', 'American', 'Thai'],
    travelStyle: 'Festivals',
  },
  {
    email: 'maya.patel@test.com',
    firstName: 'Maya',
    lastName: 'Patel',
    username: 'mayapatel',
    aboutMe: 'Wellness coach and meditation teacher. Passionate about mindful living.',
    interests: ['Wellness', 'Meditation', 'Yoga', 'Health', 'Spirituality'],
    hobbies: ['Yoga', 'Meditation', 'Reading', 'Gardening'],
    musicGenres: ['Ambient', 'World music', 'Classical'],
    foodPreferences: ['Vegetarian', 'Indian', 'Organic'],
    travelStyle: 'Wellness retreats',
  },
  {
    email: 'kevin.lee@test.com',
    firstName: 'Kevin',
    lastName: 'Lee',
    username: 'kevinlee',
    aboutMe: 'Startup founder and entrepreneur. Always looking for the next big idea.',
    interests: ['Technology', 'Business', 'Innovation', 'Networking', 'Travel'],
    hobbies: ['Reading', 'Networking', 'Tennis', 'Golf'],
    musicGenres: ['Electronic', 'Pop', 'Hip-hop'],
    foodPreferences: ['Asian', 'International', 'Sushi'],
    travelStyle: 'Business travel',
  },
  {
    email: 'olivia.white@test.com',
    firstName: 'Olivia',
    lastName: 'White',
    username: 'oliviaw',
    aboutMe: 'Environmental scientist and nature lover. Fighting for a better planet.',
    interests: ['Environment', 'Science', 'Nature', 'Sustainability', 'Education'],
    hobbies: ['Hiking', 'Gardening', 'Research', 'Volunteering'],
    musicGenres: ['Folk', 'Indie', 'Alternative'],
    foodPreferences: ['Organic', 'Vegetarian', 'Local'],
    travelStyle: 'Eco-tourism',
  },
  {
    email: 'daniel.clark@test.com',
    firstName: 'Daniel',
    lastName: 'Clark',
    username: 'danielclark',
    aboutMe: 'Sports journalist and fitness coach. Live and breathe sports.',
    interests: ['Sports', 'Fitness', 'Writing', 'Health', 'Competition'],
    hobbies: ['Running', 'Weight lifting', 'Writing', 'Coaching'],
    musicGenres: ['Rock', 'Hip-hop', 'Pop'],
    foodPreferences: ['Protein-rich', 'American', 'Mediterranean'],
    travelStyle: 'Sports events',
  },
];

async function createTestUsers() {
  console.log('🧪 Creating test users...');
  
  const passwordHash = await hashPassword('password123');
  
  // Get available locations
  const locations = await prisma.location.findMany();
  if (locations.length === 0) {
    console.error('❌ No locations found. Please run the seed script first.');
    return;
  }

  const createdUsers = [];

  for (const userData of TEST_USERS) {
    try {
      // Check if user already exists
      const existingUser = await prisma.user.findUnique({
        where: { email: userData.email }
      });

      if (existingUser) {
        console.log(`⚠️  User ${userData.email} already exists, skipping...`);
        continue;
      }

      // Random location for each user
      const randomLocation = locations[Math.floor(Math.random() * locations.length)];

      const user = await prisma.user.create({
        data: {
          email: userData.email,
          password: passwordHash,
          profile: {
            create: {
              firstName: userData.firstName,
              lastName: userData.lastName,
              username: userData.username,
              aboutMe: userData.aboutMe,
              locationId: randomLocation.id,
            },
          },
          bio: {
            create: {
              interests: userData.interests,
              hobbies: userData.hobbies,
              musicGenres: userData.musicGenres,
              foodPreferences: userData.foodPreferences,
              travelStyle: userData.travelStyle,
              // Set some preferences that will create matches
              lookingForInterests: userData.interests.slice(0, 3),
              lookingForHobbies: userData.hobbies.slice(0, 2),
              lookingForMusicGenres: userData.musicGenres.slice(0, 2),
              lookingForFoodPreferences: userData.foodPreferences.slice(0, 2),
              lookingForTravelStyle: userData.travelStyle,
              isCompleted: true,
            },
          },
        },
        include: {
          profile: true,
          bio: true,
        },
      });

      createdUsers.push(user);
      console.log(`✅ Created user: ${userData.firstName} ${userData.lastName} (${userData.email})`);
    } catch (error) {
      console.error(`❌ Failed to create user ${userData.email}:`, error);
    }
  }

  console.log(`\n🎉 Successfully created ${createdUsers.length} test users!`);
  
  console.log('\n📋 Test Users Summary:');
  console.log('====================');
  for (const userData of TEST_USERS) {
    console.log(`• ${userData.firstName} ${userData.lastName} - ${userData.email}`);
    console.log(`  Interests: ${userData.interests.slice(0, 3).join(', ')}`);
    console.log(`  Travel Style: ${userData.travelStyle}`);
    console.log('');
  }
  
  console.log('\n🔑 Login Credentials:');
  console.log('All users have password: password123');
  console.log('\n💡 Good Matches to Test:');
  console.log('• Alex Smith & Sarah Johnson (Photography, Music, Travel)');
  console.log('• Emma Wilson & Maya Patel (Yoga, Meditation, Wellness)');
  console.log('• Chris Brown & Lisa Garcia (Food, Culture, Music)');
  console.log('• Mike Davis & Daniel Clark (Fitness, Sports, Music)');
  console.log('• Anna Taylor & Olivia White (Art, Nature, Sustainability)');
}

createTestUsers()
  .catch((e) => {
    console.error('❌ Failed to create test users:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });