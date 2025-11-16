import prisma from '../src/config/db';

/**
 * Cleanup orphaned chats - chats where users are not connected
 * This removes chats that were created before connection validation was implemented
 */
async function cleanupOrphanedChats() {
  console.log('🧹 Starting cleanup of orphaned chats...\n');

  // Get all chats
  const allChats = await prisma.chat.findMany({
    select: {
      id: true,
      user1Id: true,
      user2Id: true,
    },
  });

  console.log(`📊 Found ${allChats.length} total chats in database`);

  let deletedCount = 0;
  let keptCount = 0;

  // Check each chat
  for (const chat of allChats) {
    // Check if users are connected
    const connection = await prisma.connection.findFirst({
      where: {
        OR: [
          {
            requesterId: chat.user1Id,
            receiverId: chat.user2Id,
            status: 'ACCEPTED',
          },
          {
            requesterId: chat.user2Id,
            receiverId: chat.user1Id,
            status: 'ACCEPTED',
          },
        ],
      },
    });

    if (!connection) {
      // Users are not connected - delete this chat
      console.log(`🗑️  Deleting chat ${chat.id} (users not connected)`);
      
      // Delete all messages in this chat first
      await prisma.message.deleteMany({
        where: { chatId: chat.id },
      });

      // Delete the chat
      await prisma.chat.delete({
        where: { id: chat.id },
      });

      deletedCount++;
    } else {
      keptCount++;
    }
  }

  console.log('\n✅ Cleanup complete!');
  console.log(`📊 Statistics:`);
  console.log(`   - Chats deleted: ${deletedCount}`);
  console.log(`   - Chats kept: ${keptCount}`);
}

cleanupOrphanedChats()
  .catch((error) => {
    console.error('❌ Error during cleanup:', error);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
