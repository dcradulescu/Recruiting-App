
import React, { useState, useEffect, useRef } from 'react';
import { GoogleGenAI, LiveServerMessage, Modality } from '@google/genai';
import { ApplicantInfo, InterviewMessage } from '../types';

interface InteractiveInterviewProps {
  applicant: ApplicantInfo;
  onFinish: (transcript: InterviewMessage[], videoBase64?: string) => void;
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
  const dataInt16 = new Int16Array(data.buffer);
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

const InteractiveInterview: React.FC<InteractiveInterviewProps> = ({ applicant, onFinish, onStateChange }) => {
  const [isListening, setIsListening] = useState(false);
  const [isSpeaking, setIsSpeaking] = useState(false);
  const [isConnected, setIsConnected] = useState(false);
  const [isInitializing, setIsInitializing] = useState(false);
  const [hasAngelGreeted, setHasAngelGreeted] = useState(false);
  const [initStatus, setInitStatus] = useState<string>('Initializing...');
  const [error, setError] = useState<string | null>(null);
  const [frequencyData, setFrequencyData] = useState<Uint8Array>(new Uint8Array(0));
  
  const [currentInput, setCurrentInput] = useState('');
  const [activeQuestion, setActiveQuestion] = useState('');
  const [transcript, setTranscript] = useState<InterviewMessage[]>([]);
  
  const audioContextRef = useRef<{ input: AudioContext; output: AudioContext; outputGain: GainNode; outputCompressor: DynamicsCompressorNode } | null>(null);
  const sessionRef = useRef<any>(null);
  const nextStartTimeRef = useRef(0);
  const sourcesRef = useRef<Set<AudioBufferSourceNode>>(new Set());
  const analyserRef = useRef<AnalyserNode | null>(null);
  const autoFinishTriggeredRef = useRef(false);
  const transcriptRef = useRef<InterviewMessage[]>([]);
  
  const videoPreviewRef = useRef<HTMLVideoElement>(null);

  const filterTranscription = (text: string) => {
    if (!text) return '';
    return text.replace(/<[^>]*>|\[[^\]]*\]/gi, '').replace(/\s+/g, ' ').trim();
  };

