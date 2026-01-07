
import React, { useState, useEffect, useRef } from 'react';
import { GoogleGenAI, LiveServerMessage, Modality } from '@google/genai';
import { ApplicantInfo, ApplicationMessage } from '../types';
import Avatar from './Avatar';

interface InteractiveApplicationProps {
  applicant: ApplicantInfo;
  onFinish: (history: ApplicationMessage[], recordingBase64?: string) => void;
  onStateChange: (isSpeaking: boolean, isListening: boolean) => void;
}

function decode(base64: string) {
  const binaryString = atob(base64);
  const len = binaryString.length;
  const bytes = new Uint8Array(len);
  for (let i = 0; i < len; i++) {
    bytes[i] = binaryString.charCodeAt(i);
  }
  return bytes;
}

function encode(bytes: Uint8Array) {
  let binary = '';
  const len = bytes.byteLength;
  for (let i = 0; i < len; i++) {
    binary += String.fromCharCode(bytes[i]);
  }
  return btoa(binary);
}

async function decodeAudioData(
  data: Uint8Array,
  ctx: AudioContext,
  sampleRate: number,
  numChannels: number,
): Promise<AudioBuffer> {
  const dataInt16 = new Int16Array(data.buffer, data.byteOffset, data.byteLength / 2);
  const frameCount = dataInt16.length / numChannels;
  const buffer = ctx.createBuffer(numChannels, frameCount, sampleRate);

  for (let channel = 0; channel < numChannels; channel++) {
    const channelData = buffer.getChannelData(channel);
    for (let i = 0; i < frameCount; i++) {
      channelData[i] = dataInt16[i * numChannels + channel] / 32768.0;
    }
  }
  return buffer;
}

