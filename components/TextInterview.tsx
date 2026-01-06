
import React, { useState, useEffect, useRef } from 'react';
import { ApplicantInfo, InterviewMessage } from '../types';
import { getNextInterviewQuestion } from '../services/geminiService';

interface TextInterviewProps {
  applicant: ApplicantInfo;
  onFinish: (transcript: InterviewMessage[]) => void;
  onStateChange: (isSpeaking: boolean, isListening: boolean) => void;
}

const TextInterview: React.FC<TextInterviewProps> = ({ applicant, onFinish, onStateChange }) => {
  const [messages, setMessages] = useState<InterviewMessage[]>([
    { 
      role: 'assistant', 
      text: `Hi ${applicant.name.split(' ')[0]}, I'm Angel. I'm so glad you're interested in joining Visiting Angels. To start, could you tell me about your experience in caregiving or senior care?`, 
      timestamp: new Date().toISOString() 
    }
  ]);
  const [input, setInput] = useState('');
  const [isTyping, setIsTyping] = useState(false);
  const scrollRef = useRef<HTMLDivElement>(null);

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

    const userMessage: InterviewMessage = {
      role: 'user',
      text: input,
      timestamp: new Date().toISOString()
    };

    setMessages(prev => [...prev, userMessage]);
    setInput('');
    setIsTyping(true);

    try {
      const response = await getNextInterviewQuestion([...messages, userMessage], applicant);
      
      const assistantMessage: InterviewMessage = {
        role: 'assistant',
        text: response,
        timestamp: new Date().toISOString()
      };

      setMessages(prev => [...prev, assistantMessage]);

      if (response.toLowerCase().includes("[end_interview]")) {
        const cleanMessage = response.replace("[end_interview]", "").trim();
        setMessages(prev => {
          const updated = [...prev];
          updated[updated.length - 1].text = cleanMessage;
          return updated;
        });
        setTimeout(() => onFinish([...messages, userMessage, assistantMessage]), 2000);
      }
    } catch (error) {
      console.error(error);
    } finally {
      setIsTyping(false);
    }
  };

  return (
    <div className="flex-grow flex flex-col h-full bg-white">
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
              <p className="text-sm md:text-base leading-relaxed">{m.text}</p>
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
