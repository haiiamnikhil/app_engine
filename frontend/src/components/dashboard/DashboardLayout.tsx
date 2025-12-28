import React from "react";
import { Layout, LogOut, Moon, Sun } from "lucide-react";
import { useAuth } from "../../context/AuthContext";
import { useTheme } from "../../context/ThemeContext";
import { useNavigate, Outlet } from "react-router-dom";
import DashboardSidebar from "./DashboardSidebar";
import NotificationDropdown from "./NotificationDropdown";
import HeaderView from "./common/HeaderView";
import Footer from "./common/Footer";
import { Button } from "../ui/Button";

const DashboardLayout: React.FC = () => {
  const { logout } = useAuth();
  const { theme, toggleTheme } = useTheme();
  const navigate = useNavigate();

  const [isMobileMenuOpen, setIsMobileMenuOpen] = React.useState(false);
  const [isSidebarCollapsed, setIsSidebarCollapsed] = React.useState(false);

  const handleLogout = () => {
    logout();
    navigate("/login");
  };

  // Close mobile menu when route changes
  React.useEffect(() => {
    setIsMobileMenuOpen(false);
  }, [navigate]);

  return (
    <div className="flex flex-col h-screen overflow-hidden bg-gray-50 dark:bg-[#0f1117]">
      {/* Mobile Menu Overlay */}
      {isMobileMenuOpen && (
        <div
          className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 md:hidden"
          onClick={() => setIsMobileMenuOpen(false)}
        />
      )}

      <div className="flex flex-1 overflow-hidden relative">
        {/* Sidebar */}
        <div
          className={`
            absolute inset-y-0 left-0 z-40 flex flex-col glass-sidebar transition-all duration-300 ease-in-out h-full
            ${isMobileMenuOpen ? "translate-x-0" : "-translate-x-full"} 
            md:static md:translate-x-0 border-r border-gray-200/50 dark:border-white/5 bg-white/50 dark:bg-[#1e2028]/50 backdrop-blur-xl
            ${isSidebarCollapsed ? "w-20" : "w-72"}
          `}
        >
          <div className="h-16 flex items-center justify-between px-6 border-b border-gray-200/50 dark:border-white/5 shrink-0">
            <div className="flex items-center">
              <div className="h-8 w-8 rounded-xl bg-indigo-500 flex items-center justify-center shadow-lg shadow-indigo-500/20 shrink-0">
                <Layout className="h-5 w-5 text-white" />
              </div>
              <span
                className={`text-lg font-bold bg-clip-text text-transparent bg-gradient-to-r from-indigo-500 to-purple-500 whitespace-nowrap transition-all duration-300 ease-in-out ${
                  isSidebarCollapsed
                    ? "opacity-0 w-0 translate-x-[-10px] overflow-hidden ml-0"
                    : "opacity-100 w-auto translate-x-0 ml-3"
                }`}
              >
                AppEngine
              </span>
            </div>
            {isMobileMenuOpen && (
              <button
                onClick={() => setIsMobileMenuOpen(false)}
                className="md:hidden p-2 rounded-lg hover:bg-gray-100 dark:hover:bg-white/5 text-gray-500"
              >
                <LogOut className="h-5 w-5 rotate-180" />
              </button>
            )}
          </div>

          <div className="flex-1 overflow-y-auto py-4 px-3 space-y-1 custom-scrollbar">
            <DashboardSidebar
              isCollapsed={isSidebarCollapsed}
              onItemClick={() => setIsMobileMenuOpen(false)}
            />
          </div>

          <div className="p-3 border-t border-gray-200/50 dark:border-white/5 space-y-1 shrink-0">
            {/* Desktop Collapse Toggle */}
            <button
              onClick={() => setIsSidebarCollapsed(!isSidebarCollapsed)}
              className={`hidden md:flex w-full items-center ${
                isSidebarCollapsed ? "justify-center" : "justify-start px-3"
              } p-2 rounded-xl text-gray-500 hover:bg-gray-100 dark:text-gray-400 dark:hover:bg-white/5 transition-colors`}
              title={isSidebarCollapsed ? "Expand Sidebar" : "Collapse Sidebar"}
            >
              <div className="flex items-center">
                <Layout
                  className={`h-5 w-5 transition-transform duration-300 ${
                    isSidebarCollapsed ? "rotate-90" : "-rotate-90"
                  }`}
                />
                <span
                  className={`text-sm font-medium whitespace-nowrap transition-all duration-300 ease-in-out ${
                    isSidebarCollapsed
                      ? "opacity-0 w-0 overflow-hidden ml-0"
                      : "opacity-100 w-auto ml-2"
                  }`}
                >
                  Collapse Sidebar
                </span>
              </div>
            </button>

            {/* Theme Toggle */}
            <button
              onClick={toggleTheme}
              className={`w-full flex items-center ${
                isSidebarCollapsed ? "justify-center" : "justify-start px-3"
              } p-2 rounded-xl text-gray-500 hover:bg-gray-100 dark:text-gray-400 dark:hover:bg-white/5 transition-colors`}
              title="Toggle Theme"
            >
              {theme === "light" ? (
                <Moon className="h-5 w-5" />
              ) : (
                <Sun className="h-5 w-5" />
              )}
              <span
                className={`text-sm font-medium whitespace-nowrap transition-all duration-300 ease-in-out ${
                  isSidebarCollapsed
                    ? "opacity-0 w-0 overflow-hidden ml-0"
                    : "opacity-100 w-auto ml-3"
                }`}
              >
                Toggle Theme
              </span>
            </button>

            <Button
              variant="ghost"
              onClick={handleLogout}
              className={`w-full ${
                isSidebarCollapsed ? "justify-center px-0" : "justify-start"
              } text-gray-500 dark:text-gray-400 hover:text-gray-900 dark:hover:text-white`}
              icon={<LogOut className="h-5 w-5" />}
            >
              <span
                className={`whitespace-nowrap transition-all duration-300 ease-in-out ${
                  isSidebarCollapsed
                    ? "opacity-0 w-0 overflow-hidden ml-0"
                    : "opacity-100 w-auto ml-2"
                }`}
              >
                Sign Out
              </span>
            </Button>
          </div>
        </div>

        {/* Main Content */}
        <div className="flex-1 flex flex-col h-full overflow-hidden transition-all duration-300 ease-in-out">
          <header className="flex items-center justify-between gap-4 p-4 bg-white/50 dark:bg-[#1e2028]/50 backdrop-blur-sm sticky top-0 z-10 border-b border-white/10 h-16 shrink-0">
            {/* Mobile Menu Button */}
            <button
              onClick={() => setIsMobileMenuOpen(true)}
              className="md:hidden p-2 rounded-xl text-gray-500 hover:bg-gray-100 dark:text-gray-400 dark:hover:bg-white/5"
            >
              <Layout className="h-6 w-6" />
            </button>

            <div className="flex items-center justify-end gap-4 w-full">
              <HeaderView />
              <NotificationDropdown />
            </div>
          </header>
          <main className="flex-1 overflow-x-hidden overflow-y-auto p-4 md:p-8 flex flex-col">
            <div className="flex-1">
              <Outlet />
            </div>
          </main>
        </div>
      </div>

      {/* Fixed Footer */}
      <Footer />
    </div>
  );
};

export default DashboardLayout;
