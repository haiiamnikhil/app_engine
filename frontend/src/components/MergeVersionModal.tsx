import React, { useState, useEffect } from "react";
import {
  X,
  GitMerge,
  AlertCircle,
  Plus,
  ArrowDown,
  Layers,
} from "lucide-react";
import { versionService } from "../services/versionService";
import { useToast } from "../context/ToastContext";
import { Button } from "./ui/Button";
import { Input } from "./ui/Input";
import { Select } from "./ui/Select";

interface MergeVersionModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSuccess: () => void;
  applicationId: string;
  versions: any[];
  currentVersionId: string;
  username: string;
}

const MergeVersionModal: React.FC<MergeVersionModalProps> = ({
  isOpen,
  onClose,
  onSuccess,
  applicationId,
  versions,
  currentVersionId,
  username,
}) => {
  const { success, error } = useToast();

  // State
  const [baseVersionId, setBaseVersionId] = useState(currentVersionId);
  const [selectedLayerIds, setSelectedLayerIds] = useState<string[]>([]);
  const [newVersionNumber, setNewVersionNumber] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Reset state when modal opens or currentVersionId changes
  useEffect(() => {
    if (isOpen) {
      setBaseVersionId(currentVersionId);
      setSelectedLayerIds([]);
      setNewVersionNumber("");
    }
  }, [isOpen, currentVersionId]);

  if (!isOpen) return null;

  // Derived state
  const baseVersion = versions.find((v) => v.id === baseVersionId);

  // Available versions for layers (exclude base version and already selected layers)
  const availableForLayers = versions.filter(
    (v) => v.id !== baseVersionId && !selectedLayerIds.includes(v.id)
  );

  const handleAddLayer = (versionId: string) => {
    if (versionId) {
      setSelectedLayerIds([...selectedLayerIds, versionId]);
    }
  };

  const handleRemoveLayer = (index: number) => {
    const newLayers = [...selectedLayerIds];
    newLayers.splice(index, 1);
    setSelectedLayerIds(newLayers);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!baseVersionId || selectedLayerIds.length === 0 || !newVersionNumber) {
      error(
        "Please select a base version, at least one layer, and a new version number"
      );
      return;
    }

    setIsSubmitting(true);
    try {
      await versionService.mergeVersions(
        applicationId,
        baseVersionId,
        selectedLayerIds,
        newVersionNumber,
        username
      );
      success("Versions merged successfully");
      onSuccess();
      onClose();
    } catch (err: any) {
      console.error("Failed to merge versions:", err);
      error(err.response?.data?.detail || "Failed to merge versions");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto">
      <div className="flex items-center justify-center min-h-screen px-4 pt-4 pb-20 text-center sm:block sm:p-0">
        <div className="fixed inset-0 transition-opacity" aria-hidden="true">
          <div
            className="absolute inset-0 bg-gray-500 dark:bg-gray-900 opacity-75"
            onClick={onClose}
          ></div>
        </div>

        <span
          className="hidden sm:inline-block sm:align-middle sm:h-screen"
          aria-hidden="true"
        >
          &#8203;
        </span>

        <div className="inline-block align-bottom bg-white dark:bg-[#1a1d2d] rounded-2xl text-left overflow-hidden shadow-xl transform transition-all sm:my-8 sm:align-middle sm:max-w-lg sm:w-full border border-gray-200 dark:border-white/10">
          <div className="px-4 pt-5 pb-4 sm:p-6 sm:pb-4">
            <div className="flex justify-between items-start mb-5">
              <div className="flex items-center gap-3">
                <div className="p-2 bg-indigo-100 dark:bg-indigo-500/20 rounded-lg">
                  <GitMerge className="h-6 w-6 text-indigo-600 dark:text-indigo-400" />
                </div>
                <div>
                  <h3 className="text-lg font-medium leading-6 text-gray-900 dark:text-white">
                    Merge Versions
                  </h3>
                  <p className="text-xs text-gray-500 dark:text-gray-400">
                    Combine multiple versions into a new release
                  </p>
                </div>
              </div>
              <button
                onClick={onClose}
                className="text-gray-400 hover:text-gray-500 dark:hover:text-gray-300 transition-colors"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <form id="merge-form" onSubmit={handleSubmit} className="space-y-6">
              {/* Merge Stack Visualizer */}
              <div className="space-y-2">
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300">
                  Merge Stack (Bottom to Top)
                </label>

                <div className="bg-gray-50 dark:bg-black/20 rounded-xl p-4 border border-gray-200 dark:border-white/10 space-y-2">
                  {/* Base Layer */}
                  <div className="relative">
                    <div className="flex-1">
                      <Select
                        value={baseVersionId}
                        onChange={(val) => {
                          setBaseVersionId(val);
                          if (selectedLayerIds.includes(val)) {
                            setSelectedLayerIds(
                              selectedLayerIds.filter((id) => id !== val)
                            );
                          }
                        }}
                        options={versions.map((v) => ({
                          value: v.id,
                          label: v.version_number,
                          icon: <Layers className="h-4 w-4" />,
                        }))}
                        className="w-full"
                      />
                    </div>

                    {/* Connector Line */}
                    <div className="absolute left-5 -bottom-4 h-4 w-0.5 bg-gray-300 dark:bg-gray-700 z-0"></div>
                  </div>

                  {/* Layers */}
                  {selectedLayerIds.map((layerId, index) => {
                    const layerVersion = versions.find((v) => v.id === layerId);
                    return (
                      <div
                        key={layerId}
                        className="relative mt-2 animate-in slide-in-from-bottom-2 fade-in duration-300"
                      >
                        <div className="flex items-center justify-between p-3 bg-white dark:bg-[#252836] border border-gray-200 dark:border-white/10 rounded-lg shadow-sm">
                          <div className="flex items-center gap-3">
                            <ArrowDown className="h-4 w-4 text-gray-400" />
                            <div>
                              <span className="text-xs font-semibold text-gray-500 uppercase tracking-wider">
                                Layer {index + 1}
                              </span>
                              <div className="font-medium text-gray-900 dark:text-white">
                                {layerVersion?.version_number}
                              </div>
                            </div>
                          </div>
                          <button
                            type="button"
                            onClick={() => handleRemoveLayer(index)}
                            className="text-gray-400 hover:text-red-500 transition-colors"
                          >
                            <X className="h-4 w-4" />
                          </button>
                        </div>
                        {/* Connector Line for next item */}
                        <div className="absolute left-5 -bottom-4 h-4 w-0.5 bg-gray-300 dark:bg-gray-700 z-0 last:hidden"></div>
                      </div>
                    );
                  })}

                  {/* Add Layer Button */}
                  <div className="mt-2 pt-2">
                    {availableForLayers.length > 0 ? (
                      <div className="flex gap-2">
                        <div className="flex-1">
                          <Select
                            value=""
                            placeholder="Select version to layer on top..."
                            onChange={(val) => handleAddLayer(val)}
                            options={availableForLayers.map((v) => ({
                              value: v.id,
                              label: v.version_number,
                            }))}
                          />
                        </div>
                      </div>
                    ) : (
                      <p className="text-xs text-center text-gray-500 italic">
                        No more versions available to merge
                      </p>
                    )}
                  </div>
                </div>

                <p className="text-xs text-gray-500 dark:text-gray-400 px-1">
                  Files from upper layers will overwrite matching files in lower
                  layers.
                </p>
              </div>

              <Input
                label="New Version Number"
                value={newVersionNumber}
                onChange={(e) => setNewVersionNumber(e.target.value)}
                placeholder="e.g., 1.2.0"
                required
              />
            </form>
          </div>

          <div className="bg-gray-50 dark:bg-white/5 px-4 py-3 sm:px-6 sm:flex sm:flex-row-reverse border-t border-gray-200 dark:border-white/10">
            <Button
              type="submit"
              form="merge-form"
              disabled={isSubmitting || selectedLayerIds.length === 0}
              isLoading={isSubmitting}
              className="w-full sm:w-auto sm:ml-3"
            >
              Merge Versions
            </Button>
            <Button
              type="button"
              variant="ghost"
              onClick={onClose}
              className="mt-3 w-full sm:mt-0 sm:w-auto"
            >
              Cancel
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default MergeVersionModal;
