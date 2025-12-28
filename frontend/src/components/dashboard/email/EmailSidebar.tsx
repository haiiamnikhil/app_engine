import React from "react";
import { Inbox, Send, File, Trash2, Plus } from "lucide-react";
import { Button } from "../../ui/Button";
import { Badge } from "../../ui/Badge";

interface EmailSidebarProps {
  currentFolder: "inbox" | "sent" | "drafts" | "trash";
  currentView: "list" | "compose" | "read";
  unreadCount: number;
  onFolderChange: (folder: "inbox" | "sent" | "drafts" | "trash") => void;
  onCompose: () => void;
}

const EmailSidebar: React.FC<EmailSidebarProps> = ({
  currentFolder,
  currentView,
  unreadCount,
  onFolderChange,
  onCompose,
}) => {
  return (
    <div
      className={`w-full lg:w-64 bg-gray-50/50 dark:bg-black/20 flex-shrink-0 flex flex-col border-r border-gray-200/50 dark:border-white/5 ${
        currentView !== "list" ? "hidden lg:flex" : ""
      }`}
    >
      <div className="p-4">
        <Button
          onClick={onCompose}
          className="w-full justify-center shadow-lg shadow-indigo-500/20"
        >
          <Plus className="h-4 w-4 mr-2" />
          Compose
        </Button>
      </div>

      <nav className="flex-1 px-2 space-y-1 overflow-y-auto">
        {[
          {
            id: "inbox" as const,
            icon: Inbox,
            label: "Inbox",
            count: unreadCount,
          },
          { id: "sent" as const, icon: Send, label: "Sent", count: 0 },
          { id: "drafts" as const, icon: File, label: "Drafts", count: 0 },
          { id: "trash" as const, icon: Trash2, label: "Trash", count: 0 },
        ].map((item) => (
          <button
            key={item.id}
            onClick={() => onFolderChange(item.id)}
            className={`w-full flex items-center justify-between px-3 py-2.5 rounded-xl text-sm font-medium transition-all duration-200 ${
              currentFolder === item.id
                ? "bg-white dark:bg-white/10 text-indigo-600 dark:text-indigo-400 shadow-sm ring-1 ring-black/5 dark:ring-white/5"
                : "text-gray-600 dark:text-gray-400 hover:bg-white/50 dark:hover:bg-white/5 hover:text-gray-900 dark:hover:text-white"
            }`}
          >
            <div className="flex items-center">
              <item.icon
                className={`h-4 w-4 mr-3 ${
                  currentFolder === item.id
                    ? "text-indigo-600 dark:text-indigo-400"
                    : "text-gray-400 dark:text-gray-500"
                }`}
              />
              {item.label}
            </div>
            {item.count > 0 && (
              <Badge variant="primary" size="sm" className="rounded-full px-2">
                {item.count}
              </Badge>
            )}
          </button>
        ))}
      </nav>
    </div>
  );
};

export default EmailSidebar;
