import { useState, useEffect } from 'react';
import type { ReactNode } from 'react';
import { authService } from '../services/auth.service';
import { AuthContext, type AuthContextType } from './authContext.types';
import type { AuthResponse } from '../types';

interface AuthProviderProps {
  children: ReactNode;
}

export function AuthProvider({ children }: AuthProviderProps) {
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [userId, setUserId] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // Check if user is authenticated on mount
    const token = authService.getToken();
    const storedUserId = authService.getUserId();
    
    if (token && storedUserId) {
      setIsAuthenticated(true);
      setUserId(storedUserId);
    }
    
    setLoading(false);
  }, []);

  const login = async (email: string, password: string) => {
    const response: AuthResponse = await authService.login({ email, password });
    authService.saveAuth(response.token, response.userId);
    setIsAuthenticated(true);
    setUserId(response.userId);
  };

  const register = async (email: string, password: string) => {
    const response: AuthResponse = await authService.register({ email, password });
    authService.saveAuth(response.token, response.userId);
    setIsAuthenticated(true);
    setUserId(response.userId);
  };

  const logout = () => {
    authService.logout();
    setIsAuthenticated(false);
    setUserId(null);
    // Force page reload to clear all state and caches
    window.location.href = '/login';
  };

  const value: AuthContextType = {
    isAuthenticated,
    userId,
    login,
    register,
    logout,
    loading,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}
