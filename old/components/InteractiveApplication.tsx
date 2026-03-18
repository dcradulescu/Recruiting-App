import React, { useState, useEffect, useRef } from 'react';
import { GoogleGenAI, LiveServerMessage, Modality } from '@google/genai';
import { ApplicantInfo, ApplicationMessage, ApplicationStage } from '../types.ts';
import { getAngelSystemInstruction } from '../constants/prompts.ts';
import Avatar from './Avatar.tsx';
import SignatureModal from './SignatureModal.tsx';

const getApiKey = (): string => {
  const w = window as any;
  if (w.ANGEL_API_KEY && typeof w.ANGEL_API_KEY === 'string') return w.ANGEL_API_KEY.trim();

  try {
    const stored = localStorage.getItem('ANGEL_API_KEY');
    if (stored && stored.trim()) return stored.trim();
  } catch {}

  return '';
};

interface InteractiveApplicationProps {
  applicant: ApplicantInfo;
  onFinish: (history: ApplicationMessage[], mediaBase64?: string, identitySnapshot?: string) => void;
  onStateChange: (isSpeaking: boolean, isListening: boolean) => void;
  onStageChange: (stage: ApplicationStage) => void;
  onTranscriptUpdate: (history: ApplicationMessage[]) => void;
  initialTranscript?: ApplicationMessage[];
}

function decodeBase64(base64: string): Uint8Array {
  const binaryString = atob(base64);
  const bytes = new Uint8Array(binaryString.length);
  for (let i = 0; i < binaryString.length; i++) {
    bytes[i] = binaryString.charCodeAt(i);
  }
  return bytes;
}

function encodeBase64(bytes: Uint8Array): string {
  let binary = '';
  for (let i = 0; i < bytes.byteLength; i++) {
    binary += String.fromCharCode(bytes[i]);
  }
  return btoa(binary);
}

async function pcmToAudioBuffer(data: Uint8Array, ctx: AudioContext, sampleRate: number): Promise<AudioBuffer> {
  const dataInt16 = new Int16Array(data.buffer);
  const buffer = ctx.createBuffer(1, dataInt16.length, sampleRate);
  const channelData = buffer.getChannelData(0);
  for (let i = 0; i < dataInt16.length; i++) {
    channelData[i] = dataInt16[i] / 32768.0;
  }
  return buffer;
}

