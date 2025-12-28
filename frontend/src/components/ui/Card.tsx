import React from "react";

interface CardProps {
  children: React.ReactNode;
  className?: string;
  hover?: boolean;
  glass?: boolean;
  noPadding?: boolean;
}

export const Card: React.FC<CardProps> = ({
  children,
  className = "",
  hover = false,
  glass = true,
  noPadding = false,
}) => {
  return (
    <div
      className={`
        rounded-2xl border transition-all duration-300
        ${
          glass
            ? "bg-white/70 dark:bg-[#1e293b]/60 backdrop-blur-xl border-white/20 dark:border-white/10"
            : "bg-white dark:bg-gray-800 border-gray-200 dark:border-gray-700"
        }
        ${
          hover
            ? "hover:shadow-xl hover:scale-[1.01] hover:border-indigo-500/30"
            : "shadow-lg"
        }
        ${noPadding ? "" : "p-6"}
        ${className}
      `}
    >
      {children}
    </div>
  );
};
