import React, { useState, useEffect } from "react";
import { useParams, useNavigate } from "react-router-dom";
import {
  Plus,
  Search,
  Trash2,
  Share2,
  Upload,
  Server,
  GitMerge,
  FileCode,
} from "lucide-react";
import { appService } from "../../services/appService";
import { versionService } from "../../services/versionService";
import { useAuth } from "../../context/AuthContext";
import NewApplicationModal from "../NewApplicationModal";
import ShareModal from "../ShareModal";
import UploadVersionModal from "../UploadVersionModal";
import ConfirmationModal from "../ConfirmationModal";
import MergeVersionModal from "../MergeVersionModal";
import DiffViewerModal from "../DiffViewerModal";
import VersionList from "../VersionList";
import ApplicationStats from "./ApplicationStats";
import { useToast } from "../../context/ToastContext";
import Skeleton from "../Skeleton";
import { Button } from "../ui/Button";
import { Input } from "../ui/Input";
import { Card } from "../ui/Card";
import { Badge } from "../ui/Badge";

const ApplicationManager: React.FC = () => {
  const { user } = useAuth();
  const { success, error } = useToast();
  const { appId, versionNumber } = useParams<{
    appId: string;
    versionNumber: string;
  }>();
  const navigate = useNavigate();
  const [applications, setApplications] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedApp, setSelectedApp] = useState<any | null>(null);
  const [versions, setVersions] = useState<any[]>([]);
  const [isLoadingVersions, setIsLoadingVersions] = useState(false);
  const [selectedVersion, setSelectedVersion] = useState<any | null>(null);
  const [activeTab, setActiveTab] = useState<"versions" | "stats">("versions");

  // Pagination state
  const [currentPage, setCurrentPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const pageSize = 5;

  // Modals state
  const [isNewAppModalOpen, setIsNewAppModalOpen] = useState(false);
  const [isShareModalOpen, setIsShareModalOpen] = useState(false);
  const [isUploadModalOpen, setIsUploadModalOpen] = useState(false);
  const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);
  const [isDeleteVersionModalOpen, setIsDeleteVersionModalOpen] =
    useState(false);
  const [isMergeModalOpen, setIsMergeModalOpen] = useState(false);
  const [isDiffModalOpen, setIsDiffModalOpen] = useState(false);
  const [diffVersions, setDiffVersions] = useState<{
    versionId: string;
    previousVersionId: string;
  } | null>(null);
  const [appToDelete, setAppToDelete] = useState<string | null>(null);
  const [versionToDelete, setVersionToDelete] = useState<string | null>(null);
  const [appToShare, setAppToShare] = useState<any | null>(null);
  const [appToUpload, setAppToUpload] = useState<any | null>(null);

  const fetchApplications = async () => {
    if (user) {
      setIsLoading(true);
      try {
        const response = await appService.getApplications(
          user.id,
          user.email,
          currentPage,
          pageSize
        );
        setApplications(response.items);
        setTotalPages(response.pages);
      } catch (err) {
        console.error("Failed to fetch applications", err);
        error("Failed to fetch applications");
      } finally {
        setIsLoading(false);
      }
    }
  };

  useEffect(() => {
    fetchApplications();
  }, [user, currentPage]);

  useEffect(() => {
    const syncApp = async () => {
      if (appId) {
        // Try to find in loaded list first
        let app = applications.find((a) => a.id === appId);

        // If not found (e.g. direct link), fetch by ID
        if (!app) {
          try {
            app = await appService.getApplicationById(appId);
          } catch (err) {
            console.error("Failed to fetch app by ID", err);
            error("Application not found");
          }
        }

        if (app) {
          setSelectedApp(app);
          // Also fetch versions for the selected app
          const fetchVersions = async () => {
            setIsLoadingVersions(true);
            try {
              const data = await versionService.getVersions(app.id);
              setVersions(data);
              setSelectedVersion(null);
            } catch (err) {
              console.error("Failed to fetch versions", err);
              error("Failed to fetch versions");
            } finally {
              setIsLoadingVersions(false);
            }
          };
          fetchVersions();
        }
      } else {
        setSelectedApp(null);
      }
    };
    syncApp();
  }, [appId, applications]);

  useEffect(() => {
    if (versionNumber && versions.length > 0) {
      const version = versions.find((v) => v.version_number === versionNumber);
      if (version) {
        setSelectedVersion(version);
      }
    } else if (!versionNumber) {
      setSelectedVersion(null);
    }
  }, [versionNumber, versions]);

  const handleAppClick = async (app: any) => {
    navigate(`/dashboard/applications/${app.id}`);
  };

  const handleDeleteApp = async () => {
    if (appToDelete) {
      try {
        await appService.deleteApplication(appToDelete);
        setApplications(applications.filter((app) => app.id !== appToDelete));
        if (selectedApp?.id === appToDelete) {
          navigate("/dashboard/applications");
        }
        setIsDeleteModalOpen(false);
        setAppToDelete(null);
        success("Application deleted successfully");
      } catch (err) {
        console.error("Failed to delete application", err);
        error("Failed to delete application");
      }
    }
  };

  const handleDeleteVersion = async () => {
    if (selectedApp && versionToDelete) {
      try {
        await versionService.deleteVersion(selectedApp.id, versionToDelete);
        setVersions(versions.filter((v) => v.id !== versionToDelete));
        if (selectedVersion?.id === versionToDelete) {
          setSelectedVersion(null);
        }
        setIsDeleteVersionModalOpen(false);
        setVersionToDelete(null);
        success("Version deleted successfully");
      } catch (err) {
        console.error("Failed to delete version", err);
        error("Failed to delete version");
      }
    }
  };

  const filteredApps = applications.filter(
    (app) =>
      app.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      app.description?.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <div className="h-[calc(100vh-8rem)] flex flex-col space-y-6 animate-enter">
      <div className="flex justify-between items-end">
        <div>
          <h1 className="text-3xl font-bold text-gray-900 dark:text-white tracking-tight">
            Applications
          </h1>
          <p className="mt-2 text-base text-gray-500 dark:text-gray-400">
            Manage and deploy your applications with ease.
          </p>
        </div>
        <Button
          className="shadow-lg shadow-indigo-500/20"
          icon={<Plus className="h-4 w-4" />}
          onClick={() => setIsNewAppModalOpen(true)}
        >
          New Application
        </Button>
      </div>

      <div className="flex flex-1 gap-6 overflow-hidden">
        {/* Applications List */}
        <Card
          noPadding
          className={`flex-1 flex flex-col overflow-hidden transition-all duration-300 ${
            selectedApp ? "hidden lg:flex lg:w-1/3 lg:flex-none" : ""
          }`}
        >
          <div className="p-4 border-b border-gray-200/50 dark:border-white/5 bg-gray-50/30 dark:bg-white/[0.02]">
            <Input
              placeholder="Search applications..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              icon={<Search className="h-4 w-4 text-indigo-500" />}
              containerClassName="w-full"
            />
          </div>

          <div className="flex-1 overflow-y-auto p-3 custom-scrollbar">
            {isLoading ? (
              <div className="space-y-3">
                {[1, 2, 3].map((i) => (
                  <div
                    key={i}
                    className="flex items-center space-x-4 p-4 rounded-2xl bg-gray-50 dark:bg-white/5 animate-pulse"
                  >
                    <Skeleton className="h-12 w-12 rounded-xl" />
                    <div className="flex-1 space-y-2">
                      <Skeleton className="h-4 w-1/3" />
                      <Skeleton className="h-3 w-2/3" />
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="space-y-2">
                {filteredApps.map((app) => (
                  <div
                    key={app.id}
                    onClick={() => handleAppClick(app)}
                    className={`p-4 rounded-2xl cursor-pointer transition-all duration-200 border group ${
                      selectedApp?.id === app.id
                        ? "bg-white dark:bg-white/10 border-indigo-500/30 shadow-md shadow-indigo-500/5 ring-1 ring-indigo-500/20"
                        : "bg-transparent border-transparent hover:bg-white dark:hover:bg-white/5 hover:border-gray-200 dark:hover:border-white/10 hover:shadow-sm"
                    }`}
                  >
                    <div className="flex justify-between items-start">
                      <div className="flex items-start space-x-4">
                        <div
                          className={`p-3 rounded-xl transition-colors ${
                            selectedApp?.id === app.id
                              ? "bg-indigo-500 text-white shadow-lg shadow-indigo-500/30"
                              : "bg-gray-100 dark:bg-white/10 text-gray-500 dark:text-gray-400 group-hover:bg-indigo-50 dark:group-hover:bg-indigo-500/20 group-hover:text-indigo-600 dark:group-hover:text-indigo-400"
                          }`}
                        >
                          <Server className="h-6 w-6" />
                        </div>
                        <div>
                          <h3
                            className={`text-base font-bold ${
                              selectedApp?.id === app.id
                                ? "text-gray-900 dark:text-white"
                                : "text-gray-700 dark:text-gray-200 group-hover:text-gray-900 dark:group-hover:text-white"
                            }`}
                          >
                            {app.name}
                          </h3>
                          <p className="text-sm text-gray-500 dark:text-gray-400 line-clamp-1 mt-0.5">
                            {app.description || "No description provided"}
                          </p>
                          <div className="flex items-center mt-3 space-x-3">
                            <span className="text-xs text-gray-400 dark:text-gray-500 font-medium flex items-center">
                              Updated{" "}
                              {new Date(
                                app.updated_at || app.created_at
                              ).toLocaleDateString()}
                            </span>
                            {app.owner_id !== user?.id && (
                              <Badge
                                variant="info"
                                className="text-[10px] px-1.5 py-0.5"
                              >
                                Shared
                              </Badge>
                            )}
                          </div>
                        </div>
                      </div>
                      <div className="flex space-x-1 opacity-0 group-hover:opacity-100 transition-opacity">
                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                            setAppToShare(app);
                            setIsShareModalOpen(true);
                          }}
                          className="p-2 text-gray-400 hover:text-indigo-600 dark:hover:text-indigo-400 hover:bg-indigo-50 dark:hover:bg-indigo-500/10 rounded-lg transition-colors"
                          title="Share"
                        >
                          <Share2 className="h-4 w-4" />
                        </button>
                        {app.owner_id === user?.id && (
                          <button
                            onClick={(e) => {
                              e.stopPropagation();
                              setAppToDelete(app.id);
                              setIsDeleteModalOpen(true);
                            }}
                            className="p-2 text-gray-400 hover:text-red-600 hover:bg-red-50 dark:hover:bg-red-500/10 rounded-lg transition-colors"
                            title="Delete"
                          >
                            <Trash2 className="h-4 w-4" />
                          </button>
                        )}
                      </div>
                    </div>
                  </div>
                ))}
                {filteredApps.length === 0 && (
                  <div className="p-12 text-center flex flex-col items-center justify-center h-full">
                    <div className="bg-gray-50 dark:bg-white/5 p-6 rounded-full mb-4">
                      <Search className="h-8 w-8 text-gray-400" />
                    </div>
                    <p className="text-lg font-bold text-gray-900 dark:text-white mb-2">
                      No applications found
                    </p>
                    <p className="text-sm text-gray-500 dark:text-gray-400 max-w-xs mx-auto">
                      {searchQuery
                        ? `We couldn't find any applications matching "${searchQuery}"`
                        : "Get started by creating your first application to deploy and manage."}
                    </p>
                    {!searchQuery && (
                      <Button
                        className="mt-8 shadow-lg shadow-indigo-500/20"
                        onClick={() => setIsNewAppModalOpen(true)}
                      >
                        Create Application
                      </Button>
                    )}
                  </div>
                )}
              </div>
            )}
          </div>

          {/* Pagination Controls */}
          <div className="p-4 border-t border-gray-200/50 dark:border-white/5 bg-gray-50/30 dark:bg-white/[0.02] flex items-center justify-between">
            <Button
              variant="ghost"
              size="sm"
              onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
              disabled={currentPage === 1 || isLoading}
            >
              Previous
            </Button>
            <span className="text-sm text-gray-500 dark:text-gray-400">
              Page {currentPage} of {totalPages || 1}
            </span>
            <Button
              variant="ghost"
              size="sm"
              onClick={() => setCurrentPage((p) => Math.min(totalPages, p + 1))}
              disabled={currentPage === totalPages || isLoading}
            >
              Next
            </Button>
          </div>
        </Card>

        {/* Application Details */}
        {selectedApp && (
          <Card
            noPadding
            className="flex-[2] flex flex-col overflow-hidden transition-all duration-300 animate-in fade-in slide-in-from-right-8 border-indigo-500/20 shadow-2xl shadow-indigo-500/5"
          >
            <div className="p-6 border-b border-gray-200/50 dark:border-white/5 flex justify-between items-start bg-gray-50/30 dark:bg-white/[0.02]">
              <div>
                <div className="flex items-center gap-3 mb-1">
                  <h2 className="text-2xl font-bold text-gray-900 dark:text-white">
                    {selectedApp.name}
                  </h2>
                  <Badge variant="success">Active</Badge>
                </div>
                <p className="text-base text-gray-500 dark:text-gray-400">
                  {selectedApp.description}
                </p>
              </div>
              <div className="flex space-x-3">
                <Button
                  variant="secondary"
                  onClick={() => {
                    setAppToUpload(selectedApp);
                    setIsUploadModalOpen(true);
                  }}
                  icon={<Upload className="h-4 w-4" />}
                >
                  Upload Version
                </Button>
              </div>
            </div>

            <div className="flex-1 overflow-y-auto p-6 custom-scrollbar">
              <div className="mb-8">
                <div className="flex items-center justify-between mb-4">
                  <div className="flex space-x-1 bg-gray-100 dark:bg-white/5 p-1 rounded-xl">
                    <button
                      onClick={() => setActiveTab("versions")}
                      className={`px-4 py-1.5 text-sm font-medium rounded-lg transition-all ${
                        activeTab === "versions"
                          ? "bg-white dark:bg-indigo-500 text-indigo-600 dark:text-white shadow-sm"
                          : "text-gray-500 dark:text-gray-400 hover:text-gray-700 dark:hover:text-gray-200"
                      }`}
                    >
                      Versions
                    </button>
                    <button
                      onClick={() => setActiveTab("stats")}
                      className={`px-4 py-1.5 text-sm font-medium rounded-lg transition-all ${
                        activeTab === "stats"
                          ? "bg-white dark:bg-indigo-500 text-indigo-600 dark:text-white shadow-sm"
                          : "text-gray-500 dark:text-gray-400 hover:text-gray-700 dark:hover:text-gray-200"
                      }`}
                    >
                      Analytics
                    </button>
                  </div>
                  {activeTab === "versions" && (
                    <div className="flex items-center gap-3">
                      <span className="text-xs font-medium text-gray-500 dark:text-gray-400 bg-gray-100 dark:bg-white/5 px-2 py-1 rounded-lg">
                        {versions.length} versions
                      </span>
                      {selectedVersion && (
                        <>
                          <Button
                            size="sm"
                            variant="secondary"
                            icon={<FileCode className="h-3 w-3" />}
                            onClick={() =>
                              navigate(
                                `/dashboard/applications/${selectedApp.id}/versions/${selectedVersion.id}/editor`
                              )
                            }
                            className="h-8 text-xs"
                          >
                            Open Editor
                          </Button>
                          <Button
                            size="sm"
                            variant="outline"
                            icon={<GitMerge className="h-3 w-3" />}
                            onClick={() => setIsMergeModalOpen(true)}
                            className="h-8 text-xs"
                          >
                            Merge
                          </Button>
                        </>
                      )}
                    </div>
                  )}
                </div>

                {activeTab === "versions" ? (
                  <VersionList
                    versions={versions}
                    onDelete={(id: number) => {
                      setVersionToDelete(id.toString());
                      setIsDeleteVersionModalOpen(true);
                    }}
                    onViewCode={(version: any) => {
                      setSelectedVersion(version);
                    }}
                    onViewDiff={(
                      versionId: number,
                      previousVersionId: number
                    ) => {
                      setDiffVersions({
                        versionId: versionId.toString(),
                        previousVersionId: previousVersionId.toString(),
                      });
                      setIsDiffModalOpen(true);
                    }}
                    selectedVersionId={selectedVersion?.id}
                    isLoading={isLoadingVersions}
                    isOwner={selectedApp.owner_id === user?.id}
                  />
                ) : (
                  <ApplicationStats applicationId={selectedApp.id} />
                )}
              </div>
            </div>
          </Card>
        )}
      </div>

      {/* Modals */}
      <NewApplicationModal
        isOpen={isNewAppModalOpen}
        onClose={() => setIsNewAppModalOpen(false)}
        onSuccess={() => {
          fetchApplications();
          success("Application created successfully");
        }}
        ownerId={user?.id || ""}
      />

      <ShareModal
        isOpen={isShareModalOpen}
        onClose={() => {
          setIsShareModalOpen(false);
          setAppToShare(null);
        }}
        applicationId={appToShare?.id || null}
        applicationName={appToShare?.name || ""}
      />

      <UploadVersionModal
        isOpen={isUploadModalOpen}
        onClose={() => {
          setIsUploadModalOpen(false);
          setAppToUpload(null);
        }}
        onSuccess={() => {
          if (selectedApp) {
            // Refresh versions
            versionService.getVersions(selectedApp.id).then(setVersions);
            success("Version uploaded successfully");
          }
        }}
        applicationId={appToUpload?.id || null}
        applicationName={appToUpload?.name || ""}
      />

      <ConfirmationModal
        isOpen={isDeleteModalOpen}
        onClose={() => setIsDeleteModalOpen(false)}
        onConfirm={handleDeleteApp}
        title="Delete Application"
        message="Are you sure you want to delete this application? This action cannot be undone and will delete all versions and data associated with it."
        confirmText="Delete Application"
        isDanger={true}
      />

      <ConfirmationModal
        isOpen={isDeleteVersionModalOpen}
        onClose={() => setIsDeleteVersionModalOpen(false)}
        onConfirm={handleDeleteVersion}
        title="Delete Version"
        message="Are you sure you want to delete this version? This action cannot be undone."
        confirmText="Delete Version"
        isDanger={true}
      />

      {selectedApp && diffVersions && (
        <DiffViewerModal
          isOpen={isDiffModalOpen}
          onClose={() => {
            setIsDiffModalOpen(false);
            setDiffVersions(null);
          }}
          applicationId={selectedApp.id}
          versionId={diffVersions.versionId}
          previousVersionId={diffVersions.previousVersionId}
        />
      )}

      {selectedApp && selectedVersion && (
        <MergeVersionModal
          isOpen={isMergeModalOpen}
          onClose={() => setIsMergeModalOpen(false)}
          onSuccess={() => {
            // Refresh versions
            versionService.getVersions(selectedApp.id).then(setVersions);
          }}
          applicationId={selectedApp.id}
          versions={versions}
          currentVersionId={selectedVersion.id}
          username={user?.username || "unknown"}
        />
      )}
    </div>
  );
};

export default ApplicationManager;
