import React from "react";
import {
  ChevronLeft,
  Trash2,
  Mail,
  MoreVertical,
  Star,
  Reply,
  Forward,
} from "lucide-react";
import { Button } from "../../ui/Button";

interface Email {
  id: string;
  from: string;
  to: string;
  subject: string;
  body: string;
  date: string;
  starred: boolean;
  avatarColor: string;
}

interface EmailReadProps {
  email: Email;
  onBack: () => void;
  onDelete: (e: React.MouseEvent) => void;
  onStar: (e: React.MouseEvent) => void;
}

const EmailRead: React.FC<EmailReadProps> = ({
  email,
  onBack,
  onDelete,
  onStar,
}) => {
  return (
    <div className="flex-1 flex flex-col h-full">
      {/* Toolbar */}
      <div className="p-4 border-b border-gray-200/50 dark:border-white/5 flex items-center justify-between bg-white/50 dark:bg-white/[0.02] backdrop-blur-xl">
        <div className="flex items-center">
          <button
            onClick={onBack}
            className="mr-4 p-2 hover:bg-gray-100 dark:hover:bg-white/5 rounded-full transition-colors"
          >
            <ChevronLeft className="h-5 w-5 text-gray-500 dark:text-gray-400" />
          </button>
          <div className="flex space-x-1">
            <button
              onClick={onDelete}
              className="p-2 text-gray-400 hover:text-red-500 hover:bg-red-50 dark:hover:bg-red-500/10 rounded-full transition-colors"
              title="Delete"
            >
              <Trash2 className="h-5 w-5" />
            </button>
            <button
              className="p-2 text-gray-400 hover:text-gray-600 dark:hover:text-gray-300 hover:bg-gray-100 dark:hover:bg-white/5 rounded-full transition-colors"
              title="Mark as unread"
            >
              <Mail className="h-5 w-5" />
            </button>
            <button
              className="p-2 text-gray-400 hover:text-gray-600 dark:hover:text-gray-300 hover:bg-gray-100 dark:hover:bg-white/5 rounded-full transition-colors"
              title="More"
            >
              <MoreVertical className="h-5 w-5" />
            </button>
          </div>
        </div>
        <div className="flex items-center text-sm font-medium text-gray-500 dark:text-gray-400">
          {email.date}
        </div>
      </div>

      {/* Email Content */}
      <div className="flex-1 overflow-y-auto p-6 lg:p-10 custom-scrollbar">
        <div className="max-w-4xl mx-auto">
          <div className="flex items-start justify-between mb-8">
            <div className="flex items-center space-x-4">
              <div
                className={`h-12 w-12 rounded-full flex items-center justify-center text-white text-lg font-bold shadow-md ${email.avatarColor}`}
              >
                {email.from.charAt(0).toUpperCase()}
              </div>
              <div>
                <h1 className="text-xl font-bold text-gray-900 dark:text-white mb-1">
                  {email.subject}
                </h1>
                <div className="flex items-center text-sm">
                  <span className="font-bold text-gray-900 dark:text-white mr-2">
                    {email.from}
                  </span>
                  <span className="text-gray-500 dark:text-gray-400">
                    &lt;{email.from.toLowerCase().replace(" ", ".")}
                    @example.com&gt;
                  </span>
                </div>
                <p className="text-xs text-gray-400 dark:text-gray-500 mt-0.5 font-medium">
                  to {email.to}
                </p>
              </div>
            </div>
            <button
              onClick={onStar}
              className={`p-2 rounded-full hover:bg-gray-100 dark:hover:bg-white/5 transition-colors ${
                email.starred ? "text-yellow-400" : "text-gray-400"
              }`}
            >
              <Star
                className={`h-6 w-6 ${email.starred ? "fill-current" : ""}`}
              />
            </button>
          </div>

          <div className="prose dark:prose-invert max-w-none text-gray-800 dark:text-gray-200 whitespace-pre-wrap leading-relaxed">
            {email.body}
          </div>

          <div className="mt-12 pt-8 border-t border-gray-100 dark:border-white/5 flex space-x-4">
            <Button variant="secondary" className="px-6">
              <Reply className="h-4 w-4 mr-2" />
              Reply
            </Button>
            <Button variant="secondary" className="px-6">
              <Forward className="h-4 w-4 mr-2" />
              Forward
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default EmailRead;
