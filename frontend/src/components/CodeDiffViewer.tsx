import React, { useState, useEffect } from "react";
import { Edit2, Plus, Minus, FileCode } from "lucide-react";
import { versionService } from "../services/versionService";
import { Loader } from "./ui/Loader";

interface CodeDiffViewerProps {
  applicationId: string;
  versionId: string;
  compareVersionId: string;
}

interface DiffSummary {
  added: string[];
  removed: string[];
  modified: string[];
}

const CodeDiffViewer: React.FC<CodeDiffViewerProps> = ({
  applicationId,
  versionId,
  compareVersionId,
}) => {
  const [diffSummary, setDiffSummary] = useState<DiffSummary | null>(null);
  const [selectedFile, setSelectedFile] = useState<string | null>(null);
  const [originalContent, setOriginalContent] = useState<string>("");
  const [modifiedContent, setModifiedContent] = useState<string>("");
  const [isLoadingSummary, setIsLoadingSummary] = useState(false);
  const [isLoadingContent, setIsLoadingContent] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const fetchDiff = async () => {
      setIsLoadingSummary(true);
      try {
        const data = await versionService.getVersionDiff(
          applicationId,
          versionId,
          compareVersionId
        );
        setDiffSummary(data);
      } catch (err) {
        setError("Failed to load diff summary");
      } finally {
        setIsLoadingSummary(false);
      }
    };

    if (applicationId && versionId && compareVersionId) {
      fetchDiff();
      setSelectedFile(null);
      setOriginalContent("");
      setModifiedContent("");
    }
  }, [applicationId, versionId, compareVersionId]);

  useEffect(() => {
    const fetchContent = async () => {
      if (!selectedFile) return;

      setIsLoadingContent(true);
      try {
        // Fetch from both versions
        // If file is added, original is empty
        // If file is removed, modified is empty

        let original = "";
        let modified = "";

        const isAdded = diffSummary?.added.includes(selectedFile);
        const isRemoved = diffSummary?.removed.includes(selectedFile);

        const promises = [];

        if (!isAdded) {
          promises.push(
            versionService
              .getFileContent(applicationId, compareVersionId, selectedFile)
              .then((data) => (original = data.content))
              .catch(() => (original = ""))
          );
        }

        if (!isRemoved) {
          promises.push(
            versionService
              .getFileContent(applicationId, versionId, selectedFile)
              .then((data) => (modified = data.content))
              .catch(() => (modified = ""))
          );
        }

        await Promise.all(promises);

        setOriginalContent(original);
        setModifiedContent(modified);
      } catch (err) {
        console.error(err);
      } finally {
        setIsLoadingContent(false);
      }
    };

    fetchContent();
  }, [selectedFile, applicationId, versionId, compareVersionId, diffSummary]);

  if (isLoadingSummary) {
    return (
      <div className="flex justify-center items-center h-64">
        <Loader size="lg" />
      </div>
    );
  }

  if (error) {
    return <div className="text-center py-12 text-red-500">{error}</div>;
  }

  if (!diffSummary) return null;

  return (
    <div className="flex h-[600px] border border-gray-200 dark:border-white/5 rounded-xl overflow-hidden bg-white dark:bg-black/20 shadow-sm">
      {/* Sidebar - Changed Files */}
      <div className="w-1/4 border-r border-gray-200 dark:border-white/5 overflow-y-auto bg-gray-50/50 dark:bg-white/[0.02]">
        <div className="p-3 border-b border-gray-200 dark:border-white/5 font-medium text-xs text-gray-500 dark:text-gray-400 uppercase tracking-wider">
          Changes
        </div>
        <div className="p-2 space-y-1">
          {diffSummary.modified.map((file) => (
            <div
              key={file}
              onClick={() => setSelectedFile(file)}
              className={`flex items-center px-3 py-2 text-sm cursor-pointer rounded-md transition-colors ${
                selectedFile === file
                  ? "bg-yellow-50 text-yellow-700 dark:bg-yellow-500/20 dark:text-yellow-300"
                  : "text-gray-600 dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-white/5"
              }`}
            >
              <Edit2 className="h-4 w-4 mr-2 text-yellow-500" />
              <span className="truncate">{file}</span>
            </div>
          ))}
          {diffSummary.added.map((file) => (
            <div
              key={file}
              onClick={() => setSelectedFile(file)}
              className={`flex items-center px-3 py-2 text-sm cursor-pointer rounded-md transition-colors ${
                selectedFile === file
                  ? "bg-emerald-50 text-emerald-700 dark:bg-emerald-500/20 dark:text-emerald-300"
                  : "text-gray-600 dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-white/5"
              }`}
            >
              <Plus className="h-4 w-4 mr-2 text-emerald-500" />
              <span className="truncate">{file}</span>
            </div>
          ))}
          {diffSummary.removed.map((file) => (
            <div
              key={file}
              onClick={() => setSelectedFile(file)}
              className={`flex items-center px-3 py-2 text-sm cursor-pointer rounded-md transition-colors ${
                selectedFile === file
                  ? "bg-red-50 text-red-700 dark:bg-red-500/20 dark:text-red-300"
                  : "text-gray-600 dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-white/5"
              }`}
            >
              <Minus className="h-4 w-4 mr-2 text-red-500" />
              <span className="truncate">{file}</span>
            </div>
          ))}
        </div>
      </div>

      {/* Main Content - Diff View */}
      <div className="flex-1 flex flex-col overflow-hidden bg-white dark:bg-[#0d1117]">
        {selectedFile ? (
          <>
            <div className="flex items-center justify-between px-4 py-3 border-b border-gray-200 dark:border-white/5 bg-white dark:bg-[#0d1117]">
              <div className="flex items-center">
                <FileCode className="h-4 w-4 text-gray-400 mr-2" />
                <span className="text-sm font-medium text-gray-700 dark:text-gray-300">
                  {selectedFile}
                </span>
              </div>
            </div>
            <div className="flex-1 overflow-auto p-4">
              {isLoadingContent ? (
                <div className="flex justify-center items-center h-full">
                  <Loader size="lg" />
                </div>
              ) : (
                <div className="flex h-full">
                  {/* Simple Side-by-Side View */}
                  <div className="w-1/2 pr-2 border-r border-gray-200 dark:border-white/5 overflow-auto">
                    <div className="text-xs font-semibold text-gray-500 mb-2 uppercase">
                      Original
                    </div>
                    <pre className="text-xs font-mono text-gray-600 dark:text-gray-400 whitespace-pre-wrap">
                      {originalContent || "(Empty)"}
                    </pre>
                  </div>
                  <div className="w-1/2 pl-2 overflow-auto">
                    <div className="text-xs font-semibold text-gray-500 mb-2 uppercase">
                      Modified
                    </div>
                    <pre className="text-xs font-mono text-gray-800 dark:text-gray-200 whitespace-pre-wrap">
                      {modifiedContent || "(Empty)"}
                    </pre>
                  </div>
                </div>
              )}
            </div>
          </>
        ) : (
          <div className="flex flex-col items-center justify-center h-full text-gray-400 dark:text-gray-600">
            <p className="text-sm font-medium">Select a file to view changes</p>
          </div>
        )}
      </div>
    </div>
  );
};

export default CodeDiffViewer;
