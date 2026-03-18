import React, { useState, useEffect, useRef } from 'react';
import { ApplicantInfo, ApplicationMode, HiringPacket, ApplicationMessage, ApplicationStage } from '../types.ts';
import TextApplication from './TextApplication.tsx';
import InteractiveApplication from './InteractiveApplication.tsx';
import { generateFinalPacket, sendPacketToZapier, createEmergencyPacket } from '../services/geminiService.ts';

interface ApplicationContainerProps {
  applicant: ApplicantInfo;
  mode: ApplicationMode;
  sessionId: string;
  initialTranscript: ApplicationMessage[];
  onTranscriptUpdate: (history: ApplicationMessage[]) => void;
  onComplete: (packet: HiringPacket) => void;
}

const ProgressBar: React.FC<{ currentStage: ApplicationStage }> = ({ currentStage }) => {
  const stages = Object.values(ApplicationStage);
  const currentIndex = stages.indexOf(currentStage);

  return (
    <div className="w-full bg-slate-900 border-b border-slate-800 p-8 md:px-14 flex-shrink-0 relative">
      <div className="absolute bottom-0 left-0 w-full h-[1px] bg-gradient-to-r from-transparent via-[#319890]/50 to-transparent"></div>
      
      <div className="w-full flex justify-between items-center mb-6">
        <div className="flex items-center gap-4">
          <div className="w-10 h-10 bg-[#1a5a96]/10 p-2 rounded-lg border border-[#1a5a96]/30 flex items-center justify-center">
            <span className="text-[#1a5a96] font-mono font-bold text-xs">VA</span>
          </div>
          <div>
            <span className="block text-[11px] font-black text-white uppercase tracking-[0.4em]">Protocol Active</span>
            <span className="block text-[9px] font-mono font-bold text-[#319890] uppercase tracking-widest">ID: {Math.random().toString(36).substr(2, 6).toUpperCase()}</span>
          </div>
        </div>
        <div className="flex items-center gap-6">
          <div className="text-right">
             <span className="block text-[9px] font-bold text-slate-500 uppercase tracking-widest mb-1">Current Phase</span>
             <span className="text-[10px] font-black text-[#319890] uppercase tracking-[0.2em] bg-[#319890]/10 px-4 py-1.5 rounded-sm border border-[#319890]/30 shadow-[0_0_10px_rgba(49,152,144,0.2)]">{currentStage}</span>
          </div>
        </div>
      </div>
      
      <div className="flex gap-2 h-1.5">
        {stages.map((stage, idx) => {
          let bgColor = 'bg-slate-800';
          let shadow = '';
          
          if (idx < currentIndex) {
              bgColor = 'bg-[#319890]';
              shadow = 'shadow-[0_0_8px_rgba(49,152,144,0.6)]';
          }
          if (idx === currentIndex) {
            bgColor = 'bg-white';
            shadow = 'shadow-[0_0_15px_rgba(255,255,255,0.6)] animate-pulse';
          }
          return (
            <div key={stage} className={`flex-grow rounded-sm transition-all duration-500 ${bgColor} ${shadow}`} />
          );
        })}
      </div>
    </div>
  );
};

const ApplicationContainer: React.FC<ApplicationContainerProps> = ({ applicant, mode, sessionId, initialTranscript, onTranscriptUpdate, onComplete }) => {
  const [isFinishing, setIsFinishing] = useState(false);
  const [avatarState, setAvatarState] = useState({ isSpeaking: false, isListening: false });
  const [currentStage, setCurrentStage] = useState<ApplicationStage>(ApplicationStage.RESIDENCY);
  
  // Track history for emergency egress and persistence
  const historyRef = useRef<ApplicationMessage[]>(initialTranscript || []);
  const hasFinishedRef = useRef(false);

  // Update history ref from children and propagate to parent
  const handleTranscriptUpdate = (history: ApplicationMessage[]) => {
    historyRef.current = history;
    onTranscriptUpdate(history);
  };

  // Setup emergency save triggers (Page close, Refresh, etc.)
  useEffect(() => {
    const handleUnload = () => {
      if (!hasFinishedRef.current) {
        const emergencyPacket = createEmergencyPacket(applicant, mode, historyRef.current, sessionId, "Browser Closed/Terminated");
        sendPacketToZapier(emergencyPacket, true); // useBeacon = true
      }
    };

    window.addEventListener('beforeunload', handleUnload);
    return () => {
      window.removeEventListener('beforeunload', handleUnload);
      handleUnload();
    };
  }, [applicant, mode, sessionId]);

  const handleFinish = async (history: ApplicationMessage[], mediaBase64?: string, identitySnapshot?: string) => {
    if (hasFinishedRef.current) return;
    hasFinishedRef.current = true;
    
    setIsFinishing(true);
    setCurrentStage(ApplicationStage.FINAL);
    try {
      const packet = await generateFinalPacket(applicant, mode, history, sessionId);
      
      if (mediaBase64) {
         if (mediaBase64.startsWith('data:audio')) {
             packet.applicationAudioBase64 = mediaBase64;
         } else if (mediaBase64.startsWith('data:image')) {
             packet.signatureBase64 = mediaBase64;
         }
      }

      if (identitySnapshot) {
         packet.masterPacketImage = identitySnapshot;
      }
      
      sendPacketToZapier(packet, false);
      onComplete(packet);
    } catch (error) {
      console.error("Error generating packet:", error);
      const errorPacket = createEmergencyPacket(applicant, mode, history, sessionId, "Processing Error");
      sendPacketToZapier(errorPacket, false);
      onComplete(errorPacket);
    }
  };

  const updateAvatar = (isSpeaking: boolean, isListening: boolean) => setAvatarState({ isSpeaking, isListening });
  const handleStageChange = (stage: ApplicationStage) => setCurrentStage(stage);

  return (
    <div className="flex-grow flex flex-col h-full bg-slate-900 relative overflow-hidden">
      <ProgressBar currentStage={currentStage} />
      
      {isFinishing && (
        <div className="absolute inset-0 bg-slate-950/90 z-[100] flex flex-col items-center justify-center p-14 text-center backdrop-blur-md">
          <div className="w-24 h-24 border-[2px] border-[#1a5a96]/30 border-t-[#1a5a96] rounded-full animate-spin mb-12 shadow-[0_0_50px_rgba(26,90,150,0.2)]"></div>
          <h2 className="text-3xl font-black text-white mb-6 uppercase tracking-widest">Compiling Dossier...</h2>
          <div className="max-w-md w-full bg-slate-900 rounded-full h-1 overflow-hidden">
             <div className="h-full bg-[#1a5a96] animate-[width_2s_ease-in-out_infinite]" style={{ width: '50%' }}></div>
          </div>
          <p className="text-slate-500 text-xs font-mono mt-6 uppercase tracking-[0.2em]">
            Encrypting & Transmitting to HQ
          </p>
        </div>
      )}
      
      <div className="flex-grow flex flex-col min-h-0">
        {mode === ApplicationMode.INTERACTIVE ? (
          <InteractiveApplication 
            applicant={applicant} onFinish={handleFinish} 
            onStateChange={updateAvatar} onStageChange={handleStageChange}
            onTranscriptUpdate={handleTranscriptUpdate}
            initialTranscript={initialTranscript}
          />
        ) : (
          <TextApplication 
            applicant={applicant} onFinish={(history, sig) => handleFinish(history, sig)} 
            onStateChange={updateAvatar} onStageChange={handleStageChange}
            onTranscriptUpdate={handleTranscriptUpdate}
          />
        )}
      </div>
    </div>
  );
};

export default ApplicationContainer;