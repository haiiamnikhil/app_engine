const API_URL = import.meta.env.VITE_APP_ENGINE_API_URL || "http://localhost:5001";

export interface ActivityLog {
  id: string;
  user_id: string;
  action: string;
  details: string;
  ip_address?: string;
  status: "success" | "error" | "warning" | "info";
  created_at: string;
  updated_at: string;
}

export const activityLogService = {
  getUserActivities: async (userId: string): Promise<ActivityLog[]> => {
    const response = await fetch(`${API_URL}/activity-logs/${userId}`);
    if (!response.ok) {
      throw new Error("Failed to fetch activity logs");
    }
    return response.json();
  },
};
