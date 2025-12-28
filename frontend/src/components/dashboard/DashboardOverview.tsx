import React, { useEffect, useState } from "react";
import { AppWindow, Activity, Clock, Server, ArrowRight } from "lucide-react";
import { useAuth } from "../../context/AuthContext";
import { appService } from "../../services/appService";
import type { Application } from "../../types";
import { Card } from "../ui/Card";
import { Loader } from "../ui/Loader";
import { Badge } from "../ui/Badge";
import { Button } from "../ui/Button";
import { Link } from "react-router-dom";

const DashboardOverview: React.FC = () => {
  const { user } = useAuth();
  const [stats, setStats] = useState({
    totalApps: 0,
    activeDeployments: 0,
    totalVersions: 0,
    uptime: "99.9%",
  });
  const [recentApps, setRecentApps] = useState<Application[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchData = async () => {
      if (user) {
        try {
          const response = await appService.getApplications(
            user.id,
            user.email,
            1,
            5
          );
          setRecentApps(response.items);
          setStats((prev) => ({
            ...prev,
            totalApps: response.total,
            activeDeployments:
              response.items.filter((app) => app.status === "running").length ||
              response.items.length, // Mock active count
          }));
        } catch (error) {
          console.error("Failed to fetch dashboard data:", error);
        } finally {
          setLoading(false);
        }
      }
    };

    fetchData();
  }, [user]);

  const statCards = [
    {
      label: "Total Applications",
      value: stats.totalApps,
      icon: AppWindow,
      color: "text-indigo-400",
      bg: "bg-indigo-500/10",
    },
    {
      label: "Active Deployments",
      value: stats.activeDeployments,
      icon: Activity,
      color: "text-emerald-400",
      bg: "bg-emerald-500/10",
    },
    {
      label: "Total Versions",
      value: stats.totalVersions,
      icon: Server,
      color: "text-violet-400",
      bg: "bg-violet-500/10",
    },
    {
      label: "System Uptime",
      value: stats.uptime,
      icon: Clock,
      color: "text-amber-400",
      bg: "bg-amber-500/10",
    },
  ];

  if (loading) {
    return <Loader fullScreen />;
  }

  return (
    <div className="space-y-8 animate-enter">
      <div>
        <h1 className="text-3xl font-bold text-gray-900 dark:text-white tracking-tight">
          Dashboard Overview
        </h1>
        <p className="mt-2 text-sm text-gray-500 dark:text-gray-400">
          Welcome back, {user?.username}
        </p>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {statCards.map((stat, index) => {
          const Icon = stat.icon;
          return (
            <Card key={index} hover className="group">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wider">
                    {stat.label}
                  </p>
                  <p className="mt-2 text-3xl font-bold text-gray-900 dark:text-white">
                    {stat.value}
                  </p>
                </div>
                <div
                  className={`p-3 rounded-xl ${stat.bg} group-hover:scale-110 transition-transform duration-300`}
                >
                  <Icon className={`h-6 w-6 ${stat.color}`} />
                </div>
              </div>
            </Card>
          );
        })}
      </div>

      {/* Recent Activity */}
      <Card className="p-6">
        <div className="flex items-center justify-between mb-6">
          <h2 className="text-xl font-bold text-gray-900 dark:text-white">
            Recent Applications
          </h2>
          <Link to="/dashboard/applications">
            <Button
              variant="ghost"
              size="sm"
              icon={<ArrowRight className="h-4 w-4" />}
              iconPosition="right"
            >
              View All
            </Button>
          </Link>
        </div>
        <div className="space-y-4">
          {recentApps.length === 0 ? (
            <div className="text-center py-12">
              <div className="h-12 w-12 bg-gray-100 dark:bg-white/5 rounded-xl flex items-center justify-center mx-auto mb-4">
                <AppWindow className="h-6 w-6 text-gray-400" />
              </div>
              <h3 className="text-sm font-medium text-gray-900 dark:text-white">
                No applications
              </h3>
              <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">
                Get started by creating your first application.
              </p>
            </div>
          ) : (
            recentApps.map((app) => (
              <Link to={`/dashboard/applications/${app.name}`}>
                <div
                  key={app.id}
                  className="flex items-center justify-between p-4 rounded-xl bg-gray-50/50 dark:bg-white/5 hover:bg-white dark:hover:bg-white/10 transition-all duration-300 border border-gray-100 dark:border-white/5 hover:shadow-lg hover:shadow-indigo-500/5 group"
                >
                  <div className="flex items-center space-x-4">
                    <div className="h-12 w-12 rounded-xl bg-gradient-to-br from-indigo-500/10 to-violet-500/10 flex items-center justify-center border border-indigo-500/10 group-hover:scale-105 transition-transform duration-300">
                      <AppWindow className="h-6 w-6 text-indigo-600 dark:text-indigo-400" />
                    </div>
                    <div>
                      <p className="text-base font-semibold text-gray-900 dark:text-white group-hover:text-indigo-600 dark:group-hover:text-indigo-400 transition-colors">
                        {app.name}
                      </p>
                      <p className="text-sm text-gray-500 dark:text-gray-400">
                        {app.description || "No description provided"}
                      </p>
                    </div>
                  </div>
                  <div className="flex items-center space-x-6">
                    <Badge
                      variant={
                        app.status === "running" ? "success" : "secondary"
                      }
                    >
                      {app.status || "Active"}
                    </Badge>
                    <span className="text-sm text-gray-400 dark:text-gray-500 font-medium tabular-nums">
                      {new Date(app.created_at).toLocaleDateString()}
                    </span>
                  </div>
                </div>
              </Link>
            ))
          )}
        </div>
      </Card>
    </div>
  );
};

export default DashboardOverview;
