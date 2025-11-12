import { Router } from 'express';
import authController from '../controllers/auth.controller';
import { registerValidation, loginValidation } from '../middleware/validation.middleware';
import { authLimiter, registerLimiter } from '../middleware/rateLimiter.middleware';

const router = Router();

/**
 * POST /api/auth/register
 * Register a new user
 */
router.post(
  '/register',
  registerLimiter,
  registerValidation,
  authController.register.bind(authController)
);

/**
 * POST /api/auth/login
 * Login user
 */
router.post(
  '/login',
  authLimiter,
  loginValidation,
  authController.login.bind(authController)
);

/**
 * POST /api/auth/logout
 * Logout user (client-side)
 */
router.post('/logout', authController.logout.bind(authController));

/**
 * POST /api/auth/forgot-password
 * Request password reset
 */
router.post('/forgot-password', authController.forgotPassword.bind(authController));

/**
 * POST /api/auth/reset-password
 * Reset password using token
 */
router.post('/reset-password', authController.resetPassword.bind(authController));

/**
 * GET /api/auth/verify-reset-token/:token
 * Verify if reset token is valid
 */
router.get('/verify-reset-token/:token', authController.verifyResetToken.bind(authController));

export default router;