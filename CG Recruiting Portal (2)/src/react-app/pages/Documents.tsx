import { useState, useEffect } from "react";
import { Link } from "react-router";
import { ArrowLeft, FileText, CheckCircle, XCircle, Clock, Upload, Eye, Search, Filter } from "lucide-react";

interface Document {
  id: number;
  applicationId: number;
  candidateName: string;
  candidateEmail: string;
  documentType: string;
  fileName: string;
  fileUrl: string;
  fileSize: number;
  uploadedBy: string;
  status: string;
  reviewedAt: string;
  reviewedBy: string;
  createdAt: string;
}

export default function Documents() {
  const [documents, setDocuments] = useState<Document[]>([]);
  const [filter, setFilter] = useState<string>("pending_review");
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');

  useEffect(() => {
    loadDocuments();
  }, [filter]);

  const loadDocuments = async () => {
    try {
      const url = filter === "all" ? "/api/documents" : `/api/documents?status=${filter}`;
      const response = await fetch(url);
      const data = await response.json();
      setDocuments(data.documents || []);
    } catch (error) {
      console.error("Error loading documents:", error);
    } finally {
      setLoading(false);
    }
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'approved': return <CheckCircle className="w-4 h-4" />;
      case 'rejected': return <XCircle className="w-4 h-4" />;
      case 'needs_revision': return <Clock className="w-4 h-4" />;
      default: return <FileText className="w-4 h-4" />;
    }
  };

  const getStatusStyle = (status: string) => {
    switch (status) {
      case 'approved': return { bg: 'from-emerald-100 to-green-100', text: 'text-emerald-700', border: 'border-emerald-300' };
      case 'rejected': return { bg: 'from-red-100 to-rose-100', text: 'text-red-700', border: 'border-red-300' };
      case 'needs_revision': return { bg: 'from-amber-100 to-yellow-100', text: 'text-amber-700', border: 'border-amber-300' };
      default: return { bg: 'from-blue-100 to-indigo-100', text: 'text-blue-700', border: 'border-blue-300' };
    }
  };

  const formatFileSize = (bytes: number) => {
    if (bytes < 1024) return bytes + ' B';
    if (bytes < 1024 * 1024) return (bytes / 1024).toFixed(1) + ' KB';
    return (bytes / (1024 * 1024)).toFixed(1) + ' MB';
  };

  const filteredDocuments = documents.filter(doc => 
    !searchTerm || 
    doc.candidateName?.toLowerCase().includes(searchTerm.toLowerCase()) ||
    doc.fileName?.toLowerCase().includes(searchTerm.toLowerCase()) ||
    doc.documentType?.toLowerCase().includes(searchTerm.toLowerCase())
  );

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-amber-50 via-orange-50 to-yellow-50 flex items-center justify-center">
        <div className="text-center">
          <div className="w-16 h-16 border-4 border-amber-500 border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
          <p className="text-gray-600 font-semibold">Loading documents...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-amber-50 via-orange-50 to-yellow-50">
      <header className="bg-white/90 backdrop-blur-sm shadow-lg border-b-2 border-amber-200 sticky top-0 z-10">
        <div className="max-w-7xl mx-auto px-6 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-4">
              <Link 
                to="/admin" 
                className="w-12 h-12 rounded-xl bg-gradient-to-br from-amber-100 to-orange-100 hover:from-amber-200 hover:to-orange-200 flex items-center justify-center transition-all border-2 border-amber-300 shadow-md hover:scale-105"
              >
                <ArrowLeft className="w-5 h-5 text-amber-600" />
              </Link>
              <div>
                <h1 className="text-2xl font-bold text-gray-900">Documents</h1>
                <p className="text-sm text-amber-600 font-semibold">{documents.length} total documents</p>
              </div>
            </div>
            
            {/* Search */}
            <div className="relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-amber-500" />
              <input
                type="text"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                placeholder="Search documents..."
                className="pl-10 pr-4 py-2.5 bg-white border-2 border-amber-200 rounded-xl text-gray-900 placeholder-gray-400 focus:outline-none focus:ring-4 focus:ring-amber-100 focus:border-amber-400 w-64 font-medium"
              />
            </div>
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-6 py-8">
        {/* Filters */}
        <div className="bg-white rounded-2xl p-4 shadow-xl border-2 border-amber-200 mb-6">
          <div className="flex items-center gap-3 flex-wrap">
            <div className="flex items-center gap-2 text-amber-600">
              <Filter className="w-4 h-4" />
              <span className="font-bold text-sm">Filter:</span>
            </div>
            {['pending_review', 'approved', 'rejected', 'needs_revision', 'all'].map((status) => (
              <button
                key={status}
                onClick={() => setFilter(status)}
                className={`px-4 py-2 rounded-xl font-bold text-sm whitespace-nowrap transition-all ${
                  filter === status
                    ? 'bg-gradient-to-r from-amber-500 to-orange-600 text-white shadow-lg'
                    : 'bg-gradient-to-r from-gray-100 to-slate-100 text-gray-600 hover:from-amber-100 hover:to-orange-100 border-2 border-gray-200'
                }`}
              >
                {status.replace('_', ' ').charAt(0).toUpperCase() + status.slice(1).replace(/_/g, ' ')}
              </button>
            ))}
          </div>
        </div>

        {filteredDocuments.length === 0 ? (
          <div className="bg-white rounded-2xl p-12 text-center shadow-xl border-2 border-amber-200">
            <div className="w-20 h-20 bg-gradient-to-br from-amber-100 to-orange-100 rounded-2xl flex items-center justify-center mx-auto mb-4 shadow-lg">
              <Upload className="w-10 h-10 text-amber-500" />
            </div>
            <h2 className="text-xl font-bold text-gray-900 mb-2">
              {searchTerm ? 'No matching documents' : `No ${filter.replace('_', ' ')} documents`}
            </h2>
            <p className="text-gray-600 font-medium">Documents will appear here when uploaded</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-4">
            {filteredDocuments.map((doc, index) => {
              const statusStyle = getStatusStyle(doc.status);
              const colors = [
                { bg: 'from-blue-50 to-indigo-50', border: 'border-blue-200', icon: 'from-blue-500 to-indigo-600' },
                { bg: 'from-purple-50 to-pink-50', border: 'border-purple-200', icon: 'from-purple-500 to-pink-600' },
                { bg: 'from-emerald-50 to-teal-50', border: 'border-emerald-200', icon: 'from-emerald-500 to-teal-600' },
                { bg: 'from-amber-50 to-orange-50', border: 'border-amber-200', icon: 'from-amber-500 to-orange-600' },
              ];
              const color = colors[index % colors.length];
              
              return (
                <div
                  key={doc.id}
                  className={`bg-gradient-to-r ${color.bg} rounded-2xl p-6 shadow-lg border-2 ${color.border} hover:shadow-2xl hover:scale-[1.01] transition-all`}
                >
                  <div className="flex items-start justify-between mb-4">
                    <div className="flex items-center gap-4 flex-1">
                      <div className={`w-14 h-14 bg-gradient-to-br ${color.icon} rounded-xl flex items-center justify-center text-white shadow-lg`}>
                        <FileText className="w-7 h-7" />
                      </div>
                      <div className="flex-1 min-w-0">
                        <Link
                          to={`/admin/applications/${doc.applicationId}`}
                          className="font-bold text-gray-900 hover:text-amber-600 transition-colors block text-lg"
                        >
                          {doc.candidateName}
                        </Link>
                        <p className="text-sm font-bold text-gray-700 truncate">{doc.fileName}</p>
                        <p className="text-xs text-gray-500 font-medium">
                          {doc.documentType} • {formatFileSize(doc.fileSize)} • Uploaded by {doc.uploadedBy}
                        </p>
                      </div>
                    </div>
                    <span className={`px-4 py-2 rounded-xl text-xs font-bold flex items-center gap-2 whitespace-nowrap bg-gradient-to-r ${statusStyle.bg} ${statusStyle.text} border-2 ${statusStyle.border}`}>
                      {getStatusIcon(doc.status)}
                      {doc.status.replace('_', ' ')}
                    </span>
                  </div>

                  <div className="flex items-center justify-between pt-4 border-t-2 border-white/50">
                    <div className="text-xs text-gray-600 font-medium">
                      Uploaded {new Date(doc.createdAt).toLocaleDateString()}
                      {doc.reviewedAt && (
                        <span> • Reviewed {new Date(doc.reviewedAt).toLocaleDateString()} by {doc.reviewedBy}</span>
                      )}
                    </div>
                    <a
                      href={doc.fileUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="px-5 py-2.5 bg-gradient-to-r from-amber-500 to-orange-600 hover:from-amber-600 hover:to-orange-700 text-white font-bold rounded-xl transition-all shadow-lg hover:shadow-xl hover:scale-105 text-sm flex items-center gap-2"
                    >
                      <Eye className="w-4 h-4" />
                      View Document
                    </a>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </main>
    </div>
  );
}
