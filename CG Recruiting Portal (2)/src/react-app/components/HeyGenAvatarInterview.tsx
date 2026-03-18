import React, { useState, useEffect, useRef } from 'react';
import { ApplicantInfo } from '@/shared/types';
import { Mic, MicOff, Video, VideoOff, PhoneOff, Volume2, VolumeX, Loader2 } from 'lucide-react';

interface HeyGenAvatarInterviewProps {
  applicant: ApplicantInfo;
  onFinish?: () => void;
}

interface Message {
  role: 'assistant' | 'user';
  content: string;
  timestamp: Date;
}

export const HeyGenAvatarInterview: React.FC<HeyGenAvatarInterviewProps> = ({
  applicant,
  onFinish
}) => {
  const [showInstructions, setShowInstructions] = useState(true);
  const [sessionId, setSessionId] = useState<string | null>(null);
  const [isConnecting, setIsConnecting] = useState(false);
  const [isAvatarSpeaking, setIsAvatarSpeaking] = useState(false);
  const [isListening, setIsListening] = useState(false);
  const [transcript, setTranscript] = useState('');
  const [interimTranscript, setInterimTranscript] = useState('');
  const [userInput, setUserInput] = useState('');
  const [messages, setMessages] = useState<Message[]>([]);
  const [isVideoOn, setIsVideoOn] = useState(true);
  const [isMicOn, setIsMicOn] = useState(true);
  const [isAudioOn, setIsAudioOn] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isAIThinking, setIsAIThinking] = useState(false);
  const [isRecording, setIsRecording] = useState(false);

  const videoRef = useRef<HTMLVideoElement>(null);
  const localVideoRef = useRef<HTMLVideoElement>(null);
  const peerConnectionRef = useRef<RTCPeerConnection | null>(null);
  const recognitionRef = useRef<any>(null);
  const silenceTimerRef = useRef<NodeJS.Timeout | null>(null);
  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const recordedChunksRef = useRef<Blob[]>([]);

  // Initialize speech recognition
  useEffect(() => {
    if (typeof window !== 'undefined') {
      const SpeechRecognition = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
      
      if (SpeechRecognition) {
        const recognition = new SpeechRecognition();
        recognition.continuous = true;
        recognition.interimResults = true;
        recognition.lang = 'en-US';

        recognition.onresult = (event: any) => {
          let interimText = '';
          let finalText = '';

          for (let i = event.resultIndex; i < event.results.length; i++) {
            const transcript = event.results[i][0].transcript;
            if (event.results[i].isFinal) {
              finalText += transcript + ' ';
            } else {
              interimText += transcript;
            }
          }

          if (finalText) {
            setTranscript(prev => prev + finalText);
            setInterimTranscript('');
            
            // Reset silence timer
            if (silenceTimerRef.current) {
              clearTimeout(silenceTimerRef.current);
            }
            
            // Auto-submit after 2 seconds of silence
            silenceTimerRef.current = setTimeout(() => {
              handleVoiceComplete();
            }, 2000);
          } else {
            setInterimTranscript(interimText);
          }
        };

        recognition.onerror = (event: any) => {
          console.error('Speech recognition error:', event.error);
          if (event.error === 'no-speech') {
            // Restart listening if no speech detected
            setIsListening(false);
          }
        };

        recognition.onend = () => {
          if (isListening && !isAvatarSpeaking) {
            recognition.start();
          }
        };

        recognitionRef.current = recognition;
      } else {
        console.warn('Speech recognition not supported in this browser');
      }
    }

    return () => {
      if (recognitionRef.current) {
        recognitionRef.current.stop();
      }
      if (silenceTimerRef.current) {
        clearTimeout(silenceTimerRef.current);
      }
    };
  }, []);

  // Initialize HeyGen session (only when instructions are dismissed)
  useEffect(() => {
    if (!showInstructions && !sessionId) {
      initializeSession();
    }
    return () => {
      if (!showInstructions) {
        cleanup();
      }
    };
  }, [showInstructions]);

  const initializeSession = async () => {
    try {
      setIsConnecting(true);
      
      // Create HeyGen session
      const response = await fetch('/api/heygen-avatar/create-session', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' }
      });

      if (!response.ok) {
        throw new Error('Failed to create avatar session');
      }

      const { sessionId } = await response.json();
      setSessionId(sessionId);

      // Initialize AI conversation
      const conversationResponse = await fetch('/api/ai-avatar/start-conversation', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          sessionId,
          firstName: applicant.firstName,
          email: applicant.email
        })
      });

      if (!conversationResponse.ok) {
        throw new Error('Failed to start AI conversation');
      }

      const { initialMessage } = await conversationResponse.json();

      // Set up WebRTC connection
      const pc = new RTCPeerConnection({
        iceServers: [
          { urls: 'stun:stun.l.google.com:19302' }
        ]
      });

      peerConnectionRef.current = pc;

      // Handle incoming media stream
      pc.ontrack = (event) => {
        if (videoRef.current && event.streams[0]) {
          videoRef.current.srcObject = event.streams[0];
        }
      };

      // Get user's camera
      try {
        const userStream = await navigator.mediaDevices.getUserMedia({
          video: true,
          audio: true
        });
        if (localVideoRef.current) {
          localVideoRef.current.srcObject = userStream;
        }
      } catch (err) {
        console.warn('Could not access camera/microphone:', err);
      }

      setIsConnecting(false);

      // Start recording the interview
      startRecording();

      // Start the AI interview with first message
      setTimeout(() => {
        speakText(initialMessage);
        setMessages([{
          role: 'assistant',
          content: initialMessage,
          timestamp: new Date()
        }]);
        
        // Start listening after greeting
        setTimeout(() => {
          startListening();
        }, initialMessage.length * 50 + 1000);
      }, 1000);

    } catch (err) {
      console.error('Session initialization error:', err);
      setError('Failed to connect to interview avatar. Please refresh and try again.');
      setIsConnecting(false);
    }
  };

  const speakText = async (text: string) => {
    if (!sessionId) return;

    try {
      setIsAvatarSpeaking(true);

      const response = await fetch('/api/heygen-avatar/speak', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          sessionId,
          text
        })
      });

      if (!response.ok) {
        console.error('Failed to make avatar speak');
      }

      // Simulate speaking duration based on text length
      const duration = Math.max(2000, text.length * 50);
      setTimeout(() => {
        setIsAvatarSpeaking(false);
      }, duration);

    } catch (err) {
      console.error('Speak error:', err);
      setIsAvatarSpeaking(false);
    }
  };

  const startListening = () => {
    if (recognitionRef.current && !isListening && !isAvatarSpeaking) {
      setTranscript('');
      setInterimTranscript('');
      setIsListening(true);
      try {
        recognitionRef.current.start();
      } catch (err) {
        console.error('Error starting recognition:', err);
      }
    }
  };

  const stopListening = () => {
    if (recognitionRef.current && isListening) {
      setIsListening(false);
      try {
        recognitionRef.current.stop();
      } catch (err) {
        console.error('Error stopping recognition:', err);
      }
      if (silenceTimerRef.current) {
        clearTimeout(silenceTimerRef.current);
      }
    }
  };

  const startRecording = async () => {
    try {
      // Combine avatar video and user video streams
      const canvas = document.createElement('canvas');
      canvas.width = 1920;
      canvas.height = 1080;
      const ctx = canvas.getContext('2d');

      if (!ctx) {
        console.error('Failed to get canvas context');
        return;
      }

      // Get the canvas stream
      const canvasStream = canvas.captureStream(30); // 30 fps

      // Draw both videos onto canvas
      const drawVideos = () => {
        if (videoRef.current && localVideoRef.current) {
          // Clear canvas
          ctx.fillStyle = '#000';
          ctx.fillRect(0, 0, canvas.width, canvas.height);

          // Draw avatar video (main, larger)
          ctx.drawImage(videoRef.current, 0, 0, 1440, 1080);

          // Draw user video (picture-in-picture, smaller)
          ctx.drawImage(localVideoRef.current, 1440, 0, 480, 360);
        }
        
        if (mediaRecorderRef.current?.state === 'recording') {
          requestAnimationFrame(drawVideos);
        }
      };

      // Get audio from user's microphone
      let audioStream: MediaStream | null = null;
      try {
        audioStream = await navigator.mediaDevices.getUserMedia({ audio: true });
      } catch (err) {
        console.warn('Could not access microphone for recording:', err);
      }

      // Combine canvas video with audio
      const tracks = [...canvasStream.getVideoTracks()];
      if (audioStream) {
        tracks.push(...audioStream.getAudioTracks());
      }
      const combinedStream = new MediaStream(tracks);

      // Start MediaRecorder
      const recorder = new MediaRecorder(combinedStream, {
        mimeType: 'video/webm;codecs=vp8,opus',
        videoBitsPerSecond: 2500000 // 2.5 Mbps for good quality
      });

      recordedChunksRef.current = [];

      recorder.ondataavailable = (event) => {
        if (event.data.size > 0) {
          recordedChunksRef.current.push(event.data);
        }
      };

      recorder.start(1000); // Collect data every second
      mediaRecorderRef.current = recorder;
      setIsRecording(true);

      // Start drawing videos
      drawVideos();

      console.log('Recording started');
    } catch (err) {
      console.error('Error starting recording:', err);
    }
  };

  const stopRecording = (): Promise<Blob> => {
    return new Promise((resolve, reject) => {
      if (!mediaRecorderRef.current || mediaRecorderRef.current.state !== 'recording') {
        reject(new Error('No active recording'));
        return;
      }

      mediaRecorderRef.current.onstop = () => {
        const blob = new Blob(recordedChunksRef.current, { type: 'video/webm' });
        setIsRecording(false);
        resolve(blob);
      };

      mediaRecorderRef.current.stop();
    });
  };

  const handleVoiceComplete = async () => {
    if (!transcript.trim() || !sessionId) return;

    const answer = transcript.trim();
    
    // Stop listening
    stopListening();
    
    // Add user message
    setMessages(prev => [...prev, {
      role: 'user',
      content: answer,
      timestamp: new Date()
    }]);

    // Clear transcript
    setTranscript('');
    setInterimTranscript('');

    // Get AI response
    try {
      setIsAIThinking(true);
      const response = await fetch('/api/ai-avatar/process-response', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          sessionId,
          userMessage: answer
        })
      });

      if (!response.ok) {
        throw new Error('Failed to process response');
      }

      const { message: aiMessage, isComplete } = await response.json();

      setIsAIThinking(false);
      
      // Speak AI response
      await speakText(aiMessage);
      
      setMessages(prev => [...prev, {
        role: 'assistant',
        content: aiMessage,
        timestamp: new Date()
      }]);

      if (isComplete) {
        // Interview complete - save and finish
        setTimeout(() => {
          submitAIInterview();
        }, 3000);
      } else {
        // Continue listening for next answer
        setTimeout(() => {
          startListening();
        }, Math.max(2000, aiMessage.length * 50) + 500);
      }
    } catch (err) {
      console.error('Error processing response:', err);
      setIsAIThinking(false);
      setError('Error during interview. Please try again.');
    }
  };

  const handleSubmitAnswer = async () => {
    if ((!userInput.trim() && !transcript.trim()) || !sessionId) return;

    const answer = (userInput.trim() || transcript.trim());
    
    // Stop listening if active
    stopListening();
    
    // Add user message
    setMessages(prev => [...prev, {
      role: 'user',
      content: answer,
      timestamp: new Date()
    }]);

    setUserInput('');
    setTranscript('');
    setInterimTranscript('');

    // Get AI response
    try {
      setIsAIThinking(true);
      const response = await fetch('/api/ai-avatar/process-response', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          sessionId,
          userMessage: answer
        })
      });

      if (!response.ok) {
        throw new Error('Failed to process response');
      }

      const { message: aiMessage, isComplete } = await response.json();

      setIsAIThinking(false);
      
      // Speak AI response
      await speakText(aiMessage);
      
      setMessages(prev => [...prev, {
        role: 'assistant',
        content: aiMessage,
        timestamp: new Date()
      }]);

      if (isComplete) {
        // Interview complete - save and finish
        setTimeout(() => {
          submitAIInterview();
        }, 3000);
      } else {
        // Continue listening for next answer
        setTimeout(() => {
          startListening();
        }, Math.max(2000, aiMessage.length * 50) + 500);
      }
    } catch (err) {
      console.error('Error processing response:', err);
      setIsAIThinking(false);
      setError('Error during interview. Please try again.');
    }
  };

  const submitAIInterview = async () => {
    if (!sessionId) return;

    setIsSubmitting(true);

    try {
      // First, extract structured data from the conversation
      const extractResponse = await fetch('/api/ai-avatar/extract-data', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ sessionId })
      });

      if (!extractResponse.ok) {
        throw new Error('Failed to extract data');
      }

      const { data: extractedData } = await extractResponse.json();

      // Stop recording and get the video blob
      let recordingBlob: Blob | null = null;
      try {
        recordingBlob = await stopRecording();
        console.log('Recording stopped, blob size:', recordingBlob.size);
      } catch (err) {
        console.warn('Failed to stop recording:', err);
      }

      // Save the interview
      const saveResponse = await fetch('/api/ai-avatar/save-ai-interview', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          sessionId,
          extractedData,
          formData: {
            firstName: applicant.firstName,
            email: applicant.email
          }
        })
      });

      if (!saveResponse.ok) {
        throw new Error('Failed to save interview');
      }

      const { applicationId } = await saveResponse.json();

      // Upload recording to Dropbox if available
      if (recordingBlob && applicationId) {
        try {
          const formData = new FormData();
          formData.append('recording', recordingBlob, `avatar-interview-${applicationId}.webm`);
          formData.append('applicationId', applicationId.toString());
          formData.append('firstName', applicant.firstName);
          formData.append('lastName', applicant.lastName || '');

          const uploadResponse = await fetch('/api/ai-avatar/upload-recording', {
            method: 'POST',
            body: formData
          });

          if (!uploadResponse.ok) {
            console.error('Failed to upload recording');
          } else {
            console.log('Recording uploaded successfully');
          }
        } catch (err) {
          console.error('Error uploading recording:', err);
        }
      }

      // Clean up
      await cleanup();

      // Redirect or show success
      if (onFinish) {
        onFinish();
      } else {
        window.location.href = `/candidate/portal?applicationId=${applicationId}`;
      }
    } catch (err) {
      console.error('Error submitting interview:', err);
      setError('Failed to submit interview. Please try again.');
      setIsSubmitting(false);
    }
  };

  const cleanup = async () => {
    if (sessionId) {
      try {
        await fetch('/api/heygen-avatar/stop-session', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ sessionId })
        });
      } catch (err) {
        console.error('Cleanup error:', err);
      }
    }

    if (peerConnectionRef.current) {
      peerConnectionRef.current.close();
    }

    if (localVideoRef.current && localVideoRef.current.srcObject) {
      const stream = localVideoRef.current.srcObject as MediaStream;
      stream.getTracks().forEach(track => track.stop());
    }
  };

  const toggleVideo = () => {
    setIsVideoOn(!isVideoOn);
    if (localVideoRef.current && localVideoRef.current.srcObject) {
      const stream = localVideoRef.current.srcObject as MediaStream;
      stream.getVideoTracks().forEach(track => {
        track.enabled = !isVideoOn;
      });
    }
  };

  const toggleMic = () => {
    if (isMicOn) {
      // Turning off - stop listening
      stopListening();
      setIsMicOn(false);
      if (localVideoRef.current && localVideoRef.current.srcObject) {
        const stream = localVideoRef.current.srcObject as MediaStream;
        stream.getAudioTracks().forEach(track => {
          track.enabled = false;
        });
      }
    } else {
      // Turning on
      setIsMicOn(true);
      if (localVideoRef.current && localVideoRef.current.srcObject) {
        const stream = localVideoRef.current.srcObject as MediaStream;
        stream.getAudioTracks().forEach(track => {
          track.enabled = true;
        });
      }
      // Start listening if not avatar speaking
      if (!isAvatarSpeaking) {
        startListening();
      }
    }
  };

  const toggleAudio = () => {
    setIsAudioOn(!isAudioOn);
    if (videoRef.current) {
      videoRef.current.muted = !isAudioOn;
    }
  };

  const handleEndInterview = async () => {
    await cleanup();
    if (onFinish) onFinish();
  };

  // Instructions screen
  if (showInstructions) {
    return (
      <div className="h-screen bg-gradient-to-br from-purple-900 via-slate-900 to-blue-900 flex items-center justify-center p-8">
        <div className="bg-white/95 backdrop-blur-xl rounded-3xl p-10 max-w-2xl shadow-2xl border border-white/20">
          <div className="text-center mb-8">
            <div className="w-20 h-20 bg-gradient-to-br from-purple-500 to-blue-500 rounded-full flex items-center justify-center mx-auto mb-6 shadow-lg">
              <Video className="w-10 h-10 text-white" />
            </div>
            <h2 className="text-3xl font-black text-slate-900 mb-3">
              Welcome to Your Video Interview
            </h2>
            <p className="text-lg text-slate-600 font-medium">
              You'll be speaking with an AI recruiter just like a real video call
            </p>
          </div>

          <div className="space-y-6 mb-8">
            <div className="flex items-start gap-4 p-5 bg-gradient-to-r from-purple-50 to-blue-50 rounded-2xl border-2 border-purple-100">
              <div className="w-10 h-10 bg-purple-500 rounded-xl flex items-center justify-center flex-shrink-0">
                <Mic className="w-5 h-5 text-white" />
              </div>
              <div>
                <h3 className="font-black text-slate-900 mb-1 text-lg">Speak Naturally</h3>
                <p className="text-slate-700 leading-relaxed">
                  The AI will ask questions and your microphone will automatically activate. Just speak your answers out loud like you're on a phone call.
                </p>
              </div>
            </div>

            <div className="flex items-start gap-4 p-5 bg-gradient-to-r from-blue-50 to-green-50 rounded-2xl border-2 border-blue-100">
              <div className="w-10 h-10 bg-blue-500 rounded-xl flex items-center justify-center flex-shrink-0">
                <span className="text-white text-xl">⏱️</span>
              </div>
              <div>
                <h3 className="font-black text-slate-900 mb-1 text-lg">10-15 Minutes</h3>
                <p className="text-slate-700 leading-relaxed">
                  Sarah, our AI recruiter, will have a natural conversation with you about your experience, skills, and preferences. It feels just like talking to a real person.
                </p>
              </div>
            </div>

            <div className="flex items-start gap-4 p-5 bg-gradient-to-r from-green-50 to-emerald-50 rounded-2xl border-2 border-green-100">
              <div className="w-10 h-10 bg-green-500 rounded-xl flex items-center justify-center flex-shrink-0">
                <span className="text-white text-xl">💬</span>
              </div>
              <div>
                <h3 className="font-black text-slate-900 mb-1 text-lg">Live Transcript</h3>
                <p className="text-slate-700 leading-relaxed">
                  You'll see your words transcribed in real-time. Your answer automatically submits after 2 seconds of silence, or you can click Submit.
                </p>
              </div>
            </div>

            <div className="flex items-start gap-4 p-5 bg-gradient-to-r from-orange-50 to-red-50 rounded-2xl border-2 border-orange-100">
              <div className="w-10 h-10 bg-orange-500 rounded-xl flex items-center justify-center flex-shrink-0">
                <PhoneOff className="w-5 h-5 text-white" />
              </div>
              <div>
                <h3 className="font-black text-slate-900 mb-1 text-lg">End Anytime</h3>
                <p className="text-slate-700 leading-relaxed">
                  Need to stop? Click the "End Interview" button at the bottom. You can always resume later.
                </p>
              </div>
            </div>
          </div>

          <div className="bg-gradient-to-r from-yellow-50 to-orange-50 border-2 border-yellow-200 rounded-2xl p-5 mb-8">
            <div className="flex items-start gap-3">
              <span className="text-2xl">🎤</span>
              <div>
                <h4 className="font-black text-slate-900 mb-1">Microphone Permission Required</h4>
                <p className="text-slate-700 text-sm leading-relaxed">
                  Your browser will ask for microphone access. Please allow it for the voice interview to work. Works best in Chrome, Edge, or Safari.
                </p>
              </div>
            </div>
          </div>

          <button
            onClick={() => {
              setShowInstructions(false);
              setIsConnecting(true);
            }}
            className="w-full py-5 bg-gradient-to-r from-purple-600 via-blue-600 to-purple-600 hover:from-purple-700 hover:via-blue-700 hover:to-purple-700 text-white rounded-2xl font-black text-xl transition-all shadow-lg hover:shadow-2xl hover:scale-105"
          >
            Start Interview →
          </button>

          <p className="text-center text-slate-500 text-sm mt-4">
            Ready when you are, {applicant.firstName}!
          </p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="h-screen bg-gradient-to-br from-slate-900 to-slate-800 flex items-center justify-center p-8">
        <div className="bg-white rounded-2xl p-8 max-w-md text-center shadow-2xl">
          <div className="w-16 h-16 bg-red-100 rounded-full flex items-center justify-center mx-auto mb-4">
            <VideoOff className="w-8 h-8 text-red-600" />
          </div>
          <h2 className="text-2xl font-bold text-slate-900 mb-2">Connection Error</h2>
          <p className="text-slate-600 mb-6">{error}</p>
          <button
            onClick={() => window.location.reload()}
            className="px-6 py-3 bg-blue-600 hover:bg-blue-700 text-white rounded-lg font-semibold transition-colors"
          >
            Try Again
          </button>
        </div>
      </div>
    );
  }

  if (isSubmitting) {
    return (
      <div className="h-screen bg-gradient-to-br from-slate-900 via-purple-900 to-slate-900 flex items-center justify-center">
        <div className="text-center">
          <Loader2 className="w-16 h-16 text-purple-400 animate-spin mx-auto mb-4" />
          <h2 className="text-2xl font-bold text-white mb-2">Submitting Your Application...</h2>
          <p className="text-white/70">Please wait while we save your responses.</p>
        </div>
      </div>
    );
  }

  return (
    <div className="h-screen bg-gradient-to-br from-slate-900 via-purple-900 to-slate-900 flex flex-col">
      
      {/* Top Bar */}
      <div className="bg-black/40 backdrop-blur-md px-6 py-3 border-b border-white/10">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-3 h-3 bg-green-500 rounded-full animate-pulse shadow-lg shadow-green-500/50" />
            <span className="text-white font-bold text-lg">AI Interview with Visiting Angels</span>
          </div>
          
          <div className="flex items-center gap-3">
            {isRecording && (
              <div className="flex items-center gap-2 bg-red-500/20 backdrop-blur-sm px-3 py-1.5 rounded-full border border-red-500/50">
                <div className="w-2 h-2 bg-red-500 rounded-full animate-pulse" />
                <span className="text-sm text-red-400 font-medium">Recording</span>
              </div>
            )}
            <span className="text-sm text-white/80 font-medium">Powered by OpenAI</span>
          </div>
        </div>
      </div>

      {/* Main Content */}
      <div className="flex-1 relative overflow-hidden">
        
        {/* Avatar Video - Full Screen */}
        <div className="absolute inset-0 bg-gradient-to-br from-purple-900/50 via-slate-900 to-blue-900/50">
          {isConnecting ? (
            <div className="w-full h-full flex flex-col items-center justify-center gap-4">
              <Loader2 className="w-12 h-12 text-purple-400 animate-spin" />
              <p className="text-white text-lg">Connecting to your interviewer...</p>
            </div>
          ) : (
            <div className="w-full h-full flex items-center justify-center relative">
              {/* Avatar video with enhanced border effects */}
              <div className="relative">
                {/* Animated glow ring when speaking */}
                {isAvatarSpeaking && (
                  <div className="absolute inset-0 rounded-xl animate-pulse">
                    <div className="absolute inset-0 rounded-xl bg-gradient-to-r from-purple-500 via-blue-500 to-purple-500 blur-xl opacity-60" />
                    <div className="absolute inset-0 rounded-xl bg-gradient-to-r from-purple-500 via-blue-500 to-purple-500 blur-2xl opacity-40 animate-spin" style={{ animationDuration: '3s' }} />
                  </div>
                )}
                
                {/* Listening indicator ring */}
                {isListening && !isAvatarSpeaking && (
                  <div className="absolute inset-0 rounded-xl">
                    <div className="absolute inset-0 rounded-xl border-4 border-green-400 animate-pulse" />
                    <div className="absolute inset-0 rounded-xl bg-green-400/20 blur-xl animate-pulse" />
                  </div>
                )}
                
                {/* AI Thinking indicator */}
                {isAIThinking && (
                  <div className="absolute inset-0 rounded-xl">
                    <div className="absolute inset-0 rounded-xl border-4 border-yellow-400 animate-pulse" />
                    <div className="absolute inset-0 rounded-xl bg-yellow-400/20 blur-xl" />
                  </div>
                )}
                
                <video
                  ref={videoRef}
                  autoPlay
                  playsInline
                  muted={!isAudioOn}
                  className={`max-w-4xl max-h-full rounded-xl shadow-2xl transition-all duration-300 ${
                    isAvatarSpeaking ? 'scale-105' : 'scale-100'
                  }`}
                />
                
                {/* Status Badge Overlay */}
                <div className="absolute top-4 left-4">
                  {isAvatarSpeaking && (
                    <div className="flex items-center gap-2 bg-purple-500/90 backdrop-blur-sm px-4 py-2 rounded-full shadow-lg animate-fade-in">
                      <div className="flex gap-1">
                        <div className="w-1.5 h-4 bg-white rounded-full animate-pulse" style={{ animationDelay: '0ms' }} />
                        <div className="w-1.5 h-4 bg-white rounded-full animate-pulse" style={{ animationDelay: '150ms' }} />
                        <div className="w-1.5 h-4 bg-white rounded-full animate-pulse" style={{ animationDelay: '300ms' }} />
                      </div>
                      <span className="text-white font-bold text-sm">Sarah is speaking...</span>
                    </div>
                  )}
                  
                  {isListening && !isAvatarSpeaking && (
                    <div className="flex items-center gap-2 bg-green-500/90 backdrop-blur-sm px-4 py-2 rounded-full shadow-lg animate-fade-in">
                      <div className="w-3 h-3 bg-white rounded-full animate-ping" />
                      <span className="text-white font-bold text-sm">Listening to you...</span>
                    </div>
                  )}
                  
                  {isAIThinking && (
                    <div className="flex items-center gap-2 bg-yellow-500/90 backdrop-blur-sm px-4 py-2 rounded-full shadow-lg animate-fade-in">
                      <Loader2 className="w-4 h-4 text-white animate-spin" />
                      <span className="text-white font-bold text-sm">Sarah is thinking...</span>
                    </div>
                  )}
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Conversation Display - Overlay */}
        <div className="absolute top-6 left-6 right-6 max-w-4xl mx-auto">
          <div className="bg-black/60 backdrop-blur-xl rounded-2xl p-6 border border-white/20 shadow-2xl max-h-96 overflow-y-auto transition-all duration-300">
            <div className="space-y-4">
              {messages.slice(-3).map((msg, idx) => (
                <div
                  key={idx}
                  className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'} animate-fade-in`}
                >
                  <div
                    className={`max-w-lg px-5 py-3 rounded-2xl shadow-lg transition-all duration-300 hover:scale-105 ${
                      msg.role === 'user'
                        ? 'bg-gradient-to-r from-blue-500 to-blue-600 text-white'
                        : 'bg-gradient-to-r from-white to-gray-50 text-slate-900'
                    }`}
                  >
                    <p className="text-base leading-relaxed">{msg.content}</p>
                  </div>
                </div>
              ))}
              
              {isAvatarSpeaking && (
                <div className="flex justify-start animate-fade-in">
                  <div className="bg-gradient-to-r from-white to-gray-50 px-5 py-3 rounded-2xl shadow-lg">
                    <div className="flex gap-1.5">
                      <div className="w-2 h-2 bg-purple-500 rounded-full animate-bounce" style={{ animationDelay: '0ms' }} />
                      <div className="w-2 h-2 bg-blue-500 rounded-full animate-bounce" style={{ animationDelay: '150ms' }} />
                      <div className="w-2 h-2 bg-purple-500 rounded-full animate-bounce" style={{ animationDelay: '300ms' }} />
                    </div>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Your Video - PIP */}
        <div className="absolute bottom-24 right-6 w-64 aspect-video rounded-xl overflow-hidden shadow-2xl border-2 border-white/30 transition-all duration-300 hover:scale-105 hover:border-purple-400">
          {isVideoOn ? (
            <>
              <video
                ref={localVideoRef}
                autoPlay
                muted
                playsInline
                className="w-full h-full object-cover scale-x-[-1]"
              />
              {/* Speaking indicator on your video */}
              {isListening && (
                <div className="absolute inset-0 border-4 border-green-400 animate-pulse pointer-events-none" />
              )}
            </>
          ) : (
            <div className="w-full h-full bg-slate-800 flex items-center justify-center">
              <VideoOff className="w-8 h-8 text-white/50" />
            </div>
          )}
          <div className="absolute top-2 left-2 bg-black/70 px-3 py-1 rounded-lg backdrop-blur-sm">
            <span className="text-sm font-semibold text-white">You</span>
          </div>
          {isListening && (
            <div className="absolute bottom-2 right-2 flex items-center gap-1.5 bg-green-500/90 px-2 py-1 rounded-lg backdrop-blur-sm">
              <div className="w-2 h-2 bg-white rounded-full animate-pulse" />
              <span className="text-xs font-bold text-white">Speaking</span>
            </div>
          )}
        </div>
      </div>

      {/* Bottom Controls */}
      <div className="bg-black/40 backdrop-blur-md px-6 py-4 border-t border-white/10">
        
        {/* Live Transcript Display */}
        <div className="max-w-4xl mx-auto mb-4">
          {isListening && (
            <div className="bg-gradient-to-r from-green-500/20 to-emerald-500/20 backdrop-blur-sm border-2 border-green-400/40 rounded-xl px-6 py-4 mb-3 animate-pulse shadow-lg shadow-green-500/20">
              <div className="flex items-center gap-3 mb-2">
                <div className="relative">
                  <div className="w-8 h-8 bg-green-400 rounded-full animate-ping absolute opacity-75" />
                  <div className="w-8 h-8 bg-green-500 rounded-full relative flex items-center justify-center">
                    <Mic className="w-4 h-4 text-white" />
                  </div>
                </div>
                <span className="text-green-300 font-bold text-sm">Listening to your response...</span>
                <div className="flex-1" />
                <div className="flex gap-1">
                  <div className="w-1 h-4 bg-green-400 rounded-full animate-pulse" style={{ animationDelay: '0ms' }} />
                  <div className="w-1 h-6 bg-green-400 rounded-full animate-pulse" style={{ animationDelay: '100ms' }} />
                  <div className="w-1 h-5 bg-green-400 rounded-full animate-pulse" style={{ animationDelay: '200ms' }} />
                  <div className="w-1 h-7 bg-green-400 rounded-full animate-pulse" style={{ animationDelay: '300ms' }} />
                  <div className="w-1 h-4 bg-green-400 rounded-full animate-pulse" style={{ animationDelay: '400ms' }} />
                </div>
              </div>
              <p className="text-white font-medium text-lg min-h-[28px] transition-all duration-200">
                {transcript || interimTranscript || <span className="text-white/50 italic">Start speaking...</span>}
              </p>
            </div>
          )}
          
          {!isListening && !isAvatarSpeaking && transcript && (
            <div className="bg-white/10 backdrop-blur-sm border-2 border-white/20 rounded-xl px-6 py-4 mb-3">
              <div className="flex items-center justify-between gap-3">
                <p className="text-white font-medium text-lg flex-1">
                  {transcript}
                </p>
                <button
                  onClick={handleSubmitAnswer}
                  className="px-6 py-2 bg-gradient-to-r from-green-500 to-emerald-500 hover:from-green-600 hover:to-emerald-600 text-white rounded-lg font-bold text-sm transition-all shadow-lg hover:shadow-xl"
                >
                  Submit
                </button>
              </div>
            </div>
          )}

          {/* Fallback text input (hidden by default) */}
          <details className="group">
            <summary className="text-center text-white/50 text-sm cursor-pointer hover:text-white/80 transition-colors mb-2">
              Prefer to type? Click here
            </summary>
            <div className="flex gap-3">
              <input
                type="text"
                value={userInput}
                onChange={(e) => setUserInput(e.target.value)}
                onKeyPress={(e) => e.key === 'Enter' && handleSubmitAnswer()}
                placeholder="Type your answer here..."
                disabled={isAvatarSpeaking || isConnecting || isListening}
                className="flex-1 px-6 py-4 bg-white/10 backdrop-blur-sm border-2 border-white/20 focus:border-purple-400 rounded-xl focus:outline-none focus:ring-4 focus:ring-purple-400/20 transition-all text-white placeholder:text-white/50 disabled:opacity-50 disabled:cursor-not-allowed font-medium text-lg"
              />
              <button
                onClick={handleSubmitAnswer}
                disabled={!userInput.trim() || isAvatarSpeaking || isConnecting}
                className="px-8 py-4 bg-gradient-to-r from-purple-500 to-blue-500 hover:from-purple-600 hover:to-blue-600 text-white rounded-xl font-bold text-lg transition-all shadow-lg hover:shadow-xl disabled:opacity-50 disabled:cursor-not-allowed"
              >
                Send
              </button>
            </div>
          </details>
        </div>

        {/* Video Controls */}
        <div className="flex items-center justify-center gap-3">
          <button
            onClick={toggleMic}
            className={`p-4 rounded-xl transition-all shadow-lg relative ${
              isListening
                ? 'bg-green-500 hover:bg-green-600 text-white ring-4 ring-green-400/50 animate-pulse'
                : isMicOn 
                ? 'bg-white/20 hover:bg-white/30 text-white' 
                : 'bg-red-500 hover:bg-red-600 text-white'
            }`}
            title={isListening ? 'Listening...' : isMicOn ? 'Mute' : 'Unmute'}
          >
            {isMicOn ? <Mic className="w-6 h-6" /> : <MicOff className="w-6 h-6" />}
            {isListening && (
              <div className="absolute -top-1 -right-1 w-3 h-3 bg-red-500 rounded-full border-2 border-slate-900 animate-pulse" />
            )}
          </button>
          
          <button
            onClick={toggleVideo}
            className={`p-4 rounded-xl transition-all shadow-lg ${
              isVideoOn 
                ? 'bg-white/20 hover:bg-white/30 text-white' 
                : 'bg-red-500 hover:bg-red-600 text-white'
            }`}
            title={isVideoOn ? 'Stop video' : 'Start video'}
          >
            {isVideoOn ? <Video className="w-6 h-6" /> : <VideoOff className="w-6 h-6" />}
          </button>

          <button
            onClick={toggleAudio}
            className={`p-4 rounded-xl transition-all shadow-lg ${
              isAudioOn 
                ? 'bg-white/20 hover:bg-white/30 text-white' 
                : 'bg-red-500 hover:bg-red-600 text-white'
            }`}
            title={isAudioOn ? 'Mute audio' : 'Unmute audio'}
          >
            {isAudioOn ? <Volume2 className="w-6 h-6" /> : <VolumeX className="w-6 h-6" />}
          </button>

          <div className="w-px h-10 bg-white/20 mx-2" />

          <button
            onClick={handleEndInterview}
            className="px-6 py-4 rounded-xl bg-red-500 hover:bg-red-600 text-white font-bold transition-all shadow-lg flex items-center gap-2"
            title="End interview"
          >
            <PhoneOff className="w-5 h-5" />
            End Interview
          </button>
        </div>
      </div>
    </div>
  );
};
