import React, { useState, useEffect, useRef } from 'react';
import { GoogleGenAI, LiveServerMessage, Modality } from '@google/genai';
import { ApplicantInfo, ApplicationMessage } from '../types';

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
  const [isListening, setIsListening] = useState(false);
  const [isSpeaking, setIsSpeaking] = useState(false);
  const [isConnected, setIsConnected] = useState(false);
  const [isInitializing, setIsInitializing] = useState(false);
  const [isThinking, setIsThinking] = useState(false);
  const [hasAngelGreeted, setHasAngelGreeted] = useState(false);
  const [hasCamera, setHasCamera] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [amplitude, setAmplitude] = useState(0.1);
  
  const [activeQuestion, setActiveQuestion] = useState('');
  const [accumulatedQuestion, setAccumulatedQuestion] = useState('');
  
  // Audio Refs
  const audioContextRef = useRef<{ input: AudioContext; output: AudioContext; outputGain: GainNode } | null>(null);
  const sessionPromiseRef = useRef<Promise<any> | null>(null);
  const nextStartTimeRef = useRef(0);
  const sourcesRef = useRef<Set<AudioBufferSourceNode>>(new Set());
  const inputAnalyserRef = useRef<AnalyserNode | null>(null);
  const outputAnalyserRef = useRef<AnalyserNode | null>(null);
  const scriptProcessorRef = useRef<ScriptProcessorNode | null>(null);
  
  // Logic Refs
  const autoFinishTriggeredRef = useRef(false);
  const historyRef = useRef<ApplicationMessage[]>([]);
  const thinkingIntervalRef = useRef<number | null>(null);
  const isMountedRef = useRef(true);
  
  const videoPreviewRef = useRef<HTMLVideoElement>(null);

  // Cleanup on unmount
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
      if (thinkingIntervalRef.current) {
        clearInterval(thinkingIntervalRef.current);
      }
    };
  }, []);

  const filterTranscription = (text: string) => {
    if (!text) return '';
    return text.replace(/<[^>]*>|\[[^\]]*\]/gi, '').replace(/\s+/g, ' ').trim();
  };

  const playPulse = () => {
    if (!audioContextRef.current || !isMountedRef.current) return;
    const ctx = audioContextRef.current.output;
    if (ctx.state === 'suspended') return;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(150, ctx.currentTime);
    gain.gain.setValueAtTime(0, ctx.currentTime);
    gain.gain.linearRampToValueAtTime(0.015, ctx.currentTime + 0.1);
    gain.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + 1.2);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start();
    osc.stop(ctx.currentTime + 1.5);
  };

  useEffect(() => {
    if (isThinking && !thinkingIntervalRef.current) {
      playPulse(); 
      thinkingIntervalRef.current = window.setInterval(playPulse, 2500);
    } else if (!isThinking && thinkingIntervalRef.current) {
      window.clearInterval(thinkingIntervalRef.current);
      thinkingIntervalRef.current = null;
    }
  }, [isThinking]);

  const startSession = async () => {
    try {
      setError(null);
      setIsInitializing(true);
      setIsThinking(true);
      
      const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
      
      // Initialize Audio Contexts only after user interaction
      const inputCtx = new (window.AudioContext || (window as any).webkitAudioContext)({ sampleRate: 16000 });
      const outputCtx = new (window.AudioContext || (window as any).webkitAudioContext)({ sampleRate: 24000 });
      
      // Ensure contexts are running (vital for autoplay policies)
      await inputCtx.resume();
      await outputCtx.resume();

      const outputGain = outputCtx.createGain();
      outputGain.gain.value = 1.8; 
      const outAnalyser = outputCtx.createAnalyser();
      outAnalyser.fftSize = 64;
      outputAnalyserRef.current = outAnalyser;
      outputGain.connect(outAnalyser);
      outAnalyser.connect(outputCtx.destination);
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
      const inAnalyser = inputCtx.createAnalyser();
      inAnalyser.fftSize = 64; 
      inputAnalyserRef.current = inAnalyser;
      sourceNode.connect(inAnalyser);

      const updateVisualizer = () => {
        if (!isMountedRef.current) return;
        let currentMax = 0.05;
        if (inputAnalyserRef.current) {
          const dataArray = new Uint8Array(inputAnalyserRef.current.frequencyBinCount);
          inputAnalyserRef.current.getByteFrequencyData(dataArray);
          const avg = dataArray.reduce((a, b) => a + b, 0) / dataArray.length;
          currentMax = Math.max(currentMax, avg / 120);
        }
        if (outputAnalyserRef.current) {
          const dataArray = new Uint8Array(outputAnalyserRef.current.frequencyBinCount);
          outputAnalyserRef.current.getByteFrequencyData(dataArray);
          const avg = dataArray.reduce((a, b) => a + b, 0) / dataArray.length;
          currentMax = Math.max(currentMax, avg / 90);
        }
        setAmplitude(prev => prev * 0.8 + currentMax * 0.2); 
        requestAnimationFrame(updateVisualizer);
      };
      updateVisualizer();

      const sessionPromise = ai.live.connect({
        model: 'gemini-2.5-flash-native-audio-preview-12-2025',
        config: {
          responseModalities: [Modality.AUDIO],
          inputAudioTranscription: {},
          outputAudioTranscription: {},
          speechConfig: {
            voiceConfig: { prebuiltVoiceConfig: { voiceName: 'Zephyr' } },
          },
          systemInstruction: `You are "Angel," the Application Assistant for Visiting Angels in Greenville, SC.

          MANDATORY FIRST GREETING:
          Immediately upon start, say exactly: "Hello ${applicant.name.split(' ')[0]}! It’s so nice to meet you. Thank you so much for allowing me to help you complete your online application. The application is filled out by our just talking together. I’ll ask you a few questions and then complete the application for you. If that works for you, are you ready to get started?"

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
              
              // Ensure audio context is ready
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
              setActiveQuestion(accumulatedQuestion);
              // Save to history
              if (accumulatedQuestion) {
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
        setIsThinking(false);
      }
    }
  };

  useEffect(() => {
    onStateChange(isSpeaking, isConnected && isListening && !isSpeaking);
  }, [isSpeaking, isConnected, isListening, onStateChange]);

  useEffect(() => {
    if (isConnected && isListening && !isSpeaking && !isThinking) {
      const timer = setTimeout(() => {
        if(isMountedRef.current) setIsThinking(true);
      }, 800);
      return () => clearTimeout(timer);
    }
  }, [isConnected, isListening, isSpeaking, isThinking]);

  if (!isConnected && !isInitializing) {
    return (
      <div className="flex-grow flex flex-col items-center justify-center p-8 bg-white">
        <div className="bg-white p-16 rounded-[48px] shadow-[0_40px_120px_rgba(26,90,150,0.12)] max-w-lg text-center border border-slate-50">
          <div className="w-24 h-24 bg-[#1a5a96] rounded-[32px] flex items-center justify-center mx-auto mb-12 shadow-2xl">
            <img src="https://www.scvisitingangels.com/Email/images/Dove80x75-Transp.png" alt="VA" className="w-12 h-12 object-contain" />
          </div>
          <h3 className="text-3xl font-black text-[#1a5a96] mb-6 uppercase tracking-tight">Application Portal</h3>
          <p className="text-[#666666] mb-12 text-lg leading-relaxed">
            Angel is standing by to help you complete your official application. Please ensure you are in a quiet room.
          </p>
          <button onClick={startSession} className="w-full bg-[#1a5a96] text-white font-black py-8 rounded-[20px] uppercase tracking-[0.4em] text-xs transition-all shadow-[0_20px_50px_rgba(26,90,150,0.3)] hover:bg-[#154272] hover:scale-[1.02] active:scale-95">
             Start Application
          </button>
          {error && <p className="mt-8 text-red-600 text-[11px] font-black uppercase tracking-widest bg-red-50 p-4 rounded-xl border border-red-100">{error}</p>}
        </div>
      </div>
    );
  }

  return (
    <div className="flex-grow flex flex-col h-full bg-[#ffffff] relative overflow-hidden">
      {isInitializing && (
        <div className="absolute inset-0 bg-white z-[60] flex flex-col items-center justify-center text-center p-12">
            <div className="w-20 h-20 border-[6px] border-[#1a5a96]/10 border-t-[#1a5a96] rounded-full animate-spin mb-10"></div>
            <h2 className="text-[#1a5a96] font-black text-2xl uppercase tracking-[0.6em] animate-pulse">Establishing Link...</h2>
        </div>
      )}

      {isConnected && !hasAngelGreeted && !isSpeaking && (
        <div className="absolute inset-0 z-[50] flex items-center justify-center bg-white/70 backdrop-blur-[20px] p-8">
            <div className="bg-white p-16 rounded-[56px] shadow-[0_60px_150px_rgba(0,0,0,0.15)] border border-[#e0e0e0] max-w-md text-center animate-in zoom-in duration-700">
                <div className="w-24 h-24 bg-red-600 rounded-full mx-auto mb-12 flex items-center justify-center animate-pulse shadow-[0_0_50px_rgba(220,38,38,0.4)]">
                   <div className="w-8 h-8 bg-white rounded-full"></div>
                </div>
                <h3 className="text-[#1a5a96] font-black text-3xl mb-4 uppercase tracking-tight">Angel is Ready</h3>
                <p className="text-[#666666] text-xl leading-relaxed mb-12">
                  Please say <span className="text-[#1a5a96] font-black underline decoration-4 underline-offset-8">"Hello Angel"</span> to begin your application.
                </p>
            </div>
        </div>
      )}

      <div className="absolute top-20 left-0 right-0 px-10 z-30 pointer-events-none">
        {activeQuestion && (
          <div className="max-w-2xl mx-auto bg-white/95 text-[#1a5a96] p-12 rounded-[48px] shadow-[0_40px_100px_rgba(0,0,0,0.08)] backdrop-blur-3xl border border-white animate-in fade-in slide-in-from-top-12 duration-1000">
            <div className="text-[11px] font-black uppercase tracking-[0.6em] text-[#319890] mb-6 opacity-80 flex items-center gap-4">
              <span className="w-2 h-2 rounded-full bg-[#319890]"></span>
              Angel asks:
            </div>
            <p className="text-2xl md:text-3xl font-black leading-[1.25] tracking-tight text-slate-900">
                {activeQuestion}
            </p>
          </div>
        )}
      </div>

      <div className="flex-grow flex flex-col items-center justify-center p-8 space-y-24">
        <div className="relative w-full max-w-5xl h-64 flex items-center justify-center overflow-visible">
          <svg className="w-full h-full overflow-visible" viewBox="0 0 1000 200" preserveAspectRatio="none">
            <path d={`M 0 100 Q 125 ${100 - amplitude * 180} 250 100 T 500 100 T 750 100 T 1000 100`} stroke="#1a5a96" strokeWidth="12" fill="none" strokeLinecap="round" className="transition-all duration-100" />
          </svg>
          <div className="absolute z-20 flex flex-col items-center bottom-[-40px]">
              <div className={`px-20 py-5 rounded-[24px] text-[12px] font-black uppercase tracking-[0.5em] shadow-2xl transition-all duration-700 ${
                isSpeaking ? 'bg-[#1a5a96] text-white' : isThinking ? 'bg-[#facc15] text-slate-900 animate-pulse' : isListening ? 'bg-[#319890] text-white animate-pulse' : 'bg-white text-slate-400 border border-slate-100'
              }`}>
                {isSpeaking ? 'Angel Speaking' : isThinking ? 'Angel Thinking' : isListening ? 'Listening' : 'Ready'}
              </div>
          </div>
        </div>
        <div className="w-[450px] h-[260px] bg-slate-900 rounded-[56px] border-[14px] border-white shadow-[0_50px_100px_rgba(0,0,0,0.1)] overflow-hidden relative group">
           {hasCamera ? <video ref={videoPreviewRef} autoPlay muted playsInline className="w-full h-full object-cover scale-x-[-1]" /> : <div className="w-full h-full bg-[#1a5a96]/5 flex items-center justify-center"><img src="https://www.scvisitingangels.com/Email/images/Dove80x75-Transp.png" alt="VA" className="w-12 h-12 object-contain" /></div>}
        </div>
      </div>
      <div className="p-12 bg-white border-t border-slate-50 flex justify-between items-center px-24">
        <div className="flex items-center gap-6"><div className={`w-4 h-4 rounded-full ${isConnected ? 'bg-[#319890]' : 'bg-slate-300'}`}></div><span className="text-[13px] font-black text-slate-400 uppercase tracking-[0.4em]">Vault Encryption v4.0</span></div>
        <div className="flex items-center gap-10 bg-slate-900 px-10 py-4.5 rounded-[20px] shadow-xl"><div className={`w-3 h-3 rounded-full ${isThinking ? 'bg-yellow-400 animate-pulse' : amplitude > 0.08 ? 'bg-[#0E8F11]' : 'bg-red-600 animate-pulse'}`}></div><span className="text-[12px] font-black text-white uppercase tracking-[0.5em]">Line: {isThinking ? 'Thinking' : amplitude > 0.08 ? 'Active' : 'Standby'}</span></div>
      </div>
    </div>
  );
};

export default InteractiveApplication;