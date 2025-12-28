import { apiClient } from '@utils/api';
import { AUTH_ENDPOINTS } from '@constants/api.constants';
import type { LoginCredentials, RegisterData, AuthResponse, User } from '../types/auth.types';

export const authService = {
  login: async (credentials: LoginCredentials): Promise<AuthResponse> => {
    return apiClient.post<AuthResponse>(AUTH_ENDPOINTS.LOGIN, credentials, false);
  },

  register: async (userData: RegisterData): Promise<{ message: string }> => {
    return apiClient.post<{ message: string }>(AUTH_ENDPOINTS.REGISTER, userData, false);
  },

  updateProfile: async (data: Record<string, unknown>): Promise<User> => {
    return apiClient.put<User>(AUTH_ENDPOINTS.UPDATE_USER, data, true);
  },

  getProfile: async (): Promise<User> => {
    return apiClient.get<User>(AUTH_ENDPOINTS.GET_USER, true);
  }
};
