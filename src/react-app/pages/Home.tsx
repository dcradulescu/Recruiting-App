import React, { useState, useEffect } from 'react';
import { Link } from 'react-router';
import { LandingPage } from '@/react-app/components/LandingPage';
import { LoginFlow } from '@/react-app/components/LoginFlow';
import { WelcomeModal } from '@/react-app/components/WelcomeModal';
import { ApplicationModeSelector } from '@/react-app/components/ApplicationModeSelector';
import { TraditionalEmploymentForm } from '@/react-app/components/TraditionalEmploymentForm';
import { PhoneInterviewForm } from '@/react-app/components/PhoneInterviewForm';
import { HeyGenAvatarInterview } from '@/react-app/components/HeyGenAvatarInterview';
import { ApplicantInfo } from '@/shared/types';
import { hasSession, loadSession, clearSession } from '@/react-app/utils/storage';
import { CheckCircle, Sparkles } from 'lucide-react';

type ViewState = 'landing' | 'login' | 'mode-select' | 'application' | 'complete';
type ApplicationMode = 'standard' | 'phone' | 'avatar';

export default function Home() {
  const [view, setView] = useState<ViewState>('landing');
  const [applicant, setApplicant] = useState<ApplicantInfo | null>(null);
  const [showWelcomeModal, setShowWelcomeModal] = useState(false);
  const [sessionData, setSessionData] = useState<any>(null);
  const [selectedMode, setSelectedMode] = useState<ApplicationMode>('standard');

  // Check for existing session when component mounts
  useEffect(() => {
    // Check localStorage for any existing sessions
    // We'll check after login flow to show the welcome modal
  }, []);

  const handleGetStarted = () => {
    setView('login');
  };

  const handleLoginComplete = (applicantInfo: ApplicantInfo) => {
    setApplicant(applicantInfo);
    
    // Check if this applicant has a saved session
    if (hasSession(applicantInfo.email)) {
      const session = loadSession(applicantInfo.email);
      setSessionData(session);
      setShowWelcomeModal(true);
    } else {
      // No existing session, show mode selection
      setView('mode-select');
    }
  };

  const handleModeSelect = (mode: ApplicationMode) => {
    setSelectedMode(mode);
    setView('application');
  };

  const handleContinueSession = () => {
    setShowWelcomeModal(false);
    setView('mode-select');
  };

  const handleNewApplication = () => {
    if (applicant) {
      clearSession(applicant.email);
    }
    setShowWelcomeModal(false);
    setView('mode-select');
  };

  const handleApplicationComplete = () => {
    // Application completed, show completion screen
    setView('complete');
    
    // Clear the session after successful submission
    if (applicant) {
      clearSession(applicant.email);
    }
  };

  return (
    <>
      {view === 'landing' && (
        <LandingPage onGetStarted={handleGetStarted} />
      )}

      <Link 
        to="/admin" 
        className="fixed bottom-6 right-6 w-14 h-14 bg-gradient-to-br from-slate-700 to-slate-900 rounded-2xl shadow-2xl flex items-center justify-center text-white font-bold hover:scale-110 transition-transform z-50 border-2 border-slate-600"
        title="Admin Dashboard"
      >
        ⚙️
      </Link>

      {view === 'login' && (
        <LoginFlow onComplete={handleLoginComplete} />
      )}

      {view === 'mode-select' && (
        <ApplicationModeSelector onSelectMode={handleModeSelect} />
      )}

      {view === 'application' && applicant && selectedMode === 'standard' && (
        <TraditionalEmploymentForm
          applicant={applicant}
          onFinish={handleApplicationComplete}
        />
      )}

      {view === 'application' && applicant && selectedMode === 'phone' && (
        <PhoneInterviewForm
          applicant={applicant}
          onFinish={() => setView('complete')}
          onBack={() => setView('mode-select')}
        />
      )}

      {view === 'application' && applicant && selectedMode === 'avatar' && (
        <HeyGenAvatarInterview
          applicant={applicant}
          onFinish={() => setView('complete')}
        />
      )}

      {view === 'complete' && applicant && (
        <CompletionScreen applicant={applicant} />
      )}

      {showWelcomeModal && sessionData && (
        <WelcomeModal
          hasExistingSession={true}
          lastUpdated={sessionData.timestamps?.lastUpdated}
          onContinue={handleContinueSession}
          onNewApplication={handleNewApplication}
        />
      )}
    </>
  );
}

/**
 * Completion screen shown after successful submission
 */
