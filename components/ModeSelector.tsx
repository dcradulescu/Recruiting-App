import React from 'react';
import { ApplicationMode } from '../types.ts';

interface ModeSelectorProps {
  applicantName: string;
  onSelect: (mode: ApplicationMode) => void;
  isReturning?: boolean;
}

const ModeSelector: React.FC<ModeSelectorProps> = ({ applicantName, onSelect, isReturning = false }) => {
  return (
    <div className="w-full max-w-6xl bg-slate-900 md:rounded-[48px] shadow-[0_40px_120px_rgba(0,0,0,0.4)] border border-slate-800 p-10 md:p-16 text-center animate-in fade-in zoom-in duration-500 relative overflow-hidden">
      {/* Decorative Elements */}
      <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-transparent via-[#319890] to-transparent opacity-50"></div>
      <div className="absolute top-0 right-0 p-8 opacity-20">
         <div className="flex gap-2 text-[10px] font-mono text-[#319890]">
            <span>SYS.READY</span>
            <span>::</span>
            <span>V4.0.1</span>
         </div>
      </div>

      <div className="w-20 h-20 bg-[#1a5a96]/10 rounded-[24px] p-4 mx-auto mb-10 shadow-inner border border-[#1a5a96]/20 flex items-center justify-center relative">
        <div className="absolute inset-0 bg-[#1a5a96]/20 blur-xl rounded-full"></div>
        <img src="https://www.scvisitingangels.com/Email/images/Dove80x75-Transp.png" alt="VA" className="w-10 h-10 object-contain relative z-10 opacity-90 brightness-200 contrast-0" />
      </div>
      
      <div className="font-mono mb-12">
          {isReturning ? (
            <div className="inline-block px-4 py-1.5 bg-[#319890]/10 text-[#319890] rounded-full text-[10px] font-bold uppercase tracking-widest mb-6 border border-[#319890]/20">
              Session Restored
            </div>
          ) : (
            <div className="inline-block px-4 py-1.5 bg-blue-500/10 text-blue-400 rounded-full text-[10px] font-bold uppercase tracking-widest mb-6 border border-blue-500/20">
               New Subject Identified
            </div>
          )}
          
          <h2 className="text-4xl md:text-5xl font-black text-white mb-4 tracking-tighter uppercase leading-none">
            {applicantName.split(' ')[0]}
            <span className="text-slate-600">.PROFILE_LOADED</span>
          </h2>
          <p className="text-slate-400 text-lg font-medium max-w-2xl mx-auto">
            Angel AI is ready to initiate the screening protocol. Select an interaction method to proceed.
          </p>
      </div>
      
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 w-full relative z-10">
        {/* Interactive Mode (Best) */}
        <button 
          onClick={() => onSelect(ApplicationMode.INTERACTIVE)} 
          className="group relative bg-slate-800/50 border border-slate-700 hover:border-[#1a5a96] hover:bg-slate-800 p-8 rounded-[32px] transition-all flex flex-col items-center text-center shadow-lg hover:shadow-[#1a5a96]/20 hover:-translate-y-1 overflow-hidden"
        >
          <div className="absolute top-0 right-0 bg-[#1a5a96] text-white text-[9px] font-mono font-bold px-3 py-1 rounded-bl-xl uppercase tracking-widest z-10">Optimal</div>
          <div className="absolute inset-0 bg-gradient-to-b from-[#1a5a96]/5 to-transparent opacity-0 group-hover:opacity-100 transition-opacity"></div>
          
          <div className="bg-slate-900 group-hover:bg-[#1a5a96] text-[#1a5a96] group-hover:text-white w-16 h-16 rounded-2xl mb-6 flex items-center justify-center transition-all duration-300 border border-slate-700 group-hover:border-[#1a5a96]">
            <svg className="w-8 h-8" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.5" d="M19 11a7 7 0 01-7 7m0 0a7 7 0 01-7-7m7 7v4m0 0H8m4 0h4m-4-8a3 3 0 01-3-3V5a3 3 0 116 0v6a3 3 0 01-3 3z" /></svg>
          </div>
          <h3 className="text-lg font-black text-white mb-2 uppercase tracking-wide group-hover:text-[#1a5a96] transition-colors">Neural Voice Link</h3>
          <p className="text-slate-500 text-xs font-mono uppercase tracking-widest group-hover:text-slate-300">Interactive Interview</p>
        </button>

        {/* Text Mode (Standard) */}
        <button 
          onClick={() => onSelect(ApplicationMode.TEXT)} 
          className="group relative bg-slate-800/50 border border-slate-700 hover:border-slate-500 hover:bg-slate-800 p-8 rounded-[32px] transition-all flex flex-col items-center text-center shadow-lg hover:-translate-y-1"
        >
          <div className="bg-slate-900 group-hover:bg-slate-700 text-slate-400 group-hover:text-white w-16 h-16 rounded-2xl mb-6 flex items-center justify-center transition-all duration-300 border border-slate-700">
            <svg className="w-8 h-8" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.5" d="M8 10h.01M12 10h.01M16 10h.01M9 16H5a2 2 0 01-2-2V6a2 2 0 012-2h14a2 2 0 012 2v8a2 2 0 01-2 2h-5l-5 5v-5z" /></svg>
          </div>
          <h3 className="text-lg font-black text-white mb-2 uppercase tracking-wide">Text Terminal</h3>
          <p className="text-slate-500 text-xs font-mono uppercase tracking-widest">Manual Data Entry</p>
        </button>

        {/* Schedule Mode */}
        <button 
          onClick={() => onSelect(ApplicationMode.SCHEDULE)} 
          className="group relative bg-slate-800/50 border border-slate-700 hover:border-[#319890] hover:bg-slate-800 p-8 rounded-[32px] transition-all flex flex-col items-center text-center shadow-lg hover:shadow-[#319890]/20 hover:-translate-y-1"
        >
          <div className="bg-slate-900 group-hover:bg-[#319890] text-[#319890] group-hover:text-white w-16 h-16 rounded-2xl mb-6 flex items-center justify-center transition-all duration-300 border border-slate-700 group-hover:border-[#319890]">
            <svg className="w-8 h-8" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.5" d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" /></svg>
          </div>
          <h3 className="text-lg font-black text-white mb-2 uppercase tracking-wide group-hover:text-[#319890] transition-colors">Defer Session</h3>
          <p className="text-slate-500 text-xs font-mono uppercase tracking-widest group-hover:text-slate-300">Schedule Callback</p>
        </button>
      </div>
      
      <div className="mt-16 flex justify-center">
         <div className="flex items-center gap-2 px-4 py-2 bg-slate-950 rounded-lg border border-slate-800">
             <div className="w-1.5 h-1.5 bg-green-500 rounded-full animate-pulse"></div>
             <span className="text-[9px] text-slate-500 font-mono uppercase tracking-widest">Secure Portal v4.1 Connected</span>
         </div>
      </div>
    </div>
  );
};

export default ModeSelector;