import React, { useState, useRef } from "react";
import { X, Folder, Upload, AlertCircle, Check, Tag } from "lucide-react";
import JSZip from "jszip";

interface UploadVersionModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSuccess: () => void;
  applicationId: string | null;
  applicationName: string;
}

import { versionService } from "../services/versionService";
import { useAuth } from "../context/AuthContext";
import { Button } from "./ui/Button";
import { Input } from "./ui/Input";

const UploadVersionModal: React.FC<UploadVersionModalProps> = ({
  isOpen,
  onClose,
  onSuccess,
  applicationId,
  applicationName,
}) => {
  const [version, setVersion] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState("");
  const [selectedFiles, setSelectedFiles] = useState<FileList | null>(null);
  const [isZipping, setIsZipping] = useState(false);
  const [isClone, setIsClone] = useState(false);
  const [githubUrl, setGithubUrl] = useState("");
  const fileInputRef = useRef<HTMLInputElement>(null);
  const { user } = useAuth();

  const resetForm = () => {
    setVersion("");
    setError("");
    setSelectedFiles(null);
    setIsZipping(false);
    setIsClone(false);
    setGithubUrl("");
    if (fileInputRef.current) {
      fileInputRef.current.value = "";
    }
  };

  const handleClose = () => {
    resetForm();
    onClose();
  };

  const validateGithuburl = (repoLink: string) => {
    const url = repoLink.endsWith(".git") ? repoLink : `${repoLink}.git`;
    setGithubUrl(url);
  };

  if (!isOpen || !applicationId) return null;

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files.length > 0) {
      setSelectedFiles(e.target.files);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (isClone) {
      if (!githubUrl) {
        setError("Please enter a GitHub repository URL");
        return;
      }
    } else {
      if (!selectedFiles || selectedFiles.length === 0) {
        setError("Please select a directory");
        return;
      }
    }

    setIsLoading(true);
    setIsZipping(!isClone);
    setError("");

    try {
      const formData = new FormData();
      formData.append("version_number", version);
      if (user?.username) {
        formData.append("username", user.username);
      }

      if (isClone) {
        formData.append("is_clone", "true");
        formData.append("github_url", githubUrl);
        // We still need to send a dummy file or handle optional file in backend
        // Backend expects 'files' but for clone it might be ignored or we send empty
        // Let's create a dummy empty zip to satisfy the endpoint if needed,
        // or update backend to make files optional.
        // Backend: files: List[UploadFile] = File(...) -> It is required.
        // So we send a dummy file.
        const blob = new Blob(["dummy"], { type: "text/plain" });
        formData.append("files", blob, "dummy.txt");
      } else {
        // 1. Zip the files on the client side
        const zip = new JSZip();

        // Convert FileList to Array for iteration
        Array.from(selectedFiles!).forEach((file) => {
          // Check for blocked files
          if (file.name === ".env" || file.name.endsWith(".env")) {
            // Skip .env files
            return;
          }

          if (file.webkitRelativePath) {
            zip.file(file.webkitRelativePath, file);
          } else {
            zip.file(file.name, file);
          }
        });

        const zipBlob = await zip.generateAsync({ type: "blob" });
        setIsZipping(false);
        formData.append("files", zipBlob, "app.zip");
      }

      const data = await versionService.uploadVersion(applicationId, formData);

      if ((data as any).warning) {
        alert((data as any).warning);
      }

      resetForm();
      onSuccess();
      onClose();
    } catch (err: any) {
      console.error("Upload error:", err);
      setError(err.message || "Failed to upload version");
    } finally {
      setIsLoading(false);
      setIsZipping(false);
    }
  };

  // Helper to trigger directory selection
  const handleBrowseClick = () => {
    if (fileInputRef.current) {
      fileInputRef.current.click();
    }
  };

  return (
    <div
      className="fixed inset-0 z-[1000] flex items-center justify-center bg-black/60 backdrop-blur-sm animate-in fade-in duration-200"
      onClick={onClose}
    >
      <div
        className="bg-white dark:bg-[#1a1d2d] rounded-2xl shadow-2xl w-full max-w-md overflow-hidden animate-in zoom-in-95 duration-200 border border-gray-100 dark:border-white/10 relative"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Background Decoration */}
        <div className="absolute top-0 right-0 p-6 opacity-[0.03] pointer-events-none">
          <Upload className="h-32 w-32 text-indigo-500 transform rotate-12 translate-x-8 -translate-y-8" />
        </div>

        <div className="flex items-center justify-between px-6 py-4 border-b border-gray-100 dark:border-white/5 relative z-10 bg-gray-50/50 dark:bg-white/[0.02]">
          <div>
            <h3 className="text-lg font-bold text-gray-900 dark:text-white">
              Upload Version
            </h3>
            <p className="text-xs text-gray-500 dark:text-gray-400 mt-0.5">
              {applicationName}
            </p>
          </div>
          <button
            type="button"
            onClick={handleClose}
            className="p-1.5 rounded-lg text-gray-400 hover:text-gray-600 dark:hover:text-gray-200 hover:bg-gray-100 dark:hover:bg-white/5 transition-colors"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-6 relative z-10">
          {error && (
            <div className="p-4 bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-xl animate-in slide-in-from-top-2">
              <div className="flex items-start">
                <AlertCircle className="h-5 w-5 text-red-600 dark:text-red-400 mt-0.5 mr-3" />
                <p className="text-sm text-red-700 dark:text-red-300 font-medium">
                  {error}
                </p>
              </div>
            </div>
          )}

          <Input
            id="version"
            label="Version Number"
            value={version}
            onChange={(e) => setVersion(e.target.value)}
            placeholder="e.g., 1.0.0"
            required
            icon={<Tag className="h-5 w-5 text-indigo-500" />}
          />

          <div className="flex space-x-4 border-b border-gray-200 dark:border-white/10 pb-2">
            <button
              type="button"
              onClick={() => setIsClone(false)}
              className={`pb-2 text-sm font-medium transition-colors relative ${
                !isClone
                  ? "text-indigo-600 dark:text-indigo-400"
                  : "text-gray-500 dark:text-gray-400 hover:text-gray-700 dark:hover:text-gray-300"
              }`}
            >
              Upload Files
              {!isClone && (
                <div className="absolute bottom-0 left-0 right-0 h-0.5 bg-indigo-600 dark:bg-indigo-400 rounded-full" />
              )}
            </button>
            <button
              type="button"
              onClick={() => setIsClone(true)}
              className={`pb-2 text-sm font-medium transition-colors relative ${
                isClone
                  ? "text-indigo-600 dark:text-indigo-400"
                  : "text-gray-500 dark:text-gray-400 hover:text-gray-700 dark:hover:text-gray-300"
              }`}
            >
              GitHub Clone
              {isClone && (
                <div className="absolute bottom-0 left-0 right-0 h-0.5 bg-indigo-600 dark:bg-indigo-400 rounded-full" />
              )}
            </button>
          </div>

          {isClone ? (
            <>
              <div className="p-3 bg-blue-50 dark:bg-blue-900/20 border border-blue-200 dark:border-blue-800 rounded-lg">
                <div className="flex items-start">
                  <AlertCircle className="h-4 w-4 text-blue-600 dark:text-blue-400 mt-0.5 mr-2 flex-shrink-0" />
                  <p className="text-xs text-blue-700 dark:text-blue-300">
                    <strong>Note:</strong> Only public GitHub repositories can
                    be cloned. Private repositories require authentication and
                    are not supported.
                  </p>
                </div>
              </div>
              <Input
                id="githubUrl"
                label="GitHub Repository URL"
                value={githubUrl}
                onChange={(e) => validateGithuburl(e.target.value)}
                placeholder="https://github.com/username/repo.git"
                required={isClone}
                icon={<Upload className="h-5 w-5 text-indigo-500" />}
              />
            </>
          ) : (
            <div>
              <label className="block text-xs font-semibold text-gray-700 dark:text-gray-300 uppercase tracking-wide mb-2 ml-1">
                Application Source Code
              </label>
              <div
                onClick={handleBrowseClick}
                onDragOver={(e) => {
                  e.preventDefault();
                  e.stopPropagation();
                }}
                onDrop={(e) => {
                  e.preventDefault();
                  e.stopPropagation();
                  if (e.dataTransfer.files && e.dataTransfer.files.length > 0) {
                    setSelectedFiles(e.dataTransfer.files);
                  }
                }}
                className={`
                  group relative flex flex-col items-center justify-center px-6 py-8 
                  border-2 border-dashed rounded-xl cursor-pointer transition-all duration-300
                  ${
                    selectedFiles
                      ? "border-emerald-500 bg-emerald-50/30 dark:bg-emerald-500/5"
                      : "border-gray-300 dark:border-white/10 hover:border-indigo-500 dark:hover:border-indigo-500 hover:bg-indigo-50/30 dark:hover:bg-indigo-500/5"
                  }
                `}
              >
                <input
                  type="file"
                  ref={fileInputRef}
                  className="hidden"
                  onChange={handleFileChange}
                  // @ts-ignore - webkitdirectory is non-standard but supported in modern browsers
                  webkitdirectory=""
                  directory=""
                  multiple
                />

                <div
                  className={`
                  p-3 rounded-full mb-3 transition-all duration-300
                  ${
                    selectedFiles
                      ? "bg-emerald-100 dark:bg-emerald-500/20 text-emerald-600 dark:text-emerald-400"
                      : "bg-gray-100 dark:bg-white/5 text-gray-400 group-hover:text-indigo-500 group-hover:scale-110 group-hover:shadow-lg group-hover:shadow-indigo-500/20"
                  }
                `}
                >
                  {selectedFiles ? (
                    <Check className="h-6 w-6" />
                  ) : (
                    <Folder className="h-6 w-6" />
                  )}
                </div>

                <div className="text-center space-y-1">
                  <p
                    className={`text-sm font-semibold ${
                      selectedFiles
                        ? "text-emerald-700 dark:text-emerald-300"
                        : "text-gray-700 dark:text-gray-300"
                    }`}
                  >
                    {selectedFiles
                      ? "Directory Selected"
                      : "Select Directory or Drop Folder"}
                  </p>
                  <p className="text-xs text-gray-500 dark:text-gray-400">
                    {selectedFiles
                      ? `${selectedFiles.length} files ready to upload`
                      : "Click to browse or drag and drop your application root folder"}
                  </p>
                </div>
              </div>

              {selectedFiles && selectedFiles.length > 0 && (
                <div className="mt-4 space-y-2 max-h-40 overflow-y-auto pr-2 custom-scrollbar">
                  <p className="text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wide mb-2">
                    Files Preview
                  </p>
                  {Array.from(selectedFiles)
                    .slice(0, 10)
                    .map((file, index) => {
                      const isBlocked =
                        file.name === ".env" || file.name.endsWith(".env");
                      return (
                        <div
                          key={index}
                          className="flex items-center justify-between text-sm p-2 rounded bg-gray-50 dark:bg-white/5"
                        >
                          <div className="flex items-center space-x-2 truncate">
                            {isBlocked ? (
                              <X className="h-4 w-4 text-red-500" />
                            ) : (
                              <Check className="h-4 w-4 text-emerald-500" />
                            )}
                            <span
                              className={`truncate ${
                                isBlocked
                                  ? "text-red-500 line-through"
                                  : "text-gray-700 dark:text-gray-300"
                              }`}
                            >
                              {file.webkitRelativePath || file.name}
                            </span>
                          </div>
                          {isBlocked && (
                            <span className="text-xs text-red-500 font-medium">
                              Blocked
                            </span>
                          )}
                        </div>
                      );
                    })}
                  {selectedFiles.length > 10 && (
                    <p className="text-xs text-center text-gray-500 dark:text-gray-400 pt-1">
                      And {selectedFiles.length - 10} more files...
                    </p>
                  )}
                </div>
              )}
            </div>
          )}

          <div className="flex justify-end space-x-3 pt-2">
            <Button
              type="button"
              variant="secondary"
              onClick={onClose}
              disabled={isLoading}
            >
              Cancel
            </Button>
            <Button
              type="submit"
              isLoading={isLoading}
              className="shadow-lg shadow-indigo-500/25 hover:shadow-indigo-500/40"
            >
              {isZipping
                ? "Zipping..."
                : isLoading
                ? isClone
                  ? "Cloning..."
                  : "Uploading..."
                : isClone
                ? "Clone & Create Version"
                : "Upload Version"}
            </Button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default UploadVersionModal;
