import React, { useState, useEffect } from "react";
import { Save, X } from "lucide-react";
import { Button } from "./ui/Button";
import { Card } from "./ui/Card";

interface DocEditorProps {
  initialContent: string;
  onSave: (content: string) => Promise<void>;
  onCancel: () => void;
  isSaving: boolean;
}

const DocEditor: React.FC<DocEditorProps> = ({
  initialContent,
  onSave,
  onCancel,
  isSaving,
}) => {
  const [content, setContent] = useState(initialContent);

  useEffect(() => {
    setContent(initialContent);
  }, [initialContent]);

  const handleSave = async () => {
    await onSave(content);
  };

  return (
    <Card
      noPadding
      className="flex flex-col h-[calc(100vh-250px)] overflow-hidden"
    >
      <div className="flex items-center justify-between px-4 py-3 border-b border-gray-200 dark:border-white/5 bg-gray-50/50 dark:bg-white/5">
        <h3 className="font-medium text-gray-700 dark:text-gray-200">
          Edit Documentation
        </h3>
        <div className="flex space-x-2">
          <Button
            variant="secondary"
            size="sm"
            onClick={onCancel}
            disabled={isSaving}
          >
            <X className="w-4 h-4 mr-1.5" />
            Cancel
          </Button>
          <Button
            variant="primary"
            size="sm"
            onClick={handleSave}
            isLoading={isSaving}
          >
            <Save className="w-4 h-4 mr-1.5" />
            Save Changes
          </Button>
        </div>
      </div>
      <div className="flex-1 p-0">
        <textarea
          value={content}
          onChange={(e) => setContent(e.target.value)}
          className="w-full h-full p-4 resize-none focus:outline-none font-mono text-sm bg-transparent text-gray-900 dark:text-gray-200 placeholder-gray-400 dark:placeholder-gray-600"
          placeholder="# Application Documentation\n\nStart writing your documentation here..."
        />
      </div>
    </Card>
  );
};

export default DocEditor;
