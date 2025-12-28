import React from "react";
import { Star, Trash2 } from "lucide-react";

interface Email {
  id: string;
  from: string;
  to: string;
  subject: string;
  preview: string;
  body: string;
  date: string;
  read: boolean;
  starred: boolean;
  folder: "inbox" | "sent" | "drafts" | "trash";
  avatarColor: string;
}

interface EmailListItemProps {
  email: Email;
  onClick: () => void;
  onStar: (e: React.MouseEvent) => void;
  onDelete: (e: React.MouseEvent) => void;
}

const EmailListItem: React.FC<EmailListItemProps> = ({
  email,
  onClick,
  onStar,
  onDelete,
}) => {
  return (
    <div
      onClick={onClick}
      className={`group p-4 hover:bg-gray-50 dark:hover:bg-white/5 cursor-pointer transition-all duration-200 flex items-start space-x-4 border-l-2 ${
        !email.read
          ? "bg-indigo-50/30 dark:bg-indigo-500/5 border-indigo-500"
          : "border-transparent"
      }`}
    >
      <div
        className={`flex-shrink-0 h-10 w-10 rounded-full flex items-center justify-center text-white font-bold shadow-sm ${email.avatarColor}`}
      >
        {email.from.charAt(0).toUpperCase()}
      </div>
      <div className="flex-1 min-w-0">
        <div className="flex items-center justify-between mb-1">
          <p
            className={`text-sm truncate ${
              !email.read
                ? "font-bold text-gray-900 dark:text-white"
                : "font-medium text-gray-700 dark:text-gray-300"
            }`}
          >
            {email.from}
          </p>
          <span className="text-xs text-gray-400 dark:text-gray-500 flex-shrink-0 ml-2 font-medium">
            {email.date}
          </span>
        </div>
        <p
          className={`text-sm truncate mb-1 ${
            !email.read
              ? "font-semibold text-gray-800 dark:text-gray-200"
              : "text-gray-600 dark:text-gray-400"
          }`}
        >
          {email.subject}
        </p>
        <p className="text-xs text-gray-500 dark:text-gray-500 truncate">
          {email.preview}
        </p>
      </div>
      <div className="flex flex-col items-end space-y-2 opacity-0 group-hover:opacity-100 transition-all duration-200 transform translate-x-2 group-hover:translate-x-0">
        <button
          onClick={onDelete}
          className="p-1.5 text-gray-400 hover:text-red-500 hover:bg-red-50 dark:hover:bg-red-500/10 rounded-lg transition-colors"
        >
          <Trash2 className="h-4 w-4" />
        </button>
        <button
          onClick={onStar}
          className={`p-1.5 rounded-lg transition-colors ${
            email.starred
              ? "text-yellow-400 hover:text-yellow-500 bg-yellow-50 dark:bg-yellow-500/10"
              : "text-gray-400 hover:text-yellow-400 hover:bg-yellow-50 dark:hover:bg-yellow-500/10"
          }`}
        >
          <Star className={`h-4 w-4 ${email.starred ? "fill-current" : ""}`} />
        </button>
      </div>
    </div>
  );
};

export default EmailListItem;
