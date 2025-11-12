import { createContext } from 'react';

// Auth Context Type
export interface AuthContextType {
  isAuthenticated: boolean;
  userId: string | null;
  login: (email: string, password: string) => Promise<void>;
  register: (email: string, password: string) => Promise<void>;
  logout: () => void;
  loading: boolean;
}

// Create Context
export const AuthContext = createContext<AuthContextType | undefined>(undefined);
