
import React, { useState, useEffect } from 'react';
import { AppStep, ApplicationMode, ApplicantInfo, HiringPacket, ApplicationMessage } from './types';
import StartForm from './components/StartForm';
import ModeSelector from './components/ModeSelector';
import ApplicationContainer from './components/ApplicationContainer';
import ScheduleScreen from './components/ScheduleScreen';
import CompletedScreen from './components/CompletedScreen';

const App: React.FC = () => {
  const [step, setStep] = useState<AppStep>(AppStep.START);
  const [mode, setMode] = useState<ApplicationMode | null>(null);
  const [applicant, setApplicant] = useState<ApplicantInfo | null>(null);
  const [packet, setPacket] = useState<HiringPacket | null>(null);
  const [sessionId, setSessionId] = useState<string>('');
  const [transcript, setTranscript] = useState<ApplicationMessage[]>([]);
  const [isReturning, setIsReturning] = useState(false);

  // Persistence: Save state whenever it changes, keyed by Email
  useEffect(() => {
    if (applicant && applicant.email && sessionId) {
      const sessionState = {
        applicant,
        sessionId,
        step,
        mode,
        packet,
        transcript
      };
      // Normalize email for storage key
      const storageKey = `angel_session_v4_${applicant.email.trim().toLowerCase()}`;
      
      try {
        localStorage.setItem(storageKey, JSON.stringify(sessionState));
      } catch (e) {
        // Gracefully handle if storage is disabled or full
        console.warn("Local Storage not available (Incognito or Full). Session will not persist on refresh.", e);
      }
    }
  }, [applicant, sessionId, step, mode, packet, transcript]);

  const handleStart = (info: ApplicantInfo) => {
    const storageKey = `angel_session_v4_${info.email.trim().toLowerCase()}`;
    
    try {
      const stored = localStorage.getItem(storageKey);
      
      if (stored) {
        // --- RESTORE EXISTING SESSION ---
        const session = JSON.parse(stored);
        console.log("Session Restored for:", session.applicant.name);
        
        setIsReturning(true);
        // We use the stored applicant info to ensure consistency (e.g. if they typo'd their name on login but email matched)
        setApplicant(session.applicant); 
        setSessionId(session.sessionId);
        if (session.transcript) setTranscript(session.transcript);

        // ROUTING LOGIC
        
        // Case A: Completed
        if (session.packet) {
           setPacket(session.packet);
           setStep(AppStep.COMPLETED);
           return;
        }

        // Case B: Returning from Schedule Mode -> Send to Mode Selection (Interview)
        if (session.mode === ApplicationMode.SCHEDULE) {
           setMode(null); 
           setStep(AppStep.MODE_SELECTION);
           return;
        }

        // Case C: Mid-Application -> Resume where left off
        if (session.step === AppStep.APPLICATION && session.mode) {
           setMode(session.mode);
           setStep(AppStep.APPLICATION);
           return;
        }

        // Default: Mode Selection
        setStep(AppStep.MODE_SELECTION);
        
      } else {
        // --- NEW SESSION ---
        console.log("New Session Created for:", info.email);
        setIsReturning(false);
        setApplicant(info);
        const newSessionId = self.crypto.randomUUID();
        setSessionId(newSessionId);
        setTranscript([]);
        setStep(AppStep.MODE_SELECTION);
      }
    } catch (e) {
      console.warn("Session restore failed or storage disabled:", e);
      // Fallback to fresh start on error (Memory Only Mode)
      setIsReturning(false);
      setApplicant(info);
      setSessionId(self.crypto.randomUUID());
      setTranscript([]);
      setStep(AppStep.MODE_SELECTION);
    }
  };

  const handleModeSelect = (selectedMode: ApplicationMode) => {
    setMode(selectedMode);
    setStep(AppStep.APPLICATION);
  };

  const handleApplicationComplete = (finalPacket: HiringPacket) => {
    setPacket(finalPacket);
    setStep(AppStep.COMPLETED);
  };

  return (
    <div className="min-h-screen w-full flex flex-col bg-slate-50 items-center justify-center font-['Inter'] antialiased">
      <main className="w-full h-full min-h-screen flex flex-col items-center justify-center p-0 md:p-8">
        {step === AppStep.START && (
          <div className="w-full h-full flex items-center justify-center">
            <StartForm onComplete={handleStart} />
          </div>
        )}
        
        {step === AppStep.MODE_SELECTION && applicant && (
          <div className="w-full h-full flex items-center justify-center animate-in fade-in zoom-in duration-500">
            <ModeSelector 
              applicantName={applicant.name} 
              onSelect={handleModeSelect}
              isReturning={isReturning}
            />
          </div>
        )}
        
        {step === AppStep.APPLICATION && applicant && mode && (
          <div className="w-full h-full md:max-w-7xl md:h-[90vh] bg-white md:rounded-[40px] shadow-[0_50px_150px_rgba(26,90,150,0.18)] overflow-hidden md:border border-slate-100 flex flex-col animate-in slide-in-from-bottom-8 duration-700">
            {mode === ApplicationMode.SCHEDULE ? (
              <ScheduleScreen 
                applicant={applicant}
              />
            ) : (
              <ApplicationContainer 
                applicant={applicant} 
                mode={mode}
                sessionId={sessionId} 
                initialTranscript={transcript}
                onTranscriptUpdate={setTranscript}
                onComplete={handleApplicationComplete} 
              />
            )}
          </div>
        )}
        
        {step === AppStep.COMPLETED && packet && (
          <div className="w-full h-full flex items-center justify-center overflow-y-auto py-12 animate-in fade-in duration-1000">
            <CompletedScreen packet={packet} />
          </div>
        )}
      </main>

      {/* Persistence and Security Metadata */}
      {sessionId && step !== AppStep.COMPLETED && (
        <div className="fixed bottom-6 right-8 pointer-events-none opacity-30 select-none hidden md:block">
           <span className="text-[10px] font-black text-slate-400 uppercase tracking-[0.4em]">
             SESSION: {sessionId.slice(0,8)} {isReturning ? '(RESUMED)' : ''}
           </span>
        </div>
      )}
    </div>
  );
};

export default App;
