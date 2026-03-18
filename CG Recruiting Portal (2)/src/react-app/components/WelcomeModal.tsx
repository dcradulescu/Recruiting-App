import React from 'react';
import { Sparkles, Clock, Shield } from 'lucide-react';

interface WelcomeModalProps {
  onContinue: () => void;
  onNewApplication: () => void;
  hasExistingSession: boolean;
  lastUpdated?: string;
}

/**
 * Enhanced welcome modal with session recovery
 */
export const WelcomeModal: React.FC<WelcomeModalProps> = ({
  onContinue,
  onNewApplication,
  hasExistingSession,
  lastUpdated
}) => {
  if (!hasExistingSession) return null;

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    const now = new Date();
    const diffMs = now.getTime() - date.getTime();
    const diffMins = Math.floor(diffMs / 60000);
    const diffHours = Math.floor(diffMins / 60);
    const diffDays = Math.floor(diffHours / 24);

    if (diffMins < 1) return 'just now';
    if (diffMins < 60) return `${diffMins} minute${diffMins > 1 ? 's' : ''} ago`;
    if (diffHours < 24) return `${diffHours} hour${diffHours > 1 ? 's' : ''} ago`;
    return `${diffDays} day${diffDays > 1 ? 's' : ''} ago`;
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 backdrop-blur-sm animate-in fade-in duration-300">
      <div className="bg-white rounded-[32px] shadow-2xl max-w-lg w-full mx-4 overflow-hidden animate-in zoom-in slide-in-from-bottom-4 duration-500">
        
        {/* Header with gradient */}
        <div className="relative p-8 bg-gradient-to-br from-va-blue to-va-green text-white overflow-hidden">
          <div className="absolute top-0 right-0 w-64 h-64 bg-white/10 rounded-full -translate-y-32 translate-x-32 blur-3xl" />
          <div className="relative">
            <Sparkles className="w-12 h-12 mb-4 animate-pulse" />
            <h2 className="text-3xl font-black mb-2">Welcome Back!</h2>
            <p className="text-blue-100 font-bold">
              We found your saved application
            </p>
          </div>
        </div>

        {/* Content */}
        <div className="p-8 space-y-6">
          <div className="flex items-start gap-4 p-4 bg-blue-50 rounded-xl border border-blue-100">
            <Clock className="w-5 h-5 text-blue-500 mt-0.5 flex-shrink-0" />
            <div>
              <div className="text-sm font-black text-slate-800 mb-1">
                Last saved {lastUpdated ? formatDate(lastUpdated) : 'recently'}
              </div>
              <div className="text-xs text-slate-600 font-medium">
                All your progress has been automatically saved
              </div>
            </div>
          </div>

          <div className="flex items-start gap-4 p-4 bg-green-50 rounded-xl border border-green-100">
            <Shield className="w-5 h-5 text-green-500 mt-0.5 flex-shrink-0" />
            <div>
              <div className="text-sm font-black text-slate-800 mb-1">
                Your data is safe
              </div>
              <div className="text-xs text-slate-600 font-medium">
                Encrypted and stored securely on your device
              </div>
            </div>
          </div>

          {/* Action buttons */}
          <div className="space-y-3 pt-4">
            <button
              onClick={onContinue}
              className="
                w-full py-4 px-6
                bg-gradient-to-r from-va-blue to-va-green
                text-white font-black uppercase tracking-wider
                rounded-xl shadow-lg
                hover:shadow-xl hover:scale-105
                transition-all duration-300
                flex items-center justify-center gap-2
              "
            >
              <span>Continue Application</span>
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M13 7l5 5m0 0l-5 5m5-5H6" />
              </svg>
            </button>

            <button
              onClick={onNewApplication}
              className="
                w-full py-3 px-6
                bg-white text-slate-600 font-bold uppercase tracking-wider text-sm
                rounded-xl border-2 border-slate-200
                hover:bg-slate-50 hover:border-slate-300
                transition-all duration-300
              "
            >
              Start New Application
            </button>
          </div>

          <p className="text-xs text-slate-400 text-center font-medium">
            Starting new will erase your saved progress
          </p>
        </div>
      </div>
    </div>
  );
};
