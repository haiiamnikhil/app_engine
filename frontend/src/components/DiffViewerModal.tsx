import React from "react";
import { X } from "lucide-react";
import CodeDiffViewer from "./CodeDiffViewer";
import { Button } from "./ui/Button";

interface DiffViewerModalProps {
  isOpen: boolean;
  onClose: () => void;
  applicationId: string;
  versionId: string;
  previousVersionId: string;
}

const DiffViewerModal: React.FC<DiffViewerModalProps> = ({
  isOpen,
  onClose,
  applicationId,
  versionId,
  previousVersionId,
}) => {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto">
      <div className="flex min-h-screen items-center justify-center p-4">
        {/* Backdrop */}
        <div
          className="fixed inset-0 bg-black/50 backdrop-blur-sm transition-opacity"
          onClick={onClose}
        />

        {/* Modal */}
        <div className="relative w-full max-w-7xl bg-white dark:bg-[#1a1d2d] rounded-2xl shadow-2xl z-10 max-h-[90vh] flex flex-col">
          {/* Header */}
          <div className="flex items-center justify-between p-6 border-b border-gray-200 dark:border-white/10">
            <h2 className="text-xl font-bold text-gray-900 dark:text-white">
              Version Comparison
            </h2>
            <Button
              variant="ghost"
              size="icon"
              onClick={onClose}
              className="text-gray-400 hover:text-gray-600 dark:hover:text-gray-200"
            >
              <X className="h-5 w-5" />
            </Button>
          </div>

          {/* Content */}
          <div className="flex-1 overflow-hidden p-6">
            <CodeDiffViewer
              applicationId={applicationId}
              versionId={previousVersionId}
              compareVersionId={versionId}
            />
          </div>
        </div>
      </div>
    </div>
  );
};

export default DiffViewerModal;
