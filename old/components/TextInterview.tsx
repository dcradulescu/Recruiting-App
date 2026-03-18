import React, { useState, useEffect, useRef } from 'react';
import { ApplicantInfo, ApplicationMessage } from '../types.ts';
import { getNextApplicationQuestion } from '../services/geminiService.ts';
import SignatureModal from './SignatureModal.tsx';

interface TextInterviewProps {
  applicant: ApplicantInfo;
  onFinish: (transcript: ApplicationMessage[], signatureBase64?: string) => void;
  onStateChange: (isSpeaking: boolean, isListening: boolean) => void;
}

const TextInterview: React.FC<TextInterviewProps> = ({ applicant, onFinish, onStateChange }) => {
  const [messages, setMessages] = useState<ApplicationMessage[]>([
    { 
      role: 'assistant', 
      text: `Hello ${applicant.name.split(' ')[0]}! It’s so nice to meet you. Thank you so much for allowing me to help you complete your online application. The application is filled out by our just talking together. I’ll ask you a few questions and then complete the application for you. If that works for you, are you ready to get started?`, 
      timestamp: new Date().toISOString() 
    }
  ]);
  const [input, setInput] = useState('');
  const [isTyping, setIsTyping] = useState(false);
  const [showSignatureModal, setShowSignatureModal] = useState(false);
  const scrollRef = useRef<HTMLDivElement>(null);
  
  // Store signature to pass on finish
  const signatureRef = useRef<string | undefined>(undefined);

  useEffect(() => {
    onStateChange(isTyping, !isTyping);
  }, [isTyping, onStateChange]);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages, isTyping]);

  const handleSend = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!input.trim() || isTyping) return;

    const userMessage: ApplicationMessage = {
      role: 'user',
      text: input,
      timestamp: new Date().toISOString()
    };

    setMessages(prev => [...prev, userMessage]);
    setInput('');
    setIsTyping(true);

    try {
      const response = await getNextApplicationQuestion([...messages, userMessage], applicant);
      
      // Check for Trigger
      if (response.includes("[TRIGGER_SIGNATURE]")) {
         setShowSignatureModal(true);
      }

      const cleanText = response.replace("[TRIGGER_SIGNATURE]", "").replace("[END_INTERVIEW]", "").trim();

      const assistantMessage: ApplicationMessage = {
        role: 'assistant',
        text: cleanText || (response.includes("TRIGGER_SIGNATURE") ? "Please sign below." : response),
        timestamp: new Date().toISOString()
      };

      setMessages(prev => [...prev, assistantMessage]);

      if (response.toLowerCase().includes("[end_interview]")) {
        setTimeout(() => onFinish([...messages, userMessage, assistantMessage], signatureRef.current), 2000);
      }
    } catch (error) {
      console.error(error);
    } finally {
      setIsTyping(false);
    }
  };

  const [fName, lName] = applicant.name.split(' ');

  return (
    <div className="flex-grow flex flex-col h-full bg-white relative">
      
      {showSignatureModal && (
        <SignatureModal 
          firstName={fName || applicant.name} 
          lastName={lName || ''}
          onComplete={(sig) => { 
             signatureRef.current = sig; 
             setShowSignatureModal(false);
             // Inform user via chat
             setMessages(prev => [...prev, {
                role: 'user',
                text: "[DIGITAL SIGNATURE CAPTURED]",
                timestamp: new Date().toISOString()
             }, {
                role: 'assistant',
                text: "Thank you. Your signature has been verified and attached to the application.",
                timestamp: new Date().toISOString()
             }]);
          }} 
          onCancel={() => setShowSignatureModal(false)} 
        />
      )}

      {/* Mobile-only Avatar Header */}
      <div className="md:hidden bg-slate-900 text-white p-4 flex items-center gap-4">
        <div className="w-10 h-10 rounded-full bg-blue-500 flex items-center justify-center font-bold">A</div>
        <div>
          <p className="font-bold text-sm">Angel</p>
          <p className="text-[10px] text-blue-300 uppercase tracking-widest">Recruiter</p>
        </div>
      </div>

      <div ref={scrollRef} className="flex-grow p-4 md:p-8 space-y-6 overflow-y-auto max-h-[550px] bg-slate-50/50">
        {messages.map((m, i) => (
          <div key={i} className={`flex ${m.role === 'user' ? 'justify-end' : 'justify-start'}`}>
            <div className={`max-w-[85%] p-4 rounded-2xl shadow-sm ${
              m.role === 'user' 
                ? 'bg-blue-600 text-white rounded-tr-none' 
                : 'bg-white text-slate-800 border border-slate-200 rounded-tl-none'
            }`}>
              <p className="text-sm md:text-base leading-relaxed whitespace-pre-wrap">{m.text}</p>
            </div>
          </div>
        ))}
        {isTyping && (
          <div className="flex justify-start">
            <div className="bg-white border border-slate-200 p-4 rounded-2xl rounded-tl-none shadow-sm">
              <div className="flex gap-1">
                <div className="w-2 h-2 bg-blue-400 rounded-full animate-bounce"></div>
                <div className="w-2 h-2 bg-blue-400 rounded-full animate-bounce delay-100"></div>
                <div className="w-2 h-2 bg-blue-400 rounded-full animate-bounce delay-200"></div>
              </div>
            </div>
          </div>
        )}
      </div>

      <form onSubmit={handleSend} className="p-6 bg-white border-t border-slate-100 flex gap-3">
        <input 
          disabled={isTyping}
          type="text"
          value={input}
          onChange={(e) => setInput(e.target.value)}
          placeholder="Answer Angel's question..."
          className="flex-grow px-4 py-4 rounded-xl bg-slate-900 border border-slate-800 text-white placeholder-slate-500 focus:ring-2 focus:ring-blue-500 outline-none transition-all"
        />
        <button 
          disabled={isTyping || !input.trim()}
          type="submit"
          className="bg-blue-600 hover:bg-blue-700 disabled:bg-slate-300 text-white px-6 rounded-xl transition-all shadow-lg active:scale-95"
        >
          <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 19l9 2-9-18-9 18 9-2zm0 0v-8" /></svg>
        </button>
      </form>
    </div>
  );
};

export default TextInterview;