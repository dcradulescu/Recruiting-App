import { useState } from "react";
import { FileText, Download, Eye, File, FileImage, FileVideo, Folder } from "lucide-react";

interface Document {
  id: string;
  title: string;
  description?: string;
  category: string;
  fileType: "pdf" | "doc" | "image" | "video" | "folder";
  fileSize?: string;
  downloadUrl?: string;
  previewUrl?: string;
  lastUpdated?: string;
}

interface DocumentViewerProps {
  documents: Document[];
  title?: string;
  showCategories?: boolean;
  onDownload?: (doc: Document) => void;
}

const fileTypeIcons: Record<string, any> = {
  pdf: FileText,
  doc: File,
  image: FileImage,
  video: FileVideo,
  folder: Folder,
};

const fileTypeColors: Record<string, string> = {
  pdf: "bg-red-100 text-red-600",
  doc: "bg-blue-100 text-blue-600",
  image: "bg-green-100 text-green-600",
  video: "bg-purple-100 text-purple-600",
  folder: "bg-yellow-100 text-yellow-600",
};

export default function DocumentViewer({
  documents,
  title = "Documents",
  showCategories = true,
  onDownload,
}: DocumentViewerProps) {
  const [selectedCategory, setSelectedCategory] = useState<string>("all");
  const [previewDoc, setPreviewDoc] = useState<Document | null>(null);

  const categories = ["all", ...new Set(documents.map((d) => d.category))];
  
  const filteredDocuments = selectedCategory === "all"
    ? documents
    : documents.filter((d) => d.category === selectedCategory);

  const handleDownload = (doc: Document) => {
    if (onDownload) {
      onDownload(doc);
    } else if (doc.downloadUrl) {
      window.open(doc.downloadUrl, "_blank");
    }
  };

  return (
    <div className="bg-white rounded-xl border border-gray-200 shadow-sm">
      {/* Header */}
      <div className="p-6 border-b border-gray-200">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="p-2 bg-va-blue/10 rounded-lg">
              <FileText className="w-6 h-6 text-va-blue" />
            </div>
            <div>
              <h2 className="text-xl font-bold text-gray-900">{title}</h2>
              <p className="text-sm text-gray-600">{documents.length} documents available</p>
            </div>
          </div>
        </div>

        {/* Category Filter */}
        {showCategories && categories.length > 2 && (
          <div className="flex flex-wrap gap-2 mt-4">
            {categories.map((category) => (
              <button
                key={category}
                onClick={() => setSelectedCategory(category)}
                className={`px-3 py-1.5 text-sm font-medium rounded-lg transition-colors ${
                  selectedCategory === category
                    ? "bg-va-blue text-white"
                    : "bg-gray-100 text-gray-700 hover:bg-gray-200"
                }`}
              >
                {category.charAt(0).toUpperCase() + category.slice(1)}
              </button>
            ))}
          </div>
        )}
      </div>

      {/* Document List */}
      <div className="divide-y divide-gray-100">
        {filteredDocuments.map((doc) => {
          const Icon = fileTypeIcons[doc.fileType] || FileText;
          const colorClass = fileTypeColors[doc.fileType] || "bg-gray-100 text-gray-600";

          return (
            <div
              key={doc.id}
              className="p-4 hover:bg-gray-50 transition-colors"
            >
              <div className="flex items-start gap-4">
                <div className={`p-3 rounded-lg ${colorClass}`}>
                  <Icon className="w-6 h-6" />
                </div>

                <div className="flex-1 min-w-0">
                  <h3 className="font-semibold text-gray-900">{doc.title}</h3>
                  {doc.description && (
                    <p className="text-sm text-gray-600 mt-1 line-clamp-2">{doc.description}</p>
                  )}
                  <div className="flex items-center gap-4 mt-2 text-xs text-gray-500">
                    {doc.fileSize && <span>{doc.fileSize}</span>}
                    {doc.lastUpdated && <span>Updated: {doc.lastUpdated}</span>}
                    <span className="px-2 py-0.5 bg-gray-100 rounded">{doc.category}</span>
                  </div>
                </div>

                <div className="flex items-center gap-2">
                  {doc.previewUrl && (
                    <button
                      onClick={() => setPreviewDoc(doc)}
                      className="p-2 text-gray-500 hover:text-va-blue hover:bg-blue-50 rounded-lg transition-colors"
                      title="Preview"
                    >
                      <Eye className="w-5 h-5" />
                    </button>
                  )}
                  <button
                    onClick={() => handleDownload(doc)}
                    className="p-2 text-gray-500 hover:text-va-green hover:bg-green-50 rounded-lg transition-colors"
                    title="Download"
                  >
                    <Download className="w-5 h-5" />
                  </button>
                </div>
              </div>
            </div>
          );
        })}

        {filteredDocuments.length === 0 && (
          <div className="p-12 text-center">
            <FileText className="w-12 h-12 text-gray-300 mx-auto mb-3" />
            <p className="text-gray-500">No documents found</p>
          </div>
        )}
      </div>

      {/* Preview Modal */}
      {previewDoc && (
        <div className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4">
          <div className="bg-white rounded-xl max-w-4xl w-full max-h-[90vh] overflow-hidden">
            <div className="p-4 border-b border-gray-200 flex items-center justify-between">
              <h3 className="font-semibold text-gray-900">{previewDoc.title}</h3>
              <button
                onClick={() => setPreviewDoc(null)}
                className="p-2 text-gray-500 hover:text-gray-700 hover:bg-gray-100 rounded-lg"
              >
                ×
              </button>
            </div>
            <div className="p-4 overflow-auto max-h-[70vh]">
              {previewDoc.previewUrl ? (
                <iframe
                  src={previewDoc.previewUrl}
                  className="w-full h-[60vh] border rounded-lg"
                  title={previewDoc.title}
                />
              ) : (
                <div className="text-center py-12 text-gray-500">
                  <FileText className="w-16 h-16 mx-auto mb-4 opacity-30" />
                  <p>Preview not available</p>
                </div>
              )}
            </div>
            <div className="p-4 border-t border-gray-200 flex justify-end gap-2">
              <button
                onClick={() => setPreviewDoc(null)}
                className="px-4 py-2 text-gray-700 hover:bg-gray-100 rounded-lg transition-colors"
              >
                Close
              </button>
              <button
                onClick={() => handleDownload(previewDoc)}
                className="px-4 py-2 bg-va-blue text-white rounded-lg hover:bg-blue-700 transition-colors flex items-center gap-2"
              >
                <Download className="w-4 h-4" />
                Download
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
