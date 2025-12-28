import React, { useState } from "react";
import { useToast } from "../../context/ToastContext";
import EmailSidebar from "./email/EmailSidebar";
import EmailList from "./email/EmailList";
import EmailCompose from "./email/EmailCompose";
import EmailRead from "./email/EmailRead";

// Mock Data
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

const MOCK_EMAILS: Email[] = [
  {
    id: "1",
    from: "Alice Smith",
    to: "me",
    subject: "Project Update: Q4 Goals",
    preview: "Hi team, just wanted to share the latest updates on...",
    body: "Hi team,\n\nJust wanted to share the latest updates on our Q4 goals. We are making great progress on the frontend migration. The new dashboard is looking fantastic.\n\nBest,\nAlice",
    date: "10:30 AM",
    read: false,
    starred: true,
    folder: "inbox",
    avatarColor: "bg-blue-500",
  },
  {
    id: "2",
    from: "Bob Johnson",
    to: "me",
    subject: "Meeting Reschedule",
    preview: "Can we move our 1:1 to tomorrow?",
    body: "Hey,\n\nCan we move our 1:1 to tomorrow? Something urgent came up.\n\nThanks,\nBob",
    date: "Yesterday",
    read: true,
    starred: false,
    folder: "inbox",
    avatarColor: "bg-green-500",
  },
  {
    id: "3",
    from: "Support Team",
    to: "me",
    subject: "Ticket #1234 Resolved",
    preview: "Your support ticket has been marked as resolved.",
    body: "Hello,\n\nYour support ticket #1234 regarding the login issue has been resolved. Please verify and let us know if you face any further issues.\n\nRegards,\nSupport",
    date: "Dec 23",
    read: true,
    starred: false,
    folder: "inbox",
    avatarColor: "bg-purple-500",
  },
  {
    id: "4",
    from: "me",
    to: "Carol White",
    subject: "Re: Design Assets",
    preview: "Here are the assets you requested.",
    body: "Hi Carol,\n\nHere are the assets you requested. Let me know if you need anything else.\n\nCheers,",
    date: "Dec 22",
    read: true,
    starred: false,
    folder: "sent",
    avatarColor: "bg-gray-500",
  },
];

type View = "list" | "compose" | "read";
type Folder = "inbox" | "sent" | "drafts" | "trash";

const EmailView: React.FC = () => {
  const { success, error } = useToast();
  const [currentView, setCurrentView] = useState<View>("list");
  const [currentFolder, setCurrentFolder] = useState<Folder>("inbox");
  const [selectedEmail, setSelectedEmail] = useState<Email | null>(null);
  const [searchQuery, setSearchQuery] = useState("");
  const [emails, setEmails] = useState<Email[]>(MOCK_EMAILS);

  // Compose State
  const [composeData, setComposeData] = useState({
    to: "",
    subject: "",
    message: "",
  });
  const [isSending, setIsSending] = useState(false);

  const filteredEmails = emails.filter(
    (email) =>
      email.folder === currentFolder &&
      (email.subject.toLowerCase().includes(searchQuery.toLowerCase()) ||
        email.from.toLowerCase().includes(searchQuery.toLowerCase()) ||
        email.preview.toLowerCase().includes(searchQuery.toLowerCase()))
  );

  const unreadCount = emails.filter(
    (e) => e.folder === "inbox" && !e.read
  ).length;

  const handleSend = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSending(true);
    try {
      await new Promise((resolve) => setTimeout(resolve, 1000));

      const newEmail: Email = {
        id: Date.now().toString(),
        from: "me",
        to: composeData.to,
        subject: composeData.subject,
        preview: composeData.message.substring(0, 50) + "...",
        body: composeData.message,
        date: "Just now",
        read: true,
        starred: false,
        folder: "sent",
        avatarColor: "bg-indigo-500",
      };

      setEmails([newEmail, ...emails]);
      success("Email sent successfully!");
      setComposeData({ to: "", subject: "", message: "" });
      setCurrentView("list");
      setCurrentFolder("sent");
    } catch {
      error("Failed to send email");
    } finally {
      setIsSending(false);
    }
  };

  const handleCompose = () => {
    setComposeData({ to: "", subject: "", message: "" });
    setCurrentView("compose");
    setSelectedEmail(null);
  };

  const handleEmailClick = (email: Email) => {
    setSelectedEmail(email);
    setCurrentView("read");
    // Mark as read
    setEmails(
      emails.map((e) => (e.id === email.id ? { ...e, read: true } : e))
    );
  };

  const handleFolderChange = (folder: Folder) => {
    setCurrentFolder(folder);
    setCurrentView("list");
    setSelectedEmail(null);
  };

  const toggleStar = (id: string) => {
    setEmails(
      emails.map((e) => (e.id === id ? { ...e, starred: !e.starred } : e))
    );
  };

  const deleteEmail = (id: string) => {
    setEmails(emails.map((e) => (e.id === id ? { ...e, folder: "trash" } : e)));
    if (selectedEmail?.id === id) {
      setCurrentView("list");
      setSelectedEmail(null);
    }
    success("Moved to trash");
  };

  return (
    <div className="h-[calc(100vh-8rem)] flex flex-col lg:flex-row glass-panel rounded-2xl overflow-hidden">
      {/* Sidebar */}
      <EmailSidebar
        currentFolder={currentFolder}
        currentView={currentView}
        unreadCount={unreadCount}
        onFolderChange={handleFolderChange}
        onCompose={handleCompose}
      />

      {/* Main Content Area */}
      <div className="flex-1 flex flex-col min-w-0 bg-white/50 dark:bg-[#1e2028]/50 backdrop-blur-sm">
        {/* List View */}
        {currentView === "list" && (
          <EmailList
            currentFolder={currentFolder}
            emails={filteredEmails}
            searchQuery={searchQuery}
            onSearchChange={setSearchQuery}
            onEmailClick={handleEmailClick}
            onStar={toggleStar}
            onDelete={deleteEmail}
          />
        )}

        {/* Compose View */}
        {currentView === "compose" && (
          <EmailCompose
            to={composeData.to}
            subject={composeData.subject}
            message={composeData.message}
            isSending={isSending}
            onToChange={(value) =>
              setComposeData({ ...composeData, to: value })
            }
            onSubjectChange={(value) =>
              setComposeData({ ...composeData, subject: value })
            }
            onMessageChange={(value) =>
              setComposeData({ ...composeData, message: value })
            }
            onSend={handleSend}
            onDiscard={() => setCurrentView("list")}
          />
        )}

        {/* Read View */}
        {currentView === "read" && selectedEmail && (
          <EmailRead
            email={selectedEmail}
            onBack={() => setCurrentView("list")}
            onDelete={(e) => {
              e.stopPropagation();
              deleteEmail(selectedEmail.id);
            }}
            onStar={(e) => {
              e.stopPropagation();
              toggleStar(selectedEmail.id);
            }}
          />
        )}
      </div>
    </div>
  );
};

export default EmailView;
