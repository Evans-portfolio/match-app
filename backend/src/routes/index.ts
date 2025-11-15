import { Router } from 'express';
import authRoutes from './auth.routes';
import userRoutes from './user.routes';
import recommendationRoutes from './recommendation.routes';
import connectionRoutes from './connection.routes';
import chatRoutes from './chat.routes';
import prisma from '../config/db';
import socketService from '../services/socket.service';
import { authenticateToken } from '../middleware/auth.middleware';

const router = Router();

/**
 * API Routes
 * All routes are prefixed with /api in app.ts
 */

// Authentication routes
router.use('/auth', authRoutes);

// User routes
router.use('/users', userRoutes);

// Recommendation routes
router.use('/recommendations', recommendationRoutes);

// Connection routes
router.use('/connections', connectionRoutes);

// Chat routes
router.use('/chats', chatRoutes);

// Locations endpoint
router.get('/locations', async (_req, res) => {
  try {
    const locations = await prisma.location.findMany({
      orderBy: { name: 'asc' },
      select: {
        id: true,
        name: true,
        type: true,
        country: true,
      },
    });
    res.json(locations);
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch locations' });
  }
});

// Online status endpoint
router.get('/users/:userId/online', authenticateToken, (req, res) => {
  try {
    const { userId } = req.params;
    const isOnline = socketService.isUserOnline(userId);
    res.json({ isOnline });
  } catch (error) {
    res.status(500).json({ error: 'Failed to check online status' });
  }
});

export default router;