import React, { useState, useEffect } from 'react';
import { useParams } from 'react-router-dom';
import { Button } from '@/react-app/components/ui/button';
import { Card } from '@/react-app/components/ui/card';
import { Upload, CheckCircle, AlertCircle, FileText } from 'lucide-react';

interface TokenValidation {
  valid: boolean;
  firstName?: string;
  lastName?: string;
  email?: string;
  callSid?: string;
  error?: string;
}

export default function DocumentUpload() {
  const { token } = useParams<{ token: string }>();
  const [validation, setValidation] = useState<TokenValidation | null>(null);
  const [loading, setLoading] = useState(true);
  const [uploading, setUploading] = useState(false);
  const [success, setSuccess] = useState(false);
  const [error, setError] = useState('');

  const [files, setFiles] = useState<Record<string, File | null>>({
    resume: null,
    driversLicense: null,
    ssnCard: null,
    bankStatements: null,
    rentUtilities: null,
    payStubs: null
  });

  useEffect(() => {
    validateToken();
  }, [token]);

  const validateToken = async () => {
    try {
      const response = await fetch(`/api/document-upload/validate/${token}`);
      const data = await response.json();
      setValidation(data);
    } catch (err) {
      setValidation({ valid: false, error: 'Failed to validate link' });
    } finally {
      setLoading(false);
    }
  };

  const handleFileChange = (field: string, file: File | null) => {
    setFiles(prev => ({ ...prev, [field]: file }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setUploading(true);
    setError('');

    try {
      const formData = new FormData();
      
      Object.entries(files).forEach(([key, file]) => {
        if (file) {
          formData.append(key, file);
        }
      });

      const response = await fetch(`/api/document-upload/submit/${token}`, {
        method: 'POST',
        body: formData
      });

      const result = await response.json();

      if (result.success) {
        setSuccess(true);
      } else {
        setError(result.error || 'Upload failed');
      }
    } catch (err) {
      setError('Failed to upload documents. Please try again.');
    } finally {
      setUploading(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-purple-50 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto"></div>
          <p className="mt-4 text-gray-600">Validating your upload link...</p>
        </div>
      </div>
    );
  }

  if (!validation?.valid) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-purple-50 flex items-center justify-center p-4">
        <Card className="max-w-md w-full p-8 text-center">
          <AlertCircle className="w-16 h-16 text-red-500 mx-auto mb-4" />
          <h1 className="text-2xl font-bold text-gray-900 mb-2">Invalid Link</h1>
          <p className="text-gray-600">
            {validation?.error || 'This upload link is invalid or has expired.'}
          </p>
          <p className="text-sm text-gray-500 mt-4">
            Please contact us if you need assistance.
          </p>
        </Card>
      </div>
    );
  }

  if (success) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-purple-50 flex items-center justify-center p-4">
        <Card className="max-w-md w-full p-8 text-center">
          <CheckCircle className="w-16 h-16 text-green-500 mx-auto mb-4" />
          <h1 className="text-2xl font-bold text-gray-900 mb-2">Documents Uploaded!</h1>
          <p className="text-gray-600">
            Thank you for completing your application, {validation.firstName}!
          </p>
          <p className="text-sm text-gray-500 mt-4">
            Our team will review your information and be in touch within 24-48 hours.
          </p>
        </Card>
      </div>
    );
  }

  const documentFields = [
    { key: 'resume', label: 'Resume / CV', required: true },
    { key: 'driversLicense', label: "Driver's License", required: true },
    { key: 'ssnCard', label: 'Social Security Card', required: true },
    { key: 'bankStatements', label: 'Bank Statements (last 2 months)', required: true },
    { key: 'rentUtilities', label: 'Rent/Utilities Bill', required: true },
    { key: 'payStubs', label: 'Pay Stubs (if applicable)', required: false }
  ];

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-purple-50 py-12 px-4">
      <div className="max-w-3xl mx-auto">
        <div className="text-center mb-8">
          <h1 className="text-3xl font-bold text-gray-900 mb-2">
            Upload Your Documents
          </h1>
          <p className="text-gray-600">
            Hi {validation.firstName}! Please upload the required documents to complete your application.
          </p>
        </div>

        <Card className="p-8">
          <form onSubmit={handleSubmit} className="space-y-6">
            {documentFields.map((field) => (
              <div key={field.key} className="border-b border-gray-200 pb-6 last:border-b-0">
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  {field.label}
                  {field.required && <span className="text-red-500 ml-1">*</span>}
                </label>
                
                <div className="relative">
                  <input
                    type="file"
                    accept="image/*,.pdf,.doc,.docx"
                    onChange={(e) => handleFileChange(field.key, e.target.files?.[0] || null)}
                    className="hidden"
                    id={field.key}
                  />
                  <label
                    htmlFor={field.key}
                    className="flex items-center justify-center w-full px-4 py-3 border-2 border-dashed border-gray-300 rounded-lg cursor-pointer hover:border-blue-500 hover:bg-blue-50 transition-colors"
                  >
                    {files[field.key] ? (
                      <div className="flex items-center gap-2 text-green-600">
                        <FileText className="w-5 h-5" />
                        <span className="text-sm font-medium">{files[field.key]?.name}</span>
                      </div>
                    ) : (
                      <div className="flex items-center gap-2 text-gray-500">
                        <Upload className="w-5 h-5" />
                        <span className="text-sm">Click to upload {field.label.toLowerCase()}</span>
                      </div>
                    )}
                  </label>
                </div>
                
                {files[field.key] && (
                  <p className="text-xs text-gray-500 mt-1">
                    Size: {(files[field.key]!.size / 1024 / 1024).toFixed(2)} MB
                  </p>
                )}
              </div>
            ))}

            {error && (
              <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg">
                {error}
              </div>
            )}

            <Button
              type="submit"
              disabled={uploading || !files.resume || !files.driversLicense || !files.ssnCard}
              className="w-full bg-blue-600 hover:bg-blue-700 text-white py-3 text-lg"
            >
              {uploading ? (
                <>
                  <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-white mr-2"></div>
                  Uploading...
                </>
              ) : (
                <>
                  <Upload className="w-5 h-5 mr-2" />
                  Submit Documents
                </>
              )}
            </Button>

            <p className="text-xs text-center text-gray-500">
              All uploaded documents are stored securely and will only be used for employment verification.
            </p>
          </form>
        </Card>
      </div>
    </div>
  );
}
