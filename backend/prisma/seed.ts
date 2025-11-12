import { PrismaClient } from '@prisma/client';
import { hashPassword } from '../src/utils/bcrypt.utils';

const prisma = new PrismaClient();

// Sample data arrays
const FIRST_NAMES = [
  'Alexander', 'Maria', 'Dmitry', 'Anna', 'Sergey', 'Elena', 'Andrew', 'Olga',
  'Michael', 'Tatiana', 'Ivan', 'Natalia', 'Alexey', 'Catherine', 'Paul',
  'Svetlana', 'Nicholas', 'Irina', 'Vladimir', 'Julia', 'Denis', 'Marina',
  'Peter', 'Victoria', 'Maxim', 'Anastasia', 'Roman', 'Daria', 'Anton', 'Ksenia',
  'James', 'Emma', 'John', 'Sophia', 'Robert', 'Olivia', 'William', 'Ava',
  'David', 'Isabella', 'Joseph', 'Mia', 'Thomas', 'Charlotte', 'Daniel', 'Amelia'
];

const LAST_NAMES = [
  'Ivanov', 'Petrov', 'Sidorov', 'Smirnov', 'Kuznetsov', 'Popov', 'Vasiliev',
  'Sokolov', 'Mikhailov', 'Novikov', 'Fedorov', 'Morozov', 'Volkov', 'Alekseev',
  'Smith', 'Johnson', 'Williams', 'Brown', 'Jones', 'Garcia', 'Miller', 'Davis',
  'Rodriguez', 'Martinez', 'Hernandez', 'Lopez', 'Gonzalez', 'Wilson', 'Anderson'
];

const INTERESTS = [
  'Travel', 'Photography', 'Music', 'Sports', 'Cinema', 'Reading', 'Cooking',
  'Art', 'Technology', 'Fashion', 'Dancing', 'Yoga', 'Fitness', 'Programming',
  'Design', 'Astronomy', 'History', 'Philosophy', 'Psychology', 'Nature',
  'Gaming', 'Writing', 'Science', 'Animals', 'Volunteering', 'Languages',
  'Architecture', 'Theater', 'Politics', 'Economics', 'Meditation', 'Podcasts'
];

const HOBBIES = [
  'Painting', 'Guitar', 'Running', 'Swimming', 'Tennis', 'Football', 'Basketball',
  'Yoga', 'Meditation', 'Cooking', 'Baking', 'Photography', 'Videography',
  'Skateboarding', 'Surfing', 'Skiing', 'Snowboarding', 'Board games', 'Chess',
  'Gardening', 'DIY projects', 'Volunteering', 'Blogging', 'Podcasts',
  'Drawing', 'Piano', 'Singing', 'Hiking', 'Cycling', 'Rock climbing',
  'Dancing', 'Crafts', 'Woodworking', 'Knitting', 'Origami', 'Collecting'
];

const MUSIC_GENRES = [
  'Rock', 'Pop', 'Jazz', 'Classical', 'Hip-hop', 'Electronic', 'Indie',
  'Metal', 'R&B', 'Blues', 'Country', 'Reggae', 'Punk', 'Folk', 'Ambient',
  'Alternative', 'Soul', 'Disco', 'House', 'Techno', 'Dubstep', 'Funk',
  'Opera', 'Gospel', 'Latin', 'K-pop', 'Ska', 'Grunge', 'Trap'
];

const FOOD_PREFERENCES = [
  'Italian', 'Japanese', 'Chinese', 'Mexican', 'French', 'Indian', 'Thai',
  'Mediterranean', 'Vegetarian', 'Vegan', 'Seafood', 'Steaks', 'Pasta',
  'Sushi', 'Pizza', 'Burgers', 'Salads', 'Korean', 'Vietnamese', 'Greek',
  'Turkish', 'Spanish', 'Brazilian', 'American', 'Ethiopian', 'Lebanese'
];

const TRAVEL_STYLES = [
  'Adventure', 'Relaxation', 'Cultural', 'Eco-tourism', 'City trips', 'Beach',
  'Mountains', 'Camping', 'Luxury', 'Backpacking', 'Cruises', 'Road trips',
  'Tours', 'Photo safari', 'Solo travel', 'Group travel', 'Budget travel',
  'Wildlife', 'Historical sites', 'Food tours', 'Wellness retreats', 'Festivals'
];

