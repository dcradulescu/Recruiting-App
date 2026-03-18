import React, { useState } from 'react';
import { ApplicantInfo, ApplicationMode, HiringPacket, ApplicationMessage } from '../types.ts';
import TextInterview from './TextInterview.tsx';
import InteractiveInterview from './InteractiveInterview.tsx';
import Avatar from './Avatar.tsx';
import { generateFinalPacket } from '../services/geminiService.ts';

interface InterviewContainerProps {
  applicant: ApplicantInfo;
  mode: ApplicationMode;
  sessionId: string;
  onComplete: (packet: HiringPacket) => void;
}

const InterviewContainer: React.FC<InterviewContainerProps> = ({ applicant, mode, sessionId, onComplete }) => {
  const [isFinishing, setIsFinishing] = useState(false);
  const [avatarState, setAvatarState] = useState({ isSpeaking: false, isListening: false });

  const handleFinish = async (transcript: ApplicationMessage[], videoBase64?: string) => {
    setIsFinishing(true);
    try {
      const packet = await generateFinalPacket(applicant, mode, transcript, sessionId);
      if (videoBase64) {
        packet.applicationAudioBase64 = videoBase64;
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
        applicationData: {},
        scores: { emotion: 0, skills: 0, availability: 0, location: 0, thoroughness: 0, predictability: 0 },
        overallScore: 0,
        caregiverDesignation: 'Companion',
        adls: [],
        rubric_version: "2026-01-07",
        recommendation: 'hold',
        summary: "Error generating summary. Manual review required.",
        sourceUrls: [],
        movingForward: false,
        bgcTypeRequired: "Unknown",
        applicationAudioBase64: videoBase64,
        session_id: sessionId,
        candidate_packet_id: self.crypto.randomUUID(),
        schema_version: '1.0.0'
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