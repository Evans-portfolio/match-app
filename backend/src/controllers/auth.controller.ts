import { Request, Response, NextFunction } from 'express';
import authService from '../services/auth.service';
import { RegisterDTO, LoginDTO } from '../types';

export class AuthController {
  /**
   * POST /api/auth/register
   * Register a new user
   */
  async register(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const data: RegisterDTO = req.body;

      // Basic validation
      if (!data.email || !data.password) {
        res.status(400).json({ error: 'Email and password are required' });
        return;
      }

      if (data.password.length < 6) {
        res.status(400).json({ error: 'Password must be at least 6 characters long' });
        return;
      }

      const result = await authService.register(data);

      res.status(201).json({
        message: 'User registered successfully',
        token: result.token,
        userId: result.userId,
      });
    } catch (error) {
      if (error instanceof Error && error.message.includes('already exists')) {
        res.status(409).json({ error: error.message });
        return;
      }
      next(error);
    }
  }

  /**
   * POST /api/auth/login
   * Login user
   */
  async login(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const data: LoginDTO = req.body;

      // Basic validation
      if (!data.email || !data.password) {
        res.status(400).json({ error: 'Email and password are required' });
        return;
      }

      const result = await authService.login(data);

      res.status(200).json({
        message: 'Login successful',
        token: result.token,
        userId: result.userId,
      });
    } catch (error) {
      if (error instanceof Error && error.message.includes('Invalid')) {
        res.status(401).json({ error: error.message });
        return;
      }
      next(error);
    }
  }

  /**
   * POST /api/auth/logout
   * Logout user (client-side)
   */
  async logout(_req: Request, res: Response): Promise<void> {
    // JWT logout is handled on the client side by removing the token
    res.status(200).json({ message: 'Logout successful' });
  }
  /**
   * POST /api/auth/forgot-password
   * Request password reset
   */
  async forgotPassword(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const { email } = req.body;

      if (!email) {
        res.status(400).json({ error: 'Email is required' });
        return;
      }

      const result = await authService.requestPasswordReset(email);

      // In production, you would send an email here instead of returning the token
      // For development/testing, we return it
      res.status(200).json({
        message: 'If a user with this email exists, a reset link has been generated.',
        // Remove this in production - only for development
        resetToken: result.resetToken,
      });
    } catch (error) {
      next(error);
    }
  }

  /**
   * POST /api/auth/reset-password
   * Reset password using token
   */
  async resetPassword(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const { token, newPassword } = req.body;

      if (!token || !newPassword) {
        res.status(400).json({ error: 'Token and new password are required' });
        return;
      }

      if (newPassword.length < 6) {
        res.status(400).json({ error: 'Password must be at least 6 characters long' });
        return;
      }

      await authService.resetPassword(token, newPassword);

      res.status(200).json({
        message: 'Password reset successful. You can now login with your new password.',
      });
    } catch (error) {
      if (error instanceof Error && error.message.includes('Invalid or expired')) {
        res.status(400).json({ error: error.message });
        return;
      }
      next(error);
    }
  }

  /**
   * GET /api/auth/verify-reset-token/:token
   * Verify if reset token is valid
   */
  async verifyResetToken(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const { token } = req.params;

      if (!token) {
        res.status(400).json({ error: 'Token is required' });
        return;
      }

      const result = await authService.verifyResetToken(token);

      if (!result.valid) {
        res.status(400).json({ 
          valid: false, 
          error: 'Invalid or expired reset token' 
        });
        return;
      }

      res.status(200).json({
        valid: true,
        email: result.email,
      });
    } catch (error) {
      next(error);
    }
  }
}

export default new AuthController();