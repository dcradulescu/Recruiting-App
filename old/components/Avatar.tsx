
import React from 'react';

interface AvatarProps {
  isSpeaking?: boolean;
  isListening?: boolean;
  isTyping?: boolean;
}

const Avatar: React.FC<AvatarProps> = ({ isSpeaking, isListening, isTyping }) => {
  return (
    <div className="w-full h-full relative overflow-hidden bg-slate-900 flex items-center justify-center">
      {/* Blurred Office Background Effect */}
      <div 
        className="absolute inset-0 opacity-40 bg-cover bg-center blur-md"
        style={{ backgroundImage: 'url("https://www.scvisitingangels.com/images/CGwCL-800x1200.jpg")' }}
      ></div>
      <div className="absolute inset-0 bg-slate-900/40"></div>

      <div className="relative z-10 w-full h-full flex items-center justify-center p-12">
        <div className={`relative aspect-[4/3] w-full max-w-4xl rounded-[32px] overflow-hidden shadow-2xl transition-all duration-700 ${isSpeaking ? 'scale-[1.02] ring-8 ring-[#1a5a96]/30' : 'scale-100 ring-0'}`}>
          <img 
            src="https://www.scvisitingangels.com/images/CGwCL-800x1200.jpg" 
            alt="Angel" 
            className="w-full h-full object-cover object-top"
          />
          
          {/* Status Overlay */}
          <div className="absolute top-6 left-6 flex items-center gap-3">
             <div className={`px-4 py-2 rounded-full backdrop-blur-md border flex items-center gap-2 transition-all ${
               isSpeaking 
                 ? 'bg-[#1a5a96]/80 border-[#1a5a96]/50 text-white' 
                 : isListening 
                   ? 'bg-[#319890]/80 border-[#319890]/50 text-white' 
                   : 'bg-black/40 border-white/20 text-white/70'
             }`}>
                <div className={`w-2 h-2 rounded-full ${isSpeaking ? 'bg-green-400 animate-pulse' : isListening ? 'bg-yellow-400' : 'bg-white/50'}`}></div>
                <span className="text-[10px] font-black uppercase tracking-[0.2em]">
                  {isSpeaking ? 'Angel Speaking' : isListening ? 'Angel Listening' : 'Angel Standby'}
                </span>
             </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Avatar;
