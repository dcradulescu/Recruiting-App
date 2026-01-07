
import React, { useState } from 'react';
import { ApplicantInfo, ApplicationMode, HiringPacket, ApplicationMessage } from '../types';
import TextApplication from './TextApplication';
import InteractiveApplication from './InteractiveApplication';
import { generateFinalPacket } from '../services/geminiService';

interface ApplicationContainerProps {
  applicant: ApplicantInfo;
  mode: ApplicationMode;
  onComplete: (packet: HiringPacket) => void;
}

const ApplicationContainer: React.FC<ApplicationContainerProps> = ({ applicant, mode, onComplete }) => {
  const [isFinishing, setIsFinishing] = useState(false);
  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  const [avatarState, setAvatarState] = useState({ isSpeaking: false, isListening: false });

  const handleFinish = async (history: ApplicationMessage[], recordingBase64?: string) => {
    setIsFinishing(true);
    try {
      const packet = await generateFinalPacket(applicant, mode, history);
      if (recordingBase64) {
        packet.applicationVideoBase64 = recordingBase64;
      }
      onComplete(packet);
    } catch (error) {
      console.error("Error generating application packet:", error);
      onComplete({
        applicant,
        mode,
        interactionHistory: history,
        starRating: 0,
        viability: "System error during application processing.",
        strengths: [],
        weaknesses: [],
        redFlags: ["System processing error"],
        backgroundSnapshots: [],
        applicationData: {},
        scores: { reliability: 0, empathy: 0, communication: 0, safety: 0, technicalSkill: 0 },
        recommendation: 'hold',
        summary: "Error generating final packet. Please review transcript manually.",
        backgroundInsight: "",
        sourceUrls: [],
        applicationVideoBase64: recordingBase64
      });
    }
  };

  const updateAvatar = (isSpeaking: boolean, isListening: boolean) => {
    setAvatarState({ isSpeaking, isListening });
  };

  // If Interactive, we render the full "Portal" view which handles its own layout
  if (mode === ApplicationMode.INTERACTIVE) {
    return (
      <div className="w-full h-full">
         {isFinishing && (
            <div className="fixed inset-0 bg-white/95 z-[100] flex flex-col items-center justify-center p-8 text-center backdrop-blur-sm">
              <div className="w-16 h-16 border-4 border-[#1a5a96] border-t-transparent rounded-full animate-spin mb-6"></div>
              <h2 className="text-2xl font-bold text-slate-900 mb-2 uppercase tracking-tight">Processing Application...</h2>
              <p className="text-slate-600 max-w-sm">
                Angel is summarizing your information and preparing your formal application package.
              </p>
            </div>
         )}
         <InteractiveApplication 
            applicant={applicant} 
            onFinish={handleFinish} 
            onStateChange={updateAvatar}
         />
      </div>
    );
  }

  // Text Mode fallback (standard layout)
  return (
    <div className="flex-grow flex flex-col h-full bg-white relative overflow-hidden rounded-2xl shadow-xl">
      {isFinishing && (
        <div className="absolute inset-0 bg-white/95 z-50 flex flex-col items-center justify-center p-8 text-center backdrop-blur-sm">
          <div className="w-16 h-16 border-4 border-[#1a5a96] border-t-transparent rounded-full animate-spin mb-6"></div>
          <h2 className="text-2xl font-bold text-slate-900 mb-2 uppercase tracking-tight">Processing Application...</h2>
        </div>
      )}
      <div className="w-full h-full flex flex-col bg-white">
          <TextApplication 
            applicant={applicant} 
            onFinish={(history) => handleFinish(history)} 
            onStateChange={updateAvatar}
          />
      </div>
    </div>
  );
};

export default ApplicationContainer;
