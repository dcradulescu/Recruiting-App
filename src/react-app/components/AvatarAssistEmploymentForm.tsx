import React, { useState, useEffect, useRef } from 'react';
import { ApplicantInfo } from '@/shared/types';
import { Sparkles, Send, Volume2, VolumeX, Maximize2, Minimize2, ChevronRight } from 'lucide-react';
import {
  EmploymentFormData,
  INITIAL_FORM_DATA,
  PersonalInfoSection,
  AddressSection,
  EmergencyContactSection,
  EducationSection,
  SkillsSection,
  WorkHistorySection,
  BackgroundSection,
  PreferencesSection
} from './EmploymentFormFields';
import { SignaturePad } from './SignaturePad';

interface AvatarAssistEmploymentFormProps {
  applicant: ApplicantInfo;
  onFinish?: () => void;
}

interface ChatMessage {
  id: string;
  role: 'assistant' | 'user';
  content: string;
  timestamp: Date;
}

const HELP_PROMPTS = [
  "What certifications do I need?",
  "Tell me about the position",
  "How long will this take?",
  "Can you help me fill this out?"
];

export const AvatarAssistEmploymentForm: React.FC<AvatarAssistEmploymentFormProps> = ({
  applicant,
  onFinish
}) => {
  const [formData, setFormData] = useState<EmploymentFormData>({
    ...INITIAL_FORM_DATA,
    firstName: applicant.firstName,
    lastName: applicant.lastName,
    email: applicant.email,
    cellPhone: applicant.phone
  });

  const [chatMessages, setChatMessages] = useState<ChatMessage[]>([]);
  const [userInput, setUserInput] = useState('');
  const [isAvatarSpeaking, setIsAvatarSpeaking] = useState(false);
  const [isMuted, setIsMuted] = useState(false);
  const [isExpanded, setIsExpanded] = useState(false);
  const [showQuickPrompts, setShowQuickPrompts] = useState(true);
  const [currentSection, setCurrentSection] = useState(0);
  const [signature, setSignature] = useState<string>('');
  const chatEndRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  // Auto-scroll chat
  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [chatMessages]);

  // Initial greeting
  useEffect(() => {
    setTimeout(() => {
      const personalizedGreeting = `Hi ${applicant.firstName}, I'm Angel! I'm here to help you through this employment application. Feel free to ask me anything - I can explain any field, give you tips, or we can switch to a full conversation if you prefer. Just let me know what you need! 😊`;
      addAssistantMessage(personalizedGreeting);
    }, 1000);
  }, [applicant.firstName]);

  const addAssistantMessage = (content: string) => {
    setIsAvatarSpeaking(true);
    setChatMessages(prev => [...prev, {
      id: Date.now().toString(),
      role: 'assistant',
      content,
      timestamp: new Date()
    }]);
    
    setTimeout(() => {
      setIsAvatarSpeaking(false);
    }, content.length * 50);
  };

  const handleSendMessage = () => {
    if (!userInput.trim()) return;

    const message = userInput.trim();
    setChatMessages(prev => [...prev, {
      id: Date.now().toString(),
      role: 'user',
      content: message,
      timestamp: new Date()
    }]);
    setUserInput('');
    setShowQuickPrompts(false);

    setTimeout(() => {
      let response = generateResponse(message);
      addAssistantMessage(response);
    }, 500);
  };

  const generateResponse = (userMessage: string): string => {
    const msg = userMessage.toLowerCase();

    if (msg.includes('certification') || msg.includes('cna') || msg.includes('pca')) {
      return "Great question! While certifications like CNA or PCA are helpful, they're not always required. We value hands-on experience and a caring attitude just as much. If you have CPR certification, that's a big plus! What certifications do you have?";
    }

    if (msg.includes('position') || msg.includes('job') || msg.includes('role')) {
      return "We're hiring compassionate caregivers to assist seniors with daily activities. We have two categories: Companion (transportation, housekeeping, errands) and Home Health Aid (bathing, incontinence care, transfers). It's rewarding work where you truly make a difference!";
    }

    if (msg.includes('how long') || msg.includes('time')) {
      return "This application typically takes about 15-20 minutes to complete. But don't worry about rushing - take your time! Your progress is saved automatically, so you can come back anytime.";
    }

    if (msg.includes('help') || msg.includes('explain')) {
      return "Of course! I'm here to help with anything. You can ask me about specific fields, what information we need, or even just chat if you need a break. What would you like to know?";
    }

    return "I'm here to help! Feel free to ask me about any field on the form, or we can chat about the position. What would you like to know?";
  };

  const handleQuickPrompt = (prompt: string) => {
    setUserInput(prompt);
    setTimeout(() => handleSendMessage(), 100);
  };

  const handleFormChange = (field: keyof EmploymentFormData, value: any) => {
    setFormData(prev => ({ ...prev, [field]: value }));
  };

  const handleSubmit = async () => {
    if (!signature) {
      alert("Please sign the application before submitting.");
      return;
    }

    try {
      const response = await fetch('/api/submit-application', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          ...formData,
          signature,
          applicationMode: 'avatar_assist',
          submittedAt: new Date().toISOString()
        })
      });

      if (response.ok) {
        if (onFinish) onFinish();
      } else {
        alert('Error submitting application. Please try again.');
      }
    } catch (error) {
      console.error('Submission error:', error);
      alert('Error submitting application. Please try again.');
    }
  };

  const sections = [
    { title: 'Getting to Know You', component: PersonalInfoSection },
    { title: 'Address & Contact', component: AddressSection },
    { title: 'Emergency Contact', component: EmergencyContactSection },
    { title: 'Education & Training', component: EducationSection },
    { title: 'Skills Assessment', component: SkillsSection },
    { title: 'Work History - Recent', component: (props: any) => <WorkHistorySection {...props} jobNumber={1} /> },
    { title: 'Work History - Previous', component: (props: any) => <WorkHistorySection {...props} jobNumber={2} /> },
    { title: 'Background Check', component: BackgroundSection },
    { title: 'Job Preferences', component: PreferencesSection }
  ];

  const CurrentSection = sections[currentSection].component;

  return (
    <div className="flex h-screen bg-gradient-to-br from-purple-50 via-blue-50 to-pink-50">
      
      {/* Left Panel - Avatar Assistant */}
      <div className={`bg-white border-r border-purple-200 flex flex-col transition-all duration-300 ${isExpanded ? 'w-2/5' : 'w-96'}`}>
        
        {/* Avatar Header */}
        <div className="bg-gradient-to-r from-purple-600 to-blue-600 p-6 text-white">
          <div className="flex items-start justify-between mb-4">
            <div className="flex items-center gap-4">
              <div className="relative">
                <div className="w-16 h-16 rounded-full overflow-hidden border-4 border-white shadow-xl">
                  <img 
                    src="https://019bbe2e-b1fe-7d03-87da-bfdc19dbb890.mochausercontent.com/CaregiverAvatarCircle.png"
                    alt="Angel - Your Assistant"
                    className="w-full h-full object-cover"
                    style={{
                      filter: isAvatarSpeaking ? 'brightness(1.1)' : 'brightness(1)'
                    }}
                  />
                </div>
                {isAvatarSpeaking && (
                  <div className="absolute -bottom-1 -right-1 w-6 h-6 bg-green-400 rounded-full border-2 border-white flex items-center justify-center">
                    <div className="flex gap-0.5">
                      {[1, 2, 3].map((i) => (
                        <div
                          key={i}
                          className="w-0.5 bg-white rounded-full"
                          style={{
                            height: `${4 + (Math.sin(Date.now() / 100 + i) * 2)}px`,
                            animation: 'audioBar 0.6s ease-in-out infinite',
                            animationDelay: `${i * 100}ms`
                          }}
                        />
                      ))}
                    </div>
                  </div>
                )}
              </div>
              
              <div>
                <h2 className="text-xl font-black">Angel</h2>
                <div className="flex items-center gap-2">
                  <div className="w-2 h-2 bg-green-400 rounded-full animate-pulse" />
                  <span className="text-sm font-medium opacity-90">Ready to help</span>
                </div>
              </div>
            </div>

            <div className="flex gap-2">
              <button
                onClick={() => setIsMuted(!isMuted)}
                className="p-2 bg-white/20 hover:bg-white/30 rounded-lg transition-colors"
              >
                {isMuted ? <VolumeX className="w-4 h-4" /> : <Volume2 className="w-4 h-4" />}
              </button>
              <button
                onClick={() => setIsExpanded(!isExpanded)}
                className="p-2 bg-white/20 hover:bg-white/30 rounded-lg transition-colors"
              >
                {isExpanded ? <Minimize2 className="w-4 h-4" /> : <Maximize2 className="w-4 h-4" />}
              </button>
            </div>
          </div>

          <p className="text-sm font-medium opacity-90">
            I'm here to answer questions, explain fields, or help you through the application!
          </p>
        </div>

        {/* Chat Messages */}
        <div className="flex-1 overflow-y-auto p-6 space-y-4">
          {chatMessages.map((msg) => (
            <div
              key={msg.id}
              className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'} animate-in slide-in-from-bottom-2 fade-in duration-300`}
            >
              <div className={`
                max-w-[85%] rounded-2xl px-4 py-3 shadow-md
                ${msg.role === 'user'
                  ? 'bg-gradient-to-r from-blue-500 to-purple-500 text-white rounded-br-sm'
                  : 'bg-gradient-to-r from-purple-100 to-blue-100 text-slate-800 rounded-bl-sm border border-purple-200'
                }
              `}>
                {msg.role === 'assistant' && (
                  <div className="flex items-center gap-2 mb-2">
                    <Sparkles className="w-4 h-4 text-purple-600" />
                    <span className="text-xs font-bold text-purple-600">Angel</span>
                  </div>
                )}
                <p className="text-sm font-medium leading-relaxed whitespace-pre-wrap">
                  {msg.content}
                </p>
              </div>
            </div>
          ))}

          {isAvatarSpeaking && (
            <div className="flex justify-start animate-in slide-in-from-bottom-2 fade-in duration-300">
              <div className="bg-gradient-to-r from-purple-100 to-blue-100 rounded-2xl rounded-bl-sm px-4 py-3 shadow-md border border-purple-200">
                <div className="flex items-center gap-2">
                  <div className="w-2 h-2 bg-purple-400 rounded-full animate-bounce" style={{ animationDelay: '0ms' }} />
                  <div className="w-2 h-2 bg-purple-400 rounded-full animate-bounce" style={{ animationDelay: '150ms' }} />
                  <div className="w-2 h-2 bg-purple-400 rounded-full animate-bounce" style={{ animationDelay: '300ms' }} />
                </div>
              </div>
            </div>
          )}

          <div ref={chatEndRef} />
        </div>

        {/* Quick Prompts */}
        {showQuickPrompts && chatMessages.length === 1 && (
          <div className="px-6 pb-4 space-y-2">
            <p className="text-xs font-bold text-slate-500 uppercase tracking-wider mb-2">Quick questions:</p>
            {HELP_PROMPTS.map((prompt, idx) => (
              <button
                key={idx}
                onClick={() => handleQuickPrompt(prompt)}
                className="w-full px-4 py-2 bg-gradient-to-r from-purple-100 to-blue-100 hover:from-purple-200 hover:to-blue-200 text-left text-sm font-medium text-slate-700 rounded-xl transition-all hover:scale-105 border border-purple-200"
              >
                {prompt}
              </button>
            ))}
          </div>
        )}

        {/* Chat Input */}
        <div className="p-6 border-t border-purple-200 bg-gradient-to-r from-purple-50 to-blue-50">
          <div className="flex gap-3">
            <input
              ref={inputRef}
              type="text"
              value={userInput}
              onChange={(e) => setUserInput(e.target.value)}
              onKeyPress={(e) => e.key === 'Enter' && handleSendMessage()}
              placeholder="Ask me anything..."
              className="flex-1 px-4 py-3 border-2 border-purple-200 focus:border-purple-400 rounded-xl focus:outline-none focus:ring-4 focus:ring-purple-100 transition-all font-medium"
            />
            <button
              onClick={handleSendMessage}
              disabled={!userInput.trim()}
              className="px-4 py-3 bg-gradient-to-r from-purple-600 to-blue-600 text-white rounded-xl hover:shadow-xl disabled:opacity-50 disabled:cursor-not-allowed transition-all hover:scale-105"
            >
              <Send className="w-5 h-5" />
            </button>
          </div>
        </div>
      </div>

      {/* Right Panel - Application Form */}
      <div className="flex-1 overflow-y-auto">
        <div className="max-w-3xl mx-auto p-8">
          
          {/* Header */}
          <div className="mb-8">
            <h1 className="text-3xl font-black text-slate-900 mb-2">Employment Application</h1>
            <p className="text-slate-600 font-medium">
              Fill out the form below. Angel is here on the left if you need any help!
            </p>
          </div>

          {/* Progress Tabs */}
          <div className="flex gap-2 mb-8 overflow-x-auto pb-2">
            {sections.map((section, idx) => (
              <button
                key={idx}
                onClick={() => setCurrentSection(idx)}
                className={`
                  px-4 py-2 rounded-xl font-bold text-sm whitespace-nowrap transition-all
                  ${currentSection === idx
                    ? 'bg-gradient-to-r from-purple-600 to-blue-600 text-white shadow-lg'
                    : 'bg-white text-slate-600 hover:bg-slate-100 border border-slate-200'
                  }
                `}
              >
                {idx + 1}. {section.title}
              </button>
            ))}
          </div>

          {/* Form Section */}
          <div className="bg-white rounded-3xl shadow-xl border border-slate-100 p-8 mb-8">
            <h2 className="text-2xl font-black text-slate-900 mb-6">
              {sections[currentSection].title}
            </h2>

            {currentSection < sections.length - 1 ? (
              <CurrentSection data={formData} onChange={handleFormChange} />
            ) : (
              <div className="space-y-6">
                <PreferencesSection data={formData} onChange={handleFormChange} />
                
                <div className="mt-8 pt-8 border-t border-slate-200">
                  <h3 className="text-lg font-black text-slate-800 mb-4">Authorization Signature</h3>
                  <SignaturePad
                    onSign={(sig) => setSignature(sig)}
                    value={signature}
                  />
                </div>
              </div>
            )}

            {/* Navigation Buttons */}
            <div className="flex gap-4 mt-8">
              {currentSection > 0 && (
                <button
                  onClick={() => setCurrentSection(prev => prev - 1)}
                  className="px-6 py-3 bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold rounded-xl transition-all"
                >
                  ← Previous
                </button>
              )}
              {currentSection < sections.length - 1 ? (
                <button
                  onClick={() => setCurrentSection(prev => prev + 1)}
                  className="flex-1 px-6 py-3 bg-gradient-to-r from-purple-600 to-blue-600 hover:from-purple-700 hover:to-blue-700 text-white font-bold rounded-xl transition-all shadow-lg hover:shadow-xl flex items-center justify-center gap-2"
                >
                  Next Section
                  <ChevronRight className="w-5 h-5" />
                </button>
              ) : (
                <button
                  onClick={handleSubmit}
                  disabled={!signature}
                  className={`flex-1 px-6 py-3 font-bold rounded-xl transition-all shadow-lg ${
                    signature
                      ? 'bg-gradient-to-r from-green-600 to-emerald-600 hover:from-green-700 hover:to-emerald-700 text-white hover:shadow-xl'
                      : 'bg-slate-200 text-slate-400 cursor-not-allowed'
                  }`}
                >
                  Submit Application
                </button>
              )}
            </div>
          </div>
        </div>
      </div>

      <style>{`
        @keyframes audioBar {
          0%, 100% { opacity: 0.6; }
          50% { opacity: 1; }
        }
      `}</style>
    </div>
  );
};
