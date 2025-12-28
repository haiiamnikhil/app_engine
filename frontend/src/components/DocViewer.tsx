import React from "react";
import ReactMarkdown from "react-markdown";
import { Loader } from "./ui/Loader";
import { Card } from "./ui/Card";

interface DocViewerProps {
  content: string;
  isLoading?: boolean;
}

const DocViewer: React.FC<DocViewerProps> = ({
  content,
  isLoading = false,
}) => {
  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-64">
        <Loader size="lg" />
      </div>
    );
  }

  return (
    <Card className="prose prose-indigo dark:prose-invert max-w-none p-8">
      <ReactMarkdown>{content}</ReactMarkdown>
    </Card>
  );
};

export default DocViewer;