// Location data (Regions and Countries) with GPS coordinates
const LOCATIONS = [
  // Europe
  { name: 'Berlin', type: 'city', country: 'Germany', region: 'Berlin', latitude: 52.5200, longitude: 13.4050 },
  { name: 'Munich', type: 'city', country: 'Germany', region: 'Bavaria', latitude: 48.1351, longitude: 11.5820 },
  { name: 'London', type: 'city', country: 'United Kingdom', region: 'England', latitude: 51.5074, longitude: -0.1278 },
  { name: 'Manchester', type: 'city', country: 'United Kingdom', region: 'England', latitude: 53.4808, longitude: -2.2426 },
  { name: 'Paris', type: 'city', country: 'France', region: 'Île-de-France', latitude: 48.8566, longitude: 2.3522 },
  { name: 'Lyon', type: 'city', country: 'France', region: 'Auvergne-Rhône-Alpes', latitude: 45.7640, longitude: 4.8357 },
  { name: 'Barcelona', type: 'city', country: 'Spain', region: 'Catalonia', latitude: 41.3851, longitude: 2.1734 },
  { name: 'Madrid', type: 'city', country: 'Spain', region: 'Community of Madrid', latitude: 40.4168, longitude: -3.7038 },
  { name: 'Amsterdam', type: 'city', country: 'Netherlands', region: 'North Holland', latitude: 52.3676, longitude: 4.9041 },
  { name: 'Rome', type: 'city', country: 'Italy', region: 'Lazio', latitude: 41.9028, longitude: 12.4964 },
  { name: 'Milan', type: 'city', country: 'Italy', region: 'Lombardy', latitude: 45.4642, longitude: 9.1900 },
  
  // Finland
  { name: 'Helsinki', type: 'city', country: 'Finland', region: 'Uusimaa', latitude: 60.1699, longitude: 24.9384 },
  { name: 'Espoo', type: 'city', country: 'Finland', region: 'Uusimaa', latitude: 60.2055, longitude: 24.6559 },
  { name: 'Tampere', type: 'city', country: 'Finland', region: 'Pirkanmaa', latitude: 61.4978, longitude: 23.7610 },
  { name: 'Vantaa', type: 'city', country: 'Finland', region: 'Uusimaa', latitude: 60.2934, longitude: 25.0378 },
  { name: 'Oulu', type: 'city', country: 'Finland', region: 'Northern Ostrobothnia', latitude: 65.0121, longitude: 25.4651 },
  { name: 'Turku', type: 'city', country: 'Finland', region: 'Southwest Finland', latitude: 60.4518, longitude: 22.2666 },
  { name: 'Jyväskylä', type: 'city', country: 'Finland', region: 'Central Finland', latitude: 62.2426, longitude: 25.7473 },
  { name: 'Kuopio', type: 'city', country: 'Finland', region: 'Northern Savonia', latitude: 62.8924, longitude: 27.6782 },
  { name: 'Lahti', type: 'city', country: 'Finland', region: 'Päijänne Tavastia', latitude: 60.9827, longitude: 25.6612 },
  { name: 'Pori', type: 'city', country: 'Finland', region: 'Satakunta', latitude: 61.4847, longitude: 21.7972 },
  { name: 'Varkaus', type: 'city', country: 'Finland', region: 'Northern Savonia', latitude: 62.3147, longitude: 27.8790 },
  
  // North America
  { name: 'New York', type: 'city', country: 'United States', region: 'New York', latitude: 40.7128, longitude: -74.0060 },
  { name: 'Los Angeles', type: 'city', country: 'United States', region: 'California', latitude: 34.0522, longitude: -118.2437 },
  { name: 'Toronto', type: 'city', country: 'Canada', region: 'Ontario', latitude: 43.6532, longitude: -79.3832 },
  { name: 'Vancouver', type: 'city', country: 'Canada', region: 'British Columbia', latitude: 49.2827, longitude: -123.1207 },
  
  // Oceania
  { name: 'Sydney', type: 'city', country: 'Australia', region: 'New South Wales', latitude: -33.8688, longitude: 151.2093 },
  { name: 'Melbourne', type: 'city', country: 'Australia', region: 'Victoria', latitude: -37.8136, longitude: 144.9631 },
  
  // East Asia
  { name: 'Tokyo', type: 'city', country: 'Japan', region: 'Kantō', latitude: 35.6762, longitude: 139.6503 },
  { name: 'Osaka', type: 'city', country: 'Japan', region: 'Kansai', latitude: 34.6937, longitude: 135.5023 },
  { name: 'Seoul', type: 'city', country: 'South Korea', region: 'Seoul', latitude: 37.5665, longitude: 126.9780 },
  { name: 'Busan', type: 'city', country: 'South Korea', region: 'Busan', latitude: 35.1796, longitude: 129.0756 },
  { name: 'Beijing', type: 'city', country: 'China', region: 'Beijing', latitude: 39.9042, longitude: 116.4074 },
  { name: 'Shanghai', type: 'city', country: 'China', region: 'Shanghai', latitude: 31.2304, longitude: 121.4737 },
  { name: 'Hong Kong', type: 'city', country: 'China', region: 'Hong Kong', latitude: 22.3193, longitude: 114.1694 },
  { name: 'Taipei', type: 'city', country: 'Taiwan', region: 'Taipei', latitude: 25.0330, longitude: 121.5654 },
  
  // Southeast Asia
  { name: 'Singapore', type: 'city', country: 'Singapore', region: 'Singapore', latitude: 1.3521, longitude: 103.8198 },
  { name: 'Bangkok', type: 'city', country: 'Thailand', region: 'Bangkok', latitude: 13.7563, longitude: 100.5018 },
  { name: 'Kuala Lumpur', type: 'city', country: 'Malaysia', region: 'Kuala Lumpur', latitude: 3.1390, longitude: 101.6869 },
  { name: 'Jakarta', type: 'city', country: 'Indonesia', region: 'Jakarta', latitude: -6.2088, longitude: 106.8456 },
  { name: 'Manila', type: 'city', country: 'Philippines', region: 'Metro Manila', latitude: 14.5995, longitude: 120.9842 },
  { name: 'Ho Chi Minh City', type: 'city', country: 'Vietnam', region: 'Ho Chi Minh', latitude: 10.8231, longitude: 106.6297 },
  { name: 'Hanoi', type: 'city', country: 'Vietnam', region: 'Hanoi', latitude: 21.0285, longitude: 105.8542 },
  
  // South Asia
  { name: 'Mumbai', type: 'city', country: 'India', region: 'Maharashtra', latitude: 19.0760, longitude: 72.8777 },
  { name: 'Delhi', type: 'city', country: 'India', region: 'Delhi', latitude: 28.7041, longitude: 77.1025 },
  { name: 'Bangalore', type: 'city', country: 'India', region: 'Karnataka', latitude: 12.9716, longitude: 77.5946 },
  { name: 'Kolkata', type: 'city', country: 'India', region: 'West Bengal', latitude: 22.5726, longitude: 88.3639 },
  { name: 'Chennai', type: 'city', country: 'India', region: 'Tamil Nadu', latitude: 13.0827, longitude: 80.2707 },
  { name: 'Hyderabad', type: 'city', country: 'India', region: 'Telangana', latitude: 17.3850, longitude: 78.4867 },
  { name: 'Dhaka', type: 'city', country: 'Bangladesh', region: 'Dhaka', latitude: 23.8103, longitude: 90.4125 },
  { name: 'Karachi', type: 'city', country: 'Pakistan', region: 'Sindh', latitude: 24.8607, longitude: 67.0011 },
  { name: 'Lahore', type: 'city', country: 'Pakistan', region: 'Punjab', latitude: 31.5204, longitude: 74.3587 },
  { name: 'Colombo', type: 'city', country: 'Sri Lanka', region: 'Western', latitude: 6.9271, longitude: 79.8612 },
  
  // Middle East
  { name: 'Dubai', type: 'city', country: 'UAE', region: 'Dubai', latitude: 25.2048, longitude: 55.2708 },
  { name: 'Abu Dhabi', type: 'city', country: 'UAE', region: 'Abu Dhabi', latitude: 24.4539, longitude: 54.3773 },
  { name: 'Riyadh', type: 'city', country: 'Saudi Arabia', region: 'Riyadh', latitude: 24.7136, longitude: 46.6753 },
  { name: 'Jeddah', type: 'city', country: 'Saudi Arabia', region: 'Makkah', latitude: 21.5433, longitude: 39.1728 },
  { name: 'Tel Aviv', type: 'city', country: 'Israel', region: 'Tel Aviv', latitude: 32.0853, longitude: 34.7818 },
  { name: 'Jerusalem', type: 'city', country: 'Israel', region: 'Jerusalem', latitude: 31.7683, longitude: 35.2137 },
  { name: 'Doha', type: 'city', country: 'Qatar', region: 'Doha', latitude: 25.2854, longitude: 51.5310 },
  { name: 'Kuwait City', type: 'city', country: 'Kuwait', region: 'Kuwait', latitude: 29.3759, longitude: 47.9774 },
  { name: 'Beirut', type: 'city', country: 'Lebanon', region: 'Beirut', latitude: 33.8886, longitude: 35.4955 },
  { name: 'Amman', type: 'city', country: 'Jordan', region: 'Amman', latitude: 31.9454, longitude: 35.9284 },
  
  // North Africa
  { name: 'Cairo', type: 'city', country: 'Egypt', region: 'Cairo', latitude: 30.0444, longitude: 31.2357 },
  { name: 'Alexandria', type: 'city', country: 'Egypt', region: 'Alexandria', latitude: 31.2001, longitude: 29.9187 },
  { name: 'Casablanca', type: 'city', country: 'Morocco', region: 'Casablanca-Settat', latitude: 33.5731, longitude: -7.5898 },
  { name: 'Rabat', type: 'city', country: 'Morocco', region: 'Rabat-Salé-Kénitra', latitude: 34.0209, longitude: -6.8416 },
  { name: 'Algiers', type: 'city', country: 'Algeria', region: 'Algiers', latitude: 36.7538, longitude: 3.0588 },
  { name: 'Tunis', type: 'city', country: 'Tunisia', region: 'Tunis', latitude: 36.8065, longitude: 10.1815 },
  { name: 'Tripoli', type: 'city', country: 'Libya', region: 'Tripoli', latitude: 32.8872, longitude: 13.1913 },
  
  // West Africa
  { name: 'Lagos', type: 'city', country: 'Nigeria', region: 'Lagos', latitude: 6.5244, longitude: 3.3792 },
  { name: 'Abuja', type: 'city', country: 'Nigeria', region: 'Federal Capital Territory', latitude: 9.0765, longitude: 7.3986 },
  { name: 'Accra', type: 'city', country: 'Ghana', region: 'Greater Accra', latitude: 5.6037, longitude: -0.1870 },
  { name: 'Dakar', type: 'city', country: 'Senegal', region: 'Dakar', latitude: 14.7167, longitude: -17.4677 },
  { name: 'Abidjan', type: 'city', country: 'Ivory Coast', region: 'Abidjan', latitude: 5.3600, longitude: -4.0083 },
  { name: 'Bamako', type: 'city', country: 'Mali', region: 'Bamako', latitude: 12.6392, longitude: -8.0029 },
  
  // East Africa
  { name: 'Nairobi', type: 'city', country: 'Kenya', region: 'Nairobi', latitude: -1.2921, longitude: 36.8219 },
  { name: 'Mombasa', type: 'city', country: 'Kenya', region: 'Mombasa', latitude: -4.0435, longitude: 39.6682 },
  { name: 'Dar es Salaam', type: 'city', country: 'Tanzania', region: 'Dar es Salaam', latitude: -6.7924, longitude: 39.2083 },
  { name: 'Kampala', type: 'city', country: 'Uganda', region: 'Kampala', latitude: 0.3476, longitude: 32.5825 },
  { name: 'Addis Ababa', type: 'city', country: 'Ethiopia', region: 'Addis Ababa', latitude: 9.0320, longitude: 38.7469 },
  { name: 'Kigali', type: 'city', country: 'Rwanda', region: 'Kigali', latitude: -1.9706, longitude: 30.1044 },
  
  // Southern Africa
  { name: 'Johannesburg', type: 'city', country: 'South Africa', region: 'Gauteng', latitude: -26.2041, longitude: 28.0473 },
  { name: 'Cape Town', type: 'city', country: 'South Africa', region: 'Western Cape', latitude: -33.9249, longitude: 18.4241 },
  { name: 'Durban', type: 'city', country: 'South Africa', region: 'KwaZulu-Natal', latitude: -29.8587, longitude: 31.0218 },
  { name: 'Pretoria', type: 'city', country: 'South Africa', region: 'Gauteng', latitude: -25.7479, longitude: 28.2293 },
  { name: 'Harare', type: 'city', country: 'Zimbabwe', region: 'Harare', latitude: -17.8252, longitude: 31.0335 },
  { name: 'Lusaka', type: 'city', country: 'Zambia', region: 'Lusaka', latitude: -15.3875, longitude: 28.3228 },
  { name: 'Maputo', type: 'city', country: 'Mozambique', region: 'Maputo', latitude: -25.9655, longitude: 32.5832 },
  { name: 'Gaborone', type: 'city', country: 'Botswana', region: 'South-East', latitude: -24.6282, longitude: 25.9231 },
  { name: 'Windhoek', type: 'city', country: 'Namibia', region: 'Khomas', latitude: -22.5597, longitude: 17.0832 },
];

