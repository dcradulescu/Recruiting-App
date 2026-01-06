
import React from 'react';
import { InterviewMode } from '../types';

interface ModeSelectorProps {
  applicantName: string;
  onSelect: (mode: InterviewMode) => void;
}

const ModeSelector: React.FC<ModeSelectorProps> = ({ applicantName, onSelect }) => {
  return (
    <div className="flex-grow p-8 md:p-12 flex flex-col items-center justify-center max-w-2xl mx-auto text-center bg-white">
      <h2 className="text-3xl font-bold text-[#1a5a96] mb-2 tracking-[0.5px] uppercase">Hello, {applicantName.split(' ')[0]}!</h2>
      <p className="text-[#666666] mb-12">How would you like to proceed with your caregiver application today?</p>
      
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6 w-full">
        <button 
          onClick={() => onSelect(InterviewMode.INTERACTIVE)}
          className="group relative bg-white border border-[#e0e0e0] hover:border-[#4C76AE] p-8 rounded-[6px] va-card-shadow hover:shadow-xl transition-all flex flex-col items-center"
        >
          <div className="bg-[#f0f9f5] group-hover:bg-[#1a5a96] text-[#319890] group-hover:text-white p-4 rounded-full mb-4 transition-colors">
            <svg className="w-8 h-8" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M15 10l4.553-2.276A1 1 0 0121 8.618v6.764a1 1 0 01-1.447.894L15 14M5 18h8a2 2 0 002-2V8a2 2 0 00-2-2H5a2 2 0 00-2 2v8a2 2 0 002 2z" /></svg>
          </div>
          <h3 className="text-xl font-bold text-[#1a5a96] mb-2 uppercase tracking-tight">Interactive Application</h3>
          <p className="text-sm text-[#666666]">Speak with our AI avatar. Fastest way to complete screening.</p>
          <div className="absolute top-4 right-4 bg-[#ffeb99] text-[#1a5a96] text-[10px] font-bold px-2 py-0.5 rounded-full">RECOMMENDED</div>
        </button>

        <button 
          onClick={() => onSelect(InterviewMode.TEXT)}
          className="group bg-white border border-[#e0e0e0] hover:border-[#4C76AE] p-8 rounded-[6px] va-card-shadow hover:shadow-xl transition-all flex flex-col items-center"
        >
          <div className="bg-[#f5f5f5] group-hover:bg-[#1a5a96] text-[#666666] group-hover:text-white p-4 rounded-full mb-4 transition-colors">
            <svg className="w-8 h-8" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z" /></svg>
          </div>
          <h3 className="text-xl font-bold text-[#1a5a96] mb-2 uppercase tracking-tight">Text Application</h3>
          <p className="text-sm text-[#666666]">Traditional text-based chat. Works well in quiet spaces.</p>
        </button>
      </div>
      
      <p className="mt-12 text-[11px] text-[#666666] max-w-md uppercase tracking-wider font-medium">
        By continuing, you consent to an AI-assisted application process. Your data will be used solely for hiring at Visiting Angels.
      </p>
    </div>
  );
};

export default ModeSelector;
