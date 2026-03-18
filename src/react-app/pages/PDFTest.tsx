import { Download, FileText } from "lucide-react";
import { Button } from "@/react-app/components/ui/button";

export default function PDFTest() {
  const handleDownload = async () => {
    try {
      const response = await fetch('/api/test-pdf-generator');
      const blob = await response.blob();
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = 'sample-application.pdf';
      document.body.appendChild(a);
      a.click();
      window.URL.revokeObjectURL(url);
      document.body.removeChild(a);
    } catch (error) {
      console.error('Error downloading PDF:', error);
      alert('Failed to download PDF. Please try again.');
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 to-slate-100 p-8">
      <div className="max-w-2xl mx-auto">
        <div className="bg-white rounded-lg shadow-lg p-8">
          <div className="flex items-center gap-3 mb-6">
            <FileText className="w-8 h-8 text-blue-600" />
            <h1 className="text-3xl font-bold text-gray-900">PDF Generator Test</h1>
          </div>
          
          <p className="text-gray-600 mb-8">
            Click the button below to generate and download a sample application PDF with test data.
          </p>

          <Button
            onClick={handleDownload}
            size="lg"
            className="w-full bg-blue-600 hover:bg-blue-700 text-white"
          >
            <Download className="w-5 h-5 mr-2" />
            Download Sample Application PDF
          </Button>

          <div className="mt-8 p-4 bg-blue-50 border border-blue-200 rounded-lg">
            <h2 className="font-semibold text-blue-900 mb-2">What's included:</h2>
            <ul className="text-sm text-blue-800 space-y-1">
              <li>• Complete applicant information</li>
              <li>• Educational background and certifications</li>
              <li>• Skills assessment checklist</li>
              <li>• Work history</li>
              <li>• Background check consent</li>
              <li>• Job preferences and availability</li>
            </ul>
          </div>
        </div>
      </div>
    </div>
  );
}
