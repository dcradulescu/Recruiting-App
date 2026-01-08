
import React, { useState, useEffect, useRef } from 'react';
import { ApplicantInfo, ApplicationMessage, ApplicationStage } from '../types';
import { getNextApplicationQuestion } from '../services/geminiService';
import ResidencyUploadModal from './ResidencyUploadModal';
import SignatureModal from './SignatureModal';

interface TextApplicationProps {
  applicant: ApplicantInfo;
  onFinish: (history: ApplicationMessage[], signatureBase64?: string) => void;
  onStateChange: (isSpeaking: boolean, isListening: boolean) => void;
  onStageChange: (stage: ApplicationStage) => void;
  onTranscriptUpdate: (history: ApplicationMessage[]) => void;
}

const TextApplication: React.FC<TextApplicationProps> = ({ applicant, onFinish, onStateChange, onStageChange, onTranscriptUpdate }) => {
  const [messages, setMessages] = useState<ApplicationMessage[]>([
    { 
      role: 'assistant', 
      text: `Hello ${applicant.name.split(' ')[0]}! I'm Angel, the Senior Recruiter here at Visiting Angels. I'm so glad you're interested in becoming an 'angel' (no pun intended)! My role as a recruiter here at Visiting Angels is to support you through the hiring process. Today is application day, and that's your first step! We can just have a conversation; I'll ask you questions and then I'll fill out the application for you based on your answers. It usually takes about 10 minutes. Are you ready to begin?`, 
      timestamp: new Date().toISOString() 
    }
  ]);
  const [input, setInput] = useState('');
  const [isTyping, setIsTyping] = useState(false);
  const [showUploadModal, setShowUploadModal] = useState(false);
  const [showSignatureModal, setShowSignatureModal] = useState(false);
  const scrollRef = useRef<HTMLDivElement>(null);
  const pendingFinishRef = useRef(false);

  useEffect(() => {
    onStateChange(isTyping, !isTyping);
  }, [isTyping, onStateChange]);

  useEffect(() => {
    onTranscriptUpdate(messages);
  }, [messages, onTranscriptUpdate]);

  useEffect(() => {
    if (scrollRef.current) scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
  }, [messages, isTyping]);

  const handleSend = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!input.trim() || isTyping) return;
    const userMessage: ApplicationMessage = { role: 'user', text: input, timestamp: new Date().toISOString() };
    const updatedWithUser = [...messages, userMessage];
    setMessages(updatedWithUser);
    setInput('');
    setIsTyping(true);
    try {
      const response = await getNextApplicationQuestion(updatedWithUser, applicant);
      
      if (response.includes("[STAGE:RESIDENCY]")) onStageChange(ApplicationStage.RESIDENCY);
      if (response.includes("[STAGE:BACKGROUND]")) onStageChange(ApplicationStage.BACKGROUND);
      if (response.includes("[STAGE:CREDENTIALS]")) onStageChange(ApplicationStage.CREDENTIALS);
      if (response.includes("[STAGE:EXPERIENCE]")) onStageChange(ApplicationStage.EXPERIENCE);
      if (response.includes("[STAGE:FINAL]")) onStageChange(ApplicationStage.FINAL);
      
      // Handle triggers
      if (response.includes("[TRIGGER_UPLOAD]")) setShowUploadModal(true);
      if (response.includes("[TRIGGER_SIGNATURE]")) setShowSignatureModal(true);

      const assistantMessage: ApplicationMessage = { role: 'assistant', text: response, timestamp: new Date().toISOString() };
      setMessages(prev => [...prev, assistantMessage]);
      
      if (response.toLowerCase().includes("[end_application]")) {
        const clean = response.replace("[end_application]", "").trim();
        setMessages(prev => {
          const updated = [...prev];
          updated[updated.length - 1].text = clean;
          return updated;
        });
        // Only auto-finish if we haven't triggered the signature modal (which handles finish itself)
        // or if signature was already done.
        if (!response.includes("[TRIGGER_SIGNATURE]")) {
           setTimeout(() => onFinish([...updatedWithUser, assistantMessage]), 2000);
        } else {
           pendingFinishRef.current = true;
        }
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
            setShowSignatureModal(false); 
            onFinish(messages, sig); 
          }} 
          onCancel={() => setShowSignatureModal(false)} 
        />
      )}

      <div ref={scrollRef} className="flex-grow p-10 space-y-8 overflow-y-auto bg-slate-50/30">
        {messages.map((m, i) => (
          <div key={i} className={`flex ${m.role === 'user' ? 'justify-end' : 'justify-start'}`}>
            <div className={`max-w-[80%] p-6 rounded-[32px] shadow-sm font-medium ${m.role === 'user' ? 'bg-[#1a5a96] text-white rounded-tr-none' : 'bg-white text-slate-800 border border-slate-100 rounded-tl-none'}`}>
              <p className="text-lg leading-relaxed">{m.text.replace(/\[[^\]]*\]/g, '').trim()}</p>
            </div>
          </div>
        ))}
        {isTyping && <div className="flex gap-2 p-4 animate-pulse"><div className="w-2 h-2 bg-[#1a5a96] rounded-full"></div><div className="w-2 h-2 bg-[#1a5a96] rounded-full delay-100"></div><div className="w-2 h-2 bg-[#1a5a96] rounded-full delay-200"></div></div>}
      </div>
      <form onSubmit={handleSend} className="p-10 bg-white border-t border-slate-100 flex gap-4">
        <input disabled={isTyping} type="text" value={input} onChange={(e) => setInput(e.target.value)} placeholder="Answer Angel..." className="flex-grow px-8 py-6 rounded-3xl bg-slate-900 border border-slate-800 text-white placeholder-slate-500 outline-none focus:ring-4 focus:ring-[#1a5a96]/10" />
        <button disabled={isTyping || !input.trim()} type="submit" className="bg-[#1a5a96] text-white px-10 rounded-3xl shadow-xl hover:bg-[#154272] transition-all"><svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 19l9 2-9-18-9 18 9-2zm0 0v-8" /></svg></button>
      </form>
    </div>
  );
};

export default TextApplication;
