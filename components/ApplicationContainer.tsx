
import React, { useState, useEffect, useRef } from 'react';
import { ApplicantInfo, ApplicationMode, HiringPacket, ApplicationMessage, ApplicationStage } from '../types';
import TextApplication from './TextApplication';
import InteractiveApplication from './InteractiveApplication';
import { generateFinalPacket, sendPacketToZapier, createEmergencyPacket } from '../services/geminiService';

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
    <div className="w-full bg-white border-b border-slate-100 p-8 md:px-14 flex-shrink-0">
      <div className="w-full flex justify-between items-center mb-6">
        <div className="flex items-center gap-4">
          <div className="w-10 h-10 bg-[#1a5a96] p-2.5 rounded-xl shadow-lg border border-white/20">
            <img src="https://www.scvisitingangels.com/Email/images/Dove80x75-Transp.png" alt="VA" className="w-full h-full object-contain" />
          </div>
          <div>
            <span className="block text-[11px] font-black text-[#1a5a96] uppercase tracking-[0.4em]">Onboarding Protocol</span>
            <span className="block text-[9px] font-bold text-slate-400 uppercase tracking-widest">Session ID: v4.0.012</span>
          </div>
        </div>
        <div className="flex items-center gap-6">
          <div className="text-right">
             <span className="block text-[9px] font-black text-slate-300 uppercase tracking-widest mb-1">Current Milestone:</span>
             <span className="text-[10px] font-black text-[#319890] uppercase tracking-[0.2em] bg-[#f0f9f5] px-5 py-2 rounded-full border border-[#a8e6cf]">{currentStage}</span>
          </div>
        </div>
      </div>
      <div className="flex gap-3 h-2">
        {stages.map((stage, idx) => {
          let bgColor = 'bg-slate-100';
          let scale = 'scale-x-100';
          if (idx < currentIndex) bgColor = 'bg-[#319890]';
          if (idx === currentIndex) {
            bgColor = 'bg-[#1a5a96] shadow-[0_0_20px_rgba(26,90,150,0.4)]';
            scale = 'scale-x-105';
          }
          return (
            <div key={stage} className={`flex-grow rounded-full transition-all duration-1000 origin-left ${bgColor} ${scale}`} />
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
      // 1. Generate the structured packet from the conversation history
      const packet = await generateFinalPacket(applicant, mode, history, sessionId);
      
      // 2. Attach any binary media (Audio recordings, Signatures, Identity Photos)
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
      
      // 3. Transmit the complete packet to the Zapier Webhook
      sendPacketToZapier(packet, false);
      
      // 4. Complete the UI flow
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
    <div className="flex-grow flex flex-col h-full bg-white relative overflow-hidden">
      <ProgressBar currentStage={currentStage} />
      {isFinishing && (
        <div className="absolute inset-0 bg-white/95 z-[100] flex flex-col items-center justify-center p-14 text-center backdrop-blur-2xl">
          <div className="w-24 h-24 border-[8px] border-[#1a5a96]/10 border-t-[#1a5a96] rounded-full animate-spin mb-12"></div>
          <h2 className="text-4xl font-black text-slate-900 mb-6 uppercase tracking-tighter">Securing Application File...</h2>
          <p className="text-slate-500 text-xl max-w-lg font-medium leading-relaxed">
            Angel is synthesizing your clinical screening responses into a professional recruitment dossier and transmitting it to the Visiting Angels executive team.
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
