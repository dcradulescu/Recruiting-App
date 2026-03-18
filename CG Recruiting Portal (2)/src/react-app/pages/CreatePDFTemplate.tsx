import { useState } from "react";
import { Link, useNavigate } from "react-router";
import { ArrowLeft, Upload, Save, Eye, Trash2 } from "lucide-react";
import { useDropzone } from "react-dropzone";
import PDFFieldPalette from "@/react-app/components/PDFFieldPalette";
import PDFCanvas from "@/react-app/components/PDFCanvas";
import FieldPropertiesPanel from "@/react-app/components/FieldPropertiesPanel";
import type { FieldMapping, PageDimensions } from "@/shared/pdf-types";

export default function CreatePDFTemplate() {
  const navigate = useNavigate();
  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [templateType, setTemplateType] = useState("employment_application");
  const [backgroundPdf, setBackgroundPdf] = useState<File | null>(null);
  const [backgroundUrl, setBackgroundUrl] = useState<string>("");
  const [backgroundKey, setBackgroundKey] = useState<string>("");
  const [fieldMappings, setFieldMappings] = useState<FieldMapping[]>([]);
  const [pageDimensions] = useState<PageDimensions>({ width: 612, height: 792 });
  const [selectedFieldId] = useState<string | null>(null);
  const [selectedFieldKey, setSelectedFieldKey] = useState<string | undefined>();
  const [selectedFieldType, setSelectedFieldType] = useState<string | undefined>();
  const [isUploading, setIsUploading] = useState(false);

  const selectedFieldMapping = selectedFieldId 
    ? fieldMappings.find(m => m.id === selectedFieldId) || null
    : null;

  const handleSelectField = (fieldType: string, fieldKey: string) => {
    setSelectedFieldKey(fieldKey);
    setSelectedFieldType(fieldType);
  };

  const handleUpdateFieldMapping = (updated: FieldMapping) => {
    setFieldMappings(mappings => 
      mappings.map(m => m.id === updated.id ? updated : m)
    );
  };

  const onDrop = async (acceptedFiles: File[]) => {
    const file = acceptedFiles[0];
    if (!file) return;

    setBackgroundPdf(file);
    setIsUploading(true);

    try {
      // Upload to server
      const formData = new FormData();
      formData.append("file", file);

      const response = await fetch("/api/pdf-templates/upload-background", {
        method: "POST",
        body: formData
      });

      if (!response.ok) throw new Error("Upload failed");

      const data = await response.json();
      setBackgroundKey(data.key);
      setBackgroundUrl(`/api/pdf-templates/background/${data.key}`);
      
      // Load PDF to get dimensions
      loadPdfDimensions(file);
    } catch (error) {
      console.error("Error uploading PDF:", error);
      alert("Failed to upload PDF");
    } finally {
      setIsUploading(false);
    }
  };

  const loadPdfDimensions = async (_file: File) => {
    // Simple dimension extraction - in production would use pdf.js
    // Using standard letter size dimensions
  };

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop,
    accept: { 'application/pdf': ['.pdf'] },
    maxFiles: 1
  });

  const handleSave = async () => {
    if (!name || !backgroundKey) {
      alert("Please provide a name and upload a background PDF");
      return;
    }

    try {
      const response = await fetch("/api/pdf-templates", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name,
          description,
          templateType,
          backgroundPdfKey: backgroundKey,
          fieldMappings,
          pageDimensions,
          isActive: true
        })
      });

      if (!response.ok) throw new Error("Failed to save template");

      navigate("/admin/pdf-templates");
    } catch (error) {
      console.error("Error saving template:", error);
      alert("Failed to save template");
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50 to-indigo-50">
      {/* Header */}
      <header className="bg-white/80 backdrop-blur-lg border-b border-slate-200 sticky top-0 z-10">
        <div className="max-w-7xl mx-auto px-6 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-4">
              <Link 
                to="/admin/pdf-templates" 
                className="w-10 h-10 rounded-xl bg-slate-100 hover:bg-slate-200 flex items-center justify-center transition-colors"
              >
                <ArrowLeft className="w-5 h-5 text-slate-700" />
              </Link>
              <div>
                <h1 className="text-2xl font-bold text-slate-900">Create PDF Template</h1>
                <p className="text-sm text-slate-600">Design custom form with drag-and-drop fields</p>
              </div>
            </div>
            <div className="flex gap-3">
              <button
                onClick={handleSave}
                className="px-5 py-2.5 bg-gradient-to-r from-blue-600 to-indigo-600 text-white rounded-xl font-semibold hover:shadow-lg hover:scale-105 transition-all flex items-center gap-2"
              >
                <Save className="w-5 h-5" />
                Save Template
              </button>
            </div>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-7xl mx-auto px-6 py-8">
        <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
          {/* Left Panel - Field Palette */}
          <div className="space-y-6">
            <PDFFieldPalette onSelectField={handleSelectField} />
            <div className="bg-white rounded-2xl p-6 shadow-sm border border-slate-200">
              <h2 className="text-lg font-bold text-slate-900 mb-4">Template Settings</h2>
              
              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-semibold text-slate-700 mb-2">
                    Template Name
                  </label>
                  <input
                    type="text"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    className="w-full px-4 py-2.5 rounded-xl border border-slate-300 focus:border-blue-500 focus:ring-2 focus:ring-blue-100 transition-all"
                    placeholder="e.g., W-4 Tax Form"
                  />
                </div>

                <div>
                  <label className="block text-sm font-semibold text-slate-700 mb-2">
                    Description
                  </label>
                  <textarea
                    value={description}
                    onChange={(e) => setDescription(e.target.value)}
                    className="w-full px-4 py-2.5 rounded-xl border border-slate-300 focus:border-blue-500 focus:ring-2 focus:ring-blue-100 transition-all resize-none"
                    rows={3}
                    placeholder="Brief description..."
                  />
                </div>

                <div>
                  <label className="block text-sm font-semibold text-slate-700 mb-2">
                    Template Type
                  </label>
                  <select
                    value={templateType}
                    onChange={(e) => setTemplateType(e.target.value)}
                    className="w-full px-4 py-2.5 rounded-xl border border-slate-300 focus:border-blue-500 focus:ring-2 focus:ring-blue-100 transition-all"
                  >
                    <option value="employment_application">Employment Application</option>
                    <option value="w4">W-4 Tax Form</option>
                    <option value="i9">I-9 Verification</option>
                    <option value="direct_deposit">Direct Deposit</option>
                    <option value="emergency_contact">Emergency Contact</option>
                    <option value="custom">Custom</option>
                  </select>
                </div>
              </div>
            </div>

            <div className="bg-white rounded-2xl p-6 shadow-sm border border-slate-200">
              <h2 className="text-lg font-bold text-slate-900 mb-4">Background PDF</h2>
              
              {!backgroundPdf ? (
                <div
                  {...getRootProps()}
                  className={`border-2 border-dashed rounded-xl p-8 text-center transition-all cursor-pointer ${
                    isDragActive 
                      ? 'border-blue-500 bg-blue-50' 
                      : 'border-slate-300 hover:border-blue-400 hover:bg-slate-50'
                  }`}
                >
                  <input {...getInputProps()} />
                  <Upload className="w-12 h-12 text-slate-400 mx-auto mb-3" />
                  <p className="text-sm font-semibold text-slate-700 mb-1">
                    {isDragActive ? 'Drop PDF here' : 'Upload Background PDF'}
                  </p>
                  <p className="text-xs text-slate-500">
                    Drag and drop or click to browse
                  </p>
                </div>
              ) : (
                <div className="space-y-3">
                  <div className="flex items-center justify-between p-3 bg-blue-50 rounded-xl">
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 bg-blue-100 rounded-lg flex items-center justify-center">
                        <Upload className="w-5 h-5 text-blue-600" />
                      </div>
                      <div>
                        <p className="text-sm font-semibold text-slate-900">{backgroundPdf.name}</p>
                        <p className="text-xs text-slate-600">{(backgroundPdf.size / 1024).toFixed(1)} KB</p>
                      </div>
                    </div>
                    <button
                      onClick={() => {
                        setBackgroundPdf(null);
                        setBackgroundUrl("");
                        setBackgroundKey("");
                      }}
                      className="w-8 h-8 rounded-lg bg-white hover:bg-red-50 flex items-center justify-center transition-colors"
                    >
                      <Trash2 className="w-4 h-4 text-slate-600 hover:text-red-600" />
                    </button>
                  </div>
                  {isUploading && (
                    <div className="text-center text-sm text-slate-600">
                      Uploading...
                    </div>
                  )}
                </div>
              )}
            </div>
          </div>

          {/* Center Panel - PDF Canvas */}
          <div className="lg:col-span-2">
            <div className="bg-white rounded-2xl p-6 shadow-sm border border-slate-200">
              <div className="flex items-center justify-between mb-4">
                <h2 className="text-lg font-bold text-slate-900">PDF Canvas</h2>
                <div className="text-sm text-slate-600">
                  {fieldMappings.length} field{fieldMappings.length !== 1 ? 's' : ''} mapped
                </div>
              </div>

              {backgroundUrl ? (
                <PDFCanvas
                  pdfUrl={backgroundUrl}
                  fieldMappings={fieldMappings}
                  onUpdateMapping={setFieldMappings}
                  selectedFieldKey={selectedFieldKey}
                  selectedFieldType={selectedFieldType}
                />
              ) : (
                <div className="bg-slate-100 rounded-xl p-12 flex items-center justify-center min-h-[600px]">
                  <div className="text-center">
                    <Eye className="w-16 h-16 text-slate-300 mx-auto mb-4" />
                    <p className="text-slate-600 font-semibold mb-2">No background PDF</p>
                    <p className="text-sm text-slate-500">Upload a PDF to start mapping fields</p>
                  </div>
                </div>
              )}
            </div>
          </div>

          {/* Right Panel - Field Properties */}
          <div>
            <FieldPropertiesPanel
              field={selectedFieldMapping}
              onUpdate={handleUpdateFieldMapping}
            />
          </div>
        </div>
      </main>
    </div>
  );
}
