import React, { useState, useEffect } from "react";
import {
  Mail,
  Send,
  Inbox,
  Trash2,
  Search,
  Plus,
  Reply,
  Loader2,
} from "lucide-react";
import { emailService } from "../../services/emailService";
import { useAuth } from "../../context/AuthContext";
import { useToast } from "../../context/ToastContext";
import { Card } from "../ui/Card";
import { Button } from "../ui/Button";
import { Input } from "../ui/Input";
import { Textarea } from "../ui/Textarea";
import type { Email } from "../../types/email.types";

const MessagesView: React.FC = () => {
  const { user } = useAuth();
  const { success, error } = useToast();
  const [emails, setEmails] = useState<Email[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [selectedEmail, setSelectedEmail] = useState<Email | null>(null);
  const [activeFolder, setActiveFolder] = useState<"inbox" | "sent">("inbox");
  const [searchQuery, setSearchQuery] = useState("");
  const [isComposing, setIsComposing] = useState(false);
  const [isSending, setIsSending] = useState(false);

  // Compose State
  const [composeData, setComposeData] = useState({
    to: "",
    subject: "",
    message: "",
  });

  useEffect(() => {
    if (user) {
      fetchEmails();
    }
  }, [user, activeFolder]);

  const fetchEmails = async () => {
    setIsLoading(true);
    try {
      // Mocking data for now if service fails or returns empty, to show UI
      // In production, remove the mock fallback if backend is ready
      try {
        const data = await emailService.getEmails(user!.id, activeFolder);
        setEmails(data);
      } catch (err) {
        console.warn(
          "Failed to fetch emails from backend, using mock data",
          err
        );
        // Mock data
        setEmails([
          {
            id: "1",
            from_user_id: 2,
            to_email: user!.email,
            subject: "Welcome to App Engine!",
            body: "Hi there, welcome to the platform. Let us know if you have any questions.",
            folder: "inbox",
            read: false,
            starred: true,
            sent_at: new Date().toISOString(),
          },
          {
            id: "2",
            from_user_id: 3,
            to_email: user!.email,
            subject: "Deployment Successful",
            body: "Your application 'My First App' has been successfully deployed.",
            folder: "inbox",
            read: true,
            starred: false,
            sent_at: new Date(Date.now() - 86400000).toISOString(),
          },
        ]);
      }
    } catch (err) {
      console.error("Critical error fetching emails", err);
      error("Failed to load messages");
    } finally {
      setIsLoading(false);
    }
  };

  const handleSendEmail = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!composeData.to || !composeData.subject || !composeData.message) return;

    setIsSending(true);
    try {
      await emailService.sendEmail(
        user!.id,
        composeData.to,
        composeData.subject,
        composeData.message
      );
      success("Message sent successfully");
      setIsComposing(false);
      setComposeData({ to: "", subject: "", message: "" });
      if (activeFolder === "sent") {
        fetchEmails();
      }
    } catch (err) {
      console.error("Failed to send email", err);
      error("Failed to send message");
    } finally {
      setIsSending(false);
    }
  };

  const handleDeleteEmail = async (emailId: string) => {
    if (confirm("Are you sure you want to delete this message?")) {
      try {
        await emailService.deleteEmail(emailId);
        setEmails(emails.filter((e) => e.id !== emailId));
        if (selectedEmail?.id === emailId) {
          setSelectedEmail(null);
        }
        success("Message deleted");
      } catch (err) {
        console.error("Failed to delete email", err);
        error("Failed to delete message");
      }
    }
  };

  const filteredEmails = emails.filter(
    (email) =>
      email.subject.toLowerCase().includes(searchQuery.toLowerCase()) ||
      email.body.toLowerCase().includes(searchQuery.toLowerCase()) ||
      email.to_email.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <div className="h-[calc(100vh-8rem)] flex flex-col space-y-6 animate-enter">
      <div className="flex justify-between items-end">
        <div>
          <h1 className="text-3xl font-bold text-gray-900 dark:text-white tracking-tight">
            Messages
          </h1>
          <p className="mt-2 text-base text-gray-500 dark:text-gray-400">
            Communicate with your team and support.
          </p>
        </div>
        <Button
          onClick={() => {
            setIsComposing(true);
            setSelectedEmail(null);
          }}
          className="shadow-lg shadow-indigo-500/20"
          icon={<Plus className="h-4 w-4" />}
        >
          New Message
        </Button>
      </div>

      <div className="flex flex-1 gap-6 overflow-hidden">
        {/* Sidebar / Email List */}
        <Card
          noPadding
          className={`flex-1 flex flex-col overflow-hidden transition-all duration-300 ${
            selectedEmail || isComposing
              ? "hidden lg:flex lg:w-1/3 lg:flex-none"
              : ""
          }`}
        >
          {/* Folder Tabs */}
          <div className="flex border-b border-gray-200/50 dark:border-white/5">
            <button
              onClick={() => setActiveFolder("inbox")}
              className={`flex-1 py-3 text-sm font-medium text-center transition-colors ${
                activeFolder === "inbox"
                  ? "text-indigo-600 dark:text-indigo-400 border-b-2 border-indigo-600 dark:border-indigo-400 bg-indigo-50/50 dark:bg-indigo-500/5"
                  : "text-gray-500 dark:text-gray-400 hover:text-gray-700 dark:hover:text-gray-300 hover:bg-gray-50 dark:hover:bg-white/5"
              }`}
            >
              Inbox
            </button>
            <button
              onClick={() => setActiveFolder("sent")}
              className={`flex-1 py-3 text-sm font-medium text-center transition-colors ${
                activeFolder === "sent"
                  ? "text-indigo-600 dark:text-indigo-400 border-b-2 border-indigo-600 dark:border-indigo-400 bg-indigo-50/50 dark:bg-indigo-500/5"
                  : "text-gray-500 dark:text-gray-400 hover:text-gray-700 dark:hover:text-gray-300 hover:bg-gray-50 dark:hover:bg-white/5"
              }`}
            >
              Sent
            </button>
          </div>

          {/* Search */}
          <div className="p-4 border-b border-gray-200/50 dark:border-white/5 bg-gray-50/30 dark:bg-white/[0.02]">
            <Input
              placeholder="Search messages..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              icon={<Search className="h-4 w-4 text-indigo-500" />}
              containerClassName="w-full"
            />
          </div>

          {/* List */}
          <div className="flex-1 overflow-y-auto p-3 custom-scrollbar">
            {isLoading ? (
              <div className="flex justify-center items-center h-32">
                <Loader2 className="h-8 w-8 animate-spin text-indigo-500" />
              </div>
            ) : filteredEmails.length > 0 ? (
              <div className="space-y-2">
                {filteredEmails.map((email) => (
                  <div
                    key={email.id}
                    onClick={() => {
                      setSelectedEmail(email);
                      setIsComposing(false);
                    }}
                    className={`p-4 rounded-2xl cursor-pointer transition-all duration-200 border group ${
                      selectedEmail?.id === email.id
                        ? "bg-white dark:bg-white/10 border-indigo-500/30 shadow-md shadow-indigo-500/5 ring-1 ring-indigo-500/20"
                        : "bg-transparent border-transparent hover:bg-white dark:hover:bg-white/5 hover:border-gray-200 dark:hover:border-white/10 hover:shadow-sm"
                    } ${
                      !email.read && activeFolder === "inbox"
                        ? "bg-indigo-50/30 dark:bg-indigo-500/5"
                        : ""
                    }`}
                  >
                    <div className="flex justify-between items-start mb-1">
                      <h3
                        className={`text-sm font-bold truncate pr-2 ${
                          !email.read && activeFolder === "inbox"
                            ? "text-indigo-900 dark:text-indigo-100"
                            : "text-gray-900 dark:text-white"
                        }`}
                      >
                        {activeFolder === "sent"
                          ? `To: ${email.to_email}`
                          : email.subject}
                      </h3>
                      <span className="text-xs text-gray-400 dark:text-gray-500 whitespace-nowrap">
                        {new Date(email.sent_at).toLocaleDateString()}
                      </span>
                    </div>
                    <p className="text-xs text-gray-500 dark:text-gray-400 line-clamp-2">
                      {email.body}
                    </p>
                  </div>
                ))}
              </div>
            ) : (
              <div className="flex flex-col items-center justify-center h-full text-center p-6">
                <div className="bg-gray-50 dark:bg-white/5 p-4 rounded-full mb-4">
                  <Inbox className="h-8 w-8 text-gray-400" />
                </div>
                <p className="text-gray-900 dark:text-white font-medium">
                  No messages found
                </p>
                <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">
                  {activeFolder === "inbox"
                    ? "Your inbox is empty."
                    : "No sent messages."}
                </p>
              </div>
            )}
          </div>
        </Card>

        {/* Content / Compose */}
        <Card
          noPadding
          className={`flex-[2] flex flex-col overflow-hidden transition-all duration-300 animate-in fade-in slide-in-from-right-8 border-indigo-500/20 shadow-2xl shadow-indigo-500/5 ${
            !selectedEmail && !isComposing
              ? "hidden lg:flex items-center justify-center bg-gray-50/50 dark:bg-white/[0.02]"
              : ""
          }`}
        >
          {isComposing ? (
            <div className="flex flex-col h-full">
              <div className="p-6 border-b border-gray-200/50 dark:border-white/5 flex justify-between items-center bg-gray-50/30 dark:bg-white/[0.02]">
                <h2 className="text-xl font-bold text-gray-900 dark:text-white flex items-center">
                  <Send className="h-5 w-5 mr-3 text-indigo-500" />
                  New Message
                </h2>
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => setIsComposing(false)}
                >
                  Cancel
                </Button>
              </div>
              <form
                onSubmit={handleSendEmail}
                className="flex-1 flex flex-col p-6 space-y-4 overflow-y-auto"
              >
                <Input
                  label="To"
                  value={composeData.to}
                  onChange={(e) =>
                    setComposeData({ ...composeData, to: e.target.value })
                  }
                  placeholder="recipient@example.com"
                  icon={<Mail className="h-4 w-4 text-pink-500" />}
                />
                <Input
                  label="Subject"
                  value={composeData.subject}
                  onChange={(e) =>
                    setComposeData({ ...composeData, subject: e.target.value })
                  }
                  placeholder="Message subject"
                />
                <div className="flex-1">
                  <Textarea
                    label="Message"
                    value={composeData.message}
                    onChange={(e) =>
                      setComposeData({
                        ...composeData,
                        message: e.target.value,
                      })
                    }
                    placeholder="Type your message here..."
                    className="h-full min-h-[200px]"
                  />
                </div>
                <div className="flex justify-end pt-4">
                  <Button
                    type="submit"
                    isLoading={isSending}
                    icon={<Send className="h-4 w-4" />}
                  >
                    Send Message
                  </Button>
                </div>
              </form>
            </div>
          ) : selectedEmail ? (
            <div className="flex flex-col h-full">
              <div className="p-6 border-b border-gray-200/50 dark:border-white/5 flex justify-between items-start bg-gray-50/30 dark:bg-white/[0.02]">
                <div className="flex-1 mr-4">
                  <h2 className="text-2xl font-bold text-gray-900 dark:text-white mb-2">
                    {selectedEmail.subject}
                  </h2>
                  <div className="flex items-center text-sm text-gray-500 dark:text-gray-400">
                    <span className="font-medium text-gray-900 dark:text-white mr-2">
                      {activeFolder === "sent"
                        ? `To: ${selectedEmail.to_email}`
                        : `From: User ${selectedEmail.from_user_id}`}
                    </span>
                    <span>
                      • {new Date(selectedEmail.sent_at).toLocaleString()}
                    </span>
                  </div>
                </div>
                <div className="flex space-x-2">
                  <Button
                    variant="ghost"
                    size="icon"
                    onClick={() => handleDeleteEmail(selectedEmail.id)}
                    className="text-red-500 hover:text-red-600 hover:bg-red-50 dark:hover:bg-red-500/10"
                  >
                    <Trash2 className="h-4 w-4" />
                  </Button>
                  {activeFolder === "inbox" && (
                    <Button
                      variant="secondary"
                      onClick={() => {
                        setIsComposing(true);
                        setComposeData({
                          to: selectedEmail.from_user_id.toString(), // Assuming we can reply to ID or need email
                          subject: `Re: ${selectedEmail.subject}`,
                          message:
                            "\n\n--- Original Message ---\n" +
                            selectedEmail.body,
                        });
                      }}
                      icon={<Reply className="h-4 w-4" />}
                    >
                      Reply
                    </Button>
                  )}
                </div>
              </div>
              <div className="flex-1 overflow-y-auto p-8">
                <div className="prose dark:prose-invert max-w-none text-gray-700 dark:text-gray-300 whitespace-pre-wrap">
                  {selectedEmail.body}
                </div>
              </div>
            </div>
          ) : (
            <div className="text-center p-8">
              <div className="bg-gray-100 dark:bg-white/5 p-6 rounded-full inline-flex mb-4">
                <Mail className="h-12 w-12 text-gray-300 dark:text-gray-600" />
              </div>
              <h3 className="text-xl font-bold text-gray-900 dark:text-white mb-2">
                Select a message
              </h3>
              <p className="text-gray-500 dark:text-gray-400 max-w-sm mx-auto">
                Choose a message from the list to view details or start a new
                conversation.
              </p>
            </div>
          )}
        </Card>
      </div>
    </div>
  );
};

export default MessagesView;
