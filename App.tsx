
import React, { useState } from 'react';
import { AppStep, ApplicationMode, ApplicantInfo, HiringPacket } from './types';
import StartForm from './components/StartForm';
import ModeSelector from './components/ModeSelector';
import ApplicationContainer from './components/ApplicationContainer';
import CompletedScreen from './components/CompletedScreen';
import Header from './components/Header';

const App: React.FC = () => {
  const [step, setStep] = useState<AppStep>(AppStep.START);
  const [mode, setMode] = useState<ApplicationMode | null>(null);
  const [applicant, setApplicant] = useState<ApplicantInfo | null>(null);
  const [packet, setPacket] = useState<HiringPacket | null>(null);

  const handleStart = (info: ApplicantInfo) => {
    setApplicant(info);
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
    <div className="min-h-screen flex flex-col">
      <Header />
      
      <main className="flex-grow flex items-center justify-center p-4 md:p-8">
        <div className="w-full max-w-4xl bg-white rounded-2xl shadow-xl overflow-hidden min-h-[600px] flex flex-col">
          {step === AppStep.START && (
            <StartForm onComplete={handleStart} />
          )}
          
          {step === AppStep.MODE_SELECTION && applicant && (
            <ModeSelector 
              applicantName={applicant.name} 
              onSelect={handleModeSelect} 
            />
          )}
          
          {step === AppStep.APPLICATION && applicant && mode && (
            <ApplicationContainer 
              applicant={applicant} 
              mode={mode} 
              onComplete={handleApplicationComplete} 
            />
          )}
          
          {step === AppStep.COMPLETED && packet && (
            <CompletedScreen packet={packet} />
          )}
        </div>
      </main>

      <footer className="p-4 text-center text-slate-400 text-xs">
        Visiting Angels Recruitment Portal v4.0 &bull; Secure & Encrypted
      </footer>
    </div>
  );
};

export default App;
