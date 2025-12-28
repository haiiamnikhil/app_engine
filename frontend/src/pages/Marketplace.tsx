import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { Search, ShoppingBag, Package, AppWindow } from "lucide-react";
import { appService } from "../services/appService";
import type { Application } from "../types/application.types";
import { Loader } from "../components/ui/Loader";

const Marketplace: React.FC = () => {
  const navigate = useNavigate();
  const [applications, setApplications] = useState<Application[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState("");
  const [filterType, setFilterType] = useState<
    "all" | "application" | "module"
  >("all");

  useEffect(() => {
    const fetchApps = async () => {
      try {
        const response = await appService.getMarketplaceApplications();
        setApplications(response.items);
      } catch (error) {
        console.error("Failed to fetch applications:", error);
      } finally {
        setIsLoading(false);
      }
    };

    fetchApps();
  }, []);

  const filteredApps = applications.filter((app) => {
    const matchesSearch =
      app.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      app.description?.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesType = filterType === "all" || app.type === filterType;
    return matchesSearch && matchesType;
  });

  if (isLoading) {
    return (
      <div className="flex justify-center items-center h-screen">
        <Loader size="lg" />
      </div>
    );
  }

  return (
    <div className="p-8 max-w-7xl mx-auto">
      <div className="flex flex-col md:flex-row md:items-center justify-between mb-8 gap-4">
        <div>
          <h1 className="text-3xl font-bold text-gray-900 dark:text-white flex items-center gap-3">
            <ShoppingBag className="h-8 w-8 text-indigo-500" />
            Marketplace
          </h1>
          <p className="text-gray-500 dark:text-gray-400 mt-2">
            Discover and integrate premium applications and modules.
          </p>
        </div>

        <div className="flex items-center gap-4">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400" />
            <input
              type="text"
              placeholder="Search marketplace..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="pl-10 pr-4 py-2 rounded-xl border border-gray-200 dark:border-white/10 bg-white dark:bg-black/20 focus:ring-2 focus:ring-indigo-500/20 outline-none transition-all w-64"
            />
          </div>

          <div className="flex bg-gray-100 dark:bg-white/5 p-1 rounded-xl">
            {(["all", "application", "module"] as const).map((type) => (
              <button
                key={type}
                onClick={() => setFilterType(type)}
                className={`px-4 py-1.5 rounded-lg text-sm font-medium capitalize transition-all ${
                  filterType === type
                    ? "bg-white dark:bg-indigo-500 text-indigo-600 dark:text-white shadow-sm"
                    : "text-gray-500 dark:text-gray-400 hover:text-gray-700 dark:hover:text-gray-200"
                }`}
              >
                {type}
              </button>
            ))}
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {filteredApps.map((app) => (
          <div
            key={app.id}
            className="group bg-white dark:bg-[#1a1d2d] rounded-2xl border border-gray-100 dark:border-white/5 p-6 hover:shadow-xl hover:shadow-indigo-500/10 transition-all duration-300 relative overflow-hidden"
          >
            <div className="absolute top-0 right-0 p-4 opacity-10 group-hover:opacity-20 transition-opacity transform group-hover:scale-110 duration-500">
              {app.type === "module" ? (
                <Package className="h-24 w-24 text-indigo-500" />
              ) : (
                <AppWindow className="h-24 w-24 text-purple-500" />
              )}
            </div>

            <div className="relative z-10">
              <div className="flex items-start justify-between mb-4">
                <div
                  className={`p-3 rounded-xl ${
                    app.type === "module"
                      ? "bg-indigo-50 dark:bg-indigo-500/10 text-indigo-600 dark:text-indigo-400"
                      : "bg-purple-50 dark:bg-purple-500/10 text-purple-600 dark:text-purple-400"
                  }`}
                >
                  {app.type === "module" ? (
                    <Package className="h-6 w-6" />
                  ) : (
                    <AppWindow className="h-6 w-6" />
                  )}
                </div>
                {app.price && app.price > 0 ? (
                  <span className="px-3 py-1 rounded-full bg-emerald-50 dark:bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 text-sm font-bold">
                    ${app.price}
                  </span>
                ) : (
                  <span className="px-3 py-1 rounded-full bg-blue-50 dark:bg-blue-500/10 text-blue-600 dark:text-blue-400 text-sm font-bold">
                    Free
                  </span>
                )}
              </div>

              <h3 className="text-xl font-bold text-gray-900 dark:text-white mb-2 group-hover:text-indigo-500 transition-colors">
                {app.name}
              </h3>

              <p className="text-gray-500 dark:text-gray-400 text-sm line-clamp-2 mb-6 h-10">
                {app.description || "No description available."}
              </p>

              <div className="flex items-center justify-between pt-4 border-t border-gray-100 dark:border-white/5">
                <div className="flex items-center space-x-2 text-xs text-gray-400">
                  <span>v{app.versions_count || 0} versions</span>
                  <span>•</span>
                  <span className="capitalize">{app.type}</span>
                </div>
                <button
                  onClick={() => navigate(`/dashboard/marketplace/${app.name}`)}
                  className="text-sm font-medium text-indigo-600 dark:text-indigo-400 hover:text-indigo-700 dark:hover:text-indigo-300 transition-colors"
                >
                  View Details →
                </button>
              </div>
            </div>
          </div>
        ))}
      </div>

      {filteredApps.length === 0 && (
        <div className="text-center py-20">
          <div className="bg-gray-50 dark:bg-white/5 rounded-full h-20 w-20 flex items-center justify-center mx-auto mb-4">
            <Search className="h-10 w-10 text-gray-400" />
          </div>
          <h3 className="text-lg font-medium text-gray-900 dark:text-white">
            No items found
          </h3>
          <p className="text-gray-500 dark:text-gray-400 mt-2">
            Try adjusting your search or filter to find what you're looking for.
          </p>
        </div>
      )}
    </div>
  );
};

export default Marketplace;
