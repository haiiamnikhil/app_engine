import React, { useState, useEffect } from "react";
import {
  Key,
  Plus,
  Trash2,
  Loader2,
  Shield,
  Moon,
  Sun,
  Bell,
  Tag,
} from "lucide-react";
import { settingsService } from "../../services/settingsService";
import { useAuth } from "../../context/AuthContext";
import { useTheme } from "../../context/ThemeContext";
import { useToast } from "../../context/ToastContext";
import { Card } from "../ui/Card";
import { Button } from "../ui/Button";
import { Input } from "../ui/Input";

import type { ApiKey } from "../../types/settings.types";
import type { NotificationPreference } from "../../types/notification.types";

const SettingsView: React.FC = () => {
  const { user } = useAuth();
  const { theme, toggleTheme } = useTheme();
  const { success, error } = useToast();
  const [activeTab, setActiveTab] = useState<
    "api-keys" | "notifications" | "security" | "appearance"
  >("api-keys");

  // API Keys State
  const [apiKeys, setApiKeys] = useState<ApiKey[]>([]);
  const [isLoadingKeys, setIsLoadingKeys] = useState(false);
  const [newKeyName, setNewKeyName] = useState("");
  const [isCreatingKey, setIsCreatingKey] = useState(false);

  // Notification State
  const [notificationPrefs, setNotificationPrefs] =
    useState<NotificationPreference>({
      email_deployment_success: true,
      email_deployment_failed: true,
      email_new_login: false,
      email_new_version: true,
      email_app_share: true,
      browser_deployment: true,
    });

  // Security State
  const [passwords, setPasswords] = useState({
    current: "",
    new: "",
    confirm: "",
  });

  useEffect(() => {
    if (activeTab === "api-keys" && user) {
      fetchApiKeys();
    } else if (activeTab === "notifications" && user) {
      fetchNotificationPrefs();
    }
  }, [activeTab, user]);

  const fetchApiKeys = async () => {
    setIsLoadingKeys(true);
    try {
      const data = await settingsService.getApiKeys(user!.id);
      setApiKeys(data);
    } catch (error) {
      console.error("Failed to fetch API keys", error);
    } finally {
      setIsLoadingKeys(false);
    }
  };

  const fetchNotificationPrefs = async () => {
    try {
      const data = await settingsService.getNotificationPreferences(user!.id);
      setNotificationPrefs(data);
    } catch (error) {
      console.error("Failed to fetch notification preferences", error);
    }
  };

  const handleCreateApiKey = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newKeyName.trim()) return;

    setIsCreatingKey(true);
    try {
      await settingsService.createApiKey({
        name: newKeyName,
        type: "production",
        owner_id: user!.id,
      });
      setNewKeyName("");
      fetchApiKeys();
      success("API key created successfully");
    } catch (err) {
      console.error("Failed to create API key", err);
      error("Failed to create API key");
    } finally {
      setIsCreatingKey(false);
    }
  };

  const handleDeleteApiKey = async (keyId: number) => {
    if (confirm("Are you sure you want to delete this API key?")) {
      try {
        await settingsService.deleteApiKey(keyId);
        setApiKeys(apiKeys.filter((k) => k.id !== keyId));
        success("API key deleted successfully");
      } catch (err) {
        console.error("Failed to delete API key", err);
        error("Failed to delete API key");
      }
    }
  };

  const handleUpdateNotification = async (key: string, value: boolean) => {
    const newPrefs = { ...notificationPrefs, [key]: value };
    setNotificationPrefs(newPrefs);
    try {
      await settingsService.updateNotificationPreferences({
        user_id: user!.id,
        ...newPrefs,
      });
      success("Notification preferences updated");
    } catch (err) {
      console.error("Failed to update notification preferences", err);
      error("Failed to update notification preferences");
      setNotificationPrefs(notificationPrefs);
    }
  };

  const handleChangePassword = (e: React.FormEvent) => {
    e.preventDefault();
    if (passwords.new !== passwords.confirm) {
      error("New passwords don't match");
      return;
    }
    // Mock implementation
    success("Password change functionality coming soon");
    setPasswords({ current: "", new: "", confirm: "" });
  };

  const tabs: {
    id: "api-keys" | "notifications" | "security" | "appearance";
    label: string;
    icon: any;
  }[] = [
    { id: "api-keys", label: "API Keys", icon: Key },
    { id: "notifications", label: "Notifications", icon: Bell },
    { id: "security", label: "Security", icon: Shield },
    { id: "appearance", label: "Appearance", icon: Sun },
  ];

  return (
    <div className="space-y-8 animate-enter">
      <div>
        <h1 className="text-3xl font-bold text-gray-900 dark:text-white tracking-tight">
          Settings
        </h1>
        <p className="mt-2 text-sm text-gray-500 dark:text-gray-400">
          Manage your account settings and preferences
        </p>
      </div>

      <div className="flex flex-col lg:flex-row gap-8">
        {/* Sidebar Navigation */}
        <div className="w-full lg:w-64 flex-shrink-0">
          <div className="sticky top-8">
            <nav className="space-y-1">
              {tabs.map((tab) => {
                const Icon = tab.icon;
                return (
                  <button
                    key={tab.id}
                    onClick={() => setActiveTab(tab.id)}
                    className={`w-full flex items-center px-4 py-3 text-sm font-medium rounded-xl transition-all duration-200 ${
                      activeTab === tab.id
                        ? "bg-white dark:bg-white/10 text-indigo-600 dark:text-white shadow-sm ring-1 ring-gray-200 dark:ring-white/10"
                        : "text-gray-500 dark:text-gray-400 hover:bg-gray-50 dark:hover:bg-white/5 hover:text-gray-900 dark:hover:text-white"
                    }`}
                  >
                    <Icon
                      className={`mr-3 h-5 w-5 ${
                        activeTab === tab.id
                          ? "text-indigo-600 dark:text-indigo-400"
                          : "text-gray-400 dark:text-gray-500"
                      }`}
                    />
                    {tab.label}
                  </button>
                );
              })}
            </nav>
          </div>
        </div>

        {/* Content Area */}
        <div className="flex-1 space-y-6">
          {activeTab === "api-keys" && (
            <div className="space-y-6 animate-in fade-in slide-in-from-right-4 duration-300">
              <Card className="p-6">
                <div className="flex justify-between items-center mb-6">
                  <div>
                    <h3 className="text-xl font-bold text-gray-900 dark:text-white">
                      API Keys
                    </h3>
                    <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">
                      Manage API keys for accessing the App Engine API
                      programmatically.
                    </p>
                  </div>
                </div>

                <form
                  onSubmit={handleCreateApiKey}
                  className="flex gap-4 items-end bg-gray-50 dark:bg-white/5 p-4 rounded-xl border border-gray-100 dark:border-white/5 mb-6"
                >
                  <div className="flex-1">
                    <Input
                      label="New Key Name"
                      value={newKeyName}
                      onChange={(e) => setNewKeyName(e.target.value)}
                      placeholder="e.g., CI/CD Pipeline"
                      icon={<Tag className="h-4 w-4 text-indigo-500" />}
                      className="bg-white dark:bg-black/20"
                    />
                  </div>
                  <Button
                    type="submit"
                    disabled={isCreatingKey || !newKeyName.trim()}
                    isLoading={isCreatingKey}
                    className="mb-[2px]"
                  >
                    <Plus className="h-4 w-4 mr-2" />
                    Create Key
                  </Button>
                </form>

                <div className="space-y-3">
                  {isLoadingKeys ? (
                    <div className="text-center py-12">
                      <Loader2 className="h-8 w-8 animate-spin mx-auto text-indigo-600" />
                    </div>
                  ) : apiKeys.length > 0 ? (
                    apiKeys.map((key) => (
                      <div
                        key={key.id}
                        className="flex items-center justify-between p-4 border border-gray-200 dark:border-white/5 rounded-xl bg-white dark:bg-white/5 hover:border-indigo-200 dark:hover:border-indigo-500/30 transition-colors group"
                      >
                        <div className="flex items-center space-x-4">
                          <div className="p-2 bg-indigo-50 dark:bg-indigo-500/20 rounded-lg group-hover:scale-110 transition-transform duration-300">
                            <Key className="h-5 w-5 text-indigo-600 dark:text-indigo-400" />
                          </div>
                          <div>
                            <p className="text-sm font-bold text-gray-900 dark:text-white">
                              {key.name}
                            </p>
                            <p className="text-xs text-gray-500 dark:text-gray-400 font-mono mt-0.5">
                              {key.key_prefix}••••••••••••••••
                            </p>
                          </div>
                        </div>
                        <div className="flex items-center space-x-4">
                          <span className="text-xs text-gray-400 dark:text-gray-500 font-medium">
                            Created{" "}
                            {new Date(key.created_at).toLocaleDateString()}
                          </span>
                          <button
                            onClick={() => handleDeleteApiKey(key.id)}
                            className="p-2 text-gray-400 hover:text-red-600 dark:hover:text-red-400 hover:bg-red-50 dark:hover:bg-red-500/10 rounded-lg transition-colors"
                          >
                            <Trash2 className="h-4 w-4" />
                          </button>
                        </div>
                      </div>
                    ))
                  ) : (
                    <div className="text-center py-12 text-sm text-gray-500 dark:text-gray-400 bg-gray-50/30 dark:bg-white/[0.02] rounded-xl border border-dashed border-gray-200 dark:border-white/10">
                      No API keys found. Create one to get started.
                    </div>
                  )}
                </div>
              </Card>
            </div>
          )}

          {activeTab === "notifications" && (
            <div className="space-y-6 animate-in fade-in slide-in-from-right-4 duration-300">
              <Card className="p-6">
                <div className="mb-6">
                  <h3 className="text-xl font-bold text-gray-900 dark:text-white">
                    Notification Preferences
                  </h3>
                  <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">
                    Choose what updates you want to receive via email.
                  </p>
                </div>

                <div className="space-y-4">
                  {[
                    {
                      id: "email_deployment_success",
                      label: "Deployment Success",
                      desc: "Get notified when your application is successfully deployed.",
                    },
                    {
                      id: "email_deployment_failed",
                      label: "Deployment Failure",
                      desc: "Get notified if your deployment fails.",
                    },
                    {
                      id: "email_new_login",
                      label: "New Login",
                      desc: "Get notified when a new login occurs on your account.",
                    },
                  ].map((item) => (
                    <div
                      key={item.id}
                      className="flex items-start p-4 rounded-xl border border-gray-200 dark:border-white/5 hover:bg-gray-50 dark:hover:bg-white/5 transition-colors"
                    >
                      <div className="flex items-center h-5 mt-1">
                        <input
                          id={item.id}
                          type="checkbox"
                          checked={
                            notificationPrefs[
                              item.id as keyof NotificationPreference
                            ]
                          }
                          onChange={(e) =>
                            handleUpdateNotification(item.id, e.target.checked)
                          }
                          className="w-4 h-4 text-indigo-600 bg-gray-100 border-gray-300 rounded focus:ring-indigo-500 dark:focus:ring-indigo-600 dark:ring-offset-gray-800 focus:ring-2 dark:bg-gray-700 dark:border-gray-600"
                        />
                      </div>
                      <div className="ml-4">
                        <label
                          htmlFor={item.id}
                          className="text-sm font-bold text-gray-900 dark:text-white cursor-pointer select-none"
                        >
                          {item.label}
                        </label>
                        <p className="text-sm text-gray-500 dark:text-gray-400 mt-0.5">
                          {item.desc}
                        </p>
                      </div>
                    </div>
                  ))}
                </div>
              </Card>
            </div>
          )}

          {activeTab === "security" && (
            <div className="space-y-6 animate-in fade-in slide-in-from-right-4 duration-300">
              <Card className="p-6">
                <div className="mb-6">
                  <h3 className="text-xl font-bold text-gray-900 dark:text-white">
                    Change Password
                  </h3>
                  <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">
                    Ensure your account is using a long, random password to stay
                    secure.
                  </p>
                </div>

                <form
                  onSubmit={handleChangePassword}
                  className="space-y-6 max-w-md"
                >
                  <Input
                    type="password"
                    label="Current Password"
                    value={passwords.current}
                    onChange={(e) =>
                      setPasswords({ ...passwords, current: e.target.value })
                    }
                    icon={<Key className="h-4 w-4 text-violet-500" />}
                  />
                  <Input
                    type="password"
                    label="New Password"
                    value={passwords.new}
                    onChange={(e) =>
                      setPasswords({ ...passwords, new: e.target.value })
                    }
                    icon={<Key className="h-4 w-4 text-violet-500" />}
                  />
                  <Input
                    type="password"
                    label="Confirm New Password"
                    value={passwords.confirm}
                    onChange={(e) =>
                      setPasswords({ ...passwords, confirm: e.target.value })
                    }
                    icon={<Key className="h-4 w-4 text-violet-500" />}
                  />
                  <div className="flex justify-end">
                    <Button type="submit">Update Password</Button>
                  </div>
                </form>
              </Card>
            </div>
          )}

          {activeTab === "appearance" && (
            <div className="space-y-6 animate-in fade-in slide-in-from-right-4 duration-300">
              <Card className="p-6">
                <div className="mb-6">
                  <h3 className="text-xl font-bold text-gray-900 dark:text-white">
                    Appearance
                  </h3>
                  <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">
                    Customize the look and feel of the application.
                  </p>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                  <button
                    onClick={() => theme !== "light" && toggleTheme()}
                    className={`relative p-4 rounded-2xl border-2 text-left transition-all duration-300 group ${
                      theme === "light"
                        ? "border-indigo-600 bg-indigo-50 dark:bg-indigo-900/20 ring-2 ring-indigo-600/20"
                        : "border-gray-200 dark:border-white/10 hover:border-gray-300 dark:hover:border-white/20 hover:bg-gray-50 dark:hover:bg-white/5"
                    }`}
                  >
                    <div className="flex items-center justify-between mb-3">
                      <div
                        className={`p-2 rounded-lg ${
                          theme === "light"
                            ? "bg-indigo-100 text-indigo-600"
                            : "bg-gray-100 dark:bg-white/10 text-gray-500"
                        }`}
                      >
                        <Sun className="h-5 w-5" />
                      </div>
                      {theme === "light" && (
                        <div className="h-2 w-2 rounded-full bg-indigo-600 shadow-sm shadow-indigo-500" />
                      )}
                    </div>
                    <p
                      className={`text-base font-bold ${
                        theme === "light"
                          ? "text-indigo-900 dark:text-indigo-100"
                          : "text-gray-900 dark:text-white"
                      }`}
                    >
                      Light
                    </p>
                    <p className="text-xs text-gray-500 mt-1">
                      Default light theme
                    </p>
                  </button>

                  <button
                    onClick={() => theme !== "dark" && toggleTheme()}
                    className={`relative p-4 rounded-2xl border-2 text-left transition-all duration-300 group ${
                      theme === "dark"
                        ? "border-indigo-600 bg-indigo-50 dark:bg-indigo-900/20 ring-2 ring-indigo-600/20"
                        : "border-gray-200 dark:border-white/10 hover:border-gray-300 dark:hover:border-white/20 hover:bg-gray-50 dark:hover:bg-white/5"
                    }`}
                  >
                    <div className="flex items-center justify-between mb-3">
                      <div
                        className={`p-2 rounded-lg ${
                          theme === "dark"
                            ? "bg-indigo-100 text-indigo-600"
                            : "bg-gray-100 dark:bg-white/10 text-gray-500"
                        }`}
                      >
                        <Moon className="h-5 w-5" />
                      </div>
                      {theme === "dark" && (
                        <div className="h-2 w-2 rounded-full bg-indigo-600 shadow-sm shadow-indigo-500" />
                      )}
                    </div>
                    <p
                      className={`text-base font-bold ${
                        theme === "dark"
                          ? "text-indigo-900 dark:text-indigo-100"
                          : "text-gray-900 dark:text-white"
                      }`}
                    >
                      Dark
                    </p>
                    <p className="text-xs text-gray-500 mt-1">
                      Premium dark theme
                    </p>
                  </button>
                </div>
              </Card>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default SettingsView;