const CompletionScreen: React.FC<{ applicant: ApplicantInfo }> = ({ applicant }) => {
  return (
    <div className="min-h-screen bg-gradient-to-br from-emerald-50 via-teal-50 to-cyan-50 flex items-center justify-center p-4">
      <div className="max-w-2xl w-full">
        
        {/* Success animation */}
        <div className="text-center mb-8 animate-in zoom-in fade-in duration-1000">
          <div className="inline-flex items-center justify-center w-32 h-32 bg-gradient-to-br from-emerald-500 to-teal-600 rounded-full shadow-2xl mb-6 relative">
            <CheckCircle className="w-20 h-20 text-white animate-in zoom-in duration-500 animation-delay-300" />
            
            {/* Pulse rings */}
            <div className="absolute inset-0 rounded-full bg-emerald-400/30 animate-ping" />
            <div className="absolute inset-0 rounded-full bg-teal-400/20 animate-ping animation-delay-500" />
          </div>

          <h1 className="text-4xl md:text-5xl font-black text-gray-900 mb-4">
            Application Submitted!
          </h1>
          
          <p className="text-xl text-gray-700 font-semibold mb-2">
            Thank you, {applicant.firstName}! 🎉
          </p>
        </div>

        {/* Info card */}
        <div className="bg-white rounded-2xl shadow-2xl p-8 md:p-10 border-2 border-purple-200 mb-8 animate-in slide-in-from-bottom-8 fade-in duration-700 animation-delay-500">
          <div className="space-y-6">
            
            <div className="flex items-start gap-4 p-6 bg-gradient-to-br from-blue-50 to-cyan-100 rounded-xl border-2 border-blue-200 shadow-lg hover:shadow-xl transition-all">
              <div className="w-12 h-12 bg-gradient-to-br from-blue-500 to-cyan-600 rounded-xl flex items-center justify-center flex-shrink-0 shadow-md">
                <svg className="w-6 h-6 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
                </svg>
              </div>
              <div>
                <h3 className="text-lg font-bold text-gray-900 mb-2">
                  Check Your Email
                </h3>
                <p className="text-gray-700 font-medium leading-relaxed">
                  We've sent a confirmation to <strong className="text-blue-600">{applicant.email}</strong>. 
                  You'll receive updates about your application status and next steps.
                </p>
              </div>
            </div>

            <div className="flex items-start gap-4 p-6 bg-gradient-to-br from-emerald-50 to-teal-100 rounded-xl border-2 border-emerald-200 shadow-lg hover:shadow-xl transition-all">
              <div className="w-12 h-12 bg-gradient-to-br from-emerald-500 to-teal-600 rounded-xl flex items-center justify-center flex-shrink-0 shadow-md">
                <svg className="w-6 h-6 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
              </div>
              <div>
                <h3 className="text-lg font-bold text-gray-900 mb-2">
                  What Happens Next?
                </h3>
                <ul className="space-y-2 text-gray-700 font-medium">
                  <li className="flex items-start gap-2">
                    <span className="text-emerald-600 font-bold">1.</span>
                    <span>Background check initiated (3-5 business days)</span>
                  </li>
                  <li className="flex items-start gap-2">
                    <span className="text-emerald-600 font-bold">2.</span>
                    <span>Our team will review your application</span>
                  </li>
                  <li className="flex items-start gap-2">
                    <span className="text-emerald-600 font-bold">3.</span>
                    <span>We'll call you to schedule your first interview</span>
                  </li>
                </ul>
              </div>
            </div>

            <div className="flex items-start gap-4 p-6 bg-gradient-to-br from-purple-50 to-pink-100 rounded-xl border-2 border-purple-200 shadow-lg hover:shadow-xl transition-all">
              <div className="w-12 h-12 bg-gradient-to-br from-purple-500 to-pink-600 rounded-xl flex items-center justify-center flex-shrink-0 shadow-md">
                <Sparkles className="w-6 h-6 text-white" />
              </div>
              <div>
                <h3 className="text-lg font-bold text-gray-900 mb-2">
                  Questions?
                </h3>
                <p className="text-gray-700 font-medium leading-relaxed mb-3">
                  Feel free to reach out to us anytime:
                </p>
                <div className="space-y-1 text-sm">
                  <div className="flex items-center gap-2 text-gray-700">
                    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M3 5a2 2 0 012-2h3.28a1 1 0 01.948.684l1.498 4.493a1 1 0 01-.502 1.21l-2.257 1.13a11.042 11.042 0 005.516 5.516l1.13-2.257a1 1 0 011.21-.502l4.493 1.498a1 1 0 01.684.949V19a2 2 0 01-2 2h-1C9.716 21 3 14.284 3 6V5z" />
                    </svg>
                    <span className="font-bold">(864) 555-0100</span>
                  </div>
                  <div className="flex items-center gap-2 text-gray-700">
                    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
                    </svg>
                    <span className="font-bold">careers@visitingangels-gvl.com</span>
                  </div>
                </div>
              </div>
            </div>

          </div>
        </div>

        {/* Social sharing (optional) */}
        <div className="text-center animate-in fade-in duration-700 animation-delay-1000">
          <p className="text-gray-600 text-sm font-semibold mb-4">
            Know someone who'd be a great caregiver?
          </p>
          <button className="px-6 py-3 bg-gradient-to-r from-indigo-100 to-purple-100 hover:from-indigo-200 hover:to-purple-200 text-gray-900 font-bold rounded-xl transition-all hover:scale-105 border-2 border-indigo-200 shadow-md">
            Share This Opportunity
          </button>
        </div>
      </div>

      <style>{`
        .animation-delay-300 {
          animation-delay: 300ms;
        }
        .animation-delay-500 {
          animation-delay: 500ms;
        }
        .animation-delay-1000 {
          animation-delay: 1000ms;
        }
      `}</style>
    </div>
  );
};
