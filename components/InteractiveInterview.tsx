import React, { useState, useEffect, useRef } from 'react';
import { GoogleGenAI, LiveServerMessage, Modality } from '@google/genai';
import { ApplicantInfo, ApplicationMessage } from '../types.ts';

const getApiKey = (): string => {
  const w = window as any;
  if (w.ANGEL_API_KEY && typeof w.ANGEL_API_KEY === 'string') return w.ANGEL_API_KEY.trim();

  try {
    const stored = localStorage.getItem('ANGEL_API_KEY');
    if (stored && stored.trim()) return stored.trim();
  } catch {}

  return '';
};

interface InteractiveInterviewProps {
  applicant: ApplicantInfo;
  onFinish: (transcript: ApplicationMessage[], videoBase64?: string) => void;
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

const InteractiveInterview: React.FC<InteractiveInterviewProps> = ({ applicant, onFinish, onStateChange }) => {
  const [isInitializing, setIsInitializing] = useState(false);
  const [isThinking, setIsThinking] = useState(false);
  const [activeQuestion, setActiveQuestion] = useState('Secure Channel Standby');
  const [error, setError] = useState<string | null>(null);
  const [isConnected, setIsConnected] = useState(false);

  const audioCtxRef = useRef<{ in: AudioContext; out: AudioContext; gain: GainNode } | null>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const sourcesRef = useRef<Set<AudioBufferSourceNode>>(new Set());
  const nextStartTimeRef = useRef(0);
  const transcriptRef = useRef<ApplicationMessage[]>([]);
  const transcriptionBufferRef = useRef('');

  const cleanup = () => {
    streamRef.current?.getTracks().forEach(t => t.stop());
    if (audioCtxRef.current) {
      audioCtxRef.current.in.close().catch(() => {});
      audioCtxRef.current.out.close().catch(() => {});
    }
    sourcesRef.current.forEach(s => s.stop());
    sourcesRef.current.clear();
  };

  useEffect(() => {
    onStateChange(isThinking, !isThinking);
    return cleanup;
  }, [isThinking]);

  const startSession = async () => {
    setError(null);

    try {
      setIsInitializing(true);
      setIsThinking(true);

      const apiKey = getApiKey();
      if (!apiKey) {
        setError("API Key missing. Set window.ANGEL_API_KEY or localStorage ANGEL_API_KEY.");
        setIsInitializing(false);
        setIsThinking(false);
        return;
      }
      const ai = new GoogleGenAI({ apiKey });

      const inCtx = new AudioContext({ sampleRate: 16000 });
      const outCtx = new AudioContext({ sampleRate: 24000 });
      const gain = outCtx.createGain();
      gain.gain.value = 2.0;
      gain.connect(outCtx.destination);
      audioCtxRef.current = { in: inCtx, out: outCtx, gain };

      const stream = await navigator.mediaDevices.getUserMedia({ audio: true, video: true })
        .catch(() => navigator.mediaDevices.getUserMedia({ audio: true }));
      streamRef.current = stream;

      const session = await ai.live.connect({
        model: 'gemini-2.5-flash-native-audio-preview-12-2025',
        config: {
          responseModalities: [Modality.AUDIO],
          inputAudioTranscription: {},
          outputAudioTranscription: {},
          systemInstruction: `You are Angel, an AI recruiter. Interview ${applicant.name}. Ask one question at a time. Keep answers short and natural. When finished, say [END_INTERVIEW].`
        }
      });

      setIsConnected(true);
      setIsInitializing(false);

      session.send({
        clientContent: {
          turns: [{
            role: 'user',
            parts: [{ text: `Start the interview with ${applicant.name}.` }]
          }],
          turnComplete: true
        }
      });

      (async () => {
        for await (const m of session.receive()) {
          if (m.serverContent) {
            const parts = (m as LiveServerMessage).serverContent?.modelTurn?.parts || [];
            for (const p of parts) {
              if ((p as any).inlineData?.data) {
                const pcmBytes = decode((p as any).inlineData.data);
                const buf = await pcmToAudioBuffer(pcmBytes, outCtx, 24000);
                const src = outCtx.createBufferSource();
                src.buffer = buf;
                src.connect(gain);

                const now = outCtx.currentTime;
                const startAt = Math.max(now, nextStartTimeRef.current);
                src.start(startAt);
                nextStartTimeRef.current = startAt + buf.duration;

                sourcesRef.current.add(src);
                setIsThinking(true);

                src.onended = () => {
                  sourcesRef.current.delete(src);
                  if (sourcesRef.current.size === 0) {
                    setIsThinking(false);
                  }
                };
              }

              if ((p as any).text) {
                transcriptionBufferRef.current += (p as any).text;
              }
            }

            if (m.serverContent?.turnComplete) {
              const text = transcriptionBufferRef.current.trim();
              transcriptionBufferRef.current = '';

              if (text) {
                setActiveQuestion(text);
                transcriptRef.current.push({
                  role: 'assistant',
                  text,
                  timestamp: new Date().toISOString()
                });

                if (text.toLowerCase().includes("[end_interview]")) {
                  setTimeout(() => {
                    onFinish(transcriptRef.current);
                  }, 1200);
                }
              }
            }
          }
        }
      })();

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
              data: encode(bytes)
            }]
          }
        });
      };

    } catch (e: any) {
      console.error(e);
      setIsInitializing(false);
      setIsThinking(false);
      setIsConnected(false);
      setError("Connection failed. Check mic/camera permission and API key.");
    }
  };

  return (
    <div className="flex-grow flex flex-col items-center justify-center bg-white relative overflow-hidden">
      <div className="absolute inset-0 opacity-10 pointer-events-none" style={{ backgroundImage: 'radial-gradient(#1a5a96 1px, transparent 1px)', backgroundSize: '30px 30px' }}></div>

      {!isConnected && !isInitializing && (
        <div className="relative z-10 bg-white p-10 rounded-3xl shadow-xl border border-slate-200 text-center max-w-lg w-full mx-6">
          <h2 className="text-2xl font-black text-slate-900 uppercase tracking-tight mb-3">Interactive Interview</h2>
          <p className="text-slate-500 text-sm mb-8">This mode uses your microphone for a live interview with Angel.</p>

          {error && (
            <div className="bg-red-50 border border-red-200 text-red-700 text-xs font-mono p-4 rounded-xl mb-6">
              {error}
            </div>
          )}

          <button
            onClick={startSession}
            className="w-full bg-[#1a5a96] hover:bg-[#154a7d] text-white font-black py-4 rounded-2xl transition-all uppercase tracking-widest text-xs"
          >
            Begin Interview
          </button>
        </div>
      )}

      {isInitializing && (
        <div className="relative z-10 bg-white p-10 rounded-3xl shadow-xl border border-slate-200 text-center max-w-lg w-full mx-6">
          <div className="w-16 h-16 border-4 border-slate-200 border-t-[#1a5a96] rounded-full animate-spin mx-auto mb-6"></div>
          <p className="text-slate-600 font-mono text-xs uppercase tracking-widest">Connecting</p>
        </div>
      )}

      {isConnected && (
        <div className="relative z-10 w-full max-w-4xl px-6">
          <div className="bg-white border border-slate-200 rounded-3xl shadow-xl p-8 text-center">
            <div className="text-[10px] font-mono uppercase tracking-widest text-slate-400 mb-4">
              {isThinking ? "Angel :: Processing" : "Angel :: Listening"}
            </div>
            <div className="text-2xl font-black text-slate-900 leading-tight min-h-[80px] flex items-center justify-center">
              "{activeQuestion}"
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default InteractiveInterview;
