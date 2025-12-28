import { apiClient } from '@utils/api';
import { SETTINGS_ENDPOINTS } from '@constants/api.constants';
import type { ApiKey, CreateApiKeyData } from '../types/settings.types';
import type { NotificationPreference } from '../types/notification.types';

export const settingsService = {
  getApiKeys: async (userId: string): Promise<ApiKey[]> => {
    try {
      const url = `${SETTINGS_ENDPOINTS.API_KEYS}?user_id=${userId}`;
      return await apiClient.get<ApiKey[]>(url);
    } catch (error: unknown) {
      console.error('Error fetching API keys:', error);
      return [];
    }
  },

  createApiKey: async (data: CreateApiKeyData): Promise<ApiKey> => {
    return apiClient.post<ApiKey>(SETTINGS_ENDPOINTS.API_KEYS, data);
  },

  deleteApiKey: async (keyId: number): Promise<void> => {
    return apiClient.delete<void>(SETTINGS_ENDPOINTS.API_KEY_BY_ID(keyId));
  },

  getNotificationPreferences: async (userId: string): Promise<NotificationPreference> => {
    const url = `${SETTINGS_ENDPOINTS.NOTIFICATION_PREFERENCES}?user_id=${userId}`;
    return apiClient.get<NotificationPreference>(url);
  },

  updateNotificationPreferences: async (data: NotificationPreference & { user_id: string }): Promise<NotificationPreference> => {
    return apiClient.put<NotificationPreference>(SETTINGS_ENDPOINTS.NOTIFICATION_PREFERENCES, data);
  }
};
