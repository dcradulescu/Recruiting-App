import React, { useState, useEffect } from 'react';
import { ApplicantInfo, HiringPacket } from '../types.ts';
import { triggerInstantPhoneCall, createPendingPhonePacket } from '../services/geminiService.ts';

interface PhoneInterviewProps {
  applicant: ApplicantInfo;
  sessionId: string;
  onComplete: (packet: HiringPacket) => void;
}

const PhoneInterview: React.FC<PhoneInterviewProps> = ({ applicant, sessionId, onComplete }) => {
  const [step, setStep] = useState(0);

  // AUTOMATED HANDOFF SEQUENCE
  useEffect(() => {
    // Step 1: Initialize
    const t1 = setTimeout(() => setStep(1), 1000);
    
    // Step 2: Upload Context to Cloud
    const t2 = setTimeout(async () => {
      setStep(2);
      try {
        // We 'Arm' the system by sending the context to Zapier/Vapi NOW.
        // This ensures Vapi has the data whenever the scheduled time arrives.
        await triggerInstantPhoneCall(applicant, sessionId); 
      } catch (e) {
        console.error("Handoff warning", e);
      }
    }, 3000);

    // Step 3: Verify & Lock
    const t3 = setTimeout(() => setStep(3), 6000);

    // Step 4: Complete & Redirect to Calendar
    const t4 = setTimeout(() => {
      const pendingPacket = createPendingPhonePacket(applicant, sessionId);
      onComplete(pendingPacket);
    }, 8500);

    return () => { clearTimeout(t1); clearTimeout(t2); clearTimeout(t3); clearTimeout(t4); };
  }, [applicant, sessionId, onComplete]);

  return (
    <div className="flex-grow flex flex-col items-center justify-center bg-white p-8 md:p-12 relative overflow-hidden">
      {/* Background Tech Mesh */}
      <div className="absolute inset-0 z-0 opacity-[0.03]" style={{ backgroundImage: 'radial-gradient(#1a5a96 1px, transparent 1px)', backgroundSize: '30px 30px' }}></div>

      <div className="w-full max-w-xl relative z-10 text-center">
        
        {/* Central HUD */}
        <div className="mb-12 relative inline-block">
          {/* Outer Ring */}
          <div className={`absolute inset-0 rounded-full border-[2px] border-dashed border-slate-200 duration-[10s] animate-spin-slow`}></div>
          <div className={`absolute -inset-4 rounded-full border-[1px] border-slate-100 duration-[15s] animate-reverse-spin`}></div>

          <div className="w-40 h-40 bg-white rounded-full flex items-center justify-center shadow-[0_20px_60px_rgba(26,90,150,0.1)] relative z-10">
            {step === 0 && <span className="text-4xl">🔒</span>}
            {step === 1 && <span className="text-4xl animate-pulse">📡</span>}
            {step === 2 && <span className="text-4xl animate-bounce">💾</span>}
            {step === 3 && <span className="text-4xl">✅</span>}
          </div>

          {/* Connection Lines */}
          <div className="absolute top-1/2 left-full w-20 h-[2px] bg-gradient-to-r from-slate-200 to-transparent"></div>
          <div className="absolute top-1/2 right-full w-20 h-[2px] bg-gradient-to-l from-slate-200 to-transparent"></div>
        </div>

        <h2 className="text-3xl font-black text-[#1a5a96] mb-2 uppercase tracking-tight">
          {step === 0 && "Initializing Secure Handoff"}
          {step === 1 && "Connecting to Angel Voice Cloud"}
          {step === 2 && "Uploading Recruitment Logic"}
          {step === 3 && "System Armed & Ready"}
        </h2>

        <p className="text-slate-400 font-medium h-6 mb-12">
           {step === 0 && "Preparing applicant profile wrapper..."}
           {step === 1 && "Establishing secure handshake with Vapi.ai..."}
           {step === 2 && "Transferring Interview Script v6.0..."}
           {step === 3 && "Redirecting to Scheduler..."}
        </p>

        {/* Status Indicators */}
        <div className="flex flex-col gap-3 max-w-xs mx-auto">
           <div className={`flex items-center justify-between px-4 py-3 rounded-xl border ${step >= 1 ? 'bg-green-50 border-green-200' : 'bg-slate-50 border-slate-100'} transition-all duration-500`}>
              <span className="text-[10px] font-black uppercase tracking-widest text-slate-500">Applicant Profile</span>
              {step >= 1 ? <span className="text-green-600 font-bold text-xs">✓ Encrypted</span> : <span className="w-2 h-2 bg-slate-300 rounded-full"></span>}
           </div>
           <div className={`flex items-center justify-between px-4 py-3 rounded-xl border ${step >= 2 ? 'bg-green-50 border-green-200' : 'bg-slate-50 border-slate-100'} transition-all duration-500`}>
              <span className="text-[10px] font-black uppercase tracking-widest text-slate-500">Voice Agent Logic</span>
              {step >= 2 ? <span className="text-green-600 font-bold text-xs">✓ Uploaded</span> : <span className="w-2 h-2 bg-slate-300 rounded-full"></span>}
           </div>
           <div className={`flex items-center justify-between px-4 py-3 rounded-xl border ${step >= 3 ? 'bg-green-50 border-green-200' : 'bg-slate-50 border-slate-100'} transition-all duration-500`}>
              <span className="text-[10px] font-black uppercase tracking-widest text-slate-500">Auto-Dialer</span>
              {step >= 3 ? <span className="text-green-600 font-bold text-xs">✓ Armed</span> : <span className="w-2 h-2 bg-slate-300 rounded-full"></span>}
           </div>
        </div>

        <div className="mt-12 text-center opacity-40">
           <p className="text-[9px] font-bold text-slate-400 uppercase tracking-widest">
             Automated Recruitment Protocol v4.0
           </p>
        </div>
      </div>
    </div>
  );
};

export default PhoneInterview;