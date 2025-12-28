import React, { forwardRef } from "react";

interface InputProps extends React.InputHTMLAttributes<HTMLInputElement> {
  label?: string;
  error?: string;
  icon?: React.ReactNode;
  rightIcon?: React.ReactNode;
  containerClassName?: string;
}

export const Input = forwardRef<HTMLInputElement, InputProps>(
  (
    {
      label,
      error,
      icon,
      rightIcon,
      className = "",
      containerClassName = "",
      id,
      ...props
    },
    ref
  ) => {
    return (
      <div className={`space-y-1.5 ${containerClassName}`}>
        {label && (
          <label
            htmlFor={id}
            className="block text-sm font-medium text-gray-700 dark:text-gray-300 ml-1"
          >
            {label}
          </label>
        )}
        <div className="relative group">
          <input
            ref={ref}
            id={id}
            className={`
            block w-full rounded-xl border border-gray-300 dark:border-white/20 
            bg-white dark:bg-black/40 backdrop-blur-sm
            text-gray-900 dark:text-white placeholder-gray-500 dark:placeholder-gray-400
            focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/20
            disabled:opacity-50 disabled:bg-gray-100 dark:disabled:bg-gray-800
            transition-all duration-300
            ${icon ? "pl-10" : "pl-4"}
            ${rightIcon ? "pr-10" : "pr-4"}
            py-2.5 sm:text-sm
            ${
              error
                ? "border-red-500 focus:border-red-500 focus:ring-red-500/20"
                : ""
            }
            ${className}
          `}
            {...props}
          />
          {icon && (
            <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-gray-500 dark:text-gray-400 group-focus-within:text-indigo-500 transition-colors">
              {icon}
            </div>
          )}
          {rightIcon && (
            <div className="absolute inset-y-0 right-0 pr-3 flex items-center pointer-events-none text-gray-400">
              {rightIcon}
            </div>
          )}
        </div>
        {error && (
          <p className="text-sm text-red-500 ml-1 animate-enter">{error}</p>
        )}
      </div>
    );
  }
);

Input.displayName = "Input";