const InteractiveApplication: React.FC<InteractiveApplicationProps> = ({ applicant, onFinish, onStateChange, onStageChange, onTranscriptUpdate, initialTranscript }) => {
  const [isListening, setIsListening] = useState(false);
  const [isSpeaking, setIsSpeaking] = useState(false);
  const [isConnected, setIsConnected] = useState(false);
  const [isInitializing, setIsInitializing] = useState(false);
  const [activeQuestion, setActiveQuestion] = useState('Secure Channel Standby');
  const [showSignatureModal, setShowSignatureModal] = useState(false);
  const [volume, setVolume] = useState(0);

  const audioCtxRef = useRef<{ in: AudioContext; out: AudioContext; gain: GainNode } | null>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const nextStartTimeRef = useRef(0);
  const sourcesRef = useRef<Set<AudioBufferSourceNode>>(new Set());
  const transcriptionBufferRef = useRef('');
  const historyRef = useRef<ApplicationMessage[]>(initialTranscript || []);
  const analyserRef = useRef<AnalyserNode | null>(null);

  const cleanup = () => {
    streamRef.current?.getTracks().forEach(t => t.stop());
    if (audioCtxRef.current) {
      audioCtxRef.current.in.close().catch(() => {});
      audioCtxRef.current.out.close().catch(() => {});
    }
    sourcesRef.current.forEach(s => s.stop());
    sourcesRef.current.clear();
  };

  // Visualizer Loop
  useEffect(() => {
    let animId: number;
    const updateVol = () => {
      // Safety check to ensure analyser is still valid before accessing
      if (analyserRef.current && isConnected) {
        try {
          const data = new Uint8Array(analyserRef.current.frequencyBinCount);
          analyserRef.current.getByteFrequencyData(data);
          const avg = data.reduce((a, b) => a + b) / data.length;
          setVolume(avg);
        } catch (e) {
          // Ignore visualizer errors on unmount
        }
      }
      animId = requestAnimationFrame(updateVol);
    };
    if (isConnected) updateVol();
    return () => cancelAnimationFrame(animId);
  }, [isConnected]);

  const startSession = async () => {
    const apiKey = getApiKey();
    if (!apiKey) {
      alert("Portal Error: API Key missing. Set window.ANGEL_API_KEY or localStorage ANGEL_API_KEY.");
      return;
    }

    try {
      setIsInitializing(true);
      const ai = new GoogleGenAI({ apiKey });
      const inCtx = new AudioContext({ sampleRate: 16000 });
      const outCtx = new AudioContext({ sampleRate: 24000 });
      const gain = outCtx.createGain();
      gain.gain.value = 1.8;

      const analyser = outCtx.createAnalyser();
      analyser.fftSize = 64;
      analyserRef.current = analyser;

      gain.connect(analyser);
      analyser.connect(outCtx.destination);

      audioCtxRef.current = { in: inCtx, out: outCtx, gain };

      const stream = await navigator.mediaDevices.getUserMedia({ audio: true, video: true })
        .catch(() => navigator.mediaDevices.getUserMedia({ audio: true }));
      streamRef.current = stream;

      const sessionPromise = ai.live.connect({
        model: 'gemini-2.5-flash-native-audio-preview-12-2025',
        config: {
          responseModalities: [Modality.AUDIO],
          inputAudioTranscription: {},
          outputAudioTranscription: {},
          systemInstruction: getAngelSystemInstruction(applicant)
        },
      });

      const session = await sessionPromise;
      setIsConnected(true);
      setIsInitializing(false);
      setIsListening(true);

      // Send intro prompt
      session.send({
        clientContent: {
          turns: [{
            role: 'user',
            parts: [{ text: `Begin the interview with the applicant ${applicant.name}.` }]
          }],
          turnComplete: true
        }
      });

      // Handle incoming server messages
      (async () => {
        for await (const m of session.receive()) {
          if (m.serverContent) {
            const parts = (m as LiveServerMessage).serverContent?.modelTurn?.parts || [];
            for (const p of parts) {
              if ((p as any).inlineData?.data) {
                const pcmBytes = decodeBase64((p as any).inlineData.data);
                const buf = await pcmToAudioBuffer(pcmBytes, outCtx, 24000);
                const src = outCtx.createBufferSource();
                src.buffer = buf;
                src.connect(gain);

                // Schedule playback sequentially
                const now = outCtx.currentTime;
                const startAt = Math.max(now, nextStartTimeRef.current);
                src.start(startAt);
                nextStartTimeRef.current = startAt + buf.duration;

                sourcesRef.current.add(src);
                setIsSpeaking(true);
                setIsListening(false);

                src.onended = () => {
                  sourcesRef.current.delete(src);
                  if (sourcesRef.current.size === 0) {
                    setIsSpeaking(false);
                    setIsListening(true);
                  }
                };
              }

              if ((p as any).text) {
                transcriptionBufferRef.current += (p as any).text;
              }
            }

            if (m.serverContent?.turnComplete) {
              setActiveQuestion(transcriptionBufferRef.current.trim());
              transcriptionBufferRef.current = '';
              setIsListening(true);
            }
          }
        }
      })();

      // Capture mic and stream PCM chunks to Gemini
      const source = inCtx.createMediaStreamSource(stream);
      const processor = inCtx.createScriptProcessor(4096, 1, 1);
      source.connect(processor);
      processor.connect(inCtx.destination);

      processor.onaudioprocess = (event) => {
        if (!isConnected) return;
        const input = event.inputBuffer.getChannelData(0);
        const pcm16 = new Int16Array(input.length);
        for (let i = 0; i < input.length; i++) {
          const s = Math.max(-1, Math.min(1, input[i]));
          pcm16[i] = s < 0 ? s * 0x8000 : s * 0x7fff;
        }
        const bytes = new Uint8Array(pcm16.buffer);
        session.send({
          realtimeInput: {
            mediaChunks: [{
              mimeType: 'audio/pcm;rate=16000',
              data: encodeBase64(bytes)
            }]
          }
        });
      };

      // Catch initial connection failures
      sessionPromise.catch(e => {
        console.error("Connection Failed", e);
        setIsInitializing(false);
        alert("Connection to Angel AI failed. Please check your network.");
      });

    } catch (e) {
      setIsInitializing(false);
      console.error("Hardware/Session Error:", e);
      alert("Connection Failed: Ensure your microphone and camera are allowed.");
    }
  };

  useEffect(() => {
    onStateChange(isSpeaking, isListening);
    return cleanup;
  }, [isSpeaking, isListening]);

  return (
    <div className="flex-grow flex flex-col items-center justify-center bg-slate-900 p-8 relative overflow-hidden text-white">

      {/* Background HUD Grid */}
      <div className="absolute inset-0 z-0 opacity-10 pointer-events-none" style={{ backgroundImage: 'radial-gradient(#319890 1px, transparent 1px)', backgroundSize: '30px 30px' }}></div>
      <div className="absolute top-0 left-0 w-full h-1/3 bg-gradient-to-b from-[#1a5a96]/10 to-transparent pointer-events-none"></div>

      {!isConnected && !isInitializing && (
        <div className="bg-slate-800/80 p-14 rounded-[40px] shadow-[0_0_50px_rgba(0,0,0,0.5)] border border-slate-700 text-center animate-in fade-in zoom-in duration-500 max-w-lg backdrop-blur-md z-10">
          <div className="w-20 h-20 bg-[#1a5a96]/20 rounded-[24px] flex items-center justify-center mx-auto mb-10 shadow-[0_0_20px_rgba(26,90,150,0.3)] border border-[#1a5a96]/40">
            <img src="https://www.scvisitingangels.com/Email/images/Dove80x75-Transp.png" alt="VA" className="w-10 h-10 object-contain brightness-200" />
          </div>
          <h3 className="text-2xl font-black text-white mb-6 uppercase tracking-widest">Neural Interface</h3>
          <p className="text-slate-400 mb-10 font-mono text-xs leading-relaxed max-w-xs mx-auto">
            Angel AI v4.1 is ready. This session uses real-time voice and vision analysis to build your recruitment profile.
          </p>
          <button
            onClick={startSession}
            className="w-full bg-gradient-to-r from-[#1a5a96] to-[#319890] text-white font-black py-5 rounded-2xl shadow-xl hover:scale-[1.02] transition-all uppercase tracking-widest text-sm"
          >
            Begin Interview
          </button>
          <p className="text-[10px] text-slate-500 mt-6 font-mono uppercase tracking-widest">
            Microphone permission required
          </p>
        </div>
      )}

      {isInitializing && (
        <div className="bg-slate-800/80 p-14 rounded-[40px] shadow-[0_0_50px_rgba(0,0,0,0.5)] border border-slate-700 text-center animate-in fade-in zoom-in duration-500 max-w-lg backdrop-blur-md z-10">
          <div className="w-24 h-24 border-[3px] border-[#1a5a96]/30 border-t-[#1a5a96] rounded-full animate-spin mx-auto mb-10"></div>
          <h3 className="text-xl font-black text-white mb-4 uppercase tracking-widest">Establishing Link</h3>
          <p className="text-slate-400 font-mono text-xs uppercase tracking-widest">
            Negotiating secure handshake
          </p>
        </div>
      )}

      {isConnected && (
        <div className="w-full h-full flex flex-col items-center animate-in fade-in duration-1000 relative z-10">

          {/* Main Visualizer Area */}
          <div className="flex-grow w-full flex items-center justify-center relative">
            <div className="relative w-[300px] h-[300px] md:w-[400px] md:h-[400px]">
              {/* Orbital Rings */}
              <div className={`absolute inset-0 rounded-full border border-[#1a5a96]/30 animate-[spin_10s_linear_infinite] ${isSpeaking ? 'opacity-100' : 'opacity-30'}`}></div>
              <div className={`absolute inset-4 rounded-full border border-[#319890]/30 animate-[spin_15s_linear_infinite_reverse] ${isListening ? 'opacity-100' : 'opacity-30'}`}></div>

              {/* Avatar Core */}
              <div className="absolute inset-8 rounded-full overflow-hidden border-[4px] border-slate-800 shadow-[0_0_50px_rgba(26,90,150,0.4)]">
                <Avatar isSpeaking={isSpeaking} isListening={isListening} />
              </div>
            </div>

            {/* Dynamic Waveform Overlay */}
            {isSpeaking && (
              <div className="absolute bottom-10 flex gap-1 items-end h-16">
                {[1,2,3,4,5,6,7,8].map(i => (
                  <div key={i} className="w-2 bg-[#1a5a96] rounded-full animate-[bounce_0.5s_infinite]" style={{ height: `${Math.max(20, volume * 1.5)}%`, animationDelay: `${i * 0.1}s` }}></div>
                ))}
              </div>
            )}
          </div>

          {/* Transcript / Status Box */}
          <div className="w-full max-w-4xl bg-slate-800/80 p-8 rounded-t-[40px] border-t border-slate-700 backdrop-blur-xl relative">
            <div className="absolute -top-6 left-1/2 -translate-x-1/2 px-6 py-2 bg-slate-900 rounded-full border border-slate-700 text-[9px] font-mono text-[#319890] uppercase tracking-widest shadow-xl">
              {isSpeaking ? 'Angel :: Transmitting' : isListening ? 'Angel :: Receiving' : 'Angel :: Processing'}
            </div>

            <p className="text-xl md:text-2xl font-black text-white text-center leading-tight tracking-tight opacity-90 min-h-[60px] flex items-center justify-center">
              "{activeQuestion}"
            </p>
          </div>

        </div>
      )}

      {showSignatureModal && (
        <SignatureModal
          firstName={applicant.name.split(' ')[0]}
          lastName={applicant.name.split(' ')[1] || ''}
          onComplete={(sig) => { setShowSignatureModal(false); }}
          onCancel={() => setShowSignatureModal(false)}
        />
      )}
    </div>
  );
};

export default InteractiveApplication;
