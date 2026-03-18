import { useState, useEffect } from 'react';
import { Mail, Upload, CheckCircle, XCircle, Clock, Users } from 'lucide-react';

interface EmailImport {
  id: number;
  email_subject: string;
  email_from: string;
  parsed_candidates_count: number;
  import_status: string;
  error_message: string;
  created_at: string;
}

interface ImportedCandidate {
  id: number;
  candidate_id: string;
  name: string;
}

export default function EmailCandidateImport() {
  const [emailSubject, setEmailSubject] = useState('');
  const [emailFrom, setEmailFrom] = useState('');
  const [emailBody, setEmailBody] = useState('');
  const [importing, setImporting] = useState(false);
  const [importResult, setImportResult] = useState<{
    success: boolean;
    candidatesImported: number;
    candidates: ImportedCandidate[];
  } | null>(null);
  const [importHistory, setImportHistory] = useState<EmailImport[]>([]);

  useEffect(() => {
    loadImportHistory();
  }, []);

  const loadImportHistory = async () => {
    try {
      const response = await fetch('/api/email-imports');
      const data = await response.json();
      setImportHistory(data.imports || []);
    } catch (error) {
      console.error('Failed to load import history:', error);
    }
  };

  const handleImport = async () => {
    if (!emailBody.trim()) {
      alert('Please paste the email content');
      return;
    }

    setImporting(true);
    setImportResult(null);

    try {
      const response = await fetch('/api/parse-email-candidates', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          email_subject: emailSubject,
          email_from: emailFrom,
          email_body: emailBody,
        }),
      });

      const data = await response.json();

      if (response.ok) {
        setImportResult({
          success: true,
          candidatesImported: data.candidatesImported,
          candidates: data.candidates,
        });
        setEmailSubject('');
        setEmailFrom('');
        setEmailBody('');
        loadImportHistory();
      } else {
        setImportResult({
          success: false,
          candidatesImported: 0,
          candidates: [],
        });
      }
    } catch (error) {
      console.error('Import failed:', error);
      setImportResult({
        success: false,
        candidatesImported: 0,
        candidates: [],
      });
    } finally {
      setImporting(false);
    }
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'completed':
        return <CheckCircle className="w-5 h-5 text-green-400" />;
      case 'failed':
        return <XCircle className="w-5 h-5 text-red-400" />;
      case 'processing':
        return <Clock className="w-5 h-5 text-yellow-400 animate-spin" />;
      default:
        return <Clock className="w-5 h-5 text-slate-400" />;
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'completed':
        return 'bg-green-500/10 text-green-400 border-green-500/20';
      case 'failed':
        return 'bg-red-500/10 text-red-400 border-red-500/20';
      case 'processing':
        return 'bg-yellow-500/10 text-yellow-400 border-yellow-500/20';
      default:
        return 'bg-slate-500/10 text-slate-400 border-slate-500/20';
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-950 via-blue-950 to-slate-950">
      <div className="max-w-7xl mx-auto px-6 py-8">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-4xl font-bold text-white mb-2">Email Candidate Import</h1>
          <p className="text-slate-400">
            Paste emails from your corporate office containing candidate information
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Import Form */}
          <div className="lg:col-span-2">
            <div className="bg-white/5 backdrop-blur-xl border border-white/10 rounded-2xl p-6">
              <div className="flex items-center gap-3 mb-6">
                <div className="w-12 h-12 bg-blue-500/20 rounded-xl flex items-center justify-center">
                  <Mail className="w-6 h-6 text-blue-400" />
                </div>
                <div>
                  <h2 className="text-xl font-semibold text-white">Import Candidates</h2>
                  <p className="text-sm text-slate-400">Paste the forwarded email below</p>
                </div>
              </div>

              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-slate-300 mb-2">
                    Email Subject (Optional)
                  </label>
                  <input
                    type="text"
                    value={emailSubject}
                    onChange={(e) => setEmailSubject(e.target.value)}
                    placeholder="e.g., New Candidates - Week of 12/15"
                    className="w-full bg-white/5 border border-white/10 rounded-lg px-4 py-3 text-white placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-slate-300 mb-2">
                    From (Optional)
                  </label>
                  <input
                    type="text"
                    value={emailFrom}
                    onChange={(e) => setEmailFrom(e.target.value)}
                    placeholder="e.g., corporate@company.com"
                    className="w-full bg-white/5 border border-white/10 rounded-lg px-4 py-3 text-white placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-slate-300 mb-2">
                    Email Content <span className="text-red-400">*</span>
                  </label>
                  <textarea
                    value={emailBody}
                    onChange={(e) => setEmailBody(e.target.value)}
                    placeholder="Paste the full email content here. The AI will automatically extract candidate information including names, contact details, certifications, and experience..."
                    rows={12}
                    className="w-full bg-white/5 border border-white/10 rounded-lg px-4 py-3 text-white placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-blue-500 resize-none font-mono text-sm"
                  />
                </div>

                <button
                  onClick={handleImport}
                  disabled={importing || !emailBody.trim()}
                  className="w-full bg-gradient-to-r from-blue-500 to-purple-600 text-white font-semibold py-3 rounded-xl hover:from-blue-600 hover:to-purple-700 transition-all disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2 shadow-lg shadow-blue-500/25"
                >
                  {importing ? (
                    <>
                      <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                      Processing Email...
                    </>
                  ) : (
                    <>
                      <Upload className="w-5 h-5" />
                      Parse & Import Candidates
                    </>
                  )}
                </button>
              </div>

              {/* Import Result */}
              {importResult && (
                <div className={`mt-6 p-4 rounded-xl border ${
                  importResult.success 
                    ? 'bg-green-500/10 border-green-500/20' 
                    : 'bg-red-500/10 border-red-500/20'
                }`}>
                  <div className="flex items-center gap-3 mb-3">
                    {importResult.success ? (
                      <>
                        <CheckCircle className="w-6 h-6 text-green-400" />
                        <div>
                          <h3 className="font-semibold text-green-400">Import Successful</h3>
                          <p className="text-sm text-green-300">
                            {importResult.candidatesImported} candidate{importResult.candidatesImported !== 1 ? 's' : ''} imported
                          </p>
                        </div>
                      </>
                    ) : (
                      <>
                        <XCircle className="w-6 h-6 text-red-400" />
                        <div>
                          <h3 className="font-semibold text-red-400">Import Failed</h3>
                          <p className="text-sm text-red-300">Please check the email content and try again</p>
                        </div>
                      </>
                    )}
                  </div>

                  {importResult.success && importResult.candidates.length > 0 && (
                    <div className="space-y-2">
                      <p className="text-sm font-medium text-green-300">Imported candidates:</p>
                      <div className="space-y-1">
                        {importResult.candidates.map((candidate) => (
                          <div key={candidate.id} className="flex items-center gap-2 text-sm text-green-200">
                            <Users className="w-4 h-4" />
                            <span>{candidate.name}</span>
                            <span className="text-green-400 text-xs">({candidate.candidate_id})</span>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              )}
            </div>
          </div>

          {/* Import History */}
          <div className="lg:col-span-1">
            <div className="bg-white/5 backdrop-blur-xl border border-white/10 rounded-2xl p-6">
              <h3 className="text-lg font-semibold text-white mb-4">Recent Imports</h3>
              
              <div className="space-y-3">
                {importHistory.length === 0 ? (
                  <p className="text-sm text-slate-400 text-center py-8">No imports yet</p>
                ) : (
                  importHistory.map((imp) => (
                    <div
                      key={imp.id}
                      className="bg-white/5 border border-white/10 rounded-lg p-4 hover:bg-white/10 transition-colors"
                    >
                      <div className="flex items-start justify-between mb-2">
                        <div className="flex items-center gap-2">
                          {getStatusIcon(imp.import_status)}
                          <span className={`px-2 py-1 rounded-full text-xs font-medium border ${getStatusColor(imp.import_status)}`}>
                            {imp.import_status}
                          </span>
                        </div>
                        {imp.parsed_candidates_count > 0 && (
                          <span className="text-sm font-semibold text-blue-400">
                            {imp.parsed_candidates_count}
                          </span>
                        )}
                      </div>

                      <p className="text-sm text-white font-medium mb-1">
                        {imp.email_subject || 'No subject'}
                      </p>
                      
                      {imp.email_from && (
                        <p className="text-xs text-slate-400 mb-2">
                          From: {imp.email_from}
                        </p>
                      )}

                      <p className="text-xs text-slate-500">
                        {new Date(imp.created_at).toLocaleString()}
                      </p>

                      {imp.error_message && (
                        <p className="text-xs text-red-400 mt-2">
                          {imp.error_message}
                        </p>
                      )}
                    </div>
                  ))
                )}
              </div>
            </div>

            {/* Instructions */}
            <div className="mt-6 bg-blue-500/10 backdrop-blur-xl border border-blue-500/20 rounded-2xl p-6">
              <h3 className="text-lg font-semibold text-blue-400 mb-3">How it works</h3>
              <ol className="space-y-2 text-sm text-slate-300">
                <li className="flex gap-2">
                  <span className="text-blue-400 font-semibold">1.</span>
                  <span>Forward emails from corporate to your email</span>
                </li>
                <li className="flex gap-2">
                  <span className="text-blue-400 font-semibold">2.</span>
                  <span>Copy and paste the email content above</span>
                </li>
                <li className="flex gap-2">
                  <span className="text-blue-400 font-semibold">3.</span>
                  <span>AI extracts candidate details automatically</span>
                </li>
                <li className="flex gap-2">
                  <span className="text-blue-400 font-semibold">4.</span>
                  <span>Review imported candidates in the Candidates page</span>
                </li>
              </ol>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
