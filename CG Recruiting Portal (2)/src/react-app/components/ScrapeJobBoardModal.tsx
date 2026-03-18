import { useState } from 'react';
import { X, Search, CheckCircle, XCircle, Loader2, Users } from 'lucide-react';

interface ScrapeJobBoardModalProps {
  boardId: number;
  boardName: string;
  searchUrl: string;
  onClose: () => void;
  onSuccess: () => void;
}

interface ImportedCandidate {
  candidateId: string;
  name: string;
  source: string;
}

export default function ScrapeJobBoardModal({
  boardId,
  boardName,
  searchUrl,
  onClose,
  onSuccess,
}: ScrapeJobBoardModalProps) {
  const [scraping, setScraping] = useState(false);
  const [result, setResult] = useState<{
    success: boolean;
    candidatesFound: number;
    candidatesImported: number;
    candidates: ImportedCandidate[];
    error?: string;
  } | null>(null);

  const handleScrape = async () => {
    setScraping(true);
    setResult(null);

    try {
      const response = await fetch('/api/scrape-job-board', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ jobBoardId: boardId }),
      });

      const data = await response.json();

      if (response.ok) {
        setResult({
          success: true,
          candidatesFound: data.candidatesFound,
          candidatesImported: data.candidatesImported,
          candidates: data.candidates || [],
        });

        if (data.candidatesImported > 0) {
          setTimeout(() => {
            onSuccess();
            onClose();
          }, 3000);
        }
      } else {
        setResult({
          success: false,
          candidatesFound: 0,
          candidatesImported: 0,
          candidates: [],
          error: data.error || 'Scraping failed',
        });
      }
    } catch (error: any) {
      console.error('Error scraping job board:', error);
      setResult({
        success: false,
        candidatesFound: 0,
        candidatesImported: 0,
        candidates: [],
        error: error.message,
      });
    } finally {
      setScraping(false);
    }
  };

  return (
    <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-50 p-4">
      <div className="bg-gradient-to-br from-slate-900 to-slate-800 border border-white/10 rounded-2xl max-w-2xl w-full shadow-2xl">
        {/* Header */}
        <div className="flex items-center justify-between p-6 border-b border-white/10">
          <div>
            <h2 className="text-xl font-semibold text-white">Scrape Candidates</h2>
            <p className="text-sm text-slate-400 mt-1">{boardName}</p>
          </div>
          <button
            onClick={onClose}
            className="text-slate-400 hover:text-white transition-colors"
          >
            <X className="w-6 h-6" />
          </button>
        </div>

        {/* Content */}
        <div className="p-6">
          {!result ? (
            <div>
              <div className="bg-blue-500/10 border border-blue-500/20 rounded-xl p-4 mb-6">
                <p className="text-blue-300 text-sm">
                  <strong>Search URL:</strong>
                </p>
                <p className="text-blue-200 text-sm mt-1 break-all">{searchUrl}</p>
              </div>

              <p className="text-slate-300 mb-4">
                This will scrape candidate profiles from the configured search page. AI will
                automatically extract names, contact information, experience, and certifications.
              </p>

              <div className="bg-yellow-500/10 border border-yellow-500/20 rounded-xl p-4">
                <p className="text-yellow-300 text-sm">
                  <strong>Note:</strong> Make sure you have a Firecrawl API key configured in your
                  secrets. Scraping may take 30-60 seconds depending on page complexity.
                </p>
              </div>
            </div>
          ) : result.success ? (
            <div className="bg-green-500/10 border border-green-500/20 rounded-xl p-6">
              <div className="flex items-center gap-3 mb-4">
                <CheckCircle className="w-8 h-8 text-green-400" />
                <div>
                  <h3 className="text-lg font-semibold text-green-300">Scraping Complete</h3>
                  <p className="text-sm text-green-200">
                    Found {result.candidatesFound} candidates, imported {result.candidatesImported}
                  </p>
                </div>
              </div>

              {result.candidates.length > 0 && (
                <div className="space-y-2 mt-4">
                  <p className="text-sm font-medium text-green-300 mb-2">Imported candidates:</p>
                  <div className="max-h-64 overflow-y-auto space-y-2">
                    {result.candidates.map((candidate, index) => (
                      <div
                        key={index}
                        className="bg-white/5 border border-white/10 rounded-lg px-4 py-3 flex items-center gap-3"
                      >
                        <Users className="w-5 h-5 text-green-400 flex-shrink-0" />
                        <div className="flex-1">
                          <p className="text-white font-medium">{candidate.name}</p>
                          <p className="text-xs text-slate-400">{candidate.candidateId}</p>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          ) : (
            <div className="bg-red-500/10 border border-red-500/20 rounded-xl p-6">
              <div className="flex items-center gap-3">
                <XCircle className="w-8 h-8 text-red-400" />
                <div>
                  <h3 className="text-lg font-semibold text-red-300">Scraping Failed</h3>
                  <p className="text-sm text-red-200 mt-1">{result.error}</p>
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="flex gap-3 p-6 border-t border-white/10">
          <button
            onClick={onClose}
            className="flex-1 bg-white/5 text-white font-semibold py-3 rounded-xl hover:bg-white/10 transition-colors"
          >
            {result?.success ? 'Close' : 'Cancel'}
          </button>
          {!result && (
            <button
              onClick={handleScrape}
              disabled={scraping}
              className="flex-1 bg-gradient-to-r from-blue-500 to-purple-600 text-white font-semibold py-3 rounded-xl hover:from-blue-600 hover:to-purple-700 transition-all disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
            >
              {scraping ? (
                <>
                  <Loader2 className="w-5 h-5 animate-spin" />
                  Scraping...
                </>
              ) : (
                <>
                  <Search className="w-5 h-5" />
                  Start Scraping
                </>
              )}
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
