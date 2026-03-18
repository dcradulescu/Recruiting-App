import React, { useState, useEffect } from 'react';
import { FileText, CheckCircle, Mic, Video, PhoneOff, VideoIcon, Phone, Sparkles } from 'lucide-react';

interface ApplicationModeSelectorProps {
  onSelectMode: (mode: 'standard' | 'phone' | 'avatar') => void;
}

/**
 * Screen for selecting between interactive conversation or standard form
 */
export const ApplicationModeSelector: React.FC<ApplicationModeSelectorProps> = ({
  onSelectMode
}) => {
  const [videoCallStep, setVideoCallStep] = useState(0);
  const [formStep, setFormStep] = useState(0);

  // Video call animation cycle - runs automatically
  useEffect(() => {
    const interval = setInterval(() => {
      setVideoCallStep((prev) => (prev + 1) % 3); // 0: assistant talks, 1: pause, 2: applicant talks
    }, 2000);
    return () => clearInterval(interval);
  }, []);

  // Form filling animation sequence - runs automatically
  useEffect(() => {
    const interval = setInterval(() => {
      setFormStep((prev) => {
        if (prev < 6) return prev + 1; // 0-4: filling steps, 5: submit click, 6: success
        return 0; // Reset
      });
    }, 800);
    return () => clearInterval(interval);
  }, []);

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-purple-50 to-pink-50 flex items-center justify-center p-6">
      <div className="max-w-6xl w-full space-y-12 animate-in fade-in zoom-in-95 duration-700">
        
        {/* Header */}
        <div className="text-center space-y-4">
          <div className="inline-flex items-center gap-2 px-4 py-2 bg-gradient-to-r from-purple-100 to-blue-100 rounded-full border border-purple-200 mb-4">
            <Sparkles className="w-4 h-4 text-purple-600" />
            <span className="text-sm font-black uppercase tracking-wider text-purple-800">
              Choose Your Experience
            </span>
          </div>
          
          <h1 className="text-4xl md:text-5xl lg:text-6xl font-black bg-gradient-to-r from-va-blue via-pastel-purple to-pastel-peach bg-clip-text text-transparent leading-tight">
            How Would You Like to Apply?
          </h1>
          
          <p className="text-xl text-slate-600 font-medium max-w-2xl mx-auto leading-relaxed">
            Choose the application style that works best for you. Both options take about the same time.
          </p>
        </div>

        {/* Mode Cards */}
        <div className="grid md:grid-cols-3 gap-6">
          
          {/* Standard Form Card */}
          <button
            onClick={() => onSelectMode('standard')}
            className="group relative bg-white rounded-[32px] border-4 border-blue-200 hover:border-blue-400 shadow-xl hover:shadow-2xl transition-all duration-500 hover:scale-105 overflow-hidden"
          >
            {/* Gradient overlay */}
            <div className="absolute inset-0 bg-gradient-to-br from-pink-500/10 to-purple-500/10 opacity-0 group-hover:opacity-100 transition-opacity duration-500" />
            
            <div className="relative p-8 space-y-6">
              
              {/* Badge */}
              <div className="flex items-center justify-between">
                <div className="inline-flex items-center gap-2 px-3 py-1.5 bg-blue-100 rounded-full">
                  <FileText className="w-4 h-4 text-blue-600" />
                  <span className="text-xs font-black uppercase tracking-wider text-blue-800">
                    Standard
                  </span>
                </div>
                <div className="text-2xl">📝</div>
              </div>

              <h3 className="text-2xl md:text-3xl font-black text-slate-900">
                Traditional Form
              </h3>
              
              <p className="text-slate-600 font-medium leading-relaxed">
                Fill out a familiar step-by-step form. Classic and straightforward.
              </p>

              {/* Video preview using same animated interface */}
              <div className="relative h-64 bg-gradient-to-br from-purple-100 via-blue-100 to-pink-100 rounded-2xl overflow-hidden shadow-2xl">
                <div className="absolute inset-0 flex flex-col">
                  <div className="flex items-center justify-between px-3 py-2 bg-pink-200/40 backdrop-blur-sm border-b border-pink-300/30">
                    <div className="flex items-center gap-2">
                      <div className="w-1.5 h-1.5 bg-red-400 rounded-full animate-pulse shadow-lg shadow-red-400/50" />
                      <span className="text-[10px] font-bold text-pink-900/90">Live Application</span>
                    </div>
                  </div>

                  <div className="flex-1 grid grid-cols-2 gap-1.5 p-1.5">
                    <div className="relative rounded-lg overflow-hidden shadow-2xl bg-gradient-to-br from-slate-100 via-blue-50 to-purple-50">
                      <img 
                        src="https://019bbe2e-b1fe-7d03-87da-bfdc19dbb890.mochausercontent.com/professional-recruiter-avatar.png"
                        alt="Recruiter"
                        className="absolute inset-0 w-full h-full object-cover object-center"
                        style={{ filter: 'brightness(1.05) contrast(1.05)' }}
                      />
                      <div className="absolute inset-0 bg-gradient-to-t from-purple-900/15 via-transparent to-blue-900/5" />
                      <div className="absolute bottom-1.5 left-1.5 px-2 py-1 bg-pink-900/60 backdrop-blur-md rounded-md border border-pink-300/30">
                        <span className="text-[9px] font-bold text-white">Sarah - Recruiter</span>
                      </div>
                      <div className="absolute top-1.5 right-1.5">
                        <div className="px-1.5 py-0.5 bg-emerald-400/90 backdrop-blur-sm rounded-full flex items-center gap-1 shadow-lg border border-emerald-300/50">
                          <div className="flex gap-0.5">
                            {[1, 2, 3].map((i) => (
                              <div key={i} className="w-0.5 bg-white rounded-full animate-pulse" style={{ height: '6px', animationDelay: `${i * 100}ms` }} />
                            ))}
                          </div>
                          <span className="text-[8px] font-bold text-white">Speaking</span>
                        </div>
                      </div>
                    </div>

                    <div className="relative rounded-lg overflow-hidden shadow-2xl bg-gradient-to-br from-blue-50 via-teal-50 to-green-50">
                      <img 
                        src="https://019bbe2e-b1fe-7d03-87da-bfdc19dbb890.mochausercontent.com/caregiver-scrubs-avatar.png"
                        alt="You"
                        className="absolute inset-0 w-full h-full object-cover object-center"
                        style={{ filter: 'brightness(1.05) contrast(1.05)' }}
                      />
                      <div className="absolute inset-0 bg-gradient-to-t from-teal-900/15 via-transparent to-blue-900/5" />
                      <div className="absolute bottom-1.5 left-1.5 px-2 py-1 bg-blue-900/60 backdrop-blur-md rounded-md border border-blue-300/30">
                        <span className="text-[9px] font-bold text-white">You</span>
                      </div>
                    </div>
                  </div>

                  <div className="px-3 py-1.5 bg-pink-200/50 backdrop-blur-md border-t border-pink-300/30">
                    <div className="flex items-center justify-center gap-1.5">
                      <div className="p-1 rounded-lg bg-pink-300/50">
                        <Mic className="w-2.5 h-2.5 text-pink-700" />
                      </div>
                      <div className="p-1 rounded-lg bg-purple-300/50">
                        <Video className="w-2.5 h-2.5 text-purple-700" />
                      </div>
                      <div className="p-1 rounded-lg bg-rose-400/70">
                        <PhoneOff className="w-2.5 h-2.5 text-white" />
                      </div>
                    </div>
                  </div>
                </div>

                <div className="absolute bottom-11 left-2 right-2">
                  <div className="bg-gradient-to-r from-pink-400/90 to-purple-400/90 text-white px-2.5 py-1.5 rounded-xl rounded-bl-sm shadow-2xl max-w-[70%] border border-pink-300/30">
                    <p className="text-[10px] font-bold">"Tell me about your experience..."</p>
                  </div>
                </div>
              </div>

              <ul className="space-y-2 text-sm">
                {[
                  'Realistic conversation interface',
                  'Lip-synced avatar assistant',
                  'Most human-like experience'
                ].map((feature, idx) => (
                  <li key={idx} className="flex items-center gap-2 text-slate-600 font-medium">
                    <CheckCircle className="w-4 h-4 text-pink-500 flex-shrink-0" />
                    <span>{feature}</span>
                  </li>
                ))}
              </ul>

              <div className="pt-4">
                <div className="w-full px-6 py-4 bg-gradient-to-r from-pink-600 to-purple-600 text-white rounded-xl font-black uppercase tracking-wider text-sm shadow-lg group-hover:shadow-xl transition-all text-center">
                  Start Interactive Application →
                </div>
              </div>
            </div>
          </button>

          {/* Phone Interview Card */}
          <button
            onClick={() => onSelectMode('phone')}
            className="group relative bg-white rounded-[32px] border-4 border-purple-200 hover:border-purple-400 shadow-xl hover:shadow-2xl transition-all duration-500 hover:scale-105 overflow-hidden"
          >
            {/* Gradient overlay */}
            <div className="absolute inset-0 bg-gradient-to-br from-purple-500/10 to-green-500/10 opacity-0 group-hover:opacity-100 transition-opacity duration-500" />
            
            <div className="relative p-8 space-y-6">
              
              {/* Badge */}
              <div className="flex items-center justify-between">
                <div className="inline-flex items-center gap-2 px-3 py-1.5 bg-purple-100 rounded-full">
                  <Phone className="w-4 h-4 text-purple-600" />
                  <span className="text-xs font-black uppercase tracking-wider text-purple-800">
                    Voice
                  </span>
                </div>
                <div className="text-2xl">📞</div>
              </div>

              <h3 className="text-2xl md:text-3xl font-black text-slate-900">
                Phone Interview
              </h3>
              
              <p className="text-slate-600 font-medium leading-relaxed">
                Talk naturally with our AI recruiter over the phone. Like a real conversation!
              </p>

              {/* Animated Phone Call Preview */}
              <div className="relative h-64 bg-gradient-to-br from-purple-900 via-purple-800 to-indigo-900 rounded-2xl overflow-hidden shadow-2xl flex items-center justify-center">
                
                {/* Phone interface mockup */}
                <div className="relative w-48 h-56 bg-slate-900 rounded-[2.5rem] shadow-2xl border-4 border-slate-800 overflow-hidden">
                  
                  {/* Phone notch */}
                  <div className="absolute top-0 left-1/2 -translate-x-1/2 w-24 h-5 bg-slate-900 rounded-b-2xl z-10" />
                  
                  {/* Phone screen */}
                  <div className="absolute inset-2 bg-gradient-to-br from-purple-50 to-blue-50 rounded-[2rem] overflow-hidden flex flex-col">
                    
                    {/* Call header */}
                    <div className="flex items-center justify-between px-3 py-2 bg-purple-100/50 backdrop-blur-sm">
                      <div className="flex items-center gap-1.5">
                        <div className="w-1.5 h-1.5 bg-green-400 rounded-full animate-pulse shadow-lg shadow-green-400/50" />
                        <span className="text-[9px] font-bold text-purple-900">03:42</span>
                      </div>
                    </div>
                    
                    {/* Call screen content */}
                    <div className="flex-1 flex flex-col items-center justify-center p-3 space-y-3">
                      
                      {/* Recruiter avatar with pulsing ring */}
                      <div className="relative">
                        <div className="absolute inset-0 bg-purple-400 rounded-full animate-ping opacity-20" />
                        <div className="relative w-20 h-20 rounded-full overflow-hidden border-4 border-purple-400 shadow-xl">
                          <img 
                            src="https://019bc9be-70f3-7bdf-8ed9-1705f36f0b6a.mochausercontent.com/angel-recruiter-avatar.png"
                            alt="VA Recruiter"
                            className="w-full h-full object-cover"
                          />
                        </div>
                      </div>
                      
                      {/* Recruiter name */}
                      <div className="text-center">
                        <p className="text-sm font-bold text-purple-900">Sarah - VA Recruiter</p>
                        <p className="text-[10px] text-purple-700">Visiting Angels</p>
                      </div>
                      
                      {/* Audio waveform visualization */}
                      <div className="flex items-center gap-1 h-8">
                        {[3, 6, 4, 8, 5, 7, 4, 6, 3].map((height, i) => (
                          <div
                            key={i}
                            className="w-1 bg-gradient-to-t from-purple-400 to-purple-600 rounded-full"
                            style={{
                              height: `${height * 3}px`,
                              animation: 'audioBar 0.8s ease-in-out infinite',
                              animationDelay: `${i * 100}ms`
                            }}
                          />
                        ))}
                      </div>
                      
                      {/* Conversation transcript preview */}
                      <div className="w-full space-y-1.5 px-2">
                        {videoCallStep === 0 && (
                          <div className="bg-purple-100 rounded-lg p-2 text-[10px] text-purple-900 animate-in slide-in-from-left-2 fade-in">
                            <p className="font-semibold">AI: "Tell me about your experience..."</p>
                          </div>
                        )}
                        {videoCallStep === 2 && (
                          <div className="bg-blue-100 rounded-lg p-2 text-[10px] text-blue-900 animate-in slide-in-from-right-2 fade-in ml-auto max-w-[85%]">
                            <p className="font-semibold">You: "I have 5 years of experience..."</p>
                          </div>
                        )}
                      </div>
                    </div>
                    
                    {/* Bottom controls */}
                    <div className="px-3 py-2 bg-purple-100/50 backdrop-blur-sm">
                      <div className="flex items-center justify-center gap-2">
                        {/* Mute button */}
                        <button className="w-10 h-10 bg-purple-500/90 hover:bg-purple-600 rounded-full flex items-center justify-center shadow-lg transition-all">
                          <Mic className="w-5 h-5 text-white" />
                        </button>
                        
                        {/* Hang up button */}
                        <button className="w-10 h-10 bg-red-500/90 hover:bg-red-600 rounded-full flex items-center justify-center shadow-lg transition-all">
                          <PhoneOff className="w-5 h-5 text-white" />
                        </button>
                        
                        {/* Keypad button */}
                        <button className="w-10 h-10 bg-slate-500/90 hover:bg-slate-600 rounded-full flex items-center justify-center shadow-lg transition-all">
                          <span className="text-white text-lg font-bold">#</span>
                        </button>
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              <ul className="space-y-2 text-sm">
                {[
                  'Natural conversation flow',
                  'AI-powered interview',
                  'Convenient and flexible'
                ].map((feature, idx) => (
                  <li key={idx} className="flex items-center gap-2 text-slate-600 font-medium">
                    <CheckCircle className="w-4 h-4 text-purple-500 flex-shrink-0" />
                    <span>{feature}</span>
                  </li>
                ))}
              </ul>

              <div className="pt-4">
                <div className="w-full px-6 py-4 bg-gradient-to-r from-purple-600 to-indigo-600 text-white rounded-xl font-black uppercase tracking-wider text-sm shadow-lg group-hover:shadow-xl transition-all text-center">
                  Start Phone Interview →
                </div>
              </div>
            </div>
          </button>

          {/* Interactive Video Card - NEW */}
          <button
            onClick={() => onSelectMode('avatar')}
            className="group relative bg-white rounded-[32px] border-4 border-pink-200 hover:border-pink-400 shadow-xl hover:shadow-2xl transition-all duration-500 hover:scale-105 overflow-hidden"
          >
            {/* Gradient overlay */}
            <div className="absolute inset-0 bg-gradient-to-br from-pink-500/10 to-purple-500/10 opacity-0 group-hover:opacity-100 transition-opacity duration-500" />
            
            <div className="relative p-8 space-y-6">
              
              {/* Badge */}
              <div className="flex items-center justify-between">
                <div className="inline-flex items-center gap-2 px-3 py-1.5 bg-gradient-to-r from-pink-100 to-purple-100 rounded-full border border-pink-200">
                  <VideoIcon className="w-4 h-4 text-pink-600" />
                  <span className="text-xs font-black uppercase tracking-wider bg-gradient-to-r from-pink-600 to-purple-600 bg-clip-text text-transparent">
                    NEW!
                  </span>
                </div>
                <div className="text-2xl">🎥</div>
              </div>

              <h3 className="text-2xl md:text-3xl font-black bg-gradient-to-r from-pink-600 to-purple-600 bg-clip-text text-transparent">
                Interactive Video
              </h3>
              
              <p className="text-slate-600 font-medium leading-relaxed">
                Meet with a realistic AI avatar for the most immersive application experience.
              </p>

              {/* Animated Video Call Preview */}
              <div className="relative h-64 bg-gradient-to-br from-pink-100 via-purple-100 to-blue-100 rounded-2xl overflow-hidden shadow-2xl">
                
                {/* Video call interface */}
                <div className="absolute inset-0 flex flex-col">
                  
                  {/* Top bar */}
                  <div className="flex items-center justify-between px-3 py-2 bg-pink-200/40 backdrop-blur-sm border-b border-pink-300/30">
                    <div className="flex items-center gap-2">
                      <div className="w-1.5 h-1.5 bg-rose-400 rounded-full animate-pulse shadow-lg shadow-rose-400/50" />
                      <span className="text-[10px] font-bold text-pink-900/90">Live Video</span>
                    </div>
                    <div className="flex gap-1">
                      <div className="w-5 h-5 bg-white/40 hover:bg-white/60 rounded-md flex items-center justify-center backdrop-blur-sm transition-colors cursor-pointer border border-pink-200/50">
                        <svg className="w-2.5 h-2.5 text-pink-700" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M15.536 8.464a5 5 0 010 7.072m2.828-9.9a9 9 0 010 12.728M5.586 15H4a1 1 0 01-1-1v-4a1 1 0 011-1h1.586l4.707-4.707C10.923 3.663 12 4.109 12 5v14c0 .891-1.077 1.337-1.707.707L5.586 15z" />
                        </svg>
                      </div>
                      <div className="w-5 h-5 bg-white/40 hover:bg-white/60 rounded-md flex items-center justify-center backdrop-blur-sm transition-colors cursor-pointer border border-pink-200/50">
                        <svg className="w-2.5 h-2.5 text-pink-700" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M15 10l4.553-2.276A1 1 0 0121 8.618v6.764a1 1 0 01-1.447.894L15 14M5 18h8a2 2 0 002-2V8a2 2 0 00-2-2H5a2 2 0 00-2 2v8a2 2 0 002 2z" />
                        </svg>
                      </div>
                    </div>
                  </div>

                  {/* Video grid */}
                  <div className="flex-1 grid grid-cols-2 gap-1.5 p-1.5">
                    
                    {/* AI Avatar - Left */}
                    <div className="relative rounded-lg overflow-hidden shadow-2xl group/video bg-gradient-to-br from-slate-100 via-blue-50 to-purple-50">
                      {/* Professional woman avatar */}
                      <img 
                        src="https://019bc9be-70f3-7bdf-8ed9-1705f36f0b6a.mochausercontent.com/angel-recruiter-avatar.png"
                        alt="AI Recruiter"
                        className="absolute inset-0 w-full h-full object-cover object-center"
                        style={{ filter: 'brightness(1.05) contrast(1.05)' }}
                      />
                      
                      {/* Gradient overlay */}
                      <div className="absolute inset-0 bg-gradient-to-t from-pink-900/15 via-transparent to-purple-900/5" />
                      
                      {/* Name tag */}
                      <div className="absolute bottom-1.5 left-1.5 px-2 py-1 bg-pink-900/60 backdrop-blur-md rounded-md border border-pink-300/30 shadow-xl">
                        <span className="text-[9px] font-bold text-white">AI Assistant</span>
                      </div>

                      {/* Speaking indicator */}
                      <div className={`absolute top-1.5 right-1.5 flex gap-1 transition-all duration-300 ${videoCallStep === 0 ? 'opacity-100 scale-100' : 'opacity-0 scale-95'}`}>
                        <div className="px-1.5 py-0.5 bg-emerald-400/90 backdrop-blur-sm rounded-full flex items-center gap-1 shadow-lg border border-emerald-300/50">
                          <div className="flex gap-0.5">
                            {[1, 2, 3].map((i) => (
                              <div
                                key={i}
                                className="w-0.5 bg-white rounded-full shadow-sm"
                                style={{
                                  height: videoCallStep === 0 ? `${5 + (i % 2) * 2}px` : '5px',
                                  animation: videoCallStep === 0 ? 'audioBar 0.6s ease-in-out infinite' : 'none',
                                  animationDelay: `${i * 100}ms`
                                }}
                              />
                            ))}
                          </div>
                          <span className="text-[8px] font-bold text-white">Speaking</span>
                        </div>
                      </div>

                      {/* Mic/Camera indicators */}
                      <div className="absolute top-1.5 left-1.5 flex gap-0.5">
                        <div className="w-4 h-4 bg-pink-900/40 backdrop-blur-sm rounded-full flex items-center justify-center border border-pink-300/30">
                          <Mic className="w-2 h-2 text-white" />
                        </div>
                        <div className="w-4 h-4 bg-pink-900/40 backdrop-blur-sm rounded-full flex items-center justify-center border border-pink-300/30">
                          <Video className="w-2 h-2 text-white" />
                        </div>
                      </div>
                    </div>

                    {/* You - Right */}
                    <div className="relative rounded-lg overflow-hidden shadow-2xl group/video bg-gradient-to-br from-slate-700 to-slate-900">
                      <div className="absolute inset-0 flex items-center justify-center">
                        <div className="text-center">
                          <div className="w-12 h-12 bg-slate-600 rounded-full mx-auto mb-2 flex items-center justify-center">
                            <Video className="w-6 h-6 text-slate-400" />
                          </div>
                          <p className="text-[9px] text-slate-400 font-medium">Your Camera</p>
                        </div>
                      </div>
                      
                      {/* Name tag */}
                      <div className="absolute bottom-1.5 left-1.5 px-2 py-1 bg-slate-800/80 backdrop-blur-md rounded-md border border-slate-600/50 shadow-xl">
                        <span className="text-[9px] font-bold text-white">You</span>
                      </div>

                      {/* Speaking indicator */}
                      <div className={`absolute top-1.5 right-1.5 flex gap-1 transition-all duration-300 ${videoCallStep === 2 ? 'opacity-100 scale-100' : 'opacity-0 scale-95'}`}>
                        <div className="px-1.5 py-0.5 bg-blue-400/90 backdrop-blur-sm rounded-full flex items-center gap-1 shadow-lg border border-blue-300/50">
                          <div className="flex gap-0.5">
                            {[1, 2, 3].map((i) => (
                              <div
                                key={i}
                                className="w-0.5 bg-white rounded-full shadow-sm"
                                style={{
                                  height: videoCallStep === 2 ? `${5 + (i % 2) * 2}px` : '5px',
                                  animation: videoCallStep === 2 ? 'audioBar 0.6s ease-in-out infinite' : 'none',
                                  animationDelay: `${i * 100}ms`
                                }}
                              />
                            ))}
                          </div>
                          <span className="text-[8px] font-bold text-white">Speaking</span>
                        </div>
                      </div>

                      {/* Mic/Camera indicators */}
                      <div className="absolute top-1.5 left-1.5 flex gap-0.5">
                        <div className="w-4 h-4 bg-slate-700/60 backdrop-blur-sm rounded-full flex items-center justify-center border border-slate-500/30">
                          <Mic className="w-2 h-2 text-white" />
                        </div>
                        <div className="w-4 h-4 bg-slate-700/60 backdrop-blur-sm rounded-full flex items-center justify-center border border-slate-500/30">
                          <VideoIcon className="w-2 h-2 text-white" />
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* Bottom control bar */}
                  <div className="px-3 py-1.5 bg-pink-200/50 backdrop-blur-md border-t border-pink-300/30">
                    <div className="flex items-center justify-center gap-1.5">
                      <button className="p-1 rounded-lg hover:bg-white/40 transition-colors cursor-pointer">
                        <div className="w-4 h-4 bg-pink-300/50 rounded-md flex items-center justify-center">
                          <Mic className="w-2.5 h-2.5 text-pink-700" />
                        </div>
                      </button>
                      <button className="p-1 rounded-lg hover:bg-white/40 transition-colors cursor-pointer">
                        <div className="w-4 h-4 bg-purple-300/50 rounded-md flex items-center justify-center">
                          <VideoIcon className="w-2.5 h-2.5 text-purple-700" />
                        </div>
                      </button>
                      <button className="p-1 rounded-lg hover:bg-rose-400/30 transition-colors cursor-pointer">
                        <div className="w-4 h-4 bg-rose-400/70 rounded-md flex items-center justify-center">
                          <PhoneOff className="w-2.5 h-2.5 text-white" />
                        </div>
                      </button>
                    </div>
                  </div>
                </div>

                {/* Chat bubble overlay */}
                <div className="absolute bottom-11 left-2 right-2">
                  {videoCallStep === 0 && (
                    <div className="bg-gradient-to-r from-purple-400/90 to-blue-400/90 text-white px-2.5 py-1.5 rounded-xl rounded-bl-sm shadow-2xl animate-in slide-in-from-left-4 fade-in duration-300 max-w-[70%] border border-purple-300/30">
                      <p className="text-[10px] font-bold">
                        "What's your availability?"
                      </p>
                    </div>
                  )}
                  {videoCallStep === 2 && (
                    <div className="bg-gradient-to-r from-blue-400/90 to-indigo-400/90 text-white px-2.5 py-1.5 rounded-xl rounded-br-sm shadow-2xl animate-in slide-in-from-right-4 fade-in duration-300 max-w-[70%] ml-auto border border-blue-300/30">
                      <p className="text-[10px] font-bold">
                        "I can start right away!"
                      </p>
                    </div>
                  )}
                </div>
              </div>

              {/* Features */}
              <ul className="space-y-2 text-sm">
                {[
                  'Realistic AI avatar interaction',
                  'Natural video conversation',
                  'Most immersive experience'
                ].map((feature, idx) => (
                  <li key={idx} className="flex items-center gap-2 text-slate-600 font-medium">
                    <CheckCircle className="w-4 h-4 text-pink-500 flex-shrink-0" />
                    <span>{feature}</span>
                  </li>
                ))}
              </ul>

              {/* CTA */}
              <div className="pt-4">
                <div className="w-full px-6 py-4 bg-gradient-to-r from-pink-600 to-purple-600 text-white rounded-xl font-black uppercase tracking-wider text-sm shadow-lg group-hover:shadow-xl transition-all text-center">
                  Start Video Interview →
                </div>
              </div>
            </div>
          </button>

          {/* Standard Form Card */}
          <button
            onClick={() => onSelectMode('standard')}
            className="group relative bg-white rounded-[32px] border-4 border-blue-200 hover:border-blue-400 shadow-xl hover:shadow-2xl transition-all duration-500 hover:scale-105 overflow-hidden"
          >
            {/* Gradient overlay */}
            <div className="absolute inset-0 bg-gradient-to-br from-blue-500/10 to-green-500/10 opacity-0 group-hover:opacity-100 transition-opacity duration-500" />
            
            <div className="relative p-8 space-y-6">
              
              {/* Badge */}
              <div className="flex items-center justify-between">
                <div className="inline-flex items-center gap-2 px-3 py-1.5 bg-blue-100 rounded-full">
                  <FileText className="w-4 h-4 text-blue-600" />
                  <span className="text-xs font-black uppercase tracking-wider text-blue-800">
                    Standard
                  </span>
                </div>
                <div className="text-2xl">📝</div>
              </div>

              <h3 className="text-2xl md:text-3xl font-black text-slate-900">
                Traditional Form
              </h3>
              
              <p className="text-slate-600 font-medium leading-relaxed">
                Fill out a familiar step-by-step form. Classic and straightforward.
              </p>

              {/* Animated Form Preview */}
              <div className="relative h-64 bg-gradient-to-br from-blue-50/50 via-purple-50/50 to-pink-50/50 rounded-2xl border-2 border-blue-100 overflow-hidden p-5">
                
                {/* Form fields animation sequence */}
                <div className="space-y-3">
                  
                  {/* Input field 1 - Name */}
                  <div className="space-y-1.5">
                    <div className="w-16 h-2 bg-slate-300 rounded" />
                    <div className={`relative h-10 bg-white border-2 rounded-xl overflow-hidden transition-all duration-300 ${formStep >= 1 ? 'border-blue-400 shadow-md' : 'border-slate-200'}`}>
                      <div className={`absolute inset-0 flex items-center px-3 transition-opacity duration-500 ${formStep >= 1 ? 'opacity-100' : 'opacity-0'}`}>
                        <span className="text-sm text-slate-700 font-medium">
                          {formStep >= 1 ? 'Sarah Johnson' : ''}
                        </span>
                        {formStep === 1 && <span className="animate-blink ml-0.5 text-blue-500">|</span>}
                      </div>
                    </div>
                  </div>

                  {/* Input field 2 - Email */}
                  <div className="space-y-1.5">
                    <div className="w-12 h-2 bg-slate-300 rounded" />
                    <div className={`relative h-10 bg-white border-2 rounded-xl overflow-hidden transition-all duration-300 ${formStep >= 2 ? 'border-blue-400 shadow-md' : 'border-slate-200'}`}>
                      <div className={`absolute inset-0 flex items-center px-3 transition-opacity duration-500 ${formStep >= 2 ? 'opacity-100' : 'opacity-0'}`}>
                        <span className="text-sm text-slate-700 font-medium">
                          {formStep >= 2 ? 'sarah@email.com' : ''}
                        </span>
                        {formStep === 2 && <span className="animate-blink ml-0.5 text-blue-500">|</span>}
                      </div>
                    </div>
                  </div>

                  {/* Checkbox field */}
                  <div className="flex items-center gap-2.5 py-1">
                    <div className={`w-5 h-5 rounded border-2 transition-all duration-300 flex items-center justify-center cursor-pointer ${formStep >= 3 ? 'border-blue-500 bg-blue-500 scale-110' : 'border-slate-300 bg-white'}`}>
                      {formStep >= 3 && (
                        <svg className="w-3.5 h-3.5 text-white animate-in zoom-in duration-200" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="3" d="M5 13l4 4L19 7" />
                        </svg>
                      )}
                    </div>
                    <div className="flex-1 h-2 bg-slate-300 rounded max-w-[140px]" />
                  </div>

                  {/* Radio buttons */}
                  <div className="space-y-2 py-1">
                    {[0, 1].map((idx) => (
                      <div key={idx} className="flex items-center gap-2.5">
                        <div className={`w-5 h-5 rounded-full border-2 transition-all duration-300 flex items-center justify-center ${formStep >= 4 && idx === 0 ? 'border-blue-500' : 'border-slate-300'}`}>
                          {formStep >= 4 && idx === 0 && (
                            <div className="w-2.5 h-2.5 rounded-full bg-blue-500 animate-in zoom-in duration-200" />
                          )}
                        </div>
                        <div className={`h-2 bg-slate-300 rounded ${idx === 0 ? 'w-20' : 'w-16'}`} />
                      </div>
                    ))}
                  </div>

                  {/* Submit button with success animation */}
                  <div className="pt-2 relative">
                    <button 
                      type="button"
                      className={`w-full h-11 rounded-xl flex items-center justify-center font-bold text-sm transition-all duration-500 shadow-lg ${
                        formStep >= 6 
                          ? 'bg-gradient-to-r from-green-400 to-emerald-400 text-white scale-105 shadow-green-400/50' 
                          : formStep === 5
                          ? 'bg-gradient-to-r from-blue-500 to-purple-500 text-white scale-95'
                          : 'bg-gradient-to-r from-blue-500 to-purple-500 text-white hover:shadow-xl'
                      }`}
                    >
                      {formStep >= 6 ? (
                        <span className="opacity-0">Submit Application</span>
                      ) : (
                        <span>Submit Application</span>
                      )}
                    </button>
                    
                    {/* Large green checkmark overlay */}
                    {formStep >= 6 && (
                      <div className="absolute inset-0 flex items-center justify-center animate-in zoom-in duration-500">
                        <div className="w-20 h-20 bg-white rounded-full flex items-center justify-center shadow-2xl">
                          <CheckCircle className="w-16 h-16 text-green-500" fill="currentColor" />
                        </div>
                      </div>
                    )}
                  </div>
                </div>

                {/* Cursor simulation */}
                {formStep < 6 && (
                  <div 
                    className="absolute pointer-events-none transition-all duration-300"
                    style={{
                      top: formStep === 0 ? '45%' : 
                           formStep === 1 ? '20%' :
                           formStep === 2 ? '35%' :
                           formStep === 3 ? '52%' :
                           formStep === 4 ? '68%' : '88%',
                      left: formStep === 3 ? '22px' : formStep === 4 ? '22px' : '50%',
                      transform: formStep === 3 || formStep === 4 ? 'none' : 'translateX(-50%)'
                    }}
                  >
                    <svg className="w-5 h-5 text-slate-700 drop-shadow-lg" fill="currentColor" viewBox="0 0 24 24">
                      <path d="M3 3l7.07 16.97 2.51-7.39 7.39-2.51L3 3z" />
                    </svg>
                  </div>
                )}
              </div>

              {/* Features */}
              <ul className="space-y-2 text-sm">
                {[
                  'Familiar form layout',
                  'See all fields upfront',
                  'Progress at your own pace'
                ].map((feature, idx) => (
                  <li key={idx} className="flex items-center gap-2 text-slate-600 font-medium">
                    <CheckCircle className="w-4 h-4 text-blue-500 flex-shrink-0" />
                    <span>{feature}</span>
                  </li>
                ))}
              </ul>

              {/* CTA */}
              <div className="pt-4">
                <div className="w-full px-6 py-4 bg-gradient-to-r from-blue-600 to-green-600 text-white rounded-xl font-black uppercase tracking-wider text-sm shadow-lg group-hover:shadow-xl transition-all text-center">
                  Fill Out Form →
                </div>
              </div>
            </div>
          </button>
        </div>

        {/* Helper Text */}
        <div className="text-center space-y-2 animate-in fade-in duration-1000 animation-delay-500">
          <p className="text-slate-500 text-sm font-medium">
            💡 Both options save your progress automatically
          </p>
          <p className="text-slate-400 text-xs font-medium">
            You can switch between modes at any time
          </p>
        </div>
      </div>

      <style>{`
        @keyframes audioBar {
          0%, 100% { 
            height: 5px;
            opacity: 0.6;
          }
          50% { 
            height: 9px;
            opacity: 1;
          }
        }
        
        @keyframes blink {
          0%, 100% { opacity: 1; }
          50% { opacity: 0; }
        }
        
        .animate-blink {
          animation: blink 1s infinite;
        }

        .animation-delay-500 {
          animation-delay: 500ms;
        }
      `}</style>
    </div>
  );
};
