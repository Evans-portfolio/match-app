import api from './api';
import type { LoginRequest, RegisterRequest, AuthResponse } from '../types';

/**
 * Authentication service
 */

export const authService = {
  /**
   * Login user
   */
  async login(data: LoginRequest): Promise<AuthResponse> {
    const response = await api.post<AuthResponse>('/auth/login', data);
    return response.data;
  },

  /**
   * Register new user
   */
  async register(data: RegisterRequest): Promise<AuthResponse> {
    const response = await api.post<AuthResponse>('/auth/register', data);
    return response.data;
  },

  /**
   * Logout user (client-side)
   */
  logout(): void {
    localStorage.removeItem('token');
    localStorage.removeItem('userId');
  },

  /**
   * Check if user is authenticated
   */
  isAuthenticated(): boolean {
    return !!localStorage.getItem('token');
  },

  /**
   * Get stored token
   */
  getToken(): string | null {
    return localStorage.getItem('token');
  },

  /**
   * Get stored user ID
   */
  getUserId(): string | null {
    return localStorage.getItem('userId');
  },

  /**
   * Save auth data to localStorage
   */
  saveAuth(token: string, userId: string): void {
    localStorage.setItem('token', token);
    localStorage.setItem('userId', userId);
  },/**
   * Request password reset
   */
  async forgotPassword(email: string): Promise<{ message: string; resetToken?: string }> {
    const response = await api.post<{ message: string; resetToken?: string }>(
      '/auth/forgot-password',
      { email }
    );
    return response.data;
  },

  /**
   * Reset password using token
   */
  async resetPassword(token: string, newPassword: string): Promise<{ message: string }> {
    const response = await api.post<{ message: string }>(
      '/auth/reset-password',
      { token, newPassword }
    );
    return response.data;
  },

  /**
   * Verify reset token
   */
  async verifyResetToken(token: string): Promise<{ valid: boolean; email?: string; error?: string }> {
    const response = await api.get<{ valid: boolean; email?: string; error?: string }>(
      `/auth/verify-reset-token/${token}`
    );
    return response.data;
  },
};

export default authService;
