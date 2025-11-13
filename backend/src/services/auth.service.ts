import prisma from '../config/db';
import { hashPassword, comparePassword } from '../utils/bcrypt.utils';
import { generateToken, verifyToken, JwtPayload } from '../utils/jwt.utils';
import { RegisterDTO, LoginDTO } from '../types';

export class AuthService {
  /**
   * Register a new user
   */
  async register(data: RegisterDTO): Promise<{ token: string; userId: string }> {
    // Check if user already exists
    const existingUser = await prisma.user.findUnique({
      where: { email: data.email },
    });

    if (existingUser) {
      throw new Error('User with this email already exists');
    }

    // Hash password
    const hashedPassword = await hashPassword(data.password);

    // Generate a temporary unique username from email
    const tempUsername = data.email.split('@')[0] + '_' + Date.now().toString(36);

    // Create user with empty profile and bio
    const user = await prisma.user.create({
      data: {
        email: data.email,
        password: hashedPassword,
        profile: {
          create: {
            firstName: '',
            lastName: '',
            username: tempUsername,
          },
        },
        bio: {
          create: {
            interests: [],
            hobbies: [],
            musicGenres: [],
            foodPreferences: [],
            travelStyle: null,
            lookingForInterests: [],
            lookingForHobbies: [],
            lookingForMusicGenres: [],
            lookingForFoodPreferences: [],
            lookingForTravelStyle: null,
            maxDistance: null,
            isCompleted: false,
          },
        },
      },
    });

    // Generate JWT token
    const token = generateToken(user.id, user.email);

    return {
      token,
      userId: user.id,
    };
  }

  /**
   * Login user
   */
  async login(data: LoginDTO): Promise<{ token: string; userId: string }> {
    // Find user
    const user = await prisma.user.findUnique({
      where: { email: data.email },
    });

    if (!user) {
      throw new Error('Invalid email or password');
    }

    // Check password
    const isPasswordValid = await comparePassword(data.password, user.password);

    if (!isPasswordValid) {
      throw new Error('Invalid email or password');
    }

    // Generate JWT token
    const token = generateToken(user.id, user.email);

    return {
      token,
      userId: user.id,
    };
  }

  /**
   * Validate JWT token
   */
  validateToken(token: string): JwtPayload {
    return verifyToken(token);
  }

  /**
   * Get user by ID (for authenticated requests)
   */
  async getUserById(userId: string) {
    const user = await prisma.user.findUnique({
      where: { id: userId },
      select: {
        id: true,
        email: true,
        createdAt: true,
        updatedAt: true,
      },
    });

    if (!user) {
      throw new Error('User not found');
    }

    return user;
  }

  /**
   * Request password reset - generates token and stores it
   */
  async requestPasswordReset(email: string): Promise<{ message: string; resetToken: string }> {
    const user = await prisma.user.findUnique({
      where: { email },
    });

    if (!user) {
      // Don't reveal if user exists - security best practice
      throw new Error('If a user with this email exists, a reset link will be sent.');
    }

    // Generate a secure random token (48 bytes = 64 hex characters)
    const crypto = await import('crypto');
    const resetToken = crypto.randomBytes(48).toString('hex');

    // Token expires in 1 hour
    const resetTokenExpiry = new Date(Date.now() + 3600000);

    // Store token in database
    await prisma.user.update({
      where: { id: user.id },
      data: {
        resetToken,
        resetTokenExpiry,
      },
    });

    // In a real application, send this token via email
    // For now, we'll return it (you can implement email later)
    return {
      message: 'Password reset token generated',
      resetToken,
    };
  }

  /**
   * Reset password using token
   */
  async resetPassword(token: string, newPassword: string): Promise<{ message: string }> {
    // Find user by reset token
    const user = await prisma.user.findUnique({
      where: { resetToken: token },
    });

    if (!user || !user.resetTokenExpiry) {
      throw new Error('Invalid or expired reset token');
    }

    // Check if token has expired
    if (user.resetTokenExpiry < new Date()) {
      throw new Error('Reset token has expired');
    }

    // Hash new password
    const hashedPassword = await hashPassword(newPassword);

    // Update password and clear reset token
    await prisma.user.update({
      where: { id: user.id },
      data: {
        password: hashedPassword,
        resetToken: null,
        resetTokenExpiry: null,
      },
    });

    return {
      message: 'Password reset successful',
    };
  }

  /**
   * Verify reset token is valid
   */
  async verifyResetToken(token: string): Promise<{ valid: boolean; email?: string }> {
    const user = await prisma.user.findUnique({
      where: { resetToken: token },
      select: {
        email: true,
        resetTokenExpiry: true,
      },
    });

    if (!user || !user.resetTokenExpiry) {
      return { valid: false };
    }

    if (user.resetTokenExpiry < new Date()) {
      return { valid: false };
    }

    return { valid: true, email: user.email };
  }
}

export default new AuthService();
