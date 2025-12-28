import React from "react";

interface LoaderProps {
  size?: "sm" | "md" | "lg";
  className?: string;
  fullScreen?: boolean;
}

export const Loader: React.FC<LoaderProps> = ({
  size = "md",
  className = "",
  fullScreen = false,
}) => {
  const sizeClasses = {
    sm: "w-5 h-5 border-2",
    md: "w-8 h-8 border-3",
    lg: "w-12 h-12 border-4",
  };

  const loaderContent = (
    <div className={`relative ${className}`}>
      <div
        className={`
          ${sizeClasses[size]}
          rounded-full
          border-transparent
          border-t-indigo-500
          border-r-purple-500
          border-b-pink-500
          animate-spin
        `}
      />
      <div
        className={`
          absolute inset-0
          ${sizeClasses[size]}
          rounded-full
          border-transparent
          border-t-indigo-500/30
          border-r-purple-500/30
          border-b-pink-500/30
          blur-[2px]
          animate-spin
        `}
      />
    </div>
  );

  if (fullScreen) {
    return (
      <div className="fixed inset-0 flex items-center justify-center bg-white/80 dark:bg-[#0a0c14]/80 backdrop-blur-sm z-50">
        {loaderContent}
      </div>
    );
  }

  return loaderContent;
};
