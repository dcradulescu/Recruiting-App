
import React, { useState } from 'react';
import { AppStep, ApplicationMode, ApplicantInfo, HiringPacket } from './types';
import StartForm from './components/StartForm';
import ModeSelector from './components/ModeSelector';
import ApplicationContainer from './components/ApplicationContainer';
import CompletedScreen from './components/CompletedScreen';

const App: React.FC = () => {
  const [step, setStep] = useState<AppStep>(AppStep.START);
  const [mode, setMode] = useState<ApplicationMode | null>(null);
  const [applicant, setApplicant] = useState<ApplicantInfo | null>(null);
  const [packet, setPacket] = useState<HiringPacket | null>(null);
  const [sessionId, setSessionId] = useState<string>('');

  const handleStart = (info: ApplicantInfo) => {
    setApplicant(info);
    const newSessionId = self.crypto.randomUUID();
    setSessionId(newSessionId);
    setStep(AppStep.MODE_SELECTION);
    localStorage.setItem('candidate_info', JSON.stringify(info));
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
            />
          </div>
        )}
        
        {step === AppStep.APPLICATION && applicant && mode && (
          <div className="w-full h-full md:max-w-7xl md:h-[90vh] bg-white md:rounded-[40px] shadow-[0_50px_150px_rgba(26,90,150,0.18)] overflow-hidden md:border border-slate-100 flex flex-col animate-in slide-in-from-bottom-8 duration-700">
            <ApplicationContainer 
              applicant={applicant} 
              mode={mode}
              sessionId={sessionId} 
              onComplete={handleApplicationComplete} 
            />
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
             VA-SESSION: {sessionId.slice(0,8)}
           </span>
        </div>
      )}
    </div>
  );
};

export default App;
