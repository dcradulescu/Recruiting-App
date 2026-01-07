
import React, { useEffect, useState } from 'react';

interface AvatarProps {
  isSpeaking?: boolean;
  isListening?: boolean;
  isTyping?: boolean; // New state for initial busy behavior
  emotion?: 'neutral' | 'happy' | 'listening';
}

const Avatar: React.FC<AvatarProps> = ({ isSpeaking, isListening, isTyping = false, emotion = 'neutral' }) => {
  // Simulate random "typing" head movement
  const [headY, setHeadY] = useState(0);
  
  useEffect(() => {
    if (isTyping) {
      const interval = setInterval(() => {
        setHeadY(Math.random() * 5); // Slight bobbing while typing
      }, 150);
      return () => clearInterval(interval);
    } else {
      setHeadY(0);
    }
  }, [isTyping]);

  return (
    <div className="w-full h-full flex flex-col items-center justify-center relative overflow-hidden bg-gradient-to-br from-blue-50 to-indigo-50/30 rounded-l-[30px]">
      
      {/* Background Decor */}
      <div className="absolute top-0 left-0 w-full h-full overflow-hidden">
        <div className="absolute top-[-10%] left-[-10%] w-[50%] h-[50%] bg-blue-100/40 rounded-full blur-[80px]"></div>
        <div className="absolute bottom-[-10%] right-[-10%] w-[50%] h-[50%] bg-yellow-100/40 rounded-full blur-[80px]"></div>
      </div>

      <div className="relative z-10 flex flex-col items-center">
        {/* Glow Effect for Speaking */}
        {isSpeaking && (
          <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[350px] h-[350px] bg-green-200/30 rounded-full blur-[60px] animate-pulse"></div>
        )}

        <div 
          className="relative transition-all duration-700 ease-out"
          style={{ transform: `translateY(${headY}px)` }}
        >
          {/* Avatar Container */}
          <div className={`relative w-72 h-72 md:w-[450px] md:h-[450px] rounded-full border-[12px] overflow-hidden shadow-2xl transition-all duration-500 ${
            isSpeaking 
              ? 'border-[#a8e6cf] scale-105 shadow-[0_20px_60px_-10px_rgba(168,230,207,0.6)]' 
              : isListening 
                ? 'border-[#ffeb99] scale-100' 
                : 'border-white scale-95'
          }`}>
            <img 
              src="https://www.scvisitingangels.com/images/Presenter2.JPG" 
              alt="Angel" 
              className={`w-full h-full object-cover transition-all duration-200 ${
                isTyping ? 'object-[center_20px]' : 'object-center'
              }`}
              style={{
                // Heavy Lip Sync Simulation via scaling/transform
                transform: isSpeaking ? 'scale(1.08)' : 'scale(1)',
                filter: isTyping ? 'brightness(0.95)' : 'brightness(1.05) contrast(1.1)'
              }}
            />
            
            {/* Lip Sync Overlay Animation (Subtle mouth movement simulation) */}
            {isSpeaking && (
               <div className="absolute bottom-[28%] left-1/2 -translate-x-1/2 w-16 h-8 bg-red-400/10 blur-md animate-ping rounded-[50%]"></div>
            )}
          </div>

          {/* Status Badge */}
          <div className={`absolute -bottom-6 left-1/2 -translate-x-1/2 px-8 py-3 rounded-full text-[10px] font-bold tracking-[0.3em] uppercase border shadow-xl transition-all duration-500 z-20 flex items-center gap-2 whitespace-nowrap ${
            isSpeaking 
              ? 'bg-[#1a5a96] border-[#1a5a96] text-white scale-110' 
              : isListening 
                ? 'bg-[#319890] border-[#319890] text-white' 
                : isTyping
                  ? 'bg-slate-100 border-slate-200 text-slate-500'
                  : 'bg-white border-slate-100 text-slate-400'
          }`}>
            <div className={`w-2 h-2 rounded-full ${
              isSpeaking ? 'bg-green-400 animate-pulse' : isListening ? 'bg-yellow-400' : 'bg-slate-300'
            }`}></div>
            {isSpeaking ? 'Angel Speaking' : isListening ? 'Listening' : isTyping ? 'Angel is Typing...' : 'Idle'}
          </div>
        </div>

        {/* Emotion/Typing Context */}
        <div className="mt-16 text-center h-20">
           {isTyping ? (
             <div className="flex flex-col items-center animate-pulse">
                <p className="text-slate-400 text-sm font-medium tracking-widest uppercase mb-2">Reviewing Application...</p>
                <div className="flex gap-1">
                  <span className="w-1.5 h-1.5 bg-slate-300 rounded-full animate-bounce"></span>
                  <span className="w-1.5 h-1.5 bg-slate-300 rounded-full animate-bounce delay-75"></span>
                  <span className="w-1.5 h-1.5 bg-slate-300 rounded-full animate-bounce delay-150"></span>
                </div>
             </div>
           ) : (
             <div className="animate-in fade-in slide-in-from-bottom-4 duration-700">
               <h3 className="text-2xl font-bold text-[#1a5a96] tracking-tight mb-1">Senior Recruiter</h3>
               <p className="text-[#319890] text-xs font-bold uppercase tracking-[0.3em]">Visiting Angels</p>
             </div>
           )}
        </div>
      </div>
    </div>
  );
};

export default Avatar;
