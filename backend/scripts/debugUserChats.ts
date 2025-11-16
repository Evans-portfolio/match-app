import prisma from '../src/config/db';

/**
 * Debug script to check user's connections and chats
 */
async function debugUserChats() {
  const userEmail = 'test@test.com';

  console.log(`🔍 Debugging chats for ${userEmail}\n`);

  // Find user
  const user = await prisma.user.findUnique({
    where: { email: userEmail },
    select: { id: true, email: true },
  });

  if (!user) {
    console.log('❌ User not found');
    return;
  }

  console.log(`✅ User found: ${user.id}\n`);

  // Get user's connections
  console.log('📊 CONNECTIONS:');
  const connections = await prisma.connection.findMany({
    where: {
      OR: [
        { requesterId: user.id, status: 'ACCEPTED' },
        { receiverId: user.id, status: 'ACCEPTED' },
      ],
    },
    include: {
      requester: {
        select: {
          email: true,
          profile: { select: { firstName: true, lastName: true } },
        },
      },
      receiver: {
        select: {
          email: true,
          profile: { select: { firstName: true, lastName: true } },
        },
      },
    },
  });

  console.log(`   Total connected: ${connections.length}`);
  connections.forEach((conn) => {
    const otherUser = conn.requesterId === user.id ? conn.receiver : conn.requester;
    const name = otherUser.profile
      ? `${otherUser.profile.firstName} ${otherUser.profile.lastName}`
      : otherUser.email;
    console.log(`   - ${name} (${otherUser.email})`);
  });

  // Get user's chats
  console.log('\n📊 CHATS:');
  const chats = await prisma.chat.findMany({
    where: {
      OR: [{ user1Id: user.id }, { user2Id: user.id }],
    },
    include: {
      user1: {
        select: {
          id: true,
          email: true,
          profile: { select: { firstName: true, lastName: true } },
        },
      },
      user2: {
        select: {
          id: true,
          email: true,
          profile: { select: { firstName: true, lastName: true } },
        },
      },
    },
  });

  console.log(`   Total chats: ${chats.length}`);
  for (const chat of chats) {
    const otherUser = chat.user1Id === user.id ? chat.user2 : chat.user1;
    const name = otherUser.profile
      ? `${otherUser.profile.firstName} ${otherUser.profile.lastName}`
      : otherUser.email;

    // Check if connected
    const isConnected = connections.some(
      (c) =>
        (c.requesterId === user.id && c.receiverId === otherUser.id) ||
        (c.receiverId === user.id && c.requesterId === otherUser.id)
    );

    // Count messages
    const messageCount = await prisma.message.count({
      where: { chatId: chat.id },
    });

    console.log(
      `   - ${name} (${otherUser.email}) - ${messageCount} messages - ${isConnected ? '✅ CONNECTED' : '❌ NOT CONNECTED'}`
    );
  }
}

debugUserChats()
  .catch((error) => {
    console.error('❌ Error:', error);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
