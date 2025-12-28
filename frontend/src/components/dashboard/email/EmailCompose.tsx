import React from "react";
import { Send, ChevronLeft, Paperclip, Type, MoreVertical } from "lucide-react";
import { Button } from "../../ui/Button";

interface EmailComposeProps {
  to: string;
  subject: string;
  message: string;
  isSending: boolean;
  onToChange: (value: string) => void;
  onSubjectChange: (value: string) => void;
  onMessageChange: (value: string) => void;
  onSend: (e: React.FormEvent) => void;
  onDiscard: () => void;
}

const EmailCompose: React.FC<EmailComposeProps> = ({
  to,
  subject,
  message,
  isSending,
  onToChange,
  onSubjectChange,
  onMessageChange,
  onSend,
  onDiscard,
}) => {
  return (
    <div className="flex-1 flex flex-col h-full">
      <div className="p-4 border-b border-gray-200/50 dark:border-white/5 flex items-center justify-between bg-white/50 dark:bg-white/[0.02] backdrop-blur-xl">
        <div className="flex items-center">
          <button
            onClick={onDiscard}
            className="mr-4 p-2 hover:bg-gray-200 dark:hover:bg-white/10 rounded-full transition-colors lg:hidden"
          >
            <ChevronLeft className="h-5 w-5 text-gray-500" />
          </button>
          <h2 className="text-lg font-bold text-gray-900 dark:text-white">
            New Message
          </h2>
        </div>
      </div>

      <div className="flex-1 overflow-y-auto p-4 sm:p-6 lg:p-8 bg-gray-50/50 dark:bg-black/20 custom-scrollbar">
        <div className="max-w-4xl mx-auto bg-white dark:bg-[#1e2028] rounded-2xl shadow-sm border border-gray-200 dark:border-white/5 overflow-hidden flex flex-col min-h-[600px]">
          <form onSubmit={onSend} className="flex flex-col flex-1">
            {/* Header Fields */}
            <div className="px-6 py-4 space-y-4 border-b border-gray-100 dark:border-white/5">
              <div className="flex items-center group">
                <label className="w-16 text-sm font-bold text-gray-700 dark:text-gray-300 group-focus-within:text-indigo-600 dark:group-focus-within:text-indigo-400 transition-colors">
                  To
                </label>
                <input
                  type="email"
                  required
                  value={to}
                  onChange={(e) => onToChange(e.target.value)}
                  className="flex-1 py-2 bg-transparent border-none focus:ring-0 text-gray-900 dark:text-white placeholder-gray-300 dark:placeholder-gray-600 text-sm"
                  placeholder="recipient@example.com"
                />
                <div className="hidden group-focus-within:flex space-x-2 text-xs text-gray-400">
                  <button
                    type="button"
                    className="hover:text-indigo-600 dark:hover:text-indigo-400 font-medium"
                  >
                    Cc
                  </button>
                  <button
                    type="button"
                    className="hover:text-indigo-600 dark:hover:text-indigo-400 font-medium"
                  >
                    Bcc
                  </button>
                </div>
              </div>
              <div className="h-px bg-gray-100 dark:bg-white/5 w-full" />
              <div className="flex items-center group">
                <label className="w-16 text-sm font-bold text-gray-700 dark:text-gray-300 group-focus-within:text-indigo-600 dark:group-focus-within:text-indigo-400 transition-colors">
                  Subject
                </label>
                <input
                  type="text"
                  required
                  value={subject}
                  onChange={(e) => onSubjectChange(e.target.value)}
                  className="flex-1 py-2 bg-transparent border-none focus:ring-0 text-gray-900 dark:text-white placeholder-gray-300 dark:placeholder-gray-600 text-sm font-medium"
                  placeholder="What's this about?"
                />
              </div>
            </div>

            {/* Editor Toolbar */}
            <div className="px-4 py-2 bg-gray-50 dark:bg-white/5 border-b border-gray-100 dark:border-white/5 flex items-center space-x-1">
              <button
                type="button"
                className="p-1.5 text-gray-500 hover:text-gray-700 dark:text-gray-400 dark:hover:text-gray-200 hover:bg-gray-200 dark:hover:bg-white/10 rounded transition-colors"
                title="Bold"
              >
                <span className="font-bold text-xs">B</span>
              </button>
              <button
                type="button"
                className="p-1.5 text-gray-500 hover:text-gray-700 dark:text-gray-400 dark:hover:text-gray-200 hover:bg-gray-200 dark:hover:bg-white/10 rounded transition-colors"
                title="Italic"
              >
                <span className="italic text-xs">I</span>
              </button>
              <button
                type="button"
                className="p-1.5 text-gray-500 hover:text-gray-700 dark:text-gray-400 dark:hover:text-gray-200 hover:bg-gray-200 dark:hover:bg-white/10 rounded transition-colors"
                title="Underline"
              >
                <span className="underline text-xs">U</span>
              </button>
              <div className="w-px h-4 bg-gray-300 dark:bg-white/10 mx-2" />
              <button
                type="button"
                className="p-1.5 text-gray-500 hover:text-gray-700 dark:text-gray-400 dark:hover:text-gray-200 hover:bg-gray-200 dark:hover:bg-white/10 rounded transition-colors"
                title="Attach File"
              >
                <Paperclip className="h-4 w-4" />
              </button>
              <button
                type="button"
                className="p-1.5 text-gray-500 hover:text-gray-700 dark:text-gray-400 dark:hover:text-gray-200 hover:bg-gray-200 dark:hover:bg-white/10 rounded transition-colors"
                title="Insert Link"
              >
                <Type className="h-4 w-4" />
              </button>
            </div>

            {/* Message Body */}
            <div className="flex-1 relative">
              <textarea
                required
                value={message}
                onChange={(e) => onMessageChange(e.target.value)}
                className="w-full h-full p-6 bg-transparent border-none focus:ring-0 resize-none text-gray-900 dark:text-white placeholder-gray-300 dark:placeholder-gray-600 leading-relaxed custom-scrollbar"
                placeholder="Write your message here..."
              />
            </div>

            {/* Footer Actions */}
            <div className="px-6 py-4 bg-gray-50 dark:bg-white/5 border-t border-gray-100 dark:border-white/5 flex items-center justify-between">
              <button
                type="button"
                onClick={onDiscard}
                className="text-sm font-medium text-gray-500 hover:text-gray-700 dark:text-gray-400 dark:hover:text-gray-200 transition-colors"
              >
                Discard Draft
              </button>
              <div className="flex items-center space-x-3">
                <button
                  type="button"
                  className="p-2 text-gray-400 hover:text-gray-600 dark:hover:text-gray-300 rounded-full hover:bg-gray-200 dark:hover:bg-white/10 transition-colors"
                >
                  <MoreVertical className="h-5 w-5" />
                </button>
                <Button
                  type="submit"
                  disabled={isSending}
                  isLoading={isSending}
                  className="shadow-lg shadow-indigo-500/20"
                >
                  <Send className="h-4 w-4 mr-2" />
                  Send Message
                </Button>
              </div>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
};

export default EmailCompose;
