
import React from 'react';
import { ApplicationMode } from '../types';

interface ModeSelectorProps {
  applicantName: string;
  onSelect: (mode: ApplicationMode) => void;
  isReturning?: boolean;
}

const ModeSelector: React.FC<ModeSelectorProps> = ({ applicantName, onSelect, isReturning = false }) => {
  return (
    <div className="w-full max-w-6xl bg-white rounded-[48px] shadow-[0_40px_120px_rgba(26,90,150,0.15)] border border-white p-10 md:p-16 text-center animate-in fade-in zoom-in duration-500">
      <div className="w-20 h-20 bg-[#1a5a96] rounded-[24px] p-4 mx-auto mb-10 shadow-2xl">
        <img src="https://www.scvisitingangels.com/Email/images/Dove80x75-Transp.png" alt="VA" className="w-full h-full object-contain" />
      </div>
      
      {isReturning ? (
        <>
           <div className="inline-block px-4 py-2 bg-green-100 text-green-700 rounded-full text-[10px] font-black uppercase tracking-widest mb-6 border border-green-200">
             Welcome Back
           </div>
           <h2 className="text-4xl md:text-5xl font-black text-[#1a5a96] mb-4 tracking-tight uppercase leading-none">Hello, {applicantName.split(' ')[0]}</h2>
           <p className="text-slate-500 text-xl mb-12 font-medium">Angel is ready to conduct your interview now. Please select a format to begin.</p>
        </>
      ) : (
        <>
           <h2 className="text-4xl md:text-5xl font-black text-[#1a5a96] mb-4 tracking-tight uppercase leading-none">Welcome, {applicantName.split(' ')[0]}</h2>
           <p className="text-slate-500 text-xl mb-12 font-medium">Angel is ready to interview you now. Or, you can schedule a time to return later.</p>
        </>
      )}
      
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 w-full">
        {/* Interactive Mode (Best) */}
        <button 
          onClick={() => onSelect(ApplicationMode.INTERACTIVE)} 
          className="group relative bg-white border-2 border-slate-50 hover:border-[#1a5a96] p-8 rounded-[40px] transition-all flex flex-col items-center text-center shadow-sm hover:shadow-2xl hover:-translate-y-2 overflow-hidden"
        >
          <div className="absolute top-0 right-0 bg-[#ffeb99] text-[#1a5a96] text-[9px] font-black px-4 py-2 rounded-bl-2xl uppercase tracking-widest z-10">Best</div>
          <div className="bg-slate-50 group-hover:bg-[#1a5a96] text-[#1a5a96] group-hover:text-white w-16 h-16 rounded-3xl mb-6 flex items-center justify-center transition-all duration-500 shadow-inner">
            <svg className="w-8 h-8" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 11a7 7 0 01-7 7m0 0a7 7 0 01-7-7m7 7v4m0 0H8m4 0h4m-4-8a3 3 0 01-3-3V5a3 3 0 116 0v6a3 3 0 01-3 3z" /></svg>
          </div>
          <h3 className="text-lg font-black text-[#1a5a96] mb-2 uppercase tracking-tight">Interview Now</h3>
          <p className="text-slate-400 text-sm leading-relaxed font-bold">Talk to Angel (Voice/Video)</p>
        </button>

        {/* Text Mode (Standard) */}
        <button 
          onClick={() => onSelect(ApplicationMode.TEXT)} 
          className="group relative bg-white border-2 border-slate-50 hover:border-slate-300 p-8 rounded-[40px] transition-all flex flex-col items-center text-center shadow-sm hover:shadow-2xl hover:-translate-y-2"
        >
          <div className="bg-slate-50 group-hover:bg-slate-800 text-slate-400 group-hover:text-white w-16 h-16 rounded-3xl mb-6 flex items-center justify-center transition-all duration-500 shadow-inner">
            <svg className="w-8 h-8" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M8 10h.01M12 10h.01M16 10h.01M9 16H5a2 2 0 01-2-2V6a2 2 0 012-2h14a2 2 0 012 2v8a2 2 0 01-2 2h-5l-5 5v-5z" /></svg>
          </div>
          <h3 className="text-lg font-black text-slate-700 mb-2 uppercase tracking-tight">Chat Only</h3>
          <p className="text-slate-400 text-sm leading-relaxed font-bold">Type your answers</p>
        </button>

        {/* Schedule Mode (New Portal Flow) */}
        <button 
          onClick={() => onSelect(ApplicationMode.SCHEDULE)} 
          className="group relative bg-white border-2 border-slate-50 hover:border-[#319890] p-8 rounded-[40px] transition-all flex flex-col items-center text-center shadow-sm hover:shadow-2xl hover:-translate-y-2"
        >
          <div className="bg-slate-50 group-hover:bg-[#319890] text-[#319890] group-hover:text-white w-16 h-16 rounded-3xl mb-6 flex items-center justify-center transition-all duration-500 shadow-inner">
            <svg className="w-8 h-8" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" /></svg>
          </div>
          <h3 className="text-lg font-black text-[#319890] mb-2 uppercase tracking-tight">Schedule Later</h3>
          <p className="text-slate-400 text-sm leading-relaxed font-bold">Book a time to return</p>
        </button>
      </div>
      
      <p className="mt-16 text-[10px] text-slate-300 font-black uppercase tracking-[0.6em]">Secure Portal v4.1</p>
    </div>
  );
};

export default ModeSelector;
