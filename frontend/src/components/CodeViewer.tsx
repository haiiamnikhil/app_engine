import React, { useState, useEffect } from "react";
import { FileCode, Copy } from "lucide-react";
import { versionService } from "../services/versionService";
import { Loader } from "./ui/Loader";
import { Button } from "./ui/Button";
import FileExplorer from "./FileExplorer";

interface CodeViewerProps {
  applicationId: string;
  versionId: string;
  selectedFilePath?: string;
  onFileSelect?: (path: string) => void;
  hideSidebar?: boolean;
}

interface FileNode {
  path: string;
  size: number;
}

const CodeViewer: React.FC<CodeViewerProps> = ({
  applicationId,
  versionId,
  selectedFilePath,
  onFileSelect,
  hideSidebar = false,
}) => {
  const [files, setFiles] = useState<FileNode[]>([]);
  // selectedFile state removed in favor of prop
  const [fileContent, setFileContent] = useState<string>("");

  const [isLoadingFiles, setIsLoadingFiles] = useState(false);
  const [isLoadingContent, setIsLoadingContent] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const fetchFiles = async () => {
      setIsLoadingFiles(true);
      try {
        const data = await versionService.getFiles(applicationId, versionId);
        setFiles(data);
      } catch (err) {
        setError("Failed to load files");
      } finally {
        setIsLoadingFiles(false);
      }
    };

    if (applicationId && versionId) {
      fetchFiles();
      setFileContent("");
      // setSelectedFile(null); // No longer needed
    }
  }, [applicationId, versionId]);

  // Effect to fetch content when selectedFilePath changes
  useEffect(() => {
    if (selectedFilePath) {
      fetchFileContent(selectedFilePath);
    } else {
      setFileContent("");
    }
  }, [selectedFilePath, applicationId, versionId]);

  const fetchFileContent = async (path: string) => {
    // setSelectedFile(path); // Handled by parent via prop
    setIsLoadingContent(true);
    try {
      const data = await versionService.getFileContent(
        applicationId,
        versionId,
        path
      );
      setFileContent(data.content);
    } catch (error) {
      setFileContent("Failed to load content");
    } finally {
      setIsLoadingContent(false);
    }
  };

  const formatSize = (bytes: number) => {
    if (bytes === 0) return "0 B";
    const k = 1024;
    const sizes = ["B", "KB", "MB", "GB"];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + " " + sizes[i];
  };

  const copyToClipboard = () => {
    navigator.clipboard.writeText(fileContent);
  };

  if (isLoadingFiles) {
    return (
      <div className="flex justify-center items-center h-64">
        <Loader size="lg" />
      </div>
    );
  }

  if (error) {
    return <div className="text-center py-12 text-red-500">{error}</div>;
  }

  return (
    <div className="flex h-[600px] border border-gray-200 dark:border-white/5 rounded-xl overflow-hidden bg-white dark:bg-black/20 shadow-sm">
      {/* Sidebar - File Tree */}
      {!hideSidebar && (
        <div className="w-1/4 border-r border-gray-200 dark:border-white/5 overflow-hidden bg-gray-50/50 dark:bg-white/[0.02] flex flex-col">
          <div className="p-3 border-b border-gray-200 dark:border-white/5 font-medium text-xs text-gray-500 dark:text-gray-400 uppercase tracking-wider flex-none">
            Files
          </div>
          <div className="flex-1 overflow-hidden">
            {files.length > 0 ? (
              <FileExplorer
                files={files}
                onFileSelect={(path) => onFileSelect?.(path)}
                selectedFile={
                  files.find((f) => f.path === selectedFilePath) || null
                }
              />
            ) : (
              <div className="text-center py-8 text-gray-500 dark:text-gray-400 text-sm">
                No files found
              </div>
            )}
          </div>
        </div>
      )}

      {/* Main Content - Code Display */}
      <div className="flex-1 flex flex-col overflow-hidden bg-white dark:bg-[#0d1117]">
        {selectedFilePath ? (
          <>
            <div className="flex items-center justify-between px-4 py-3 border-b border-gray-200 dark:border-white/5 bg-white dark:bg-[#0d1117]">
              <div className="flex items-center">
                <FileCode className="h-4 w-4 text-gray-400 mr-2" />
                <span className="text-sm font-medium text-gray-700 dark:text-gray-300">
                  {selectedFilePath}
                </span>
                <span className="mx-2 text-gray-300 dark:text-gray-700">|</span>
                <span className="text-xs text-gray-500 dark:text-gray-500">
                  {formatSize(
                    files.find((f) => f.path === selectedFilePath)?.size || 0
                  )}
                </span>
              </div>
              <div className="flex items-center space-x-2">
                <Button
                  variant="ghost"
                  size="icon"
                  onClick={copyToClipboard}
                  className="h-8 w-8"
                  title="Copy content"
                >
                  <Copy className="h-4 w-4" />
                </Button>
              </div>
            </div>
            <div className="flex-1 overflow-auto bg-white dark:bg-[#0d1117]">
              {isLoadingContent ? (
                <div className="flex justify-center items-center h-full">
                  <Loader size="lg" />
                </div>
              ) : (
                <div className="flex min-h-full text-sm font-mono">
                  {/* Line Numbers */}
                  <div className="flex-none py-4 px-2 text-right bg-white dark:bg-[#0d1117] border-r border-gray-100 dark:border-white/5 select-none text-gray-300 dark:text-gray-600">
                    {fileContent.split("\n").map((_, i) => (
                      <div key={i} className="leading-6 px-2">
                        {i + 1}
                      </div>
                    ))}
                  </div>
                  {/* Code Content */}
                  <div className="flex-1 py-4 px-4 overflow-x-auto">
                    <pre className="text-gray-800 dark:text-gray-300 leading-6 font-mono tab-4">
                      {fileContent}
                    </pre>
                  </div>
                </div>
              )}
            </div>
          </>
        ) : (
          <div className="flex flex-col items-center justify-center h-full text-gray-400 dark:text-gray-600">
            <div className="w-16 h-16 rounded-full bg-gray-50 dark:bg-white/5 flex items-center justify-center mb-4">
              <FileCode className="h-8 w-8 opacity-50" />
            </div>
            <p className="text-sm font-medium">
              Select a file to view its content
            </p>
          </div>
        )}
      </div>
    </div>
  );
};

export default CodeViewer;
