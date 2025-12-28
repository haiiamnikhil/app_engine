import { apiClient } from '@utils/api';
import { NOTIFICATION_ENDPOINTS } from '@constants/api.constants';
import type { Notification } from '../types/notification.types';

export const notificationService = {
  getNotifications: async (userId: number): Promise<Notification[]> => {
    const url = `${NOTIFICATION_ENDPOINTS.NOTIFICATIONS}?user_id=${userId}`;
    return apiClient.get<Notification[]>(url);
  },

  createNotification: async (userId: number, type: string, title: string, message: string): Promise<Notification> => {
    return apiClient.post<Notification>(NOTIFICATION_ENDPOINTS.NOTIFICATIONS, {
      user_id: userId,
      type,
      title,
      message
    });
  },

  markAsRead: async (notificationId: number): Promise<Notification> => {
    return apiClient.put<Notification>(NOTIFICATION_ENDPOINTS.NOTIFICATION_BY_ID(notificationId), {});
  },

  markAllRead: async (userId: number): Promise<void> => {
    return apiClient.post<void>(NOTIFICATION_ENDPOINTS.MARK_ALL_READ, { user_id: userId });
  },

  deleteNotification: async (notificationId: number): Promise<void> => {
    return apiClient.delete<void>(NOTIFICATION_ENDPOINTS.NOTIFICATION_BY_ID(notificationId));
  }
};
