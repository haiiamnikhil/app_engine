import React from "react";
import { Link } from "react-router-dom";
import { useAuth } from "../../../context/AuthContext";

export const HeaderView: React.FC = () => {
  const user = useAuth();

  return (
    <Link to="/dashboard/profile">
      <div className="flex items-center p-2 pr-4 rounded-xl bg-gray-50/50 dark:bg-white/5 border border-gray-200/50 dark:border-white/5">
        <div className="h-9 w-9 rounded-full bg-gradient-to-br from-indigo-500 to-violet-600 flex items-center justify-center text-white font-medium shadow-lg shadow-indigo-500/20 text-sm">
          {user?.user?.username?.charAt(0).toUpperCase()}
        </div>
        <div className="ml-3 overflow-hidden">
          <p className="text-sm font-medium text-gray-900 dark:text-white truncate">
            {user?.user?.username}
          </p>
          <p className="text-xs text-gray-500 dark:text-gray-400 truncate">
            {user?.user?.email}
          </p>
        </div>
      </div>
    </Link>
  );
};

export default HeaderView;
