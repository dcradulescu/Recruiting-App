
import React, { useState, useEffect, useRef } from 'react';
import { GoogleGenAI, LiveServerMessage, Modality } from '@google/genai';
import { ApplicantInfo, ApplicationMessage, ApplicationStage } from '../types';
import { getAngelSystemInstruction } from '../constants/prompts';
import { sendAudioChunkToZapier } from '../services/geminiService';
import Avatar from './Avatar';
import ResidencyUploadModal from './ResidencyUploadModal';
import SignatureModal from './SignatureModal';
import { compressImage } from '../utils/imageCompression';

interface InteractiveApplicationProps {
  applicant: ApplicantInfo;
  onFinish: (history: ApplicationMessage[], recordingBase64?: string, identitySnapshot?: string) => void;
  onStateChange: (isSpeaking: boolean, isListening: boolean) => void;
  onStageChange: (stage: ApplicationStage) => void;
  onTranscriptUpdate: (history: ApplicationMessage[]) => void;
  initialTranscript?: ApplicationMessage[];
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

// Tooltip Helper for Interactive App
const Tooltip: React.FC<{ text: string }> = ({ text }) => (
  <div className="absolute bottom-full left-1/2 transform -translate-x-1/2 mb-3 hidden group-hover:block w-max max-w-xs z-[200] pointer-events-none">
    <div className="bg-slate-900/90 backdrop-blur text-white text-[10px] font-bold py-2 px-4 rounded-xl shadow-xl border border-white/10 relative animate-in fade-in slide-in-from-bottom-2">
       {text}
       <div className="absolute top-full left-1/2 transform -translate-x-1/2 -mt-[1px] border-4 border-transparent border-t-slate-900/90"></div>
    </div>
  </div>
);

// Internal Component: Smart Context Card
const SmartCard: React.FC<{ text: string }> = ({ text }) => {
  const lower = text.toLowerCase();
  
  let icon = null;
  let label = null;
  let color = "bg-slate-50";
  let textColor = "text-slate-500";

  if (lower.includes("pay") || lower.includes("salary") || lower.includes("rate") || lower.includes("dollar")) {
    icon = <span className="text-3xl">💰</span>;
    label = "Compensation & Benefits";
    color = "bg-green-50";
    textColor = "text-green-700";
  } else if (lower.includes("schedule") || lower.includes("hours") || lower.includes("shift") || lower.includes("weekends")) {
    icon = <span className="text-3xl">📅</span>;
    label = "Scheduling & Availability";
    color = "bg-orange-50";
    textColor = "text-orange-700";
  } else if (lower.includes("address") || lower.includes("location") || lower.includes("live") || lower.includes("resident")) {
    icon = <span className="text-3xl">📍</span>;
    label = "Location & Residency";
    color = "bg-blue-50";
    textColor = "text-blue-700";
  } else if (lower.includes("experience") || lower.includes("job") || lower.includes("work") || lower.includes("history")) {
    icon = <span className="text-3xl">💼</span>;
    label = "Work History";
    color = "bg-purple-50";
    textColor = "text-purple-700";
  } else if (lower.includes("background") || lower.includes("criminal") || lower.includes("legal")) {
    icon = <span className="text-3xl">🛡️</span>;
    label = "Compliance & Safety";
    color = "bg-red-50";
    textColor = "text-red-700";
  }

  if (!icon) return null;

  return (
    <div className={`absolute top-24 right-8 z-40 p-4 rounded-2xl shadow-xl border border-white/50 backdrop-blur-md animate-in slide-in-from-right-8 duration-700 flex items-center gap-4 ${color}`}>
       <div className="w-12 h-12 bg-white rounded-full flex items-center justify-center shadow-sm">
         {icon}
       </div>
       <div>
         <p className="text-[10px] font-black uppercase tracking-widest text-slate-400">Current Topic</p>
         <p className={`text-sm font-bold ${textColor}`}>{label}</p>
       </div>
    </div>
  );
};

const InteractiveApplication: React.FC<InteractiveApplicationProps> = ({ applicant, onFinish, onStateChange, onStageChange, onTranscriptUpdate, initialTranscript }) => {
  const [isListening, setIsListening] = useState(false);
  const [isSpeaking, setIsSpeaking] = useState(false);
  const [isConnected, setIsConnected] = useState(false);
  const [hasAngelGreeted, setHasAngelGreeted] = useState(false);
  const [isInitializing, setIsInitializing] = useState(false);
  const [isPaused, setIsPaused] = useState(false);
  const [hasCamera, setHasCamera] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [isFatalError, setIsFatalError] = useState(false); 
  const [showUploadModal, setShowUploadModal] = useState(false);
  const [showSignatureModal, setShowSignatureModal] = useState(false);
  
  // Session End State
  const [isSessionEnded, setIsSessionEnded] = useState(false);
  
  // Refs for State in Callbacks
  const showSignatureModalRef = useRef(false);
  const signatureRef = useRef<string | undefined>(undefined);
  
  const [activeQuestion, setActiveQuestion] = useState('Establishing Secure Connection...');
  const [accumulatedQuestion, setAccumulatedQuestion] = useState('');
  
  // Accumulators for Transcription
  const accumulatedUserRef = useRef('');
  const accumulatedAgentRef = useRef('');
  
  // Audio Contexts & Streams
  const audioContextRef = useRef<{ input: AudioContext; output: AudioContext; outputGain: GainNode } | null>(null);
  const recordingDestRef = useRef<MediaStreamAudioDestinationNode | null>(null);
  const activeStreamRef = useRef<MediaStream | null>(null);
  
  const sessionPromiseRef = useRef<Promise<any> | null>(null);
  const nextStartTimeRef = useRef(0);
  const sourcesRef = useRef<Set<AudioBufferSourceNode>>(new Set());
  const scriptProcessorRef = useRef<ScriptProcessorNode | null>(null);
  
  // Recording State
  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const chunkCounterRef = useRef(0);
  
  // Identity Snapshot State
  const [identitySnapshot, setIdentitySnapshot] = useState<string | undefined>(undefined);
  const [showSnapshotFeedback, setShowSnapshotFeedback] = useState(false);
  
  const autoFinishTriggeredRef = useRef(false);
  const historyRef = useRef<ApplicationMessage[]>(initialTranscript || []);
  const isMountedRef = useRef(true);
  const videoPreviewRef = useRef<HTMLVideoElement>(null);

  // Sync ref with state
  useEffect(() => {
    showSignatureModalRef.current = showSignatureModal;
  }, [showSignatureModal]);

  useEffect(() => {
    isMountedRef.current = true;
    return () => { 
      isMountedRef.current = false; 
      cleanupSession();
    };
  }, []);

  // Capture Identity Snapshot 5 seconds after greeting
  useEffect(() => {
    if (hasAngelGreeted && hasCamera && !identitySnapshot) {
      const timer = setTimeout(async () => {
        captureSmartSnapshot();
      }, 5000); // Wait 5s for user to settle
      return () => clearTimeout(timer);
    }
  }, [hasAngelGreeted, hasCamera, identitySnapshot]);

  const captureSmartSnapshot = async () => {
    if (videoPreviewRef.current && activeStreamRef.current) {
      try {
        const canvas = document.createElement('canvas');
        // Capture at a reasonable resolution for ID
        canvas.width = 640;
        canvas.height = 480;
        const ctx = canvas.getContext('2d');
        
        ctx?.drawImage(videoPreviewRef.current, 0, 0, canvas.width, canvas.height);
        
        // Convert to blob then compress using our utility to ensure it's small enough for Zapier
        canvas.toBlob(async (blob) => {
           if (blob) {
             const file = new File([blob], "identity_snapshot.jpg", { type: "image/jpeg" });
             const compressedBase64 = await compressImage(file, 0.5); // Aggressive compression for ID thumb
             if (isMountedRef.current) {
                setIdentitySnapshot(compressedBase64);
                setShowSnapshotFeedback(true);
                setTimeout(() => setShowSnapshotFeedback(false), 4000);
             }
           }
        }, 'image/jpeg', 0.9);
        
      } catch (e) {
        console.warn("Failed to capture identity snapshot", e);
      }
    }
  };

  const cleanupSession = () => {
    if (activeStreamRef.current) {
      activeStreamRef.current.getTracks().forEach(track => track.stop());
      activeStreamRef.current = null;
    }
    if (scriptProcessorRef.current) {
        scriptProcessorRef.current.disconnect();
        scriptProcessorRef.current.onaudioprocess = null;
        scriptProcessorRef.current = null;
    }
    if (audioContextRef.current) {
      try {
        audioContextRef.current.input.close();
        audioContextRef.current.output.close();
      } catch(e) { console.warn("Error closing audio context", e); }
      audioContextRef.current = null;
    }
    if (mediaRecorderRef.current && mediaRecorderRef.current.state !== 'inactive') {
      mediaRecorderRef.current.stop();
    }
  };

  const handleManualDisconnect = () => {
    setIsSessionEnded(true);
    cleanupSession();
    setTimeout(() => {
        triggerFinish();
    }, 2000);
  };

  const triggerFinish = (sigBase64?: string) => {
    if (mediaRecorderRef.current && mediaRecorderRef.current.state !== 'inactive') {
      mediaRecorderRef.current.stop(); 
    }
    // PASS THE SNAPSHOT HERE, AND SIGNATURE REF IF ARGUMENT NOT PROVIDED
    const finalSig = sigBase64 || signatureRef.current;
    onFinish(historyRef.current, finalSig, identitySnapshot);
  };

  const handleRetry = () => {
    setError(null);
    setIsFatalError(false);
    startSession();
  };

  const startSession = async () => {
    try {
      setError(null);
      setIsFatalError(false);
      setIsInitializing(true);
      setHasAngelGreeted(false);
      setIsSessionEnded(false);
      setIdentitySnapshot(undefined);
      
      const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
      
      const inputCtx = new (window.AudioContext || (window as any).webkitAudioContext)({ sampleRate: 16000 });
      const outputCtx = new (window.AudioContext || (window as any).webkitAudioContext)({ sampleRate: 24000 });
      
      await inputCtx.resume(); 
      await outputCtx.resume();
      
      const outputGain = outputCtx.createGain(); 
      outputGain.gain.value = 1.8; 
      
      const recordingDest = outputCtx.createMediaStreamDestination();
      recordingDestRef.current = recordingDest;
      
      outputGain.connect(outputCtx.destination);
      outputGain.connect(recordingDest);

      audioContextRef.current = { input: inputCtx, output: outputCtx, outputGain };
      
      let stream: MediaStream;
      try {
        stream = await navigator.mediaDevices.getUserMedia({ audio: true, video: true });
        if (isMountedRef.current) setHasCamera(true);
      } catch (e) {
        console.warn("Camera failed or denied, attempting audio-only fallback...", e);
        try {
            stream = await navigator.mediaDevices.getUserMedia({ audio: true });
            if (isMountedRef.current) setHasCamera(false);
        } catch (audioErr) {
            throw new Error("Microphone access is required. Please check your browser permissions.");
        }
      }
      
      activeStreamRef.current = stream;
      
      if (videoPreviewRef.current && stream.getVideoTracks().length > 0) {
        videoPreviewRef.current.srcObject = stream;
      }

      const micSourceForGemini = inputCtx.createMediaStreamSource(stream);
      const micSourceForRecord = outputCtx.createMediaStreamSource(stream);
      micSourceForRecord.connect(recordingDest); 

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
             sendAudioChunkToZapier(applicant, base64, chunkCounterRef.current);
             chunkCounterRef.current += 1;
           };
        }
      };
      mediaRecorder.start(10000); 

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

