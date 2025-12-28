import { apiClient } from '@utils/api';
import { APP_ENDPOINTS } from '@constants/api.constants';
import type { Application, PaginatedResponse } from '../types/application.types';

export const appService = {
  getApplications: async (
    userId: string, 
    email: string, 
    page: number = 1, 
    size: number = 5
  ): Promise<PaginatedResponse<Application>> => {
    try {
      const url = `${APP_ENDPOINTS.APPLICATIONS}?user_email=${email}&user_id=${userId}&page=${page}&size=${size}`;
      return await apiClient.get<PaginatedResponse<Application>>(url);
    } catch (error: unknown) {
      console.error('Error fetching applications:', error);
      return { items: [], total: 0, page: 1, size: 5, pages: 0 };
    }
  },

  getMarketplaceApplications: async (
    page: number = 1, 
    size: number = 20
  ): Promise<PaginatedResponse<Application>> => {
    try {
      // Call endpoint without user_id to get all apps
      const url = `${APP_ENDPOINTS.APPLICATIONS}?page=${page}&size=${size}`;
      return await apiClient.get<PaginatedResponse<Application>>(url);
    } catch (error: unknown) {
      console.error('Error fetching marketplace applications:', error);
      return { items: [], total: 0, page: 1, size: 20, pages: 0 };
    }
  },

  getApplicationByName: async (name: string): Promise<Application> => {
    const response = await apiClient.get<Application>(`${APP_ENDPOINTS.APPLICATIONS}/lookup/${name}`);
    return response;
  },

  getApplicationById: async (id: string): Promise<Application> => {
    const response = await apiClient.get<Application>(APP_ENDPOINTS.APPLICATION_BY_ID(id));
    return response;
  },

  createApplication: async (data: Record<string, unknown>): Promise<Application> => {
    console.log(data);
    return apiClient.post<Application>(APP_ENDPOINTS.APPLICATIONS, data);
  },

  deleteApplication: async (id: string): Promise<void> => {
    return apiClient.delete<void>(APP_ENDPOINTS.APPLICATION_BY_ID(id));
  },

  shareApplication: async (id: string, email: string): Promise<{ message: string }> => {
    return apiClient.post<{ message: string }>(APP_ENDPOINTS.SHARE_APPLICATION(id), { email });
  },

  getApplicationStats: async (appId: number): Promise<{ unique_users: number; repeating_users: number; total_accesses: number }> => {
    return apiClient.get(APP_ENDPOINTS.APP_STATS(appId));
  }
};
