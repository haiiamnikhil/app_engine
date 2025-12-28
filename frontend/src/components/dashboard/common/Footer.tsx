import React from "react";
import { Link } from "react-router-dom";

const Footer: React.FC = () => {
  const currentYear = new Date().getFullYear();

  return (
    <footer className="w-full py-2 px-6 border-t border-gray-200/50 dark:border-white/5 bg-white/80 dark:bg-[#1e2028]/80 backdrop-blur-md h-10 flex items-center justify-between text-xs text-gray-500 dark:text-gray-400 shrink-0 z-50">
      <div>&copy; {currentYear} App Engine. All rights reserved.</div>
      <div className="flex items-center space-x-4">
        <Link
          to="/dashboard/activity"
          className="hover:text-indigo-600 dark:hover:text-indigo-400 transition-colors"
        >
          Activity Log
        </Link>
        <Link
          to="/dashboard/privacy-policy"
          className="hover:text-indigo-600 dark:hover:text-indigo-400 transition-colors"
        >
          Privacy Policy
        </Link>
        <span className="text-gray-300 dark:text-gray-700">|</span>
        <a
          href="#"
          className="hover:text-indigo-600 dark:hover:text-indigo-400 transition-colors"
        >
          Terms of Service
        </a>
      </div>
    </footer>
  );
};

export default Footer;
