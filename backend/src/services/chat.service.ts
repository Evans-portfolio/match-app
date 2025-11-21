import prisma from '../config/db';
import connectionService from './connection.service';
import { getFileUrl } from '../utils/file.utils';

export class ChatService {
  /**
   * Get or create a chat between two users
   * Only works if users are connected
   */
  async getOrCreateChat(user1Id: string, user2Id: string): Promise<string> {
    // Check if users are connected
    const areConnected = await connectionService.areConnected(user1Id, user2Id);
    if (!areConnected) {
      throw new Error('Can only chat with connected users');
    }

    // Find existing chat (in either direction)
    let chat = await prisma.chat.findFirst({
      where: {
        OR: [
          { user1Id, user2Id },
          { user1Id: user2Id, user2Id: user1Id },
        ],
      },
    });

    // Create chat if doesn't exist
    if (!chat) {
      chat = await prisma.chat.create({
        data: {
          user1Id,
          user2Id,
        },
      });
    }

    return chat.id;
  }

  /**
   * Get all chats for a user
   * Returns array of chat IDs sorted by lastMessageAt (most recent first)
   * Only returns chats where users are still connected
   */
  async getChatsByUserId(userId: string): Promise<string[]> {
    const chats = await prisma.chat.findMany({
      where: {
        OR: [{ user1Id: userId }, { user2Id: userId }],
      },
      orderBy: { lastMessageAt: 'desc' },
      select: { 
        id: true,
        user1Id: true,
        user2Id: true,
      },
    });

    // Filter to only include chats where users are still connected
    const connectedChats = [];
    for (const chat of chats) {
      const otherUserId = chat.user1Id === userId ? chat.user2Id : chat.user1Id;
      const areConnected = await connectionService.areConnected(userId, otherUserId);
      if (areConnected) {
        connectedChats.push(chat.id);
      }
    }

    return connectedChats;
  }

  /**
   * Send a message in a chat
   * Updates lastMessageAt timestamp
   */
  async sendMessage(chatId: string, senderId: string, content: string): Promise<{ id: string; createdAt: Date }> {
    // Verify sender is part of the chat
    const chat = await prisma.chat.findUnique({
      where: { id: chatId },
    });

    if (!chat) {
      throw new Error('Chat not found');
    }

    if (chat.user1Id !== senderId && chat.user2Id !== senderId) {
      throw new Error('You are not a participant of this chat');
    }

    // Verify users are still connected
    const otherUserId = chat.user1Id === senderId ? chat.user2Id : chat.user1Id;
    const areConnected = await connectionService.areConnected(senderId, otherUserId);
    if (!areConnected) {
      throw new Error('Chat is only possible between connected users');
    }

    // Create message
    const message = await prisma.message.create({
      data: {
        chatId,
        senderId,
        content,
      },
    });

    // Update chat's lastMessageAt
    await prisma.chat.update({
      where: { id: chatId },
      data: { lastMessageAt: new Date() },
    });

    return {
      id: message.id,
      createdAt: message.createdAt,
    };
  }

  /**
   * Get messages from a chat with pagination
   * Returns messages sorted by createdAt (oldest first)
   */
  async getMessages(
    chatId: string,
    userId: string,
    limit: number,
    before?: string
  ): Promise<{ id: string; senderId: string; content: string; isRead: boolean; createdAt: Date }[]> {
    // Verify user is part of the chat
    const chat = await prisma.chat.findUnique({
      where: { id: chatId },
    });

    if (!chat) {
      throw new Error('Chat not found');
    }

    if (chat.user1Id !== userId && chat.user2Id !== userId) {
      throw new Error('You are not a participant of this chat');
    }

    // Verify users are still connected
    const otherUserId = chat.user1Id === userId ? chat.user2Id : chat.user1Id;
    const areConnected = await connectionService.areConnected(userId, otherUserId);
    if (!areConnected) {
      throw new Error('Chat is only possible between connected users');
    }

    // Build where clause for cursor-based pagination
    const whereClause: any = { chatId };
    
    // If "before" cursor provided, get messages older than that message
    if (before) {
      const cursorMessage = await prisma.message.findUnique({
        where: { id: before },
        select: { createdAt: true },
      });
      
      if (cursorMessage) {
        whereClause.createdAt = { lt: cursorMessage.createdAt };
      }
    }
    
    // Get messages (newest first, then reverse for chronological order)
    const messages = await prisma.message.findMany({
      where: whereClause,
      orderBy: { createdAt: 'desc' }, // Get newest first
      take: limit,
      select: {
        id: true,
        senderId: true,
        content: true,
        isRead: true,
        createdAt: true,
      },
    });

    // Reverse to show in chronological order (oldest to newest)
    return messages.reverse();
  }

