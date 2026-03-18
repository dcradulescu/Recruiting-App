import { useState, useEffect } from 'react';
import { X, Send, CheckCircle, XCircle, Loader2 } from 'lucide-react';

interface PostToJobBoardsModalProps {
  jobId: number;
  jobTitle: string;
  onClose: () => void;
  onSuccess: () => void;
}

interface PostingResult {
  boardName: string;
  success: boolean;
  message?: string;
  error?: string;
}

export default function PostToJobBoardsModal({ jobId, jobTitle, onClose, onSuccess }: PostToJobBoardsModalProps) {
  const [posting, setPosting] = useState(false);
  const [results, setResults] = useState<PostingResult[]>([]);
  const [pendingBoards, setPendingBoards] = useState<string[]>([]);

  useEffect(() => {
    loadPendingBoards();
  }, [jobId]);

  const loadPendingBoards = async () => {
    try {
      const response = await fetch(`/api/job-board-postings?job_id=${jobId}`);
      const data = await response.json();
      
      const pending = data.postings
        .filter((p: any) => p.status === 'pending')
        .map((p: any) => p.jobBoardName);
      
      setPendingBoards(pending);
    } catch (error) {
      console.error('Failed to load pending boards:', error);
    }
  };

  const handlePost = async () => {
    setPosting(true);
    setResults([]);

    try {
      const response = await fetch('/api/post-to-job-boards', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ jobId }),
      });

      const data = await response.json();

      if (response.ok) {
        setResults(data.results || []);
        if (data.posted > 0) {
          setTimeout(() => {
            onSuccess();
            onClose();
          }, 2000);
        }
      } else {
        setResults([{
          boardName: 'Error',
          success: false,
          error: data.error || 'Failed to post to job boards'
        }]);
      }
    } catch (error: any) {
      console.error('Error posting to job boards:', error);
      setResults([{
        boardName: 'Error',
        success: false,
        error: error.message
      }]);
    } finally {
      setPosting(false);
    }
  };

  return (
    <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-50 p-4">
      <div className="bg-gradient-to-br from-slate-900 to-slate-800 border border-white/10 rounded-2xl max-w-md w-full shadow-2xl">
        {/* Header */}
        <div className="flex items-center justify-between p-6 border-b border-white/10">
          <div>
            <h2 className="text-xl font-semibold text-white">Post to Job Boards</h2>
            <p className="text-sm text-slate-400 mt-1">{jobTitle}</p>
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
          {pendingBoards.length === 0 ? (
            <div className="text-center py-8">
              <p className="text-slate-400">No pending postings to publish</p>
              <p className="text-sm text-slate-500 mt-2">
                Select job boards when creating or editing the job
              </p>
            </div>
          ) : (
            <>
              {results.length === 0 ? (
                <div>
                  <p className="text-slate-300 mb-4">
                    Ready to post to {pendingBoards.length} job board{pendingBoards.length !== 1 ? 's' : ''}:
                  </p>
                  <div className="space-y-2 mb-6">
                    {pendingBoards.map((board, index) => (
                      <div
                        key={index}
                        className="bg-white/5 border border-white/10 rounded-lg px-4 py-3 text-slate-200"
                      >
                        {board}
                      </div>
                    ))}
                  </div>
                  <p className="text-sm text-slate-400 mb-6">
                    Job descriptions will be AI-optimized for each platform if enabled
                  </p>
                </div>
              ) : (
                <div className="space-y-3">
                  {results.map((result, index) => (
                    <div
                      key={index}
                      className={`flex items-start gap-3 p-4 rounded-lg border ${
                        result.success
                          ? 'bg-green-500/10 border-green-500/20'
                          : 'bg-red-500/10 border-red-500/20'
                      }`}
                    >
                      {result.success ? (
                        <CheckCircle className="w-5 h-5 text-green-400 flex-shrink-0 mt-0.5" />
                      ) : (
                        <XCircle className="w-5 h-5 text-red-400 flex-shrink-0 mt-0.5" />
                      )}
                      <div className="flex-1">
                        <p className={`font-medium ${result.success ? 'text-green-300' : 'text-red-300'}`}>
                          {result.boardName}
                        </p>
                        <p className={`text-sm mt-1 ${result.success ? 'text-green-200' : 'text-red-200'}`}>
                          {result.message || result.error}
                        </p>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </>
          )}
        </div>

        {/* Footer */}
        {pendingBoards.length > 0 && (
          <div className="flex gap-3 p-6 border-t border-white/10">
            <button
              onClick={onClose}
              className="flex-1 bg-white/5 text-white font-semibold py-3 rounded-xl hover:bg-white/10 transition-colors"
            >
              Cancel
            </button>
            <button
              onClick={handlePost}
              disabled={posting || results.length > 0}
              className="flex-1 bg-gradient-to-r from-blue-500 to-purple-600 text-white font-semibold py-3 rounded-xl hover:from-blue-600 hover:to-purple-700 transition-all disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
            >
              {posting ? (
                <>
                  <Loader2 className="w-5 h-5 animate-spin" />
                  Posting...
                </>
              ) : (
                <>
                  <Send className="w-5 h-5" />
                  Post Now
                </>
              )}
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
