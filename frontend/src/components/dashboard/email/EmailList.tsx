import React from "react";
import { Search, Inbox } from "lucide-react";
import EmailListItem from "./EmailListItem";
import { Input } from "../../ui/Input";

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

interface EmailListProps {
  currentFolder: string;
  emails: Email[];
  searchQuery: string;
  onSearchChange: (query: string) => void;
  onEmailClick: (email: Email) => void;
  onStar: (id: string) => void;
  onDelete: (id: string) => void;
}

const EmailList: React.FC<EmailListProps> = ({
  currentFolder,
  emails,
  searchQuery,
  onSearchChange,
  onEmailClick,
  onStar,
  onDelete,
}) => {
  return (
    <div className="flex-1 flex flex-col h-full">
      {/* Header / Search */}
      <div className="p-4 border-b border-gray-200/50 dark:border-white/5 flex items-center justify-between bg-white/50 dark:bg-white/[0.02] backdrop-blur-xl">
        <h2 className="text-lg font-bold text-gray-900 dark:text-white capitalize lg:hidden mr-4">
          {currentFolder}
        </h2>
        <div className="relative flex-1 max-w-md mx-auto lg:mx-0">
          <Input
            placeholder="Search emails..."
            value={searchQuery}
            onChange={(e) => onSearchChange(e.target.value)}
            icon={<Search className="h-4 w-4 text-indigo-500" />}
            className="bg-white dark:bg-black/20 border-gray-200 dark:border-white/10"
          />
        </div>
      </div>

      {/* Email List */}
      <div className="flex-1 overflow-y-auto custom-scrollbar">
        {emails.length > 0 ? (
          <div className="divide-y divide-gray-100 dark:divide-white/5">
            {emails.map((email) => (
              <EmailListItem
                key={email.id}
                email={email}
                onClick={() => onEmailClick(email)}
                onStar={(e) => {
                  e.stopPropagation();
                  onStar(email.id);
                }}
                onDelete={(e) => {
                  e.stopPropagation();
                  onDelete(email.id);
                }}
              />
            ))}
          </div>
        ) : (
          <div className="flex flex-col items-center justify-center h-full text-center p-8">
            <div className="bg-gray-50 dark:bg-white/5 p-6 rounded-full mb-4 animate-float">
              <Inbox className="h-10 w-10 text-gray-400 dark:text-gray-500" />
            </div>
            <h3 className="text-lg font-bold text-gray-900 dark:text-white">
              No emails here
            </h3>
            <p className="text-gray-500 dark:text-gray-400 mt-1">
              Your {currentFolder} is empty.
            </p>
          </div>
        )}
      </div>
    </div>
  );
};

export default EmailList;
