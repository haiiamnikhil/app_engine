/**
 * Authentication related types
 */

export interface LoginCredentials {
  username?: string;
  password?: string;
  [key: string]: unknown;
}

export interface RegisterData {
  username: string;
  email: string;
  password?: string;
  [key: string]: unknown;
}

export interface User {
  id: string;
  username: string;
  email: string;
  role: 'admin' | 'viewer' | 'developer';
  bio?: string;
  skills?: string[];
  created_at: string;
  updated_at?: string;
}

export interface AuthResponse {
  token: string;
  user: User;
}

export interface AuthState {
  user: User | null;
  token: string | null;
  isAuthenticated: boolean;
  isLoading: boolean;
}
