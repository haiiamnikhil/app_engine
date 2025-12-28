import React, { useState, useEffect } from "react";
import {
  Activity,
  User,
  Server,
  Upload,
  Trash2,
  Key,
  Info,
  AlertTriangle,
  CheckCircle,
  XCircle,
} from "lucide-react";
import { Card } from "../ui/Card";
import { Button } from "../ui/Button";
import { useAuth } from "../../context/AuthContext";
import { activityLogService } from "../../services/activityLogService";
import type { ActivityLog } from "../../services/activityLogService";
import { useToast } from "../../context/ToastContext";

const ActivityLogView: React.FC = () => {
  const { user } = useAuth();
  const { error } = useToast();
  const [activities, setActivities] = useState<ActivityLog[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const fetchActivities = async () => {
      if (!user) return;

      setIsLoading(true);
      try {
        const data = await activityLogService.getUserActivities(user.id);
        setActivities(data);
      } catch (err) {
        console.error("Failed to fetch activity logs", err);
        error("Failed to load activity logs");
      } finally {
        setIsLoading(false);
      }
    };

    fetchActivities();
  }, [user]);

  const getIcon = (action: string, status: string) => {
    if (status === "error") return XCircle;
    if (status === "warning") return AlertTriangle;

    if (action.includes("Application")) return Server;
    if (action.includes("Version") || action.includes("Upload")) return Upload;
    if (action.includes("Profile")) return User;
    if (action.includes("Key")) return Key;
    if (action.includes("Delete")) return Trash2;

    return Activity;
  };

  const getIconColor = (status: string) => {
    switch (status) {
      case "success":
        return "text-green-500 bg-green-50 dark:bg-green-500/10";
      case "warning":
        return "text-yellow-500 bg-yellow-50 dark:bg-yellow-500/10";
      case "error":
        return "text-red-500 bg-red-50 dark:bg-red-500/10";
      default:
        return "text-indigo-500 bg-indigo-50 dark:bg-indigo-500/10";
    }
  };

  return (
    <div className="h-[calc(100vh-8rem)] flex flex-col space-y-6 animate-enter">
      <div className="flex justify-between items-end">
        <div>
          <h1 className="text-3xl font-bold text-gray-900 dark:text-white tracking-tight">
            Activity Log
          </h1>
          <p className="mt-2 text-base text-gray-500 dark:text-gray-400">
            Track recent actions and events in your account.
          </p>
        </div>
        <Button variant="secondary" icon={<Activity className="h-4 w-4" />}>
          Export Log
        </Button>
      </div>

      <Card className="flex-1 overflow-hidden flex flex-col">
        <div className="p-6 border-b border-gray-200/50 dark:border-white/5 bg-gray-50/30 dark:bg-white/[0.02]">
          <h2 className="text-lg font-bold text-gray-900 dark:text-white">
            Recent Activity
          </h2>
        </div>
        <div className="flex-1 overflow-y-auto p-6 custom-scrollbar">
          {isLoading ? (
            <div className="space-y-4">
              {[1, 2, 3, 4, 5].map((i) => (
                <div
                  key={i}
                  className="flex items-center space-x-4 animate-pulse"
                >
                  <div className="h-10 w-10 rounded-full bg-gray-200 dark:bg-white/10" />
                  <div className="flex-1 space-y-2">
                    <div className="h-4 w-1/4 bg-gray-200 dark:bg-white/10 rounded" />
                    <div className="h-3 w-1/2 bg-gray-200 dark:bg-white/10 rounded" />
                  </div>
                </div>
              ))}
            </div>
          ) : activities.length === 0 ? (
            <div className="flex flex-col items-center justify-center h-full text-center p-8">
              <div className="p-4 bg-gray-50 dark:bg-white/5 rounded-full mb-4">
                <Activity className="h-8 w-8 text-gray-400" />
              </div>
              <p className="text-lg font-medium text-gray-900 dark:text-white">
                No activity yet
              </p>
              <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">
                Your actions will appear here.
              </p>
            </div>
          ) : (
            <div className="relative space-y-8 before:absolute before:inset-0 before:ml-5 before:-translate-x-px md:before:mx-auto md:before:translate-x-0 before:h-full before:w-0.5 before:bg-gradient-to-b before:from-transparent before:via-gray-200 before:dark:via-white/10 before:to-transparent">
              {activities.map((activity) => {
                const Icon = getIcon(activity.action, activity.status);
                return (
                  <div
                    key={activity.id}
                    className="relative flex items-center justify-between md:justify-normal md:odd:flex-row-reverse group is-active"
                  >
                    <div className="flex items-center justify-center w-10 h-10 rounded-full border border-white dark:border-[#1a1d2d] shadow shrink-0 md:order-1 md:group-odd:-translate-x-1/2 md:group-even:translate-x-1/2 z-10 bg-white dark:bg-[#1a1d2d]">
                      <div
                        className={`p-1.5 rounded-full ${getIconColor(
                          activity.status
                        )}`}
                      >
                        <Icon className="w-4 h-4" />
                      </div>
                    </div>

                    <div className="w-[calc(100%-4rem)] md:w-[calc(50%-2.5rem)] p-4 rounded-2xl border border-gray-100 dark:border-white/5 bg-white dark:bg-white/5 shadow-sm hover:shadow-md transition-shadow">
                      <div className="flex items-center justify-between space-x-2 mb-1">
                        <div className="font-bold text-gray-900 dark:text-white">
                          {activity.action}
                        </div>
                        <time className="font-mono text-xs text-gray-500 dark:text-gray-400">
                          {new Date(activity.created_at).toLocaleString()}
                        </time>
                      </div>
                      <div className="text-gray-500 dark:text-gray-400 text-sm">
                        {activity.details}
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </Card>
    </div>
  );
};

export default ActivityLogView;
