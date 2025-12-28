import React, { useEffect, useState } from "react";
import { Users, Repeat, MousePointer, TrendingUp } from "lucide-react";
import { appService } from "../../services/appService";
import { Loader } from "../ui/Loader";
import { Card } from "../ui/Card";

interface ApplicationStatsProps {
  applicationId: number;
}

interface StatsData {
  unique_users: number;
  repeating_users: number;
  total_accesses: number;
}

const ApplicationStats: React.FC<ApplicationStatsProps> = ({
  applicationId,
}) => {
  const [stats, setStats] = useState<StatsData | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const fetchStats = async () => {
      setIsLoading(true);
      try {
        const data = await appService.getApplicationStats(applicationId);
        setStats(data);
      } catch (err) {
        console.error("Failed to fetch stats:", err);
        setError("Failed to load analytics data");
      } finally {
        setIsLoading(false);
      }
    };

    if (applicationId) {
      fetchStats();
    }
  }, [applicationId]);

  if (isLoading) {
    return (
      <div className="flex justify-center items-center h-64">
        <Loader size="lg" />
      </div>
    );
  }

  if (error) {
    return (
      <div className="text-center py-12 text-red-500 bg-red-50 dark:bg-red-500/10 rounded-xl">
        {error}
      </div>
    );
  }

  if (!stats) return null;

  const cards = [
    {
      label: "Unique Users",
      value: stats.unique_users,
      icon: Users,
      color: "text-blue-500",
      bg: "bg-blue-50 dark:bg-blue-500/10",
    },
    {
      label: "Repeating Users",
      value: stats.repeating_users,
      icon: Repeat,
      color: "text-purple-500",
      bg: "bg-purple-50 dark:bg-purple-500/10",
    },
    {
      label: "Total Accesses",
      value: stats.total_accesses,
      icon: MousePointer,
      color: "text-emerald-500",
      bg: "bg-emerald-50 dark:bg-emerald-500/10",
    },
  ];

  return (
    <div className="space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-500">
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {cards.map((card) => {
          const Icon = card.icon;
          return (
            <div
              key={card.label}
              className="p-4 rounded-xl border border-gray-200 dark:border-white/5 bg-white dark:bg-white/[0.02] hover:shadow-lg transition-all duration-300"
            >
              <div className="flex items-center justify-between mb-4">
                <div className={`p-2 rounded-lg ${card.bg}`}>
                  <Icon className={`h-5 w-5 ${card.color}`} />
                </div>
                {card.label === "Total Accesses" && (
                  <span className="text-xs font-medium text-emerald-500 bg-emerald-50 dark:bg-emerald-500/10 px-2 py-1 rounded-full flex items-center">
                    <TrendingUp className="h-3 w-3 mr-1" />
                    Live
                  </span>
                )}
              </div>
              <div>
                <p className="text-sm font-medium text-gray-500 dark:text-gray-400">
                  {card.label}
                </p>
                <p className="text-2xl font-bold text-gray-900 dark:text-white mt-1">
                  {card.value.toLocaleString()}
                </p>
              </div>
            </div>
          );
        })}
      </div>

      <Card className="p-6">
        <h3 className="text-lg font-bold text-gray-900 dark:text-white mb-4">
          Engagement Overview
        </h3>
        <div className="h-64 flex items-center justify-center text-gray-400 dark:text-gray-500 bg-gray-50 dark:bg-white/[0.02] rounded-xl border border-dashed border-gray-200 dark:border-white/10">
          Chart visualization coming soon
        </div>
      </Card>
    </div>
  );
};

export default ApplicationStats;
