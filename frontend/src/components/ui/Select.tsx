import React, { useState, useRef, useEffect } from "react";
import { ChevronDown, Check } from "lucide-react";

export interface SelectOption {
  value: string;
  label: string;
  icon?: React.ReactNode;
}

interface SelectProps {
  label?: string;
  value: string;
  onChange: (value: string) => void;
  options: SelectOption[];
  placeholder?: string;
  error?: string;
  icon?: React.ReactNode;
  className?: string;
  disabled?: boolean;
}

export const Select: React.FC<SelectProps> = ({
  label,
  value,
  onChange,
  options,
  placeholder = "Select an option",
  error,
  icon,
  className = "",
  disabled = false,
}) => {
  const [isOpen, setIsOpen] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);

  const selectedOption = options.find((opt) => opt.value === value);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (
        containerRef.current &&
        !containerRef.current.contains(event.target as Node)
      ) {
        setIsOpen(false);
      }
    };

    document.addEventListener("mousedown", handleClickOutside);
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, []);

  const handleSelect = (optionValue: string) => {
    onChange(optionValue);
    setIsOpen(false);
  };

  return (
    <div className={`space-y-1.5 ${className}`} ref={containerRef}>
      {label && (
        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 ml-1">
          {label}
        </label>
      )}
      <div className="relative">
        <button
          type="button"
          onClick={() => !disabled && setIsOpen(!isOpen)}
          disabled={disabled}
          className={`
            relative w-full text-left cursor-pointer
            rounded-xl border border-gray-300 dark:border-white/20 
            bg-white dark:bg-black/40 backdrop-blur-sm
            text-gray-900 dark:text-white 
            focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/20
            disabled:opacity-50 disabled:bg-gray-100 dark:disabled:bg-gray-800
            transition-all duration-300
            ${icon ? "pl-10" : "pl-4"} pr-10
            py-2.5 sm:text-sm
            ${
              error
                ? "border-red-500 focus:border-red-500 focus:ring-red-500/20"
                : ""
            }
          `}
        >
          {icon && (
            <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-gray-500 dark:text-gray-400">
              {icon}
            </div>
          )}
          <span
            className={`block truncate ${
              !selectedOption ? "text-gray-500 dark:text-gray-400" : ""
            }`}
          >
            {selectedOption ? (
              <span className="flex items-center gap-2">
                {selectedOption.icon && (
                  <span className="flex-shrink-0 text-gray-500 dark:text-gray-400">
                    {selectedOption.icon}
                  </span>
                )}
                {selectedOption.label}
              </span>
            ) : (
              placeholder
            )}
          </span>
          <span className="absolute inset-y-0 right-0 flex items-center pr-3 pointer-events-none">
            <ChevronDown
              className={`h-4 w-4 text-gray-400 transition-transform duration-200 ${
                isOpen ? "transform rotate-180" : ""
              }`}
            />
          </span>
        </button>

        {isOpen && (
          <div className="absolute z-50 mt-1 w-full rounded-xl bg-white dark:bg-[#1a1d2d] shadow-lg ring-1 ring-black ring-opacity-5 focus:outline-none animate-in fade-in zoom-in-95 duration-100 border border-gray-100 dark:border-white/10 overflow-hidden">
            <ul className="max-h-60 overflow-auto py-1 custom-scrollbar">
              {options.map((option) => (
                <li
                  key={option.value}
                  className={`
                    group relative cursor-pointer select-none py-2.5 pl-3 pr-9
                    ${
                      value === option.value
                        ? "bg-indigo-50 dark:bg-indigo-500/10 text-indigo-900 dark:text-indigo-100"
                        : "text-gray-900 dark:text-white hover:bg-gray-50 dark:hover:bg-white/5"
                    }
                  `}
                  onClick={() => handleSelect(option.value)}
                >
                  <div className="flex items-center gap-3">
                    {option.icon && (
                      <span
                        className={`flex-shrink-0 ${
                          value === option.value
                            ? "text-indigo-500"
                            : "text-gray-400 group-hover:text-gray-500 dark:text-gray-500 dark:group-hover:text-gray-400"
                        }`}
                      >
                        {option.icon}
                      </span>
                    )}
                    <span
                      className={`block truncate ${
                        value === option.value ? "font-semibold" : "font-normal"
                      }`}
                    >
                      {option.label}
                    </span>
                  </div>

                  {value === option.value && (
                    <span className="absolute inset-y-0 right-0 flex items-center pr-4 text-indigo-600 dark:text-indigo-400">
                      <Check className="h-4 w-4" />
                    </span>
                  )}
                </li>
              ))}
            </ul>
          </div>
        )}
      </div>
      {error && (
        <p className="text-sm text-red-500 ml-1 animate-enter">{error}</p>
      )}
    </div>
  );
};
