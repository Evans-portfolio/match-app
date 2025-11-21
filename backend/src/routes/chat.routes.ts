import { Router } from 'express';
import chatController from '../controllers/chat.controller';
import { authenticateToken } from '../middleware/auth.middleware';
import { sendMessageValidation, paginationValidation, uuidParamValidation } from '../middleware/validation.middleware';
import { messageLimiter } from '../middleware/rateLimiter.middleware';

const router = Router();

// All routes require authentication
router.use(authenticateToken);

/**
 * GET /api/chats/unread/count
 * Get total unread message count
 * Must be before '/' route to avoid conflict
 */
router.get('/unread/count', chatController.getUnreadCount.bind(chatController));

/**
 * GET /api/chats
 * Get all chats for the current user
 */
router.get('/', chatController.getChats.bind(chatController));

/**
 * GET /api/chats/with/:userId
 * Get or create a chat with another user
 * Note: :userId is the other user's ID, not chatId
 */
router.get('/with/:userId', uuidParamValidation('userId'), chatController.getOrCreateChat.bind(chatController));

/**
 * GET /api/chats/:chatId/messages
 * Get messages from a chat with pagination
 * Query params: ?page=1&limit=20
 */
router.get('/:chatId/messages', uuidParamValidation('chatId'), paginationValidation, chatController.getMessages.bind(chatController));

/**
 * GET /api/chats/:chatId/details
 * Get chat details (participants, last message time)
 */
router.get('/:chatId/details', uuidParamValidation('chatId'), chatController.getChatDetails.bind(chatController));

/**
 * POST /api/chats/:chatId/messages
 * Send a message in a chat
 * Body: { content: string }
 */
router.post('/:chatId/messages', messageLimiter, uuidParamValidation('chatId'), sendMessageValidation, chatController.sendMessage.bind(chatController));

/**
 * PUT /api/chats/:chatId/read
 * Mark all messages in a chat as read
 */
router.put('/:chatId/read', uuidParamValidation('chatId'), chatController.markAsRead.bind(chatController));

export default router;