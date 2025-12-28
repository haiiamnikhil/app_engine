import React, { useState, useEffect } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { ArrowLeft, Save, Download, RefreshCw } from "lucide-react";
import { appService } from "../services/appService";
import { versionService } from "../services/versionService";
import FileExplorer from "../components/FileExplorer";
import CodeViewer from "../components/CodeViewer";
import { Loader } from "../components/ui/Loader";
import type {
  Application,
  Version,
  VersionFile,
} from "../types/application.types";

const ApplicationCodeEditor: React.FC = () => {
  const { appId, versionId } = useParams<{
    appId: string;
    versionId: string;
  }>();
  const navigate = useNavigate();

  const [application, setApplication] = useState<Application | null>(null);
  const [version, setVersion] = useState<Version | null>(null);
  const [files, setFiles] = useState<VersionFile[]>([]);
  const [selectedFile, setSelectedFile] = useState<VersionFile | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isFilesLoading, setIsFilesLoading] = useState(false);

  useEffect(() => {
    const fetchData = async () => {
      if (!appId || !versionId) return;

      try {
        setIsLoading(true);
        const [appData, versionsData] = await Promise.all([
          appService.getApplicationById(appId),
          versionService.getVersions(appId),
        ]);

        console.log("Fetched versions:", versionsData);
        console.log("Looking for versionId:", versionId);

        setApplication(appData);
        const currentVersion = versionsData.find((v) => v.id === versionId);

        console.log("Found version:", currentVersion);

        setVersion(currentVersion || null);

        if (currentVersion) {
          await fetchFiles(appId, versionId);
        }
      } catch (error) {
        console.error("Failed to fetch data:", error);
      } finally {
        setIsLoading(false);
      }
    };

    fetchData();
  }, [appId, versionId]);

  const fetchFiles = async (aId: string, vId: string) => {
    try {
      setIsFilesLoading(true);
      const filesData = await versionService.getFiles(aId, vId);
      setFiles(filesData);
    } catch (error) {
      console.error("Failed to fetch files:", error);
    } finally {
      setIsFilesLoading(false);
    }
  };

  const handleFileSelect = (path: string) => {
    const file = files.find((f) => f.path === path);
    if (file) {
      setSelectedFile(file);
    }
  };

  const handleDeleteFile = async (filePath: string) => {
    if (!appId || !versionId) return;

    if (window.confirm(`Are you sure you want to delete ${filePath}?`)) {
      try {
        await versionService.deleteVersionFile(appId, versionId, filePath);
        await fetchFiles(appId, versionId);
        if (selectedFile?.path === filePath) {
          setSelectedFile(null);
        }
      } catch (error) {
        console.error("Failed to delete file:", error);
        alert("Failed to delete file");
      }
    }
  };

  if (isLoading) {
    return (
      <div className="flex justify-center items-center h-screen">
        <Loader size="lg" />
      </div>
    );
  }

  if (!application || !version) {
    return (
      <div className="p-8 text-center">
        <h2 className="text-2xl font-bold text-gray-900 dark:text-white">
          Version not found
        </h2>
        <button
          onClick={() => navigate(-1)}
          className="mt-4 px-4 py-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700"
        >
          Go Back
        </button>
      </div>
    );
  }

  return (
    <div className="flex flex-col h-screen bg-gray-50 dark:bg-black">
      {/* Header */}
      <div className="h-16 border-b border-gray-200 dark:border-white/10 bg-white dark:bg-[#1a1d2d] px-4 flex items-center justify-between">
        <div className="flex items-center gap-4">
          <button
            onClick={() => navigate(`/dashboard/applications/${appId}`)}
            className="p-2 hover:bg-gray-100 dark:hover:bg-white/5 rounded-lg transition-colors"
          >
            <ArrowLeft className="h-5 w-5 text-gray-500 dark:text-gray-400" />
          </button>
          <div>
            <h1 className="text-lg font-semibold text-gray-900 dark:text-white flex items-center gap-2">
              {application.name}
              <span className="px-2 py-0.5 rounded-full bg-indigo-100 dark:bg-indigo-500/20 text-indigo-700 dark:text-indigo-300 text-xs">
                v{version.version_number}
              </span>
            </h1>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={() => fetchFiles(appId!, versionId!)}
            className="p-2 text-gray-500 hover:text-gray-700 dark:text-gray-400 dark:hover:text-gray-200"
            title="Refresh Files"
          >
            <RefreshCw
              className={`h-5 w-5 ${isFilesLoading ? "animate-spin" : ""}`}
            />
          </button>
          <button
            onClick={() => versionService.downloadVersion(appId!, versionId!)}
            className="flex items-center gap-2 px-3 py-1.5 text-sm font-medium text-gray-700 dark:text-gray-200 bg-white dark:bg-white/5 border border-gray-200 dark:border-white/10 rounded-lg hover:bg-gray-50 dark:hover:bg-white/10"
          >
            <Download className="h-4 w-4" />
            Download
          </button>
        </div>
      </div>

      {/* Main Content */}
      <div className="flex-1 flex overflow-hidden">
        {/* Sidebar */}
        <div className="w-80 border-r border-gray-200 dark:border-white/10 bg-white dark:bg-[#1a1d2d] flex flex-col">
          <div className="p-4 border-b border-gray-200 dark:border-white/10">
            <h2 className="font-medium text-gray-900 dark:text-white">Files</h2>
          </div>
          <div className="flex-1 overflow-y-auto">
            <FileExplorer
              files={files}
              onFileSelect={handleFileSelect}
              selectedFile={selectedFile}
              onDeleteFile={handleDeleteFile}
            />
          </div>
        </div>

        {/* Editor Area */}
        <div className="flex-1 flex flex-col bg-white dark:bg-black">
          {selectedFile ? (
            <CodeViewer
              applicationId={appId!}
              versionId={versionId!}
              selectedFilePath={selectedFile.path}
              hideSidebar={true}
            />
          ) : (
            <div className="flex-1 flex items-center justify-center text-gray-400 dark:text-gray-500">
              <div className="text-center">
                <p>Select a file to view content</p>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default ApplicationCodeEditor;
