import React from "react";
import {
  Trash2,
  Clock,
  Download,
  GitCommit,
  FileCode,
  ChevronRight,
  User,
  GitCompare,
} from "lucide-react";
import { Button } from "./ui/Button";
import { Badge } from "./ui/Badge";

interface Version {
  id: number;
  version_number: string;
  created_at: string;
  application_id: number;
  created_by_username?: string;
}

interface VersionListProps {
  versions: Version[];
  onDelete: (id: number) => void;
  onViewCode: (version: Version) => void;
  onViewDiff?: (versionId: number, previousVersionId: number) => void;
  selectedVersionId?: number | null;
  isLoading?: boolean;
  isOwner?: boolean;
}

const VersionList: React.FC<VersionListProps> = ({
  versions,
  onDelete,
  onViewCode,
  onViewDiff,
  selectedVersionId,
  isLoading,
  isOwner = false,
}) => {
  const handleDownload = (
    e: React.MouseEvent,
    versionId: number,
    appId: number
  ) => {
    e.stopPropagation();
    window.location.href = `${
      import.meta.env.VITE_APP_ENGINE_API_URL
    }/api/applications/${appId}/versions/${versionId}/download`;
  };

  const handleDelete = (e: React.MouseEvent, versionId: number) => {
    e.stopPropagation();
    onDelete(versionId);
  };

  const handleViewDiff = (
    e: React.MouseEvent,
    versionId: number,
    index: number
  ) => {
    e.stopPropagation();
    if (onViewDiff && index < versions.length - 1) {
      const previousVersion = versions[index + 1];
      onViewDiff(versionId, previousVersion.id);
    }
  };

  if (isLoading) {
    return (
      <div className="text-center py-12">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-indigo-600 mx-auto mb-4"></div>
        <p className="text-gray-500 dark:text-gray-400 text-sm">
          Loading history...
        </p>
      </div>
    );
  }

  if (versions.length === 0) {
    return (
      <div className="text-center py-12 bg-gray-50/50 dark:bg-white/5 rounded-xl border-2 border-dashed border-gray-200 dark:border-white/10">
        <div className="bg-gray-100 dark:bg-white/5 p-3 rounded-full inline-block mb-3">
          <GitCommit className="h-6 w-6 text-gray-400" />
        </div>
        <p className="text-gray-900 dark:text-white font-medium text-sm">
          No commits yet
        </p>
        <p className="text-xs text-gray-500 dark:text-gray-400 mt-1">
          Upload a version to start tracking history
        </p>
      </div>
    );
  }

  return (
    <div className="bg-white dark:bg-white/[0.02] rounded-xl border border-gray-200 dark:border-white/5 overflow-hidden">
      <div className="px-4 py-3 border-b border-gray-200 dark:border-white/5 bg-gray-50/50 dark:bg-white/[0.02] flex items-center justify-between">
        <h3 className="text-xs font-bold text-gray-500 dark:text-gray-400 uppercase tracking-wider flex items-center">
          <GitCommit className="h-4 w-4 mr-2" />
          Commit History
        </h3>
        <span className="text-xs text-gray-400 dark:text-gray-500">
          {versions.length} commits
        </span>
      </div>
      <ul className="divide-y divide-gray-200 dark:divide-white/5">
        {versions.map((version, index) => (
          <li
            key={version.id}
            onClick={() => onViewCode(version)}
            className={`group hover:bg-gray-50 dark:hover:bg-white/5 transition-colors cursor-pointer ${
              selectedVersionId === version.id
                ? "bg-indigo-50/50 dark:bg-indigo-500/10"
                : ""
            }`}
          >
            <div className="px-4 py-3 flex items-center justify-between">
              <div className="flex items-center min-w-0 gap-3">
                <div className="flex-shrink-0">
                  <div
                    className={`w-9 h-9 rounded-full flex items-center justify-center border ${
                      selectedVersionId === version.id
                        ? "bg-indigo-100 border-indigo-200 text-indigo-600 dark:bg-indigo-500/20 dark:border-indigo-500/30 dark:text-indigo-400"
                        : "bg-gray-100 border-gray-200 text-gray-500 dark:bg-white/5 dark:border-white/10 dark:text-gray-400"
                    }`}
                  >
                    <GitCommit className="h-4 w-4" />
                  </div>
                </div>
                <div className="min-w-0 flex-1">
                  <div className="flex items-center gap-2">
                    <p className="text-sm font-semibold text-gray-900 dark:text-white truncate">
                      v{version.version_number}
                    </p>
                    <Badge
                      variant="secondary"
                      className="font-mono text-[10px] px-1.5 py-0.5"
                    >
                      {version.id.toString().substring(0, 7)}
                    </Badge>
                  </div>
                  <div className="flex items-center text-xs text-gray-500 dark:text-gray-400 mt-0.5 space-x-2">
                    <span className="flex items-center">
                      <Clock className="h-3 w-3 mr-1" />
                      {new Date(version.created_at).toLocaleString()}
                    </span>
                    {version.created_by_username && (
                      <>
                        <span>•</span>
                        <span className="flex items-center text-indigo-600 dark:text-indigo-400">
                          <User className="h-3 w-3 mr-1" />
                          {version.created_by_username}
                        </span>
                      </>
                    )}
                  </div>
                </div>
              </div>

              <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                {onViewDiff && index < versions.length - 1 && (
                  <Button
                    variant="ghost"
                    size="icon"
                    onClick={(e) => handleViewDiff(e, version.id, index)}
                    className="h-8 w-8 text-gray-400 hover:text-purple-600 dark:hover:text-purple-400"
                    title="View Changes"
                  >
                    <GitCompare className="h-4 w-4" />
                  </Button>
                )}
                <Button
                  variant="ghost"
                  size="icon"
                  onClick={(e) =>
                    handleDownload(e, version.id, version.application_id)
                  }
                  className="h-8 w-8 text-gray-400 hover:text-indigo-600 dark:hover:text-indigo-400"
                  title="Download Source"
                >
                  <Download className="h-4 w-4" />
                </Button>
                <Button
                  variant="ghost"
                  size="icon"
                  className={`h-8 w-8 ${
                    selectedVersionId === version.id
                      ? "text-indigo-600 bg-indigo-50 dark:text-indigo-400 dark:bg-indigo-500/10"
                      : "text-gray-400 hover:text-indigo-600 dark:hover:text-indigo-400"
                  }`}
                  title="Browse Files"
                >
                  <FileCode className="h-4 w-4" />
                </Button>
                {isOwner && (
                  <Button
                    variant="ghost"
                    size="icon"
                    onClick={(e) => handleDelete(e, version.id)}
                    className="h-8 w-8 text-gray-400 hover:text-red-600 dark:hover:text-red-400 hover:bg-red-50 dark:hover:bg-red-500/10"
                    title="Delete Version"
                  >
                    <Trash2 className="h-4 w-4" />
                  </Button>
                )}
                <ChevronRight
                  className={`h-4 w-4 text-gray-300 dark:text-gray-600 ${
                    selectedVersionId === version.id
                      ? "text-indigo-400 dark:text-indigo-500"
                      : ""
                  }`}
                />
              </div>
            </div>
          </li>
        ))}
      </ul>
    </div>
  );
};

export default VersionList;