  const startSession = async () => {
    try {
      setError(null);
      setIsInitializing(true);
      setInitStatus('Connecting...');
      
      const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
      
      const inputCtx = new (window.AudioContext || (window as any).webkitAudioContext)({ sampleRate: 16000 });
      const outputCtx = new (window.AudioContext || (window as any).webkitAudioContext)({ sampleRate: 24000 });
      
      await inputCtx.resume();
      await outputCtx.resume();

      const outputGain = outputCtx.createGain();
      outputGain.gain.value = 1.7; 
      
      const outputCompressor = outputCtx.createDynamicsCompressor();
      outputCompressor.threshold.setValueAtTime(-24, outputCtx.currentTime);
      outputCompressor.ratio.setValueAtTime(12, outputCtx.currentTime);

      outputGain.connect(outputCompressor);
      outputCompressor.connect(outputCtx.destination);
      
      audioContextRef.current = { input: inputCtx, output: outputCtx, outputGain, outputCompressor };

      let stream: MediaStream;
      try {
        stream = await navigator.mediaDevices.getUserMedia({ 
          audio: { echoCancellation: true, noiseSuppression: true, autoGainControl: true }, 
          video: true 
        });
      } catch (e) {
        stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      }
      
      if (videoPreviewRef.current) videoPreviewRef.current.srcObject = stream;

      const sourceNode = inputCtx.createMediaStreamSource(stream);
      const analyser = inputCtx.createAnalyser();
      analyser.fftSize = 64; 
      analyserRef.current = analyser;
      sourceNode.connect(analyser);

      const updateVisualizer = () => {
        if (!analyserRef.current) return;
        const dataArray = new Uint8Array(analyserRef.current.frequencyBinCount);
        analyserRef.current.getByteFrequencyData(dataArray);
        setFrequencyData(dataArray);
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
          systemInstruction: `You are "Angel," the Senior AI Recruiter for Visiting Angels. 
          PROTOCOL: 
          1. Be professional and warm.
          2. Speak clearly. One question at a time.
          3. Collect data for a hiring packet.
          4. When they say "Hello", greet them: "Hello ${applicant.name.split(' ')[0]}! I'm Angel. Let's begin. What inspires you to be a caregiver?"
          5. Use [END_INTERVIEW] only when all data is collected.`,
        },
        callbacks: {
          onopen: () => {
            setIsConnected(true);
            setIsInitializing(false);

            const scriptProcessor = inputCtx.createScriptProcessor(4096, 1, 1);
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
                if (sourcesRef.current.size === 0) setIsSpeaking(false);
              };
              source.start(nextStartTimeRef.current);
              nextStartTimeRef.current += audioBuffer.duration;
              sourcesRef.current.add(source);
            }

            if (message.serverContent?.inputTranscription) {
              setCurrentInput(prev => prev + filterTranscription(message.serverContent!.inputTranscription!.text));
            }
            
            if (message.serverContent?.outputTranscription) {
                const text = filterTranscription(message.serverContent.outputTranscription.text);
                if (text.toLowerCase().includes("[end_interview]")) autoFinishTriggeredRef.current = true;
                const cleanText = text.replace("[end_interview]", "").trim();
                setActiveQuestion(prev => (prev + " " + cleanText).trim());
            }

            if (message.serverContent?.turnComplete) {
              const newEntries: InterviewMessage[] = [
                ...(currentInput ? [{ role: 'user' as const, text: currentInput, timestamp: new Date().toISOString() }] : []),
                ...(activeQuestion ? [{ role: 'assistant' as const, text: activeQuestion, timestamp: new Date().toISOString() }] : [])
              ];
              setTranscript(prev => [...prev, ...newEntries]);
              transcriptRef.current = [...transcriptRef.current, ...newEntries];
              
              if (autoFinishTriggeredRef.current) setTimeout(() => onFinish(transcriptRef.current), 2000);
              
              setCurrentInput('');
              setIsListening(true);
            }

            if (message.serverContent?.modelTurn) {
              setActiveQuestion('');
            }

            if (message.serverContent?.interrupted) {
              sourcesRef.current.forEach(s => s.stop());
              sourcesRef.current.clear();
              nextStartTimeRef.current = 0;
              setIsSpeaking(false);
            }
          },
          onerror: (e) => {
            console.error("Session Error:", e);
            setError("Connection dropped. Please refresh.");
          }
        }
      });
      sessionRef.current = await sessionPromise;
    } catch (err: any) {
      console.error(err);
      setError("Hardware Error: Could not start session.");
      setIsInitializing(false);
    }
  };

  useEffect(() => {
    onStateChange(isSpeaking, isConnected && isListening && !isSpeaking);
  }, [isSpeaking, isConnected, isListening, onStateChange]);

  const avgFreq = frequencyData.reduce((a, b) => a + b, 0) / (frequencyData.length || 1);
  const amplitude = Math.max(0.15, avgFreq / 128);

  if (!isConnected && !isInitializing) {
    return (
      <div className="flex-grow flex flex-col items-center justify-center p-8 bg-[#f5f5f5]">
        <div className="bg-white p-12 rounded-[16px] shadow-2xl max-w-md text-center border border-[#e0e0e0]">
          <div className="w-20 h-20 bg-[#1a5a96]/10 rounded-full flex items-center justify-center mx-auto mb-8 text-[#1a5a96]">
            <svg className="w-10 h-10" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.5" d="M19 11a7 7 0 01-7 7m0 0a7 7 0 01-7-7m7 7v4m0 0H8m4 0h4m-4-8a3 3 0 01-3-3V5a3 3 0 116 0v6a3 3 0 01-3 3z" /></svg>
          </div>
          <h3 className="text-2xl font-bold text-[#1a5a96] mb-4 uppercase tracking-tight">Recruitment Room</h3>
          <p className="text-[#666666] mb-8 text-base">Angel is standing by. Click below to enter the secure room.</p>
          <button onClick={startSession} className="w-full bg-[#1a5a96] text-white font-bold py-6 rounded-[8px] uppercase tracking-[0.2em] text-xs transition-all shadow-lg hover:bg-[#154272] active:scale-95">
             Begin Session
          </button>
          {error && <p className="mt-4 text-red-600 text-[11px] font-bold uppercase tracking-widest bg-red-50 p-3 rounded border border-red-100">{error}</p>}
        </div>
      </div>
    );
  }

  return (
    <div className="flex-grow flex flex-col h-full bg-[#ffffff] relative overflow-hidden">
      {/* HANDSHAKE OVERLAY */}
      {isInitializing && (
        <div className="absolute inset-0 bg-white z-[60] flex flex-col items-center justify-center text-center p-12">
            <div className="w-16 h-16 border-4 border-[#1a5a96]/10 border-t-[#1a5a96] rounded-full animate-spin mb-6"></div>
            <h2 className="text-[#1a5a96] font-black text-xl uppercase tracking-[0.3em]">Connecting...</h2>
        </div>
      )}

      {/* ANGEL ONLINE PROMPT */}
      {isConnected && !hasAngelGreeted && !isSpeaking && (
        <div className="absolute inset-0 z-[50] flex items-center justify-center bg-white/50 backdrop-blur-[10px] p-8">
            <div className="bg-white p-10 rounded-[32px] shadow-[0_40px_100px_rgba(0,0,0,0.15)] border border-[#e0e0e0] max-w-sm text-center animate-in zoom-in duration-500">
                <div className="w-20 h-20 bg-red-600 rounded-full mx-auto mb-8 flex items-center justify-center animate-pulse border-[6px] border-red-50">
                   <div className="w-5 h-5 bg-white rounded-full"></div>
                </div>
                <h3 className="text-[#1a5a96] font-black text-2xl mb-4 uppercase tracking-tight">Angel is Online</h3>
                <p className="text-[#666666] text-base leading-relaxed mb-8">
                  The line is secure. Please let Angel know you're ready by saying <span className="text-[#1a5a96] font-black underline">"Hello Angel"</span>.
                </p>
            </div>
        </div>
      )}

      {/* FOCUSED QUESTION DISPLAY */}
      <div className="absolute top-12 left-0 right-0 px-10 z-30 pointer-events-none">
        {activeQuestion && (
          <div className="max-w-2xl mx-auto bg-white/90 text-[#1a5a96] p-10 rounded-[32px] shadow-[0_20px_40px_rgba(0,0,0,0.05)] backdrop-blur-xl border border-slate-100 animate-in fade-in slide-in-from-top-4 duration-700">
            <div className="text-[10px] font-black uppercase tracking-[0.4em] text-[#319890] mb-4 opacity-70">Angel's Question</div>
            <p className="text-xl md:text-2xl font-bold leading-tight tracking-tight text-slate-800">
                {activeQuestion}
            </p>
          </div>
        )}
      </div>

      <div className="flex-grow flex flex-col items-center justify-center p-8 space-y-16">
        
        {/* MAGENTA/PURPLE/BLUE/CYAN SOUNDWAVE VISUALIZER */}
        <div className="relative w-full max-w-4xl h-48 flex items-center justify-center overflow-visible">
          <svg className="w-full h-full overflow-visible" viewBox="0 0 1000 200" preserveAspectRatio="none">
            <defs>
              <linearGradient id="cyanBlue" x1="0%" y1="0%" x2="100%" y2="0%">
                <stop offset="0%" stopColor="#06b6d4" stopOpacity="0.4" />
                <stop offset="50%" stopColor="#2563eb" stopOpacity="0.7" />
                <stop offset="100%" stopColor="#06b6d4" stopOpacity="0.4" />
              </linearGradient>
              <linearGradient id="purpleMagenta" x1="0%" y1="0%" x2="100%" y2="0%">
                <stop offset="0%" stopColor="#7c3aed" stopOpacity="0.5" />
                <stop offset="50%" stopColor="#c026d3" stopOpacity="0.8" />
                <stop offset="100%" stopColor="#7c3aed" stopOpacity="0.5" />
              </linearGradient>
            </defs>
            
            {/* Wave 1: Cyan/Blue */}
            <path 
              className="transition-all duration-75"
              fill="url(#cyanBlue)" 
              d={`
                M 0 100 
                Q 125 ${100 - (amplitude * 60)}, 250 100 
                T 500 100 
                T 750 100 
                T 1000 100 
                L 1000 100 
                Q 875 ${100 + (amplitude * 60)}, 750 100 
                T 500 100 
                T 250 100 
                T 0 100 
                Z
              `} 
              style={{ transform: `scaleY(${1 + amplitude * 0.2})`, transformOrigin: 'center' }}
            >
              <animate attributeName="d" dur="3s" repeatCount="indefinite" values={`
                M 0 100 Q 125 ${100 - (amplitude * 50)}, 250 100 T 500 100 T 750 100 T 1000 100 L 1000 100 Q 875 ${100 + (amplitude * 50)}, 750 100 T 500 100 T 250 100 T 0 100 Z;
                M 0 100 Q 125 ${100 - (amplitude * 80)}, 250 100 T 500 100 T 750 100 T 1000 100 L 1000 100 Q 875 ${100 + (amplitude * 80)}, 750 100 T 500 100 T 250 100 T 0 100 Z;
                M 0 100 Q 125 ${100 - (amplitude * 50)}, 250 100 T 500 100 T 750 100 T 1000 100 L 1000 100 Q 875 ${100 + (amplitude * 50)}, 750 100 T 500 100 T 250 100 T 0 100 Z
              `} />
            </path>

            {/* Wave 2: Purple/Magenta */}
            <path 
              className="transition-all duration-100"
              fill="url(#purpleMagenta)" 
              d={`
                M 0 100 
                Q 100 ${100 - (amplitude * 40)}, 200 100 
                T 400 100 
                T 600 100 
                T 800 100 
                T 1000 100 
                L 1000 100 
                Q 900 ${100 + (amplitude * 40)}, 800 100 
                T 600 100 
                T 400 100 
                T 200 100 
                T 0 100 
                Z
              `} 
              style={{ transform: `scaleY(${1.2 + amplitude * 0.3}) translateX(-50px)`, transformOrigin: 'center' }}
            >
              <animate attributeName="d" dur="2s" repeatCount="indefinite" values={`
                M 0 100 Q 100 ${100 - (amplitude * 40)}, 200 100 T 400 100 T 600 100 T 800 100 T 1000 100 L 1000 100 Q 900 ${100 + (amplitude * 40)}, 800 100 T 600 100 T 400 100 T 200 100 T 0 100 Z;
                M 0 100 Q 100 ${100 - (amplitude * 70)}, 200 100 T 400 100 T 600 100 T 800 100 T 1000 100 L 1000 100 Q 900 ${100 + (amplitude * 70)}, 800 100 T 600 100 T 400 100 T 200 100 T 0 100 Z;
                M 0 100 Q 100 ${100 - (amplitude * 40)}, 200 100 T 400 100 T 600 100 T 800 100 T 1000 100 L 1000 100 Q 900 ${100 + (amplitude * 40)}, 800 100 T 600 100 T 400 100 T 200 100 T 0 100 Z
              `} />
            </path>
          </svg>

          {/* Activity State Badge */}
          <div className="absolute z-20 flex flex-col items-center bottom-[-40px]">
              <div className={`px-12 py-3 rounded-full text-[11px] font-black uppercase tracking-[0.4em] shadow-2xl transition-all duration-700 ${
                isSpeaking 
                  ? 'bg-slate-900 text-white scale-105' 
                  : isListening 
                    ? 'bg-[#319890] text-white' 
                    : 'bg-white text-slate-400 border border-slate-100'
              }`}>
                {isSpeaking ? 'Angel Speaking' : isListening ? 'Listening...' : 'Secure Line'}
              </div>
          </div>
        </div>

        {/* CAMERA PREVIEW */}
        <div className="w-80 h-48 bg-black rounded-[40px] border-[10px] border-white shadow-xl overflow-hidden relative">
           <video ref={videoPreviewRef} autoPlay muted playsInline className="w-full h-full object-cover scale-x-[-1]" />
           <div className="absolute top-5 right-5 flex items-center gap-3 bg-black/60 px-4 py-2 rounded-full backdrop-blur-md border border-white/20">
            <div className="w-2.5 h-2.5 rounded-full bg-red-600 animate-pulse"></div>
            <span className="text-[10px] font-black text-white uppercase tracking-widest">Live Feed</span>
          </div>
        </div>
      </div>

      {/* Footer Status Bar */}
      <div className="p-10 bg-white border-t border-slate-50 flex justify-between items-center px-16">
        <div className="flex items-center gap-5">
          <div className={`w-3 h-3 rounded-full ${isConnected ? 'bg-[#319890]' : 'bg-slate-300'}`}></div>
          <span className="text-[11px] font-black text-slate-400 uppercase tracking-[0.2em]">Recruitment Line Established</span>
        </div>
        <div className="flex items-center gap-6 bg-slate-50 px-6 py-2.5 rounded-full border border-slate-100">
           <div className={`w-2 h-2 rounded-full ${avgFreq > 5 ? 'bg-[#0E8F11]' : 'bg-[#D00A0E] animate-pulse'}`}></div>
           <span className="text-[10px] font-black text-slate-600 uppercase tracking-widest">Voice Engine: {avgFreq > 5 ? 'Optimized' : 'Idle'}</span>
        </div>
      </div>
    </div>
  );
};

export default InteractiveInterview;
