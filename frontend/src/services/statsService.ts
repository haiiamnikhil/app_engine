import { apiClient } from '@utils/api';
import { STATS_ENDPOINTS } from '@constants/api.constants';
import type { UserStats } from '../types/stats.types';

export const statsService = {
  getUserStats: async (userId: number): Promise<UserStats> => {
    return apiClient.get<UserStats>(STATS_ENDPOINTS.USER_STATS(userId));
  }
};
