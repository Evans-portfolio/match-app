import { Server as HTTPServer } from 'http';
import { Server as SocketIOServer, Socket } from 'socket.io';
import { verifyToken } from '../utils/jwt.utils';
import chatService from './chat.service';
import config from '../config';

interface AuthenticatedSocket extends Socket {
  userId?: string;
  userEmail?: string;
}

class SocketService {
  private io: SocketIOServer | null = null;
  private userSockets: Map<string, Set<string>> = new Map(); // userId -> Set<socketId>

  /**
   * Initialize Socket.IO server
   */
  setupSocketIO(httpServer: HTTPServer): SocketIOServer {
    console.log('🔧 Setting up Socket.IO server...');
    
    this.io = new SocketIOServer(httpServer, {
      cors: {
        origin: config.socket.corsOrigin,
        methods: ['GET', 'POST'],
        credentials: true,
      },
      path: config.socket.path,
      transports: ['websocket', 'polling'],
      allowEIO3: true,
      pingTimeout: 60000,
      pingInterval: 25000,
    });

    console.log('✅ Socket.IO server created');

    // Get the default namespace explicitly
    const mainNamespace = this.io.of('/');

    // Authentication middleware
    mainNamespace.use(async (socket: AuthenticatedSocket, next) => {
      try {
        const token = socket.handshake.auth.token;

        if (!token) {
          return next(new Error('Authentication token required'));
        }

        const decoded = await verifyToken(token);
        socket.userId = decoded.userId;
        socket.userEmail = decoded.email;

        next();
      } catch (error) {
        console.error('Socket authentication failed:', error);
        next(new Error('Authentication failed'));
      }
    });

    // Connection handler on the main namespace
    mainNamespace.on('connection', (socket: AuthenticatedSocket) => {
      const userId = socket.userId!;

      // Store user's socket ID in a Set to support multiple sessions
      if (!this.userSockets.has(userId)) {
        this.userSockets.set(userId, new Set());
      }
      this.userSockets.get(userId)!.add(socket.id);

      // Emit online status to user's connections
      this.broadcastOnlineStatus(userId, true);

      // Join user to their personal room
      socket.join(`user:${userId}`);

      /**
       * Event: join_chat
       * User joins a chat room to receive real-time messages
       */
      socket.on('join_chat', async (chatId: string) => {
        try {
          // Verify user is participant of this chat
          await chatService.getChatDetails(chatId, userId);
          socket.join(`chat:${chatId}`);
          
          socket.emit('joined_chat', { chatId });
        } catch (error) {
          console.error(`❌ Failed to join chat ${chatId}:`, error);
          socket.emit('error', { message: 'Failed to join chat' });
        }
      });

      /**
       * Event: send_message
       * User sends a message via WebSocket
       */
      socket.on('send_message', async (data: { chatId: string; content: string }) => {
        try {
          const { chatId, content } = data;

          if (!content || content.trim().length === 0) {
            socket.emit('error', { message: 'Message content is required' });
            return;
          }

          // Send message via service
          const message = await chatService.sendMessage(chatId, userId, content.trim());

          // Get other participant
          const otherUserId = await chatService.getOtherParticipant(chatId, userId);

          const messageData = {
            chatId,
            messageId: message.id,
            senderId: userId,
            content: content.trim(),
            createdAt: message.createdAt,
          };

          // Broadcast to chat room (all users currently in this chat)
          this.io!.to(`chat:${chatId}`).emit('new_message', messageData);

          // Send to other user's personal room only (sender already gets it from chat room)
          // If other user is in chat, they'll get from chat room; if not, they get from personal room
          this.io!.to(`user:${otherUserId}`).emit('new_message', messageData);

          // Send notification to other user
          this.io!.to(`user:${otherUserId}`).emit('new_message_notification', {
            chatId,
            messageId: message.id,
            senderId: userId,
          });
        } catch (error) {
          socket.emit('error', { message: 'Failed to send message' });
        }
      });

      /**
       * Event: typing_start
       * User starts typing in a chat
       */
      socket.on('typing_start', async (chatId: string) => {
        try {
          const otherUserId = await chatService.getOtherParticipant(chatId, userId);

          // Emit to other user only
          this.io!.to(`user:${otherUserId}`).emit('user_typing', {
            chatId,
            userId,
          });
        } catch (error) {
          // Silently fail
        }
      });

      /**
       * Event: typing_stop
       * User stops typing in a chat
       */
      socket.on('typing_stop', async (chatId: string) => {
        try {
          const otherUserId = await chatService.getOtherParticipant(chatId, userId);

          // Emit to other user only
          this.io!.to(`user:${otherUserId}`).emit('user_stopped_typing', {
            chatId,
            userId,
          });
        } catch (error) {
          // Silently fail
        }
      });

      /**
       * Event: disconnect
       * User disconnects
       */
      socket.on('disconnect', () => {
        console.log(`🔌 [Backend] User disconnecting: userId=${userId}, socketId=${socket.id}`);

        // Remove this socket from user's sessions
        const sockets = this.userSockets.get(userId);
        if (sockets) {
          sockets.delete(socket.id);
          console.log(`👥 [Backend] User ${userId} now has ${sockets.size} active socket(s)`);
          
          // If no more active sessions, remove user and broadcast offline
          if (sockets.size === 0) {
            this.userSockets.delete(userId);
            console.log(`📴 [Backend] User ${userId} is now OFFLINE`);
            this.broadcastOnlineStatus(userId, false);
          }
        }
      });
    });

    console.log('🔌 Socket.IO server initialized');
    return this.io;
  }

  /**
   * Emit event to a specific user (all their active sockets)
   */
  emitToUser(userId: string, event: string, data?: any): void {
    if (this.io) {
      this.io.to(`user:${userId}`).emit(event, data);
    }
  }

  /**
   * Broadcast online/offline status to user's connections
   * (Bonus feature)
   */
  private async broadcastOnlineStatus(userId: string, isOnline: boolean): Promise<void> {
    // This would require getting user's connections and emitting to them
    // Implementing as a basic version
    if (this.io) {
      this.io.emit('user_status_changed', {
        userId,
        isOnline,
      });
    }
  }

  /**
   * Check if user is online
   */
  isUserOnline(userId: string): boolean {
    const sockets = this.userSockets.get(userId);
    return sockets ? sockets.size > 0 : false;
  }

  /**
   * Get Socket.IO instance
   */
  getIO(): SocketIOServer | null {
    return this.io;
  }
}

export default new SocketService();
