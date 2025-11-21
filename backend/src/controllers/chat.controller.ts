import { Request, Response, NextFunction } from 'express';
import chatService from '../services/chat.service';
import socketService from '../services/socket.service';

export class ChatController {
  /**
   * GET /api/chats
   * Get all chats for the current user
   */
  async getChats(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const userId = req.userId!;

      const chatIds = await chatService.getChatsByUserId(userId);

      res.status(200).json({
        chats: chatIds,
        count: chatIds.length,
      });
    } catch (error) {
      next(error);
    }
  }

  /**
   * GET /api/chats/with/:userId
   * Get or create a chat with another user
   */
  async getOrCreateChat(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const userId = req.userId!;
      const { userId: otherUserId } = req.params;

      const chatId = await chatService.getOrCreateChat(userId, otherUserId);

      res.status(200).json({
        chatId,
      });
    } catch (error) {
      if (error instanceof Error && error.message.includes('only chat with connected')) {
        res.status(403).json({ error: error.message });
        return;
      }
      next(error);
    }
  }

  /**
   * GET /api/chats/:chatId/messages
   * Get messages from a chat with pagination
   */
  async getMessages(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const userId = req.userId!;
      const { chatId } = req.params;
      const before = req.query.before as string | undefined;
      const limit = parseInt(req.query.limit as string) || 10;

      if (limit < 1) {
        res.status(400).json({ error: 'Limit must be at least 1' });
        return;
      }

      const messages = await chatService.getMessages(chatId, userId, limit, before);

      res.status(200).json({
        messages,
        count: messages.length,
        hasMore: messages.length === limit, // If we got full limit, there might be more
        cursor: messages.length > 0 ? messages[0].id : null, // First (oldest) message ID for next request
      });
    } catch (error) {
      if (error instanceof Error) {
        if (error.message === 'Chat not found') {
          res.status(404).json({ error: error.message });
          return;
        }
        if (error.message.includes('not a participant')) {
          res.status(403).json({ error: error.message });
          return;
        }
      }
      next(error);
    }
  }

  /**
   * POST /api/chats/:chatId/messages
   * Send a message in a chat
   */
  async sendMessage(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const userId = req.userId!;
      const { chatId } = req.params;
      const { content } = req.body;

      if (!content || typeof content !== 'string' || content.trim().length === 0) {
        res.status(400).json({ error: 'Message content is required' });
        return;
      }

      if (content.length > 5000) {
        res.status(400).json({ error: 'Message content too long (max 5000 characters)' });
        return;
      }

      const message = await chatService.sendMessage(chatId, userId, content.trim());

      res.status(201).json({
        message: 'Message sent successfully',
        messageId: message.id,
        createdAt: message.createdAt,
      });
    } catch (error) {
      if (error instanceof Error) {
        if (error.message === 'Chat not found') {
          res.status(404).json({ error: error.message });
          return;
        }
        if (error.message.includes('not a participant')) {
          res.status(403).json({ error: error.message });
          return;
        }
      }
      next(error);
    }
  }

  /**
   * PUT /api/chats/:chatId/read
   * Mark all messages in a chat as read
   */
  async markAsRead(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const userId = req.userId!;
      const { chatId } = req.params;

      const count = await chatService.markAsRead(chatId, userId);

      // Check if user still has unread messages in other chats
      const totalUnread = await chatService.getTotalUnreadCount(userId);

      // Emit socket event to user if they have no more unread messages
      if (totalUnread === 0) {
        socketService.emitToUser(userId, 'messages_read');
      }

      res.status(200).json({
        message: 'Messages marked as read',
        count,
        totalUnread,
      });
    } catch (error) {
      if (error instanceof Error) {
        if (error.message === 'Chat not found') {
          res.status(404).json({ error: error.message });
          return;
        }
        if (error.message.includes('not a participant')) {
          res.status(403).json({ error: error.message });
          return;
        }
      }
      next(error);
    }
  }

  /**
   * GET /api/chats/unread/count
   * Get total unread message count for current user
   */
  async getUnreadCount(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const userId = req.userId!;
      const count = await chatService.getTotalUnreadCount(userId);

      res.status(200).json({ count });
    } catch (error) {
      next(error);
    }
  }

  /**
   * GET /api/chats/:chatId/details
   * Get chat details
   */
  async getChatDetails(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const userId = req.userId!;
      const { chatId } = req.params;

      const details = await chatService.getChatDetails(chatId, userId);

      res.status(200).json(details);
    } catch (error) {
      if (error instanceof Error) {
        if (error.message === 'Chat not found') {
          res.status(404).json({ error: error.message });
          return;
        }
        if (error.message.includes('not a participant')) {
          res.status(403).json({ error: error.message });
          return;
        }
      }
      next(error);
    }
  }
}

export default new ChatController();