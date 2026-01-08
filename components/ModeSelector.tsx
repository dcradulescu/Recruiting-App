
import React from 'react';
import { ApplicationMode } from '../types';

interface ModeSelectorProps {
  applicantName: string;
  onSelect: (mode: ApplicationMode) => void;
}

const ModeSelector: React.FC<ModeSelectorProps> = ({ applicantName, onSelect }) => {
  return (
    <div className="w-full max-w-4xl bg-white rounded-[48px] shadow-[0_40px_120px_rgba(26,90,150,0.15)] border border-white p-10 md:p-20 text-center animate-in fade-in zoom-in duration-500">
      <div className="w-20 h-20 bg-[#1a5a96] rounded-[24px] p-4 mx-auto mb-10 shadow-2xl">
        <img src="https://www.scvisitingangels.com/Email/images/Dove80x75-Transp.png" alt="VA" className="w-full h-full object-contain" />
      </div>
      <h2 className="text-4xl md:text-5xl font-black text-[#1a5a96] mb-4 tracking-tight uppercase leading-none">Welcome, {applicantName.split(' ')[0]}</h2>
      <p className="text-slate-500 text-xl mb-16 font-medium">Please select your preferred communication method for today's session.</p>
      
      <div className="grid grid-cols-1 md:grid-cols-2 gap-8 w-full">
        <button 
          onClick={() => onSelect(ApplicationMode.INTERACTIVE)} 
          className="group relative bg-white border border-slate-100 hover:border-[#1a5a96] p-12 rounded-[40px] transition-all flex flex-col items-center text-center shadow-sm hover:shadow-2xl hover:-translate-y-2"
        >
          <div className="bg-slate-50 group-hover:bg-[#1a5a96] text-[#1a5a96] group-hover:text-white w-20 h-20 rounded-3xl mb-8 flex items-center justify-center transition-all duration-500 shadow-inner">
            <svg className="w-10 h-10" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 11a7 7 0 01-7 7m0 0a7 7 0 01-7-7m7 7v4m0 0H8m4 0h4m-4-8a3 3 0 01-3-3V5a3 3 0 116 0v6a3 3 0 01-3 3z" /></svg>
          </div>
          <h3 className="text-2xl font-black text-[#1a5a96] mb-4 uppercase tracking-tight">Interactive</h3>
          <p className="text-slate-500 leading-relaxed font-medium">Speak naturally with Angel. This is the fastest screening method.</p>
          <div className="absolute top-6 right-6 bg-[#ffeb99] text-[#1a5a96] text-[10px] font-black px-4 py-1.5 rounded-full shadow-md">RECOMMENDED</div>
        </button>

        <button 
          onClick={() => onSelect(ApplicationMode.TEXT)} 
          className="group relative bg-white border border-slate-100 hover:border-[#1a5a96] p-12 rounded-[40px] transition-all flex flex-col items-center text-center shadow-sm hover:shadow-2xl hover:-translate-y-2"
        >
          <div className="bg-slate-50 group-hover:bg-[#1a5a96] text-[#1a5a96] group-hover:text-white w-20 h-20 rounded-3xl mb-8 flex items-center justify-center transition-all duration-500 shadow-inner">
            <svg className="w-10 h-10" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M8 10h.01M12 10h.01M16 10h.01M9 16H5a2 2 0 01-2-2V6a2 2 0 012-2h14a2 2 0 012 2v8a2 2 0 01-2 2h-5l-5 5v-5z" /></svg>
          </div>
          <h3 className="text-2xl font-black text-[#1a5a96] mb-4 uppercase tracking-tight">Standard Text</h3>
          <p className="text-slate-500 leading-relaxed font-medium">Traditional keyboard-based chat. Best for public or shared environments.</p>
        </button>
      </div>
      
      <p className="mt-20 text-[10px] text-slate-300 font-black uppercase tracking-[0.6em]">Secure Protocol v4.0.012</p>
    </div>
  );
};

export default ModeSelector;