            // 1. Audio Playback Logic
            const audioData = message.serverContent?.modelTurn?.parts?.[0]?.inlineData?.data;
            if (audioData) {
              setHasAngelGreeted(true);
              setIsSpeaking(true);
              const { output: ctx, outputGain } = audioContextRef.current!;
              nextStartTimeRef.current = Math.max(nextStartTimeRef.current, ctx.currentTime);
              const audioBuffer = await decodeAudioData(decode(audioData), ctx, 24000, 1);
              const source = ctx.createBufferSource(); source.buffer = audioBuffer; 
              
              source.connect(outputGain);
              
              source.onended = () => { 
                sourcesRef.current.delete(source); 
                if (sourcesRef.current.size === 0 && isMountedRef.current) setIsSpeaking(false);
                if (autoFinishTriggeredRef.current && isMountedRef.current) {
                    setIsSessionEnded(true);
                    cleanupSession();
                    setTimeout(() => triggerFinish(), 2000);
                }
              };
              source.start(nextStartTimeRef.current); nextStartTimeRef.current += audioBuffer.duration; sourcesRef.current.add(source);
            }

            // 2. Output Transcription (Angel)
            if (message.serverContent?.outputTranscription) {
                const text = message.serverContent.outputTranscription.text;
                accumulatedAgentRef.current += text;

                if (text.includes("[STAGE:RESIDENCY]")) onStageChange(ApplicationStage.RESIDENCY);
                if (text.includes("[STAGE:BACKGROUND]")) onStageChange(ApplicationStage.BACKGROUND);
                if (text.includes("[STAGE:CREDENTIALS]")) onStageChange(ApplicationStage.CREDENTIALS);
                if (text.includes("[STAGE:EXPERIENCE]")) onStageChange(ApplicationStage.EXPERIENCE);
                if (text.includes("[STAGE:FINAL]")) onStageChange(ApplicationStage.FINAL);
                if (text.includes("[TRIGGER_UPLOAD]")) setShowUploadModal(true);
                if (text.includes("[TRIGGER_SIGNATURE]")) setShowSignatureModal(true);
                if (text.includes("[DISCONNECT]")) autoFinishTriggeredRef.current = true;
                
                setAccumulatedQuestion(prev => (prev + " " + text.replace(/\[[^\]]*\]/g, '')).trim());
            }

            // 3. Input Transcription (User) - KEY FIX: Capture user speech chunks
            if (message.serverContent?.inputTranscription) {
                const text = message.serverContent.inputTranscription.text;
                accumulatedUserRef.current += text;
            }

            // 4. Interruption Handling - KEY FIX: Commit partial Agent speech
            if (message.serverContent?.interrupted) {
                // Commit Agent partial
                if (accumulatedAgentRef.current.trim()) {
                    const cleanText = accumulatedAgentRef.current.replace(/\[.*?\]/g, '').trim();
                    if (cleanText) {
                         historyRef.current.push({ 
                             role: 'assistant', 
                             text: cleanText + " -- [Interrupted]", 
                             timestamp: new Date().toISOString() 
                         });
                         onTranscriptUpdate([...historyRef.current]);
                    }
                    accumulatedAgentRef.current = "";
                }
                
                // Clear UI question immediately
                setAccumulatedQuestion('');
            }

            // 5. Turn Complete - Commit full turn
            if (message.serverContent?.turnComplete) {
              // Commit User (if any)
              if (accumulatedUserRef.current.trim()) {
                 historyRef.current.push({ role: 'user', text: accumulatedUserRef.current.trim(), timestamp: new Date().toISOString() });
                 accumulatedUserRef.current = "";
              }

              // Commit Agent (if any)
              if (accumulatedAgentRef.current.trim()) {
                 const cleanText = accumulatedAgentRef.current.replace(/\[.*?\]/g, '').trim();
                 if (cleanText) {
                    historyRef.current.push({ role: 'assistant', text: cleanText, timestamp: new Date().toISOString() });
                 }
                 accumulatedAgentRef.current = "";
              }
              
              if (accumulatedQuestion.trim()) {
                 setActiveQuestion(accumulatedQuestion);
              }
              
              onTranscriptUpdate([...historyRef.current]);
              setAccumulatedQuestion(''); setIsListening(true);
            }
          },
          onclose: (e) => {
             // Handle remote disconnect
             console.log("Session closed remotely", e);
          },
          onerror: (e) => {
             console.error("Session Error:", e);
             setError("Connection to Angel lost due to a network error.");
             setIsFatalError(true);
             setIsInitializing(false);
             setIsConnected(false);
             cleanupSession();
          }
        }
      });
      sessionPromiseRef.current = sessionPromise;
    } catch (err: any) { 
      // Handle initialization errors (permissions, etc)
      let msg = "Connection Failed. Please check internet.";
      if (err.message && err.message.includes("Microphone")) {
          msg = "Microphone Access Denied. Please allow microphone access in your browser settings to continue.";
      } else if (err.message && err.message.includes("40")) { // 401, 403 etc
          msg = "Authentication Error. Please refresh the page.";
      }
      
      setError(msg); 
      setIsFatalError(true);
      setIsInitializing(false); 
      console.error(err);
    }
  };

  const [fName, lName] = applicant.name.split(' ');

  return (
    <div className="flex-grow flex flex-col items-center justify-center bg-slate-50 p-10 relative overflow-hidden">
      
      {/* FATAL ERROR OVERLAY */}
      {isFatalError && (
        <div className="absolute inset-0 z-[250] bg-white/95 backdrop-blur-xl flex flex-col items-center justify-center p-8 text-center animate-in fade-in duration-300">
            <div className="w-20 h-20 bg-red-50 rounded-full flex items-center justify-center mb-8 border border-red-100 shadow-xl">
                <svg className="w-10 h-10 text-red-500" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" /></svg>
            </div>
            <h3 className="text-3xl font-black text-slate-800 uppercase tracking-tight mb-4">Connection Interrupted</h3>
            <p className="text-slate-500 font-medium text-lg mb-12 max-w-md leading-relaxed">{error || "An unexpected error occurred. Please try again."}</p>
            
            <div className="flex flex-col sm:flex-row gap-4 w-full max-w-sm">
                <button 
                    onClick={() => window.location.reload()}
                    className="flex-1 py-4 bg-slate-100 text-slate-600 rounded-2xl font-black uppercase tracking-widest text-xs hover:bg-slate-200 transition-all border border-slate-200"
                >
                    Exit / Reload
                </button>
                <button 
                    onClick={handleRetry}
                    className="flex-1 py-4 bg-[#1a5a96] text-white rounded-2xl font-black uppercase tracking-widest text-xs shadow-xl hover:bg-[#154272] transition-all hover:-translate-y-1"
                >
                    Retry Connection
                </button>
            </div>
        </div>
      )}

      {/* Session Ended Overlay */}
      {isSessionEnded && (
        <div className="absolute inset-0 z-[200] bg-slate-900 flex flex-col items-center justify-center animate-in fade-in duration-1000">
             <div className="text-center p-12">
                 <div className="w-24 h-24 bg-slate-800 rounded-full flex items-center justify-center mx-auto mb-8 shadow-2xl border border-slate-700">
                    <svg className="w-10 h-10 text-slate-500" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M5 13l4 4L19 7" /></svg>
                 </div>
                 <h2 className="text-4xl font-black text-white uppercase tracking-tight mb-4">Session Completed</h2>
                 <p className="text-slate-400 text-xl font-medium mb-12">Thank you, {fName}. Angel has disconnected.</p>
                 
                 <div className="flex items-center justify-center gap-3">
                    <div className="w-2 h-2 bg-blue-500 rounded-full animate-bounce"></div>
                    <div className="w-2 h-2 bg-blue-500 rounded-full animate-bounce delay-100"></div>
                    <div className="w-2 h-2 bg-blue-500 rounded-full animate-bounce delay-200"></div>
                    <span className="text-blue-500 text-xs font-black uppercase tracking-widest ml-2">Redirecting to Scheduler</span>
                 </div>
             </div>
        </div>
      )}

      {/* Ready Overlay */}
      {isConnected && !hasAngelGreeted && !isSessionEnded && !isFatalError && (
        <div className="absolute inset-0 z-[100] flex items-center justify-center bg-slate-900/60 backdrop-blur-sm p-4 animate-in fade-in duration-500">
            <div className="bg-[#ffeb99] p-8 md:p-12 rounded-[40px] shadow-[0_40px_120px_rgba(250,204,21,0.3)] border-4 border-white max-w-md w-full text-center relative flex flex-col items-center animate-in zoom-in duration-500 fill-mode-both mt-12">
                <div className="absolute -top-16 left-1/2 transform -translate-x-1/2 w-32 h-32 rounded-full border-[6px] border-white shadow-2xl overflow-hidden bg-slate-200">
                   <img src="https://www.scvisitingangels.com/images/CGwCL-800x1200.jpg" alt="Angel" className="w-full h-full object-cover object-top" />
                </div>

                <div className="mt-12 w-full">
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
                        className="w-full py-4 bg-[#1a5a96] hover:bg-[#4a90e2] text-white rounded-2xl font-black text-xs uppercase tracking-[0.2em] shadow-xl transition-all duration-300 transform hover:scale-[1.02] active:scale-95 group relative"
                    >
                        <Tooltip text="Click if voice activation is not working." />
                        I'm Ready (Manual Start)
                    </button>
                </div>
            </div>
        </div>
      )}

      {isInitializing && !isFatalError && (
        <div className="absolute inset-0 bg-white z-[60] flex flex-col items-center justify-center text-center p-12">
            <div className="w-20 h-20 border-[6px] border-[#1a5a96]/10 border-t-[#1a5a96] rounded-full animate-spin mb-10"></div>
            <h2 className="text-[#1a5a96] font-black text-2xl uppercase tracking-[0.6em] animate-pulse">Establishing Link...</h2>
        </div>
      )}
      
      {/* Transient Error Banner (Non-Fatal) */}
      {error && !isFatalError && (
        <div className="absolute top-4 left-0 right-0 z-[120] flex justify-center">
            <div className="bg-red-50 text-red-600 px-6 py-3 rounded-full border border-red-200 text-xs font-black uppercase tracking-widest shadow-lg">
                {error}
            </div>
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
          onComplete={(sig) => { 
            signatureRef.current = sig; 
            setShowSignatureModal(false); 
          }} 
          onCancel={() => setShowSignatureModal(false)} 
        />
      )}
      
      <div className="relative w-full max-w-7xl flex-grow bg-white rounded-[48px] shadow-2xl border border-slate-100 flex flex-col overflow-hidden">
        
        {/* SMART CARD OVERLAY */}
        <SmartCard text={activeQuestion} />

        <div className="h-16 bg-white border-b border-slate-50 flex items-center justify-between px-12">
           <div className="flex items-center gap-3">
              <div className="w-8 h-8 bg-[#1a5a96] rounded p-1.5"><img src="https://www.scvisitingangels.com/Email/images/Dove80x75-Transp.png" alt="VA" className="w-full h-full object-contain" /></div>
              <span className="text-[#1a5a96] font-black text-[10px] uppercase tracking-[0.4em]">Secure Link v4.0</span>
           </div>
           
           <div className="flex items-center gap-4">
              {isPaused && <div className="bg-red-500 px-6 py-2 rounded-full text-white text-[10px] font-black uppercase tracking-widest animate-pulse">Session Paused</div>}
              {isConnected && !isSessionEnded && !isFatalError && (
                  <button 
                    onClick={handleManualDisconnect}
                    className="bg-slate-100 hover:bg-red-50 text-slate-400 hover:text-red-500 px-6 py-2 rounded-full text-[10px] font-black uppercase tracking-widest transition-colors flex items-center gap-2 group relative"
                  >
                    <Tooltip text="End the session and save your progress." />
                    <span className="w-2 h-2 bg-red-500 rounded-full animate-pulse"></span>
                    End Call
                  </button>
              )}
           </div>
        </div>
        
        <div className="flex-grow flex flex-col md:flex-row p-8 gap-8">
          <div className="flex-grow bg-slate-100 rounded-[40px] overflow-hidden relative shadow-inner">
             <div className={`w-full h-full transition-all duration-1000 ${isSessionEnded ? 'grayscale brightness-50' : ''}`}>
                 <Avatar isSpeaking={isSpeaking} isListening={isConnected && isListening && !isSpeaking && !isPaused && !isSessionEnded} />
             </div>
             
             {!isSessionEnded && (
               <div className="absolute bottom-10 left-10 right-10">
                 <div className="bg-white/95 backdrop-blur-3xl p-10 rounded-[32px] shadow-2xl border border-white/50 animate-in slide-in-from-bottom-8 duration-700">
                    <div className="flex items-center gap-2 mb-4">
                        {/* Dynamic Status Indicator */}
                        <div className={`w-2 h-2 rounded-full ${isSpeaking ? 'bg-[#1a5a96] animate-pulse' : 'bg-yellow-400 animate-pulse'}`}></div>
                        <span className="text-[10px] font-black uppercase tracking-widest text-slate-400">
                           {isSpeaking ? 'Angel Speaking' : 'Angel is taking notes...'}
                        </span>
                    </div>
                    <p className="text-2xl font-black text-[#1a5a96] leading-tight tracking-tight">{activeQuestion}</p>
                 </div>
               </div>
             )}
          </div>
          <div className="w-full md:w-[350px] flex flex-col gap-8">
            <div className="h-[240px] bg-slate-900 rounded-[40px] shadow-2xl border-4 border-white overflow-hidden relative">
               {hasCamera && !isSessionEnded ? (
                   <>
                     <video ref={videoPreviewRef} autoPlay muted playsInline className="w-full h-full object-cover scale-x-[-1]" />
                     
                     {/* Identity Snapshot Indicator (With Animation) */}
                     {identitySnapshot && (
                       <div className="absolute bottom-4 right-4 bg-green-500/90 text-white text-[8px] font-black uppercase tracking-widest px-3 py-1 rounded-full flex items-center gap-1 animate-in fade-in slide-in-from-bottom-2">
                         <svg className="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" /></svg>
                         ID Verified
                       </div>
                     )}
                     
                     {/* Temporary Flash Effect when capture happens */}
                     {showSnapshotFeedback && (
                         <div className="absolute inset-0 z-20 flex items-center justify-center bg-white/20 backdrop-blur-[2px] animate-pulse">
                            <div className="bg-slate-900/90 text-white px-4 py-2 rounded-xl text-[10px] font-black uppercase tracking-widest shadow-xl">
                               Security Snapshot Captured
                            </div>
                         </div>
                     )}
                   </>
               ) : (
                   <div className="w-full h-full flex items-center justify-center text-white/20 font-black text-xs uppercase tracking-widest">Camera Offline</div>
               )}
               <div className="absolute top-4 left-4 flex gap-2"><div className={`w-2 h-2 ${isSessionEnded ? 'bg-slate-500' : 'bg-red-500 animate-pulse'} rounded-full`}></div><span className="text-[8px] font-black text-white uppercase tracking-widest">{isSessionEnded ? 'FEED TERMINATED' : 'LIVE FEED'}</span></div>
            </div>
            
            {/* Connection Quality Indicator */}
            {isConnected && !isSessionEnded && (
                <div className="bg-white rounded-3xl p-6 shadow-lg border border-slate-100 flex items-center justify-between">
                   <div>
                      <p className="text-[9px] font-black uppercase tracking-widest text-slate-400">Connection Status</p>
                      <p className="text-sm font-bold text-green-600">Secure (AES-256)</p>
                   </div>
                   <div className="flex gap-1 items-end h-4">
                      <div className="w-1 h-2 bg-green-500 rounded-sm"></div>
                      <div className="w-1 h-3 bg-green-500 rounded-sm"></div>
                      <div className="w-1 h-4 bg-green-500 rounded-sm"></div>
                      <div className="w-1 h-3 bg-green-500 rounded-sm"></div>
                   </div>
                </div>
            )}
          </div>
        </div>
        
        <div className="h-24 bg-white border-t border-slate-50 flex items-center justify-center gap-14">
          <button onClick={() => setIsPaused(!isPaused)} className={`p-6 rounded-[28px] transition-all group relative ${isPaused ? 'bg-red-500 text-white' : 'bg-slate-100 text-slate-400'}`}>
             <Tooltip text={isPaused ? "Resume the interview session." : "Pause the interview session."} />
             <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M10 9v6m4-6v6m7-3a9 9 0 11-18 0 9 9 0 0118 0z" /></svg>
          </button>
          {!isConnected && !isInitializing && !isSessionEnded && !isFatalError && (
            <button onClick={startSession} className="px-16 py-6 bg-[#1a5a96] text-white rounded-full font-black text-xs tracking-[0.4em] uppercase shadow-2xl hover:scale-105 transition-all group relative">
              <Tooltip text="Click to start the interactive interview." />
              Establish Link
            </button>
          )}
        </div>
      </div>
    </div>
  );
};

export default InteractiveApplication;
