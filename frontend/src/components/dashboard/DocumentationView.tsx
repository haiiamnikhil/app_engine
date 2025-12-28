import React, { useState, useEffect } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { BookOpen, ChevronRight, Edit2, X, Tag } from "lucide-react";
import { appService } from "../../services/appService";
import { versionService } from "../../services/versionService";
import { docService } from "../../services/docService";
import { useAuth } from "../../context/AuthContext";
import DocViewer from "../DocViewer";
import DocEditor from "../DocEditor";
import { useToast } from "../../context/ToastContext";
import { Card } from "../ui/Card";
import { Button } from "../ui/Button";
import { Loader } from "../ui/Loader";
import { Select } from "../ui/Select";

const DocumentationView: React.FC = () => {
  const { user } = useAuth();
  const { success, error } = useToast();
  const { appName, versionNumber } = useParams<{
    appName: string;
    versionNumber: string;
  }>();
  const navigate = useNavigate();
  const [applications, setApplications] = useState<any[]>([]);
  const [selectedApp, setSelectedApp] = useState<any | null>(null);
  const [versions, setVersions] = useState<any[]>([]);
  const [selectedVersion, setSelectedVersion] = useState<any | null>(null);
  const [docContent, setDocContent] = useState<string>("");
  const [isEditing, setIsEditing] = useState(false);
  const [isLoadingDoc, setIsLoadingDoc] = useState(false);
  const [isSaving, setIsSaving] = useState(false);

  useEffect(() => {
    const fetchApps = async () => {
      if (user) {
        try {
          const response = await appService.getApplications(
            user.id,
            user.email,
            1,
            100
          );
          setApplications(response.items);
        } catch (error) {
          console.error("Failed to fetch applications", error);
        }
      }
    };
    fetchApps();
  }, [user]);

  useEffect(() => {
    const syncApp = async () => {
      if (appName) {
        // Try to find in loaded list first
        let app = applications.find((a) => a.name === appName);

        // If not found (e.g. direct link), fetch by name
        if (!app && user) {
          try {
            app = await appService.getApplicationByName(appName);
          } catch (err) {
            console.error("Failed to fetch app by name", err);
            error("Application not found");
          }
        }

        if (app) {
          setSelectedApp(app);
        }
      } else {
        setSelectedApp(null);
      }
    };
    syncApp();
  }, [appName, applications, user]);

  useEffect(() => {
    const fetchVersions = async () => {
      if (selectedApp) {
        try {
          const data = await versionService.getVersions(selectedApp.id);
          setVersions(data);

          if (versionNumber) {
            const ver = data.find(
              (v: any) => v.version_number === versionNumber
            );
            if (ver) {
              setSelectedVersion(ver);
              return;
            }
          }

          if (data.length > 0 && !versionNumber) {
            setSelectedVersion(data[0]);
          } else if (!versionNumber) {
            setSelectedVersion(null);
            setDocContent("");
          }
        } catch (error) {
          console.error("Failed to fetch versions", error);
        }
      }
    };
    fetchVersions();
  }, [selectedApp, versionNumber]);

  useEffect(() => {
    const fetchDoc = async () => {
      if (selectedApp && selectedVersion) {
        setIsLoadingDoc(true);
        try {
          const data = await docService.getDocumentation(
            selectedApp.id,
            selectedVersion.version_number
          );
          setDocContent(
            data.content ||
              "# No documentation available\n\nClick edit to add documentation."
          );
        } catch {
          setDocContent(
            "# No documentation available\n\nClick edit to add documentation."
          );
        } finally {
          setIsLoadingDoc(false);
        }
      }
    };
    fetchDoc();
  }, [selectedApp, selectedVersion]);

  const handleSaveDoc = async (content: string) => {
    if (selectedApp && selectedVersion) {
      setIsSaving(true);
      try {
        await docService.saveDocumentation(
          selectedApp.id,
          selectedVersion.version_number,
          content
        );
        setDocContent(content);
        setIsEditing(false);
        success("Documentation saved successfully");
      } catch (err) {
        console.error("Failed to save documentation", err);
        error("Failed to save documentation");
      } finally {
        setIsSaving(false);
      }
    }
  };

  if (applications.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center h-[calc(100vh-8rem)] text-center">
        <div className="bg-gray-50 dark:bg-white/5 p-6 rounded-full mb-4">
          <BookOpen className="h-10 w-10 text-gray-400" />
        </div>
        <h3 className="text-lg font-medium text-gray-900 dark:text-white mb-2">
          No Applications Found
        </h3>
        <p className="text-gray-500 dark:text-gray-400 max-w-sm mx-auto">
          Create an application first to start writing and managing
          documentation.
        </p>
      </div>
    );
  }

  return (
    <div className="h-[calc(100vh-6rem)] flex flex-col space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold text-gray-900 dark:text-white tracking-tight">
            Documentation
          </h1>
          <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">
            View and manage application documentation
          </p>
        </div>
      </div>

      <div className="flex flex-1 gap-6 overflow-hidden">
        {/* Sidebar Selection */}
        <Card noPadding className="w-64 flex flex-col overflow-hidden">
          <div className="p-4 border-b border-gray-200/50 dark:border-white/5 font-semibold text-sm text-gray-900 dark:text-white bg-gray-50/30 dark:bg-white/[0.02]">
            Select Application
          </div>
          <div className="flex-1 overflow-y-auto p-2 space-y-1">
            {applications.map((app) => (
              <button
                key={app.id}
                onClick={() => {
                  navigate(`/dashboard/documentation/${app.name}`);
                  setIsEditing(false);
                }}
                className={`w-full text-left px-4 py-3 text-sm flex items-center justify-between rounded-xl transition-all duration-200 ${
                  selectedApp?.id === app.id
                    ? "bg-indigo-50 dark:bg-indigo-500/20 text-indigo-700 dark:text-indigo-300 shadow-sm"
                    : "text-gray-600 dark:text-gray-400 hover:bg-gray-50 dark:hover:bg-white/5"
                }`}
              >
                <span className="truncate font-medium">{app.name}</span>
                {selectedApp?.id === app.id && (
                  <ChevronRight className="h-4 w-4" />
                )}
              </button>
            ))}
          </div>
        </Card>

        {/* Main Content */}
        <Card noPadding className="flex-1 flex flex-col overflow-hidden">
          {selectedApp ? (
            <>
              <div className="p-4 border-b border-gray-200/50 dark:border-white/5 flex items-center justify-between bg-gray-50/30 dark:bg-white/[0.02]">
                <div className="flex items-center space-x-4">
                  <h2 className="font-bold text-gray-900 dark:text-white text-base">
                    {selectedApp.name}
                  </h2>
                  <span className="text-gray-300 dark:text-gray-600">|</span>
                  <div className="w-48">
                    <Select
                      value={selectedVersion?.id.toString() || ""}
                      onChange={(value) => {
                        const ver = versions.find(
                          (v) => v.id.toString() === value
                        );
                        if (ver) {
                          navigate(
                            `/dashboard/documentation/${selectedApp.name}/${ver.version_number}`
                          );
                        }
                      }}
                      options={
                        versions.length > 0
                          ? versions.map((v) => ({
                              value: v.id.toString(),
                              label: `Version ${v.version_number}`,
                              icon: <Tag className="h-4 w-4 text-indigo-500" />,
                            }))
                          : [{ value: "", label: "No versions" }]
                      }
                      disabled={versions.length === 0}
                      placeholder="Select Version"
                    />
                  </div>
                  <span className="text-gray-300 dark:text-gray-600">|</span>
                  {selectedApp && !isEditing && (
                    <Button
                      variant="secondary"
                      size="icon"
                      onClick={() => setIsEditing(true)}
                      className="shadow-sm hover:shadow-md"
                    >
                      <Edit2 className="h-4 w-4" />
                    </Button>
                  )}
                </div>
              </div>

              <div className="flex-1 overflow-y-auto p-6 custom-scrollbar">
                {isLoadingDoc ? (
                  <div className="flex justify-center p-12">
                    <Loader size="lg" />
                  </div>
                ) : isEditing ? (
                  <div className="h-full flex flex-col">
                    <div className="flex justify-end mb-4 space-x-3">
                      <Button
                        variant="secondary"
                        size="sm"
                        onClick={() => setIsEditing(false)}
                      >
                        <X className="h-3.5 w-3.5 mr-1.5" />
                        Cancel
                      </Button>
                    </div>
                    <DocEditor
                      initialContent={docContent}
                      onSave={handleSaveDoc}
                      onCancel={() => setIsEditing(false)}
                      isSaving={isSaving}
                    />
                  </div>
                ) : (
                  <div className="prose prose-indigo dark:prose-invert max-w-none">
                    <DocViewer content={docContent} />
                  </div>
                )}
              </div>
            </>
          ) : (
            <div className="flex-1 flex flex-col items-center justify-center text-gray-500 dark:text-gray-400">
              <div className="p-4 bg-gray-50 dark:bg-white/5 rounded-full mb-4">
                <BookOpen className="h-8 w-8 text-gray-400" />
              </div>
              <p className="text-base font-medium">
                Select an application to view documentation
              </p>
            </div>
          )}
        </Card>
      </div>
    </div>
  );
};

export default DocumentationView;
