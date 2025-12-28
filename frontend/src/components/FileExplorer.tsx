import React, { useState, useMemo } from "react";
import {
  Folder,
  FileCode,
  ChevronRight,
  ChevronDown,
  Trash2,
} from "lucide-react";
import type { VersionFile } from "../types/application.types";

interface FileNode {
  name: string;
  path: string;
  type: "file" | "directory";
  children?: FileNode[];
  size?: number;
}

interface FileExplorerProps {
  files: VersionFile[];
  onFileSelect: (path: string) => void;
  selectedFile?: VersionFile | null;
  onDeleteFile?: (path: string) => void;
}

const buildFileTree = (files: VersionFile[]): FileNode[] => {
  const root: FileNode[] = [];

  // Sort files to ensure folders come before files
  const sortedFiles = [...files].sort((a, b) => a.path.localeCompare(b.path));

  sortedFiles.forEach((file) => {
    const parts = file.path.split("/");
    let currentPath = "";
    let currentLevel = root;

    parts.forEach((part, index) => {
      currentPath = currentPath ? `${currentPath}/${part}` : part;
      const isFile = index === parts.length - 1;

      let node = currentLevel.find((n) => n.name === part);

      if (!node) {
        node = {
          name: part,
          path: currentPath,
          type: isFile ? "file" : "directory",
          children: isFile ? undefined : [],
          size: isFile ? file.size : undefined,
        };
        currentLevel.push(node);
      }

      if (!isFile) {
        currentLevel = node.children!;
      }
    });
  });

  // Recursive sort: directories first, then files
  const sortNodes = (nodes: FileNode[]) => {
    nodes.sort((a, b) => {
      if (a.type === b.type) return a.name.localeCompare(b.name);
      return a.type === "directory" ? -1 : 1;
    });
    nodes.forEach((node) => {
      if (node.children) sortNodes(node.children);
    });
  };

  sortNodes(root);
  return root;
};

const FileTreeNode: React.FC<{
  node: FileNode;
  level: number;
  onSelect: (file: VersionFile) => void;
  selectedFile?: VersionFile | null;
  onDelete?: (path: string) => void;
}> = ({ node, level, onSelect, selectedFile, onDelete }) => {
  const [isOpen, setIsOpen] = useState(false);
  const isSelected = selectedFile?.path === node.path;

  const handleClick = (e: React.MouseEvent) => {
    e.stopPropagation();
    if (node.type === "directory") {
      setIsOpen(!isOpen);
    } else {
      onSelect({ path: node.path, size: node.size || 0 });
    }
  };

  const handleDelete = (e: React.MouseEvent) => {
    e.stopPropagation();
    if (onDelete) {
      onDelete(node.path);
    }
  };

  return (
    <div>
      <div
        className={`
          flex items-center py-1 px-2 cursor-pointer select-none transition-colors group
          ${
            isSelected
              ? "bg-indigo-50 dark:bg-indigo-500/10 text-indigo-600 dark:text-indigo-400"
              : "hover:bg-gray-100 dark:hover:bg-white/5 text-gray-700 dark:text-gray-300"
          }
        `}
        style={{ paddingLeft: `${level * 12 + 8}px` }}
        onClick={handleClick}
      >
        <span className="mr-1.5 opacity-70">
          {node.type === "directory" ? (
            isOpen ? (
              <ChevronDown className="h-4 w-4" />
            ) : (
              <ChevronRight className="h-4 w-4" />
            )
          ) : (
            <span className="w-4" />
          )}
        </span>

        <span className="mr-2 text-indigo-500/80">
          {node.type === "directory" ? (
            <Folder className="h-4 w-4 fill-indigo-500/20" />
          ) : (
            <FileCode className="h-4 w-4" />
          )}
        </span>

        <span className="text-sm truncate flex-1">{node.name}</span>

        {node.type === "file" && onDelete && (
          <button
            onClick={handleDelete}
            className="opacity-0 group-hover:opacity-100 p-1 hover:bg-red-100 dark:hover:bg-red-900/30 text-gray-400 hover:text-red-500 rounded transition-all"
            title="Delete file"
          >
            <Trash2 className="h-3 w-3" />
          </button>
        )}
      </div>

      {isOpen && node.children && (
        <div>
          {node.children.map((child) => (
            <FileTreeNode
              key={child.path}
              node={child}
              level={level + 1}
              onSelect={onSelect}
              selectedFile={selectedFile}
              onDelete={onDelete}
            />
          ))}
        </div>
      )}
    </div>
  );
};

const FileExplorer: React.FC<FileExplorerProps> = ({
  files,
  onFileSelect,
  selectedFile,
  onDeleteFile,
}) => {
  const fileTree = useMemo(() => buildFileTree(files), [files]);

  return (
    <div className="h-full overflow-y-auto custom-scrollbar py-2">
      {fileTree.map((node) => (
        <FileTreeNode
          key={node.path}
          node={node}
          level={0}
          onSelect={(file) => onFileSelect(file.path)}
          selectedFile={selectedFile}
          onDelete={onDeleteFile}
        />
      ))}
    </div>
  );
};

export default FileExplorer;