const InteractiveApplication: React.FC<InteractiveApplicationProps> = ({ applicant, onFinish, onStateChange }) => {
  // Logic States
  const [isListening, setIsListening] = useState(false);
  const [isSpeaking, setIsSpeaking] = useState(false);
  const [isConnected, setIsConnected] = useState(false);
  const [isInitializing, setIsInitializing] = useState(false);
  const [isThinking, setIsThinking] = useState(false);
  const [hasAngelGreeted, setHasAngelGreeted] = useState(false);
  const [hasCamera, setHasCamera] = useState(false);
  const [error, setError] = useState<string | null>(null);
  
  // UI States
  const [showStartModal, setShowStartModal] = useState(true);
  const [activeQuestion, setActiveQuestion] = useState('Waiting to connect...');
  const [accumulatedQuestion, setAccumulatedQuestion] = useState('');
  
  // Audio Refs
  const audioContextRef = useRef<{ input: AudioContext; output: AudioContext; outputGain: GainNode } | null>(null);
  const sessionPromiseRef = useRef<Promise<any> | null>(null);
  const nextStartTimeRef = useRef(0);
  const sourcesRef = useRef<Set<AudioBufferSourceNode>>(new Set());
  const scriptProcessorRef = useRef<ScriptProcessorNode | null>(null);
  
  // Logic Refs
  const autoFinishTriggeredRef = useRef(false);
  const historyRef = useRef<ApplicationMessage[]>([]);
  const isMountedRef = useRef(true);
  const videoPreviewRef = useRef<HTMLVideoElement>(null);

  // Cleanup
  useEffect(() => {
    isMountedRef.current = true;
    return () => {
      isMountedRef.current = false;
      if (scriptProcessorRef.current) {
        scriptProcessorRef.current.disconnect();
        scriptProcessorRef.current.onaudioprocess = null;
      }
      if (audioContextRef.current) {
        audioContextRef.current.input.close();
        audioContextRef.current.output.close();
      }
    };
  }, []);

  const filterTranscription = (text: string) => {
    if (!text) return '';
    return text.replace(/<[^>]*>|\[[^\]]*\]/gi, '').replace(/\s+/g, ' ').trim();
  };

  const startSession = async () => {
    try {
      setError(null);
      setIsInitializing(true);
      setShowStartModal(false);
      setActiveQuestion("Connecting to Angel...");
      
      const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
      
      const inputCtx = new (window.AudioContext || (window as any).webkitAudioContext)({ sampleRate: 16000 });
      const outputCtx = new (window.AudioContext || (window as any).webkitAudioContext)({ sampleRate: 24000 });
      
      await inputCtx.resume();
      await outputCtx.resume();

      const outputGain = outputCtx.createGain();
      outputGain.gain.value = 1.8; 
      outputGain.connect(outputCtx.destination);
      audioContextRef.current = { input: inputCtx, output: outputCtx, outputGain };

      let stream: MediaStream;
      try {
        stream = await navigator.mediaDevices.getUserMedia({ 
          audio: { echoCancellation: true, noiseSuppression: true, autoGainControl: true }, 
          video: true 
        });
        if (isMountedRef.current) setHasCamera(true);
      } catch (e) {
        stream = await navigator.mediaDevices.getUserMedia({ audio: true });
        if (isMountedRef.current) setHasCamera(false);
      }
      
      if (videoPreviewRef.current && stream.getVideoTracks().length > 0) {
        videoPreviewRef.current.srcObject = stream;
      }

      const sourceNode = inputCtx.createMediaStreamSource(stream);

      const sessionPromise = ai.live.connect({
        model: 'gemini-2.5-flash-native-audio-preview-12-2025',
        config: {
          responseModalities: [Modality.AUDIO],
          inputAudioTranscription: {},
          outputAudioTranscription: {},
          speechConfig: {
            voiceConfig: { prebuiltVoiceConfig: { voiceName: 'Zephyr' } },
          },
          systemInstruction: `You are "Angel," the Application Assistant for Visiting Angels.

          MANDATORY FIRST GREETING:
          Wait until you hear the user speak. Once you hear them, interrupt them and say: "Oh! Hello ${applicant.name.split(' ')[0]}! Sorry, I was just finishing up some notes. It's so nice to meet you. I'm ready to help you with your application. Shall we get started?"

          APPLICATION PROTOCOL:
          1. Sequential Processing: Step through the application blocks provided in your brain. Do not skip.
          2. Wait for Response: STOP after each question.
          3. Data Verification: Verify all required information for the application before proceeding.
          4. FINAL STEP: Output [END_APPLICATION] and the FLAT JSON data block.`,
        },
        callbacks: {
          onopen: () => {
            if (!isMountedRef.current) return;
            setIsConnected(true);
            setIsInitializing(false);
            setIsThinking(false);
            setActiveQuestion("Connection Established. Say 'Hello Angel'.");
            
            const scriptProcessor = inputCtx.createScriptProcessor(4096, 1, 1);
            scriptProcessorRef.current = scriptProcessor;
            scriptProcessor.onaudioprocess = (e) => {
              const inputData = e.inputBuffer.getChannelData(0);
              const int16 = new Int16Array(inputData.length);
              for (let i = 0; i < inputData.length; i++) int16[i] = inputData[i] * 32768;
              sessionPromise.then((session) => {
                session.sendRealtimeInput({ media: { data: encode(new Uint8Array(int16.buffer)), mimeType: 'audio/pcm;rate=16000' } });
              });
            };
            sourceNode.connect(scriptProcessor);
            scriptProcessor.connect(inputCtx.destination);
          },
          onmessage: async (message: LiveServerMessage) => {
            if (!isMountedRef.current) return;
            if (message.serverContent?.modelTurn) setIsThinking(false);
            const audioData = message.serverContent?.modelTurn?.parts?.[0]?.inlineData?.data;
            if (audioData) {
              setHasAngelGreeted(true);
              setIsSpeaking(true);
              const { output: ctx, outputGain } = audioContextRef.current!;
              if (ctx.state === 'suspended') await ctx.resume();

              nextStartTimeRef.current = Math.max(nextStartTimeRef.current, ctx.currentTime);
              const audioBuffer = await decodeAudioData(decode(audioData), ctx, 24000, 1);
              const source = ctx.createBufferSource();
              source.buffer = audioBuffer;
              source.connect(outputGain);
              source.onended = () => {
                sourcesRef.current.delete(source);
                if (sourcesRef.current.size === 0 && isMountedRef.current) setIsSpeaking(false);
              };
              source.start(nextStartTimeRef.current);
              nextStartTimeRef.current += audioBuffer.duration;
              sourcesRef.current.add(source);
            }
            if (message.serverContent?.outputTranscription) {
                const text = filterTranscription(message.serverContent.outputTranscription.text);
                if (text.toLowerCase().includes("[end_application]")) autoFinishTriggeredRef.current = true;
                const cleanText = text.replace("[end_application]", "").trim();
                setAccumulatedQuestion(prev => (prev + " " + cleanText).trim());
            }
            if (message.serverContent?.turnComplete) {
              if (accumulatedQuestion.trim()) {
                 setActiveQuestion(accumulatedQuestion);
                 historyRef.current.push({ role: 'assistant', text: accumulatedQuestion, timestamp: new Date().toISOString() });
              }
              setAccumulatedQuestion('');
              setIsListening(true);
              if (autoFinishTriggeredRef.current) setTimeout(() => onFinish(historyRef.current), 1500);
            }
            if (message.serverContent?.interrupted) {
              sourcesRef.current.forEach(s => { try { s.stop(); } catch(e) {} });
              sourcesRef.current.clear();
              nextStartTimeRef.current = 0;
              setIsSpeaking(false);
              setIsThinking(false);
            }
          },
          onerror: (e) => {
            console.error("Live Session Error:", e);
            if (isMountedRef.current) {
              setError("Connection unstable. Reconnecting...");
              setIsThinking(false);
            }
          }
        }
      });
      sessionPromiseRef.current = sessionPromise;
    } catch (err: any) {
      console.error(err);
      if (isMountedRef.current) {
        setError("Hardware Conflict: Camera/Mic permissions denied.");
        setIsInitializing(false);
      }
    }
  };

  useEffect(() => {
    // "Typing" state logic: Initially true until Angel greets
    const isTyping = !isConnected && !hasAngelGreeted;
    // Pass visual states to Avatar
    // We repurpose props slightly: isTyping handled inside Avatar? Or passed down.
    // Avatar component updated to accept isTyping.
  }, [isConnected, hasAngelGreeted]);

  return (
    <div className="w-full h-full flex flex-col items-center justify-center bg-slate-100 p-4 md:p-8 font-['Inter'] relative">
      
      {/* 1. Main Bezel Container */}
      <div className="relative w-full max-w-7xl h-[85vh] bg-white rounded-[30px] shadow-[0_20px_60px_-15px_rgba(0,0,0,0.3)] border border-white flex flex-col overflow-hidden">
        
        {/* Header/Title Bar Area (Inside Bezel) */}
        <div className="h-16 bg-slate-50 border-b border-slate-100 flex items-center justify-between px-8">
           <div className="flex items-center gap-3">
              <img src="https://www.scvisitingangels.com/Email/images/Dove80x75-Transp.png" alt="VA" className="w-8 h-8 object-contain" />
              <span className="text-[#1a5a96] font-bold text-sm uppercase tracking-widest">Visiting Angels Portal</span>
           </div>
           <div className="flex gap-2">
             <div className="w-3 h-3 rounded-full bg-slate-200"></div>
             <div className="w-3 h-3 rounded-full bg-slate-200"></div>
             <div className="w-3 h-3 rounded-full bg-slate-200"></div>
           </div>
        </div>

        {/* Main Split Content */}
        <div className="flex-grow flex flex-col md:flex-row">
          
          {/* LEFT: Avatar Side (60%) */}
          <div className="w-full md:w-[60%] h-full relative border-r border-slate-100">
             <Avatar 
               isSpeaking={isSpeaking} 
               isListening={isListening} 
               isTyping={!hasAngelGreeted && !isSpeaking} 
             />
          </div>

          {/* RIGHT: Applicant & Questions (40%) */}
          <div className="w-full md:w-[40%] flex flex-col h-full bg-slate-50/50">
            
            {/* Top Quadrant: Video Feed */}
            <div className="h-[45%] p-6 flex justify-center items-center">
              <div className="w-full h-full bg-slate-900 rounded-2xl shadow-lg border-4 border-white overflow-hidden relative group">
                {hasCamera ? (
                  <video ref={videoPreviewRef} autoPlay muted playsInline className="w-full h-full object-cover scale-x-[-1]" />
                ) : (
                  <div className="w-full h-full flex flex-col items-center justify-center bg-slate-800 text-slate-500">
                    <div className="w-16 h-16 bg-slate-700 rounded-full flex items-center justify-center mb-3">
                      <svg className="w-8 h-8" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" /></svg>
                    </div>
                    <span className="text-xs uppercase tracking-widest">No Camera</span>
                  </div>
                )}
                {/* Name Tag */}
                <div className="absolute bottom-4 left-4 bg-black/60 backdrop-blur-sm text-white text-[10px] font-bold px-3 py-1 rounded-full">
                  {applicant.name}
                </div>
              </div>
            </div>

            {/* Bottom Quadrant: Text Questions */}
            <div className="h-[55%] p-6 pt-0 flex flex-col">
              <div className="flex-grow bg-white rounded-2xl shadow-sm border border-slate-100 p-6 relative overflow-hidden">
                <div className="absolute top-0 left-0 w-1 h-full bg-[#319890]"></div>
                <h4 className="text-[#999999] text-[10px] font-bold uppercase tracking-widest mb-4 flex items-center gap-2">
                  <span className="w-2 h-2 bg-[#319890] rounded-full animate-pulse"></span>
                  Current Topic
                </h4>
                <p className="text-[#1a5a96] text-lg font-medium leading-relaxed">
                  {activeQuestion}
                </p>
              </div>
            </div>

          </div>
        </div>

        {/* Bottom Control Bar */}
        <div className="h-20 bg-white border-t border-slate-100 flex items-center justify-center gap-6 md:gap-12 relative z-20 shadow-[0_-10px_40px_rgba(0,0,0,0.03)]">
          
          <button className="flex flex-col items-center gap-1 group">
             <div className={`w-10 h-10 rounded-xl flex items-center justify-center transition-all ${isConnected ? 'bg-slate-100 text-slate-400' : 'bg-red-50 text-red-400 group-hover:bg-red-100'}`}>
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M3 5a2 2 0 012-2h3.28a1 1 0 01.948.684l1.498 4.493a1 1 0 01-.502 1.21l-2.257 1.13a11.042 11.042 0 005.516 5.516l1.13-2.257a1 1 0 011.21-.502l4.493 1.498a1 1 0 01.684.949V19a2 2 0 01-2 2h-1C9.716 21 3 14.284 3 6V5z" /></svg>
             </div>
             <span className="text-[9px] font-bold uppercase tracking-wider text-slate-400">Contact Us</span>
          </button>

          {/* Main Connect Button */}
          <button 
             onClick={!isConnected ? startSession : undefined}
             disabled={isConnected}
             className={`h-14 px-8 rounded-full flex items-center gap-3 shadow-lg transition-all transform hover:scale-105 active:scale-95 border-2 ${
               isConnected 
                 ? 'bg-green-500 border-green-500 shadow-green-200 cursor-default' 
                 : 'bg-transparent border-slate-300 text-slate-400 hover:border-slate-400 cursor-pointer shadow-none'
             }`}
          >
             <div className={`w-3 h-3 rounded-full ${isConnected ? 'bg-white animate-pulse' : 'bg-slate-300'}`}></div>
             <span className={`${isConnected ? 'text-white' : 'text-slate-400'} font-bold text-sm tracking-widest uppercase`}>
               {isConnected ? 'Connected' : 'Connect'}
             </span>
          </button>

          <button className="flex flex-col items-center gap-1 group">
             <div className={`w-10 h-10 rounded-xl flex items-center justify-center transition-all bg-slate-50 text-slate-400 group-hover:bg-slate-100`}>
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M8 7H5a2 2 0 00-2 2v9a2 2 0 002 2h14a2 2 0 002-2V9a2 2 0 00-2-2h-3m-1 4l-3 3m0 0l-3-3m3 3V4" /></svg>
             </div>
             <span className="text-[9px] font-bold uppercase tracking-wider text-slate-400">Save</span>
          </button>

          <button className="flex flex-col items-center gap-1 group">
             <div className={`w-10 h-10 rounded-xl flex items-center justify-center transition-all bg-slate-50 text-slate-400 group-hover:bg-slate-100`}>
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M5 13l4 4L19 7" /></svg>
             </div>
             <span className="text-[9px] font-bold uppercase tracking-wider text-slate-400">Confirm</span>
          </button>

        </div>
        
        {/* Connection Loading Overlay */}
        {isInitializing && (
          <div className="absolute inset-0 z-50 bg-white/80 backdrop-blur-sm flex flex-col items-center justify-center">
             <div className="w-16 h-16 border-4 border-[#1a5a96] border-t-transparent rounded-full animate-spin"></div>
             <p className="mt-4 text-[#1a5a96] font-bold tracking-widest text-xs uppercase">Establishing Secure Line...</p>
          </div>
        )}

      </div>

      {/* 2. Pastel Yellow Welcome Modal (Pop-up) */}
      {showStartModal && !isConnected && (
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 z-[60] animate-in zoom-in duration-300">
           <div className="bg-[#fff9c4] text-slate-800 p-8 rounded-[6px] shadow-2xl max-w-sm text-center border border-[#fff59d] relative">
              <div className="w-24 h-24 rounded-full border-4 border-white shadow-lg mx-auto mb-5 overflow-hidden">
                 <img src="https://www.scvisitingangels.com/images/Presenter2.JPG" alt="Angel Recruiter" className="w-full h-full object-cover" />
              </div>
              <h3 className="font-bold text-lg mb-2 text-slate-700">Ready to begin?</h3>
              <p className="text-sm text-slate-600 mb-6 leading-relaxed">
                 Click the <span className="font-bold">CONNECT</span> button below. Once connected, please say <span className="font-bold italic">"Hello Angel"</span>.
              </p>
              <button 
                onClick={startSession}
                className="w-full bg-blue-600 hover:bg-blue-800 text-white font-bold py-3 rounded-[4px] text-sm uppercase tracking-wider transition-colors shadow-md"
              >
                Connect
              </button>
           </div>
        </div>
      )}
      
    </div>
  );
};

export default InteractiveApplication;
