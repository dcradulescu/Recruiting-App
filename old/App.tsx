import React, { useState, useEffect } from 'react';
import { AppStep, ApplicationMode, ApplicantInfo, HiringPacket, ApplicationMessage } from './types.ts';
import StartForm from './components/StartForm.tsx';
import ModeSelector from './components/ModeSelector.tsx';
import ApplicationContainer from './components/ApplicationContainer.tsx';
import ScheduleScreen from './components/ScheduleScreen.tsx';
import CompletedScreen from './components/CompletedScreen.tsx';

const generateUUID = () => {
  if (typeof crypto !== 'undefined' && crypto.randomUUID) {
    return crypto.randomUUID();
  }
  return 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, (c) => {
    const r = (Math.random() * 16) | 0;
    const v = c === 'x' ? r : (r & 0x3) | 0x8;
    return v.toString(16);
  });
};

const App: React.FC = () => {
  const [step, setStep] = useState<AppStep>(AppStep.START);
  const [mode, setMode] = useState<ApplicationMode | null>(null);
  const [applicant, setApplicant] = useState<ApplicantInfo | null>(null);
  const [packet, setPacket] = useState<HiringPacket | null>(null);
  const [sessionId, setSessionId] = useState<string>('');
  const [transcript, setTranscript] = useState<ApplicationMessage[]>([]);
  const [isReturning, setIsReturning] = useState(false);

  useEffect(() => {
    if (applicant && applicant.email && sessionId) {
      const sessionState = { applicant, sessionId, step, mode, packet, transcript };
      const storageKey = `angel_session_v4_${applicant.email.trim().toLowerCase()}`;
      try {
        localStorage.setItem(storageKey, JSON.stringify(sessionState));
      } catch (e) {
        console.warn("Storage restricted.", e);
      }
    }
  }, [applicant, sessionId, step, mode, packet, transcript]);

  const handleStart = (info: ApplicantInfo) => {
    const storageKey = `angel_session_v4_${info.email.trim().toLowerCase()}`;
    try {
      const stored = localStorage.getItem(storageKey);
      if (stored) {
        const session = JSON.parse(stored);
        setIsReturning(true);
        setApplicant(session.applicant); 
        setSessionId(session.sessionId);
        if (session.transcript) setTranscript(session.transcript);
        if (session.packet) {
           setPacket(session.packet);
           setStep(AppStep.COMPLETED);
           return;
        }
        if (session.mode === ApplicationMode.SCHEDULE) {
           setMode(null); 
           setStep(AppStep.MODE_SELECTION);
           return;
        }
        if (session.step === AppStep.APPLICATION && session.mode) {
           setMode(session.mode);
           setStep(AppStep.APPLICATION);
           return;
        }
        setStep(AppStep.MODE_SELECTION);
      } else {
        setIsReturning(false);
        setApplicant(info);
        setSessionId(generateUUID());
        setTranscript([]);
        setStep(AppStep.MODE_SELECTION);
      }
    } catch (e) {
      setIsReturning(false);
      setApplicant(info);
      setSessionId(generateUUID());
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
    <div className="min-h-screen w-full flex flex-col bg-slate-950 items-center justify-center font-['Inter'] antialiased text-slate-200">
      <main className="w-full h-full min-h-screen flex flex-col items-center justify-center p-0 md:p-8 relative z-10">
        {step === AppStep.START && <StartForm onComplete={handleStart} />}
        {step === AppStep.MODE_SELECTION && applicant && (
          <ModeSelector applicantName={applicant.name} onSelect={handleModeSelect} isReturning={isReturning} />
        )}
        {step === AppStep.APPLICATION && applicant && mode && (
          <div className="w-full h-full md:max-w-7xl md:h-[90vh] bg-slate-900 md:rounded-[40px] shadow-[0_50px_150px_rgba(0,0,0,0.5)] overflow-hidden md:border border-slate-800 flex flex-col relative">
            <div className="absolute inset-0 pointer-events-none border border-white/5 rounded-[40px] z-50"></div>
            {mode === ApplicationMode.SCHEDULE ? (
              <ScheduleScreen applicant={applicant} />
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
        {step === AppStep.COMPLETED && packet && <CompletedScreen packet={packet} />}
      </main>
      
      {/* Background Grid */}
      <div className="fixed inset-0 z-0 opacity-20 pointer-events-none" style={{ backgroundImage: 'linear-gradient(#1e293b 1px, transparent 1px), linear-gradient(90deg, #1e293b 1px, transparent 1px)', backgroundSize: '40px 40px' }}></div>
      
      {sessionId && step !== AppStep.COMPLETED && (
        <div className="fixed bottom-6 right-8 opacity-50 select-none hidden md:block font-mono">
           <span className="text-[10px] font-bold text-[#319890] uppercase tracking-[0.4em]">
             SESSION: {sessionId.slice(0,8)} {isReturning ? ':: RESUMED' : ':: ACTIVE'}
           </span>
        </div>
      )}
    </div>
  );
};

export default App;