import React, { useState, useEffect } from "react";
import { useParams, useNavigate } from "react-router-dom";
import {
  ArrowLeft,
  Download,
  ShoppingCart,
  Star,
  Shield,
  Clock,
  Globe,
  CheckCircle,
  Package,
  AppWindow,
} from "lucide-react";
import { appService } from "../services/appService";
import type { Application } from "../types/application.types";
import { Loader } from "../components/ui/Loader";
import { Button } from "../components/ui/Button";
import { Badge } from "../components/ui/Badge";

const MarketplaceDetails: React.FC = () => {
  const { appId } = useParams<{ appId: string }>();
  const navigate = useNavigate();
  const [app, setApp] = useState<Application | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const fetchApp = async () => {
      if (appId) {
        try {
          // Assuming we can fetch by ID or name. For now using getApplicationByName if it's a name,
          // or we might need a specific endpoint for marketplace details.
          // Since we don't have a specific "getById" exposed easily in appService that takes a string ID directly
          // (it takes string but might expect name for lookup), let's try lookup.
          // Actually appService.getApplicationByName uses /lookup/{name}.
          // If appId is numeric, we might need a different method.
          // Let's assume for now we pass the name in the URL or handle ID.

          // If appId is a number (from the list), we should use getApplicationById if available.
          // appService.deleteApplication takes an ID.
          // Let's add getApplicationById to appService if needed, or just use getApplicationByName if we route by name.
          // The Marketplace listing used `app.name` for the key but didn't link yet.
          // Let's assume we link by ID for uniqueness.

          // Wait, appService doesn't have getApplicationById.
          // I'll assume for now we can fetch by name or I'll add getApplicationById.
          // Let's try to fetch by name if it looks like a name, or add getApplicationById.
          // Actually, let's just use getApplicationByName for now as it's safer with the current service.
          // But wait, the route will be /marketplace/:appId.

          // Let's just implement a mock fetch or use getApplicationByName if we change the route to use name.
          // I'll update the route to use :appName instead of :appId for better URLs.

          const data = await appService.getApplicationByName(appId);
          setApp(data);
        } catch (error) {
          console.error("Failed to fetch application:", error);
        } finally {
          setIsLoading(false);
        }
      }
    };

    fetchApp();
  }, [appId]);

  if (isLoading) {
    return (
      <div className="flex justify-center items-center h-screen">
        <Loader size="lg" />
      </div>
    );
  }

  if (!app) {
    return (
      <div className="flex flex-col items-center justify-center h-screen">
        <h2 className="text-2xl font-bold text-gray-900 dark:text-white mb-4">
          Application not found
        </h2>
        <Button onClick={() => navigate("/marketplace")}>
          Back to Marketplace
        </Button>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 py-8 animate-in fade-in slide-in-from-bottom-4 duration-500">
      <button
        onClick={() => navigate("/marketplace")}
        className="flex items-center text-gray-500 hover:text-gray-900 dark:text-gray-400 dark:hover:text-white mb-6 transition-colors"
      >
        <ArrowLeft className="h-4 w-4 mr-2" />
        Back to Marketplace
      </button>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Main Content */}
        <div className="lg:col-span-2 space-y-8">
          {/* Header */}
          <div className="flex items-start space-x-6">
            <div
              className={`p-6 rounded-2xl ${
                app.type === "module"
                  ? "bg-indigo-50 dark:bg-indigo-500/10 text-indigo-600 dark:text-indigo-400"
                  : "bg-purple-50 dark:bg-purple-500/10 text-purple-600 dark:text-purple-400"
              }`}
            >
              {app.type === "module" ? (
                <Package className="h-12 w-12" />
              ) : (
                <AppWindow className="h-12 w-12" />
              )}
            </div>
            <div>
              <h1 className="text-3xl font-bold text-gray-900 dark:text-white mb-2">
                {app.name}
              </h1>
              <p className="text-lg text-gray-500 dark:text-gray-400 mb-4">
                {app.description}
              </p>
              <div className="flex items-center space-x-4 text-sm">
                <Badge
                  variant={app.type === "module" ? "info" : "primary"}
                  className="capitalize"
                >
                  {app.type}
                </Badge>
                <span className="flex items-center text-gray-500 dark:text-gray-400">
                  <Star className="h-4 w-4 text-yellow-400 mr-1 fill-current" />
                  4.8 (120 reviews)
                </span>
                <span className="flex items-center text-gray-500 dark:text-gray-400">
                  <Download className="h-4 w-4 mr-1" />
                  1.2k installs
                </span>
              </div>
            </div>
          </div>

          {/* Screenshots (Placeholder) */}
          <div className="aspect-video bg-gray-100 dark:bg-white/5 rounded-2xl flex items-center justify-center border border-gray-200 dark:border-white/10">
            <p className="text-gray-400">Screenshots / Preview Video</p>
          </div>

          {/* Description */}
          <div className="prose dark:prose-invert max-w-none">
            <h2 className="text-xl font-bold text-gray-900 dark:text-white mb-4">
              About this {app.type}
            </h2>
            <p className="text-gray-600 dark:text-gray-300">
              Lorem ipsum dolor sit amet, consectetur adipiscing elit. Sed do
              eiusmod tempor incididunt ut labore et dolore magna aliqua. Ut
              enim ad minim veniam, quis nostrud exercitation ullamco laboris
              nisi ut aliquip ex ea commodo consequat.
            </p>
            <h3 className="text-lg font-bold text-gray-900 dark:text-white mt-6 mb-3">
              Key Features
            </h3>
            <ul className="space-y-2">
              {[1, 2, 3, 4].map((i) => (
                <li
                  key={i}
                  className="flex items-center text-gray-600 dark:text-gray-300"
                >
                  <CheckCircle className="h-5 w-5 text-emerald-500 mr-2" />
                  Feature point {i} description goes here
                </li>
              ))}
            </ul>
          </div>
        </div>

        {/* Sidebar */}
        <div className="space-y-6">
          <div className="bg-white dark:bg-[#1a1d2d] rounded-2xl border border-gray-200 dark:border-white/5 p-6 shadow-lg shadow-indigo-500/5">
            <div className="flex items-baseline justify-between mb-6">
              <span className="text-gray-500 dark:text-gray-400">Price</span>
              <span className="text-3xl font-bold text-gray-900 dark:text-white">
                {app.price && app.price > 0 ? `$${app.price}` : "Free"}
              </span>
            </div>

            <div className="space-y-3">
              <Button className="w-full" size="lg">
                {app.price && app.price > 0 ? (
                  <>
                    <ShoppingCart className="h-5 w-5 mr-2" />
                    Buy Now
                  </>
                ) : (
                  <>
                    <Download className="h-5 w-5 mr-2" />
                    Install Now
                  </>
                )}
              </Button>
              <Button variant="outline" className="w-full">
                View Demo
              </Button>
            </div>

            <div className="mt-6 pt-6 border-t border-gray-100 dark:border-white/5 space-y-4">
              <div className="flex items-center justify-between text-sm">
                <span className="text-gray-500 dark:text-gray-400 flex items-center">
                  <Shield className="h-4 w-4 mr-2" />
                  License
                </span>
                <span className="font-medium text-gray-900 dark:text-white">
                  MIT
                </span>
              </div>
              <div className="flex items-center justify-between text-sm">
                <span className="text-gray-500 dark:text-gray-400 flex items-center">
                  <Clock className="h-4 w-4 mr-2" />
                  Last Updated
                </span>
                <span className="font-medium text-gray-900 dark:text-white">
                  {new Date(
                    app.updated_at || app.created_at
                  ).toLocaleDateString()}
                </span>
              </div>
              <div className="flex items-center justify-between text-sm">
                <span className="text-gray-500 dark:text-gray-400 flex items-center">
                  <Globe className="h-4 w-4 mr-2" />
                  Website
                </span>
                <a
                  href="#"
                  className="font-medium text-indigo-600 hover:text-indigo-500"
                >
                  View Site
                </a>
              </div>
            </div>
          </div>

          <div className="bg-gray-50 dark:bg-white/5 rounded-2xl p-6 border border-gray-200 dark:border-white/5">
            <h3 className="font-bold text-gray-900 dark:text-white mb-4">
              Tags
            </h3>
            <div className="flex flex-wrap gap-2">
              {["React", "TypeScript", "Tailwind", "Node.js"].map((tag) => (
                <span
                  key={tag}
                  className="px-3 py-1 rounded-full bg-white dark:bg-white/10 border border-gray-200 dark:border-white/5 text-xs font-medium text-gray-600 dark:text-gray-300"
                >
                  {tag}
                </span>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default MarketplaceDetails;
