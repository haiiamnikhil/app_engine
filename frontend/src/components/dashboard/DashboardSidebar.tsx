import React from "react";
import {
  LayoutDashboard,
  AppWindow,
  BookOpen,
  Settings,
  MessageSquare,
  ShoppingBag,
} from "lucide-react";
import { NavLink } from "react-router-dom";

interface DashboardSidebarProps {
  isCollapsed?: boolean;
  onItemClick?: () => void;
}

const DashboardSidebar: React.FC<DashboardSidebarProps> = ({
  isCollapsed = false,
  onItemClick,
}) => {
  const navItems = [
    { path: "overview", label: "Overview", icon: LayoutDashboard },
    { path: "applications", label: "Applications", icon: AppWindow },
    { path: "marketplace", label: "Marketplace", icon: ShoppingBag },
    { path: "documentation", label: "Documentation", icon: BookOpen },
    { path: "messages", label: "Messages", icon: MessageSquare },
    { path: "settings", label: "Settings", icon: Settings },
  ];

  return (
    <div className="space-y-1">
      {navItems.map((item) => {
        const Icon = item.icon;
        return (
          <NavLink
            key={item.path}
            to={item.path}
            onClick={onItemClick}
            className={({ isActive }) =>
              `w-full flex items-center ${
                isCollapsed ? "justify-center px-2" : "px-4"
              } py-3.5 text-sm font-medium rounded-2xl transition-all duration-300 group relative overflow-hidden ${
                isActive
                  ? "bg-white dark:bg-white/10 text-indigo-600 dark:text-white shadow-lg shadow-indigo-500/10 dark:shadow-none ring-1 ring-black/5 dark:ring-white/10"
                  : "text-gray-500 dark:text-gray-400 hover:text-gray-900 dark:hover:text-white hover:bg-white/50 dark:hover:bg-white/5"
              }`
            }
            title={isCollapsed ? item.label : undefined}
          >
            {({ isActive }) => (
              <>
                <Icon
                  className={`h-5 w-5 transition-transform duration-300 ${
                    isActive ? "scale-110" : "group-hover:scale-110"
                  }`}
                />
                <span
                  className={`relative z-10 font-semibold tracking-wide whitespace-nowrap transition-all duration-300 ease-in-out ${
                    isCollapsed
                      ? "opacity-0 w-0 translate-x-[-10px] overflow-hidden ml-0"
                      : "opacity-100 w-auto translate-x-0 ml-3.5"
                  }`}
                >
                  {item.label}
                </span>
                <div
                  className={`absolute right-2 w-1.5 h-1.5 rounded-full bg-indigo-500 dark:bg-indigo-400 transition-all duration-300 ${
                    isActive && !isCollapsed
                      ? "opacity-100 scale-100"
                      : "opacity-0 scale-0"
                  }`}
                />
              </>
            )}
          </NavLink>
        );
      })}
    </div>
  );
};

export default DashboardSidebar;
