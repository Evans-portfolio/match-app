import { Router } from 'express';
import authRoutes from './auth.routes';
import userRoutes from './user.routes';
import recommendationRoutes from './recommendation.routes';
import connectionRoutes from './connection.routes';
import chatRoutes from './chat.routes';
import prisma from '../config/db';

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

export default router;