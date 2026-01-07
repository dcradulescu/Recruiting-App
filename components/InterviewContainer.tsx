
import React, { useState } from 'react';
// Changed to use ApplicationMode and ApplicationMessage instead of missing InterviewMode and InterviewMessage
import { ApplicantInfo, ApplicationMode, HiringPacket, ApplicationMessage } from '../types';
import TextInterview from './TextInterview';
import InteractiveInterview from './InteractiveInterview';
import Avatar from './Avatar';
import { generateFinalPacket } from '../services/geminiService';

interface InterviewContainerProps {
  applicant: ApplicantInfo;
  mode: ApplicationMode;
  onComplete: (packet: HiringPacket) => void;
}

const InterviewContainer: React.FC<InterviewContainerProps> = ({ applicant, mode, onComplete }) => {
  const [isFinishing, setIsFinishing] = useState(false);
  const [avatarState, setAvatarState] = useState({ isSpeaking: false, isListening: false });

  // Changed transcript type to ApplicationMessage[] to fix TS missing member error
  const handleFinish = async (transcript: ApplicationMessage[], videoBase64?: string) => {
    setIsFinishing(true);
    try {
      const packet = await generateFinalPacket(applicant, mode, transcript);
      if (videoBase64) {
        // Fixed: interviewVideoBase64 does not exist on HiringPacket, using applicationVideoBase64
        packet.applicationVideoBase64 = videoBase64;
      }
      onComplete(packet);
    } catch (error) {
      console.error("Error generating packet:", error);
      onComplete({
        applicant,
        mode,
        interactionHistory: transcript,
        starRating: 0,
        viability: "System error during assessment generation.",
        strengths: [],
        weaknesses: [],
        redFlags: ["System processing error"],
        backgroundSnapshots: [],
        applicationData: {},
        scores: { 
          reliability: 0, 
          empathy: 0, 
          communication: 0, 
          safety: 0, 
          technicalSkill: 0 
        },
        recommendation: 'hold',
        summary: "Error generating summary. Manual review required.",
        backgroundInsight: "Failed to generate AI insights due to a processing error.",
        sourceUrls: [],
        // Fixed: interviewVideoBase64 does not exist on HiringPacket, using applicationVideoBase64
        applicationVideoBase64: videoBase64
      });
    }
  };

  const updateAvatar = (isSpeaking: boolean, isListening: boolean) => {
    setAvatarState({ isSpeaking, isListening });
  };

  return (
    <div className="flex-grow flex flex-col md:flex-row h-full relative overflow-hidden">
      {isFinishing && (
        <div className="absolute inset-0 bg-white/95 z-50 flex flex-col items-center justify-center p-8 text-center backdrop-blur-sm">
          <div className="w-16 h-16 border-4 border-[#1a5a96] border-t-transparent rounded-full animate-spin mb-6"></div>
          <h2 className="text-2xl font-bold text-slate-900 mb-2 uppercase tracking-tight">Finalizing Your Application...</h2>
          <p className="text-slate-600 max-w-sm">
            Angel is summarizing your screening and preparing a professional hiring packet for Visiting Angels management.
          </p>
        </div>
      )}

      <div className="w-full md:w-5/12 border-r border-slate-100 hidden md:block">
        <Avatar isSpeaking={avatarState.isSpeaking} isListening={avatarState.isListening} />
      </div>

      <div className="w-full md:w-7/12 flex flex-col bg-white">
        {mode === ApplicationMode.TEXT ? (
          <TextInterview 
            applicant={applicant} 
            onFinish={(transcript) => handleFinish(transcript)} 
            onStateChange={updateAvatar}
          />
        ) : (
          <InteractiveInterview 
            applicant={applicant} 
            onFinish={handleFinish}
            onStateChange={updateAvatar}
          />
        )}
      </div>
    </div>
  );
};

export default InterviewContainer;