// Helper functions
function randomItem<T>(array: T[]): T {
  return array[Math.floor(Math.random() * array.length)];
}

function randomItems<T>(array: T[], min: number, max: number): T[] {
  const count = Math.floor(Math.random() * (max - min + 1)) + min;
  const shuffled = [...array].sort(() => 0.5 - Math.random());
  return shuffled.slice(0, count);
}

async function main() {
  console.log('🌱 Starting seed...');

  // Clean existing data
  console.log('🧹 Cleaning existing data...');
  await prisma.message.deleteMany();
  await prisma.chat.deleteMany();
  await prisma.dismissedRecommendation.deleteMany();
  await prisma.connection.deleteMany();
  await prisma.bio.deleteMany();
  await prisma.profile.deleteMany();
  await prisma.location.deleteMany();
  await prisma.user.deleteMany();

  // Create locations
  console.log('📍 Creating locations...');
  const locations = await Promise.all(
    LOCATIONS.map((loc) =>
      prisma.location.create({
        data: loc,
      })
    )
  );
  console.log(`✅ Created ${locations.length} locations`);

  // Create users with profiles and bios
  console.log('👥 Creating users...');
  const users: { id: string; email: string; password: string; createdAt: Date; updatedAt: Date }[] = [];
  const passwordHash = await hashPassword('Password123');

  // Create test user first (joseph2@example.com)
  const helsinkiLocation = locations.find(loc => loc.name === 'Helsinki') || locations[0];
  const testUser = await prisma.user.create({
    data: {
      email: 'joseph2@example.com',
      password: passwordHash,
      profile: {
        create: {
          firstName: 'Joseph',
          lastName: 'Anderson',
          username: 'joseph2',
          aboutMe: 'Software developer from Helsinki. Love traveling, photography, and meeting new people. Always up for a good conversation over coffee!',
          locationId: helsinkiLocation.id,
          profilePicture: null,
        },
      },
      bio: {
        create: {
          interests: ['Technology', 'Photography', 'Travel', 'Music', 'Cinema', 'Cooking', 'Reading'],
          hobbies: ['Photography', 'Hiking', 'Cooking', 'Guitar', 'Programming', 'Cycling'],
          musicGenres: ['Rock', 'Jazz', 'Indie', 'Electronic', 'Alternative'],
          foodPreferences: ['Italian', 'Japanese', 'Thai', 'Mediterranean', 'Vegetarian'],
          travelStyle: 'Adventure',
          lookingForInterests: ['Photography', 'Travel', 'Music', 'Art', 'Nature'],
          lookingForHobbies: ['Hiking', 'Photography', 'Cooking', 'Dancing'],
          lookingForMusicGenres: ['Rock', 'Jazz', 'Indie', 'Pop'],
          lookingForFoodPreferences: ['Italian', 'Japanese', 'Mediterranean'],
          lookingForTravelStyle: 'Cultural',
          isCompleted: true,
        },
      },
    },
  });
  users.push(testUser);

  // Create remaining random users
  for (let i = 1; i <= 119; i++) {
    const firstName = randomItem(FIRST_NAMES);
    const lastName = randomItem(LAST_NAMES);
    const username = `${firstName.toLowerCase()}${i}`;
    const email = `${username}@example.com`;
    const location = randomItem(locations);

    const user = await prisma.user.create({
      data: {
        email,
        password: passwordHash,
        profile: {
          create: {
            firstName,
            lastName,
            username,
            aboutMe: `Hello! I'm ${firstName}, passionate about life and new connections. Looking forward to meeting interesting people!`,
            locationId: location.id,
            profilePicture: null, // No actual images in seed
          },
        },
        bio: {
          create: {
            interests: randomItems(INTERESTS, 5, 10),
            hobbies: randomItems(HOBBIES, 3, 8),
            musicGenres: randomItems(MUSIC_GENRES, 3, 7),
            foodPreferences: randomItems(FOOD_PREFERENCES, 3, 6),
            travelStyle: randomItem(TRAVEL_STYLES),
            lookingForInterests: randomItems(INTERESTS, 3, 7),
            lookingForHobbies: randomItems(HOBBIES, 2, 5),
            lookingForMusicGenres: randomItems(MUSIC_GENRES, 2, 5),
            lookingForFoodPreferences: randomItems(FOOD_PREFERENCES, 2, 4),
            lookingForTravelStyle: randomItem(TRAVEL_STYLES),
            isCompleted: true,
          },
        },
      },
    });

    users.push(user);
  }
  console.log(`✅ Created ${users.length} users with profiles and bios`);

  // Create connections (10 random connections)
  console.log('🤝 Creating connections...');
  const connectionCount = 10;
  for (let i = 0; i < connectionCount; i++) {
    const user1 = randomItem(users);
    let user2 = randomItem(users);

    // Ensure different users
    while (user2.id === user1.id) {
      user2 = randomItem(users);
    }

    // Check if connection already exists
    const existing = await prisma.connection.findFirst({
      where: {
        OR: [
          { requesterId: user1.id, receiverId: user2.id },
          { requesterId: user2.id, receiverId: user1.id },
        ],
      },
    });

    if (!existing) {
      await prisma.connection.create({
        data: {
          requesterId: user1.id,
          receiverId: user2.id,
          status: 'ACCEPTED',
        },
      });
    }
  }
  console.log(`✅ Created ${connectionCount} connections`);

  // Create chats with messages (5 chats)
  console.log('💬 Creating chats...');
  const chatCount = 5;
  for (let i = 0; i < chatCount; i++) {
    // Get a random accepted connection
    const connection = await prisma.connection.findFirst({
      where: { status: 'ACCEPTED' },
      skip: Math.floor(Math.random() * connectionCount),
    });

    if (connection) {
      // Check if chat already exists
      const existingChat = await prisma.chat.findFirst({
        where: {
          OR: [
            { user1Id: connection.requesterId, user2Id: connection.receiverId },
            { user1Id: connection.receiverId, user2Id: connection.requesterId },
          ],
        },
      });

      if (existingChat) {
        continue; // Skip if chat already exists
      }

      const chat = await prisma.chat.create({
        data: {
          user1Id: connection.requesterId,
          user2Id: connection.receiverId,
        },
      });

      // Create 3-7 messages
      const messageCount = Math.floor(Math.random() * 5) + 3;
      for (let j = 0; j < messageCount; j++) {
        const senderId = j % 2 === 0 ? connection.requesterId : connection.receiverId;

        await prisma.message.create({
          data: {
            chatId: chat.id,
            senderId,
            content: `This is message ${j + 1} in the conversation!`,
            isRead: Math.random() > 0.3, // 70% chance of being read
          },
        });
      }
    }
  }
  console.log(`✅ Created ${chatCount} chats with messages`);

  console.log('🎉 Seed completed successfully!');
  console.log(`
📊 Summary:
- Locations: ${locations.length}
- Users: ${users.length}
- Connections: ~${connectionCount}
- Chats: ~${chatCount}

🔐 Test credentials:
- Email: joseph2@example.com
- Password: Password123
  `);
}

main()
  .catch((e) => {
    console.error('❌ Seed failed:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });