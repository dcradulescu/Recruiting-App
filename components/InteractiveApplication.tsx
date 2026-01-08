
import React, { useState, useEffect, useRef } from 'react';
import { GoogleGenAI, LiveServerMessage, Modality } from '@google/genai';
import { ApplicantInfo, ApplicationMessage, ApplicationStage } from '../types';
import { getAngelSystemInstruction } from '../constants/prompts';
import { sendAudioChunkToZapier } from '../services/geminiService';
import Avatar from './Avatar';
import ResidencyUploadModal from './ResidencyUploadModal';
import SignatureModal from './SignatureModal';

interface InteractiveApplicationProps {
  applicant: ApplicantInfo;
  onFinish: (history: ApplicationMessage[], recordingBase64?: string) => void;
  onStateChange: (isSpeaking: boolean, isListening: boolean) => void;
  onStageChange: (stage: ApplicationStage) => void;
  onTranscriptUpdate: (history: ApplicationMessage[]) => void;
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

const InteractiveApplication: React.FC<InteractiveApplicationProps> = ({ applicant, onFinish, onStateChange, onStageChange, onTranscriptUpdate }) => {
  const [isListening, setIsListening] = useState(false);
  const [isSpeaking, setIsSpeaking] = useState(false);
  const [isConnected, setIsConnected] = useState(false);
  const [hasAngelGreeted, setHasAngelGreeted] = useState(false);
  const [isInitializing, setIsInitializing] = useState(false);
  const [isPaused, setIsPaused] = useState(false);
  const [hasCamera, setHasCamera] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [showUploadModal, setShowUploadModal] = useState(false);
  const [showSignatureModal, setShowSignatureModal] = useState(false);
  const [activeQuestion, setActiveQuestion] = useState('Establishing Secure Connection...');
  const [accumulatedQuestion, setAccumulatedQuestion] = useState('');
  
  // Audio Contexts
  const audioContextRef = useRef<{ input: AudioContext; output: AudioContext; outputGain: GainNode } | null>(null);
  const recordingDestRef = useRef<MediaStreamAudioDestinationNode | null>(null);
  
  const sessionPromiseRef = useRef<Promise<any> | null>(null);
  const nextStartTimeRef = useRef(0);
  const sourcesRef = useRef<Set<AudioBufferSourceNode>>(new Set());
  const scriptProcessorRef = useRef<ScriptProcessorNode | null>(null);
  
  // Recording State
  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const chunkCounterRef = useRef(0);
  
  const autoFinishTriggeredRef = useRef(false);
  const historyRef = useRef<ApplicationMessage[]>([]);
  const isMountedRef = useRef(true);
  const videoPreviewRef = useRef<HTMLVideoElement>(null);

  useEffect(() => {
    isMountedRef.current = true;
    return () => { isMountedRef.current = false; };
  }, []);

  const triggerFinish = (sigBase64?: string) => {
    if (mediaRecorderRef.current && mediaRecorderRef.current.state !== 'inactive') {
      mediaRecorderRef.current.stop(); // This triggers ondataavailable one last time
    }
    // We pass undefined for recordingBase64 here because we are streaming chunks to Zapier.
    // The final finish logic in parent container doesn't need the huge blob anymore.
    onFinish(historyRef.current, sigBase64);
  };

  const startSession = async () => {
    try {
      setError(null);
      setIsInitializing(true);
      setHasAngelGreeted(false);
      
      const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
      
      // Setup Audio Contexts
      // Input Context: 16kHz for Gemini
      const inputCtx = new (window.AudioContext || (window as any).webkitAudioContext)({ sampleRate: 16000 });
      // Output Context: 24kHz for Playback & Mixing
      const outputCtx = new (window.AudioContext || (window as any).webkitAudioContext)({ sampleRate: 24000 });
      
      await inputCtx.resume(); 
      await outputCtx.resume();
      
      const outputGain = outputCtx.createGain(); 
      outputGain.gain.value = 1.8; 
      
      // Mixing Destination for Recording (Angel + Mic)
      const recordingDest = outputCtx.createMediaStreamDestination();
      recordingDestRef.current = recordingDest;
      
      // Angel Audio path: Gain -> Speakers AND Gain -> RecordingDest
      outputGain.connect(outputCtx.destination);
      outputGain.connect(recordingDest);

      audioContextRef.current = { input: inputCtx, output: outputCtx, outputGain };
      
      // Get Media Stream
      let stream: MediaStream;
      try {
        stream = await navigator.mediaDevices.getUserMedia({ audio: true, video: true });
        if (isMountedRef.current) setHasCamera(true);
      } catch (e) {
        stream = await navigator.mediaDevices.getUserMedia({ audio: true });
        if (isMountedRef.current) setHasCamera(false);
      }
      
      if (videoPreviewRef.current && stream.getVideoTracks().length > 0) {
        videoPreviewRef.current.srcObject = stream;
      }

      // 1. Route Mic to InputCtx for Gemini (Data)
      const micSourceForGemini = inputCtx.createMediaStreamSource(stream);
      
      // 2. Route Mic to OutputCtx for Recording (Mix)
      // We clone the stream to avoid context conflict if browser requires it, 
      // though createsMediaStreamSource usually handles it.
      const micSourceForRecord = outputCtx.createMediaStreamSource(stream);
      micSourceForRecord.connect(recordingDest); // Mix Mic into Recording

      // Start Media Recorder on the Mixed Stream
      // Timeslice 10000ms = 10 seconds per chunk
      const mediaRecorder = new MediaRecorder(recordingDest.stream);
      mediaRecorderRef.current = mediaRecorder;
      chunkCounterRef.current = 1;

      mediaRecorder.ondataavailable = async (event) => {
        if (event.data.size > 0) {
           const blob = event.data;
           const reader = new FileReader();
           reader.readAsDataURL(blob);
           reader.onloadend = () => {
             const base64 = reader.result as string;
             // Send chunk to Zapier
             sendAudioChunkToZapier(applicant, base64, chunkCounterRef.current);
             chunkCounterRef.current += 1;
           };
        }
      };
      mediaRecorder.start(10000); // Trigger dataavailable every 10 seconds

      // Gemini Connection
      const sessionPromise = ai.live.connect({
        model: 'gemini-2.5-flash-native-audio-preview-12-2025',
        config: {
          responseModalities: [Modality.AUDIO],
          inputAudioTranscription: {},
          outputAudioTranscription: {},
          speechConfig: { voiceConfig: { prebuiltVoiceConfig: { voiceName: 'Zephyr' } } },
          systemInstruction: getAngelSystemInstruction(applicant),
        },
        callbacks: {
          onopen: () => {
            if (!isMountedRef.current) return;
            setIsConnected(true); setIsInitializing(false);
            const scriptProcessor = inputCtx.createScriptProcessor(4096, 1, 1);
            scriptProcessorRef.current = scriptProcessor;
            scriptProcessor.onaudioprocess = (e) => {
              if (isPaused) return;
              const inputData = e.inputBuffer.getChannelData(0);
              const int16 = new Int16Array(inputData.length);
              for (let i = 0; i < inputData.length; i++) int16[i] = inputData[i] * 32768;
              sessionPromise.then((session) => {
                session.sendRealtimeInput({ media: { data: encode(new Uint8Array(int16.buffer)), mimeType: 'audio/pcm;rate=16000' } });
              });
            };
            micSourceForGemini.connect(scriptProcessor); 
            scriptProcessor.connect(inputCtx.destination);
          },
          onmessage: async (message: LiveServerMessage) => {
            if (!isMountedRef.current || isPaused) return;
            const audioData = message.serverContent?.modelTurn?.parts?.[0]?.inlineData?.data;
            if (audioData) {
              setHasAngelGreeted(true);
              setIsSpeaking(true);
              const { output: ctx, outputGain } = audioContextRef.current!;
              nextStartTimeRef.current = Math.max(nextStartTimeRef.current, ctx.currentTime);
              const audioBuffer = await decodeAudioData(decode(audioData), ctx, 24000, 1);
              const source = ctx.createBufferSource(); source.buffer = audioBuffer; 
              
              // Connect source to Gain (which goes to speakers AND recorder)
              source.connect(outputGain);
              
              source.onended = () => { sourcesRef.current.delete(source); if (sourcesRef.current.size === 0 && isMountedRef.current) setIsSpeaking(false); };
              source.start(nextStartTimeRef.current); nextStartTimeRef.current += audioBuffer.duration; sourcesRef.current.add(source);
            }
            if (message.serverContent?.outputTranscription) {
                const text = message.serverContent.outputTranscription.text;
                if (text.includes("[STAGE:RESIDENCY]")) onStageChange(ApplicationStage.RESIDENCY);
                if (text.includes("[STAGE:BACKGROUND]")) onStageChange(ApplicationStage.BACKGROUND);
                if (text.includes("[STAGE:CREDENTIALS]")) onStageChange(ApplicationStage.CREDENTIALS);
                if (text.includes("[STAGE:EXPERIENCE]")) onStageChange(ApplicationStage.EXPERIENCE);
                if (text.includes("[STAGE:FINAL]")) onStageChange(ApplicationStage.FINAL);
                if (text.includes("[TRIGGER_UPLOAD]")) setShowUploadModal(true);
                if (text.includes("[TRIGGER_SIGNATURE]")) setShowSignatureModal(true);
                if (text.toLowerCase().includes("[end_application]")) autoFinishTriggeredRef.current = true;
                setAccumulatedQuestion(prev => (prev + " " + text.replace(/\[[^\]]*\]/g, '')).trim());
            }
            if (message.serverContent?.turnComplete) {
              if (accumulatedQuestion.trim()) {
                 setActiveQuestion(accumulatedQuestion);
                 const newMsg: ApplicationMessage = { role: 'assistant', text: accumulatedQuestion, timestamp: new Date().toISOString() };
                 historyRef.current.push(newMsg);
                 onTranscriptUpdate([...historyRef.current]); // Notify parent
              }
              setAccumulatedQuestion(''); setIsListening(true);
              if (autoFinishTriggeredRef.current) setTimeout(() => triggerFinish(), 2000);
            }
          }
        }
      });
      sessionPromiseRef.current = sessionPromise;
    } catch (err) { 
      setError("Permissions Denied."); 
      setIsInitializing(false); 
      console.error(err);
    }
  };

