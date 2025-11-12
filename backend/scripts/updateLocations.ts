import prisma from '../src/config/db';

/**
 * Update locations with GPS coordinates
 * This enables proximity-based location filtering (Requirement #50)
 */
async function updateLocationsWithCoordinates() {
  console.log('🌍 Updating locations with GPS coordinates...');

  const locationsData = [
    // Major cities with real coordinates
    { name: 'Moscow', latitude: 55.7558, longitude: 37.6173 },
    { name: 'London', latitude: 51.5074, longitude: -0.1278 },
    { name: 'Paris', latitude: 48.8566, longitude: 2.3522 },
    { name: 'Berlin', latitude: 52.5200, longitude: 13.4050 },
    { name: 'New York', latitude: 40.7128, longitude: -74.0060 },
    { name: 'Tokyo', latitude: 35.6762, longitude: 139.6503 },
    { name: 'Sydney', latitude: -33.8688, longitude: 151.2093 },
    { name: 'Toronto', latitude: 43.6532, longitude: -79.3832 },
    { name: 'Dubai', latitude: 25.2048, longitude: 55.2708 },
    { name: 'Singapore', latitude: 1.3521, longitude: 103.8198 },
    { name: 'São Paulo', latitude: -23.5505, longitude: -46.6333 },
    { name: 'Mumbai', latitude: 19.0760, longitude: 72.8777 },
    { name: 'Madrid', latitude: 40.4168, longitude: -3.7038 },
    { name: 'Rome', latitude: 41.9028, longitude: 12.4964 },
    { name: 'Amsterdam', latitude: 52.3676, longitude: 4.9041 },
    { name: 'Stockholm', latitude: 59.3293, longitude: 18.0686 },
    { name: 'Copenhagen', latitude: 55.6761, longitude: 12.5683 },
    { name: 'Prague', latitude: 50.0755, longitude: 14.4378 },
    { name: 'Vienna', latitude: 48.2082, longitude: 16.3738 },
    { name: 'Warsaw', latitude: 52.2297, longitude: 21.0122 },
  ];

  for (const locationData of locationsData) {
    const existing = await prisma.location.findUnique({
      where: { name: locationData.name },
    });

    if (existing) {
      await prisma.location.update({
        where: { name: locationData.name },
        data: {
          latitude: locationData.latitude,
          longitude: locationData.longitude,
        },
      });
      console.log(`  ✅ Updated ${locationData.name} with coordinates`);
    } else {
      // Create location if it doesn't exist
      await prisma.location.create({
        data: {
          name: locationData.name,
          type: 'city',
          country: getCountryForCity(locationData.name),
          latitude: locationData.latitude,
          longitude: locationData.longitude,
        },
      });
      console.log(`  ✅ Created ${locationData.name} with coordinates`);
    }
  }

  console.log('✅ Locations updated successfully!\n');
}

function getCountryForCity(city: string): string {
  const cityCountryMap: { [key: string]: string } = {
    'Moscow': 'Russia',
    'London': 'United Kingdom',
    'Paris': 'France',
    'Berlin': 'Germany',
    'New York': 'USA',
    'Tokyo': 'Japan',
    'Sydney': 'Australia',
    'Toronto': 'Canada',
    'Dubai': 'UAE',
    'Singapore': 'Singapore',
    'São Paulo': 'Brazil',
    'Mumbai': 'India',
    'Madrid': 'Spain',
    'Rome': 'Italy',
    'Amsterdam': 'Netherlands',
    'Stockholm': 'Sweden',
    'Copenhagen': 'Denmark',
    'Prague': 'Czech Republic',
    'Vienna': 'Austria',
    'Warsaw': 'Poland',
  };
  return cityCountryMap[city] || 'Unknown';
}

async function main() {
  try {
    await updateLocationsWithCoordinates();
    console.log('🎉 All done!');
  } catch (error) {
    console.error('❌ Error:', error);
    process.exit(1);
  } finally {
    await prisma.$disconnect();
  }
}

main();