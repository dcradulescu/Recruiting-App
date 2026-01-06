
import React from 'react';

interface AvatarProps {
  isSpeaking?: boolean;
  isListening?: boolean;
}

const Avatar: React.FC<AvatarProps> = ({ isSpeaking, isListening }) => {
  return (
    <div className="w-full h-full flex flex-col items-center justify-center bg-[#fdfdfd] text-[#333333] relative overflow-hidden">
      {/* Soft Gradient Overlay */}
      <div className="absolute inset-0 bg-gradient-to-b from-[#1a5a96]/5 to-transparent"></div>
      
      {/* Background Ambience */}
      <div 
        className="absolute inset-0 opacity-[0.03] scale-110"
        style={{
          backgroundImage: 'url("https://images.unsplash.com/photo-1519494026892-80bbd2d6fd0d?auto=format&fit=crop&q=80&w=1200")',
          backgroundSize: 'cover',
          backgroundPosition: 'center',
          filter: 'blur(20px)'
        }}
      ></div>

      <div className="relative z-10 flex flex-col items-center scale-95 md:scale-100 transition-transform duration-700">
        {/* Dynamic State Aura - Pastel Palette */}
        {(isSpeaking || isListening) && (
          <div className={`absolute inset-0 rounded-full blur-[140px] opacity-30 transition-all duration-1000 ${
            isSpeaking ? 'bg-[#ffeb99] scale-150' : 'bg-[#d8b4fe] scale-125'
          }`}></div>
        )}
        
        <div className="relative">
          {/* Main Portrait Frame */}
          <div className={`relative w-64 h-64 md:w-80 md:h-80 rounded-full border-[10px] border-white overflow-hidden shadow-[0_25px_60px_-15px_rgba(0,0,0,0.15)] transition-all duration-700 ${isSpeaking ? 'scale-[1.03] border-[#ffeb99]/40' : 'border-white'}`}>
            <img 
              src="https://www.scvisitingangels.com/images/Presenter2.JPG" 
              alt="Angel" 
              className={`w-full h-full object-cover transition-transform duration-[8000ms] ease-out ${isSpeaking ? 'scale-110 rotate-1' : 'scale-100 rotate-0'}`}
            />
            
            {/* Nametag */}
            <div className="absolute bottom-10 left-1/2 -translate-x-1/2 bg-white/95 backdrop-blur-md px-6 py-4 rounded-[12px] shadow-2xl border border-[#e0e0e0] flex items-center gap-4 min-w-[220px]">
              <div className="w-10 h-10 shrink-0 bg-[#1a5a96] rounded-lg p-2 flex items-center justify-center shadow-inner">
                 <img src="https://www.scvisitingangels.com/Email/images/Dove80x75-Transp.png" alt="VA" className="w-full h-full object-contain" />
              </div>
              <div className="flex flex-col min-w-0 pr-2">
                <span className="text-[14px] font-black text-[#1a5a96] leading-none uppercase tracking-tight truncate">Angel</span>
                <span className="text-[9px] font-bold text-[#319890] uppercase tracking-[0.2em] mt-1.5 whitespace-nowrap">Recruitment AI</span>
              </div>
            </div>
          </div>

          {/* Activity Badge */}
          <div className={`absolute -bottom-6 left-1/2 -translate-x-1/2 px-10 py-3 rounded-full text-[10px] font-bold tracking-[0.3em] uppercase border shadow-xl transition-all duration-500 z-20 ${
            isSpeaking 
              ? 'bg-[#1a5a96] border-[#4C76AE] text-white translate-y-[-5px]' 
              : isListening 
                ? 'bg-[#319890] border-[#a8e6cf] text-white animate-pulse'
                : 'bg-white border-[#e0e0e0] text-[#999999]'
          }`}>
            {isSpeaking ? 'Speaking' : isListening ? 'Listening' : 'Ready'}
          </div>
        </div>
      </div>

      <div className="mt-20 text-center max-w-[320px] relative z-10 px-6">
        <h3 className="text-2xl font-black mb-3 uppercase tracking-tight text-[#1a5a96]">Secure Portal</h3>
        <p className="text-[#666666] text-[15px] font-medium leading-relaxed italic opacity-80 border-t border-[#f0f0f0] pt-4">
          "Finding caregivers who bring heart to every home."
        </p>
      </div>

      {/* NEW PASTEL FLUID WAVE AT BOTTOM */}
      <div className="absolute bottom-0 left-0 right-0 h-40 flex items-center justify-center pointer-events-none overflow-hidden">
        {/* Animated Wave Layers */}
        <div className="absolute w-[200%] h-64 bg-[#1a5a96]/10 rounded-[45%] blur-3xl animate-[spin_30s_linear_infinite] top-10"></div>
        <div className="absolute w-[200%] h-64 bg-[#ffd3b6]/15 rounded-[40%] blur-3xl animate-[spin_25s_linear_infinite_reverse] top-12"></div>
        <div className="absolute w-[200%] h-64 bg-[#d8b4fe]/10 rounded-[42%] blur-3xl animate-[spin_35s_linear_infinite] top-14"></div>
      </div>

      <style dangerouslySetInnerHTML={{ __html: `
        @keyframes spin {
          from { transform: rotate(0deg); }
          to { transform: rotate(360deg); }
        }
      `}} />
    </div>
  );
};

export default Avatar;