  /**
   * Mark all messages in a chat as read for the current user
   * Marks as read all messages where user is NOT the sender
   */
  async markAsRead(chatId: string, userId: string): Promise<number> {
    // Verify user is part of the chat
    const chat = await prisma.chat.findUnique({
      where: { id: chatId },
    });

    if (!chat) {
      throw new Error('Chat not found');
    }

    if (chat.user1Id !== userId && chat.user2Id !== userId) {
      throw new Error('You are not a participant of this chat');
    }

    // Mark messages as read (where user is NOT the sender)
    const result = await prisma.message.updateMany({
      where: {
        chatId,
        senderId: { not: userId },
        isRead: false,
      },
      data: { isRead: true },
    });

    return result.count;
  }

  /**
   * Check if user has unread messages in a chat
   */
  async hasUnreadMessages(chatId: string, userId: string): Promise<boolean> {
    const unreadCount = await prisma.message.count({
      where: {
        chatId,
        senderId: { not: userId },
        isRead: false,
      },
    });

    return unreadCount > 0;
  }

  /**
   * Get total number of unread messages for a user across all chats
   */
  async getTotalUnreadCount(userId: string): Promise<number> {
    // Get all user's chats
    const chats = await prisma.chat.findMany({
      where: {
        OR: [{ user1Id: userId }, { user2Id: userId }],
      },
      select: { id: true },
    });

    const chatIds = chats.map(c => c.id);

    // Count unread messages in all user's chats (where user is not the sender)
    const unreadCount = await prisma.message.count({
      where: {
        chatId: { in: chatIds },
        senderId: { not: userId },
        isRead: false,
      },
    });

    return unreadCount;
  }

  /**
   * Get the other participant's ID in a chat
   */
  async getOtherParticipant(chatId: string, userId: string): Promise<string> {
    const chat = await prisma.chat.findUnique({
      where: { id: chatId },
    });

    if (!chat) {
      throw new Error('Chat not found');
    }

    if (chat.user1Id !== userId && chat.user2Id !== userId) {
      throw new Error('You are not a participant of this chat');
    }

    return chat.user1Id === userId ? chat.user2Id : chat.user1Id;
  }

  /**
   * Get chat details (participants and last message time)
   */
  async getChatDetails(chatId: string, userId: string): Promise<{
    id: string;
    participants: Array<{
      id: string;
      profile: {
        username: string | null;
        firstName: string | null;
        lastName: string | null;
        profilePicture: string | null;
      } | null;
    }>;
    lastMessage: {
      id: string;
      senderId: string;
      content: string;
      readAt: Date | null;
      createdAt: Date;
    } | null;
    createdAt: Date;
    updatedAt: Date;
  }> {
    const chat = await prisma.chat.findUnique({
      where: { id: chatId },
      include: {
        user1: {
          select: {
            id: true,
            profile: {
              select: {
                username: true,
                firstName: true,
                lastName: true,
                profilePicture: true,
              },
            },
          },
        },
        user2: {
          select: {
            id: true,
            profile: {
              select: {
                username: true,
                firstName: true,
                lastName: true,
                profilePicture: true,
              },
            },
          },
        },
      },
    });

    if (!chat) {
      throw new Error('Chat not found');
    }

    if (chat.user1Id !== userId && chat.user2Id !== userId) {
      throw new Error('You are not a participant of this chat');
    }

    // Verify users are still connected
    const otherUserId = chat.user1Id === userId ? chat.user2Id : chat.user1Id;
    const areConnected = await connectionService.areConnected(userId, otherUserId);
    if (!areConnected) {
      throw new Error('Chat is only possible between connected users');
    }

    // Get last message
    const lastMessage = await prisma.message.findFirst({
      where: { chatId },
      orderBy: { createdAt: 'desc' },
      select: {
        id: true,
        senderId: true,
        content: true,
        isRead: true,
        createdAt: true,
      },
    });

    return {
      id: chat.id,
      participants: [
        {
          ...chat.user1,
          profile: chat.user1.profile ? {
            ...chat.user1.profile,
            profilePicture: chat.user1.profile.profilePicture 
              ? getFileUrl(chat.user1.profile.profilePicture)
              : null,
          } : null,
        },
        {
          ...chat.user2,
          profile: chat.user2.profile ? {
            ...chat.user2.profile,
            profilePicture: chat.user2.profile.profilePicture 
              ? getFileUrl(chat.user2.profile.profilePicture)
              : null,
          } : null,
        },
      ],
      lastMessage: lastMessage ? {
        ...lastMessage,
        readAt: lastMessage.isRead ? lastMessage.createdAt : null, // Convert isRead to readAt
      } : null,
      createdAt: chat.createdAt,
      updatedAt: chat.updatedAt,
    };
  }
}

export default new ChatService();
