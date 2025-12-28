import React, { useState } from "react";
import { X, Share2, Mail } from "lucide-react";

interface ShareModalProps {
  isOpen: boolean;
  onClose: () => void;
  applicationId: number | null;
  applicationName: string;
}

import { appService } from "../services/appService";
import { Button } from "./ui/Button";
import { Input } from "./ui/Input";

const ShareModal: React.FC<ShareModalProps> = ({
  isOpen,
  onClose,
  applicationId,
  applicationName,
}) => {
  const [email, setEmail] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [message, setMessage] = useState<{
    type: "success" | "error";
    text: string;
  } | null>(null);

  if (!isOpen || !applicationId) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    setMessage(null);

    try {
      const data = await appService.shareApplication(
        applicationId.toString(),
        email
      );
      setMessage({ type: "success", text: data.message });
      setEmail("");
      setTimeout(() => {
        onClose();
      }, 1500);
    } catch (error: any) {
      setMessage({
        type: "error",
        text: error.message || "Failed to share application",
      });
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-[1000] flex items-center justify-center bg-black/50 backdrop-blur-sm animate-in fade-in duration-200"
      onClick={onClose}
    >
      <div
        className="bg-white dark:bg-[#1a1d2d] rounded-2xl shadow-2xl w-full max-w-md overflow-hidden animate-in zoom-in-95 duration-200 border border-gray-100 dark:border-white/10"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between px-6 py-4 border-b border-gray-100 dark:border-white/5">
          <h3 className="text-lg font-semibold text-gray-900 dark:text-white">
            Share Application
          </h3>
          <button
            type="button"
            onClick={onClose}
            className="text-gray-400 hover:text-gray-600 dark:hover:text-gray-200 transition-colors"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-4">
          <div className="bg-indigo-50 dark:bg-indigo-500/10 p-4 rounded-xl flex items-start space-x-3 border border-indigo-100 dark:border-indigo-500/20">
            <Share2 className="h-5 w-5 text-indigo-600 dark:text-indigo-400 mt-0.5" />
            <div>
              <p className="text-sm font-medium text-indigo-900 dark:text-indigo-100">
                Sharing {applicationName}
              </p>
              <p className="text-xs text-indigo-700 dark:text-indigo-300 mt-1">
                Share this application with other users by entering their email
                address.
              </p>
            </div>
          </div>

          {message && (
            <div
              className={`p-3 text-sm rounded-lg border ${
                message.type === "success"
                  ? "bg-green-50 dark:bg-green-500/10 text-green-700 dark:text-green-400 border-green-100 dark:border-green-500/20"
                  : "bg-red-50 dark:bg-red-500/10 text-red-700 dark:text-red-400 border-red-100 dark:border-red-500/20"
              }`}
            >
              {message.text}
            </div>
          )}

          <Input
            id="email"
            label="User Email"
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="user@example.com"
            required
            icon={<Mail className="h-4 w-4 text-indigo-500" />}
          />

          <div className="flex justify-end space-x-3 pt-2">
            <Button type="button" variant="secondary" onClick={onClose}>
              Close
            </Button>
            <Button type="submit" isLoading={isLoading}>
              Share
            </Button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default ShareModal;
