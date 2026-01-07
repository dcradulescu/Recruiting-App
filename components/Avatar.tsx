
import React from 'react';

interface AvatarProps {
  isSpeaking?: boolean;
  isListening?: boolean;
}

const Avatar: React.FC<AvatarProps> = ({ isSpeaking, isListening }) => {
  return (
    <div className="w-full h-full flex flex-col items-center justify-center bg-[#ffffff] text-[#333333] relative overflow-hidden">
      <div className="absolute inset-0 bg-[#f8fafc]"></div>
      <div className="relative z-10 flex flex-col items-center">
        {isSpeaking && <div className="absolute inset-0 rounded-full bg-[#ffeb99]/20 blur-[120px] scale-150 transition-all duration-1000"></div>}
        <div className="relative">
          <div className={`relative w-80 h-80 md:w-[420px] md:h-[420px] rounded-full border-[16px] border-white overflow-hidden shadow-[0_40px_100px_-20px_rgba(0,0,0,0.15)] transition-all duration-1000 ${isSpeaking ? 'scale-[1.02] border-[#ffeb99]/40' : 'border-white'}`}>
            <img src="https://www.scvisitingangels.com/images/Presenter2.JPG" alt="Angel" className={`w-full h-full object-cover transition-transform duration-[15000ms] ease-out ${isSpeaking ? 'scale-105' : 'scale-100'}`} />
            <div className="absolute bottom-16 left-1/2 -translate-x-1/2 bg-white/95 backdrop-blur-3xl px-10 py-6 rounded-[24px] shadow-3xl border border-slate-100 flex items-center gap-6 min-w-[280px]">
              <div className="w-14 h-14 shrink-0 bg-[#1a5a96] rounded-[14px] p-3 flex items-center justify-center shadow-lg"><img src="https://www.scvisitingangels.com/Email/images/Dove80x75-Transp.png" alt="VA" className="w-full h-full object-contain" /></div>
              <div className="flex flex-col"><span className="text-[18px] font-black text-[#1a5a96] leading-none uppercase tracking-tight">Angel</span><span className="text-[11px] font-black text-[#319890] uppercase tracking-[0.4em] mt-3 whitespace-nowrap">Senior Recruiter</span></div>
            </div>
          </div>
          <div className={`absolute -bottom-10 left-1/2 -translate-x-1/2 px-14 py-5 rounded-[20px] text-[12px] font-black tracking-[0.5em] uppercase border shadow-2xl transition-all duration-700 z-20 ${isSpeaking ? 'bg-[#1a5a96] border-[#4C76AE] text-white' : isListening ? 'bg-[#319890] border-[#a8e6cf] text-white animate-pulse' : 'bg-white border-[#e0e0e0] text-[#999999]'}`}>{isSpeaking ? 'Transmitting' : isListening ? 'Listening' : 'Ready'}</div>
        </div>
      </div>
      <div className="mt-28 text-center max-w-[420px] relative z-10 px-8">
        <h3 className="text-4xl font-black mb-5 uppercase tracking-tight text-[#1a5a96]">Application Portal</h3>
        <p className="text-[#666666] text-xl font-medium leading-relaxed italic opacity-80 border-t border-slate-100 pt-8">"Expertly matching caregivers with the seniors they serve."</p>
      </div>
    </div>
  );
};

export default Avatar;