  const [fName, lName] = applicant.name.split(' ');

  return (
    <div className="flex-grow flex flex-col items-center justify-center bg-slate-50 p-10 relative overflow-hidden">
      {/* Ready Overlay - Appears when connected but Angel hasn't spoken yet */}
      {isConnected && !hasAngelGreeted && (
        <div className="absolute inset-0 z-[100] flex items-center justify-center bg-slate-900/60 backdrop-blur-sm p-4 animate-in fade-in duration-500">
            <div className="bg-[#ffeb99] p-8 md:p-12 rounded-[40px] shadow-[0_40px_120px_rgba(250,204,21,0.3)] border-4 border-white max-w-md w-full text-center relative flex flex-col items-center animate-in zoom-in duration-500 fill-mode-both mt-12">
                
                {/* Caregiver Graphic in Circle at Top */}
                <div className="absolute -top-16 left-1/2 transform -translate-x-1/2 w-32 h-32 rounded-full border-[6px] border-white shadow-2xl overflow-hidden bg-slate-200">
                   <img 
                       src="https://www.scvisitingangels.com/images/CGwCL-800x1200.jpg" 
                       alt="Angel" 
                       className="w-full h-full object-cover object-top"
                   />
                </div>

                <div className="mt-12 w-full">
                    {/* Microphone Status Indicator */}
                    <div className="flex items-center justify-center gap-2 mb-4 animate-pulse">
                        <div className="w-2 h-2 rounded-full bg-red-500"></div>
                        <span className="text-[10px] font-black uppercase tracking-widest text-red-500">Microphone Active</span>
                    </div>

                    <h3 className="text-[#333333] font-black text-3xl mb-4 uppercase tracking-tight">Angel is Ready</h3>
                    <p className="text-[#333333] text-lg font-bold leading-relaxed mb-8">
                      Please say <span className="text-[#1a5a96] font-black">"Hello Angel"</span> to begin your session.
                    </p>
                    
                    <button 
                        onClick={() => setHasAngelGreeted(true)}
                        className="w-full py-4 bg-[#1a5a96] hover:bg-[#4a90e2] text-white rounded-2xl font-black text-xs uppercase tracking-[0.2em] shadow-xl transition-all duration-300 transform hover:scale-[1.02] active:scale-95"
                    >
                        I'm Ready (Manual Start)
                    </button>
                </div>
            </div>
        </div>
      )}

      {isInitializing && (
        <div className="absolute inset-0 bg-white z-[60] flex flex-col items-center justify-center text-center p-12">
            <div className="w-20 h-20 border-[6px] border-[#1a5a96]/10 border-t-[#1a5a96] rounded-full animate-spin mb-10"></div>
            <h2 className="text-[#1a5a96] font-black text-2xl uppercase tracking-[0.6em] animate-pulse">Establishing Link...</h2>
        </div>
      )}

      {showUploadModal && (
        <ResidencyUploadModal 
          firstName={fName || applicant.name} lastName={lName || ''} 
          onSuccess={() => setShowUploadModal(false)} 
          onCancel={() => setShowUploadModal(false)} 
        />
      )}
      {showSignatureModal && (
        <SignatureModal 
          firstName={fName || applicant.name} lastName={lName || ''}
          onComplete={(sig) => { setShowSignatureModal(false); triggerFinish(sig); }} 
          onCancel={() => setShowSignatureModal(false)} 
        />
      )}
      
      <div className="relative w-full max-w-7xl flex-grow bg-white rounded-[48px] shadow-2xl border border-slate-100 flex flex-col overflow-hidden">
        <div className="h-16 bg-white border-b border-slate-50 flex items-center justify-between px-12">
           <div className="flex items-center gap-3">
              <div className="w-8 h-8 bg-[#1a5a96] rounded p-1.5"><img src="https://www.scvisitingangels.com/Email/images/Dove80x75-Transp.png" alt="VA" className="w-full h-full object-contain" /></div>
              <span className="text-[#1a5a96] font-black text-[10px] uppercase tracking-[0.4em]">Secure Link v4.0</span>
           </div>
           {isPaused && <div className="bg-red-500 px-6 py-2 rounded-full text-white text-[10px] font-black uppercase tracking-widest animate-pulse">Session Paused</div>}
        </div>
        
        <div className="flex-grow flex flex-col md:flex-row p-8 gap-8">
          <div className="flex-grow bg-slate-100 rounded-[40px] overflow-hidden relative shadow-inner">
             <Avatar isSpeaking={isSpeaking} isListening={isConnected && isListening && !isSpeaking && !isPaused} />
             <div className="absolute bottom-10 left-10 right-10">
               <div className="bg-white/95 backdrop-blur-3xl p-10 rounded-[32px] shadow-2xl border border-white/50 animate-in slide-in-from-bottom-8 duration-700">
                  <div className="flex items-center gap-2 mb-4"><div className="w-2 h-2 bg-[#1a5a96] rounded-full animate-pulse"></div><span className="text-[10px] font-black uppercase tracking-widest text-slate-400">Angel Speaking</span></div>
                  <p className="text-2xl font-black text-[#1a5a96] leading-tight tracking-tight">{activeQuestion}</p>
               </div>
             </div>
          </div>
          <div className="w-full md:w-[350px] flex flex-col gap-8">
            <div className="h-[240px] bg-slate-900 rounded-[40px] shadow-2xl border-4 border-white overflow-hidden relative">
               {hasCamera ? <video ref={videoPreviewRef} autoPlay muted playsInline className="w-full h-full object-cover scale-x-[-1]" /> : <div className="w-full h-full flex items-center justify-center text-white/20 font-black text-xs uppercase tracking-widest">Camera Offline</div>}
               <div className="absolute top-4 left-4 flex gap-2"><div className="w-2 h-2 bg-red-500 rounded-full animate-pulse"></div><span className="text-[8px] font-black text-white uppercase tracking-widest">Live Feed</span></div>
            </div>
          </div>
        </div>
        
        <div className="h-24 bg-white border-t border-slate-50 flex items-center justify-center gap-14">
          <button onClick={() => setIsPaused(!isPaused)} className={`p-6 rounded-[28px] transition-all ${isPaused ? 'bg-red-500 text-white' : 'bg-slate-100 text-slate-400'}`}>
             <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M10 9v6m4-6v6m7-3a9 9 0 11-18 0 9 9 0 0118 0z" /></svg>
          </button>
          {!isConnected && !isInitializing && (
            <button onClick={startSession} className="px-16 py-6 bg-[#1a5a96] text-white rounded-full font-black text-xs tracking-[0.4em] uppercase shadow-2xl hover:scale-105 transition-all">
              Establish Link
            </button>
          )}
        </div>
      </div>
    </div>
  );
};

export default InteractiveApplication;
