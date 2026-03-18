import React, { useState, useEffect, useRef } from 'react';
import { ApplicantInfo } from '@/shared/types';
import { Mic, MicOff, Video, VideoOff, PhoneOff, Monitor, MoreHorizontal, FileText, Download, ChevronDown, ChevronUp, CheckCircle, Circle } from 'lucide-react';
import {
  EmploymentFormData,
  INITIAL_FORM_DATA
} from './EmploymentFormFields';

interface VideoApplicationFormProps {
  applicant: ApplicantInfo;
  onFinish?: () => void;
}

interface ApplicationQuestion {
  id: string;
  question: string;
  field: keyof EmploymentFormData;
  type: 'text' | 'date' | 'select' | 'multiselect' | 'boolean' | 'textarea';
  options?: string[];
}

interface AnsweredQuestion {
  questionId: string;
  question: string;
  answer: string;
}

const APPLICATION_QUESTIONS: ApplicationQuestion[] = [
  { id: '1', question: "Let's start with the basics. What's your full legal name?", field: 'firstName', type: 'text' },
  { id: '2', question: "Great! And what's your maiden name or any aliases you've used?", field: 'maidenName', type: 'text' },
  { id: '3', question: "What's the best phone number to reach you at?", field: 'cellPhone', type: 'text' },
  { id: '4', question: "And your date of birth?", field: 'birthDate', type: 'date' },
  { id: '5', question: "Perfect. What's your current home address?", field: 'currentAddress1', type: 'text' },
  { id: '6', question: "How long have you lived at this address? Have you been in South Carolina for at least 12 months?", field: 'livedInSC12Months', type: 'select', options: ['Yes', 'No'] },
  { id: '7', question: "Do you have a reliable vehicle for getting to work?", field: 'ownsVehicle', type: 'select', options: ['Yes', 'No'] },
  { id: '8', question: "Who should we contact in case of emergency?", field: 'emergencyFirstName', type: 'text' },
  { id: '9', question: "How many years of caregiving experience do you have?", field: 'yearsExperience', type: 'text' },
  { id: '10', question: "Do you have any certifications like CNA, PCA, or CPR? Tell me about them.", field: 'cert1', type: 'text' },
  { id: '11', question: "Now let's talk about your skills. I'm going to mention different caregiving tasks. Just say 'yes' if you're comfortable doing them. First, are you experienced with helping people walk or move around?", field: 'skillAmbulation', type: 'boolean' },
  { id: '12', question: "How about bathing - including bed baths, showers, and tub baths?", field: 'skillBedBath', type: 'boolean' },
  { id: '13', question: "Are you comfortable helping with dressing and grooming?", field: 'skillDressing', type: 'boolean' },
  { id: '14', question: "What about incontinence care and changing adult briefs?", field: 'skillIncontinenceCleaning', type: 'boolean' },
  { id: '15', question: "Can you help with feeding?", field: 'skillFeeding', type: 'boolean' },
  { id: '16', question: "Are you experienced with medication reminders?", field: 'skillMedicationReminders', type: 'boolean' },
  { id: '17', question: "How about transferring patients - using gait belts, Hoyer lifts, or transfer boards?", field: 'skillTransferring', type: 'boolean' },
  { id: '18', question: "Have you worked with patients who have conditions like diabetes, stroke, CHF, or Parkinson's?", field: 'skillDiabetes', type: 'boolean' },
  { id: '19', question: "Are you comfortable with end-of-life care and taking vital signs?", field: 'skillEndOfLife', type: 'boolean' },
  { id: '20', question: "Which type of caregiver position are you interested in - Companion or Home Health Aide?", field: 'caregiverCategory', type: 'select', options: ['Companion', 'Home Health Aide'] },
  { id: '21', question: "Are you comfortable with light housekeeping duties?", field: 'lightHousekeepingOk', type: 'select', options: ['Yes', 'No'] },
  { id: '22', question: "Tell me about your most recent caregiving job. Where did you work?", field: 'lastCompany', type: 'text' },
  { id: '23', question: "What was your position there?", field: 'lastPosition', type: 'text' },
  { id: '24', question: "What were your main responsibilities in that role?", field: 'lastJobDuties', type: 'textarea' },
  { id: '25', question: "Why did you leave that position?", field: 'lastLeaveReason', type: 'textarea' },
  { id: '26', question: "Are you a U.S. citizen or authorized to work in the United States?", field: 'isUSCitizen', type: 'select', options: ['Yes', 'No'] },
  { id: '27', question: "Have you ever been convicted of a crime? If yes, please explain.", field: 'hasCriminalRecord', type: 'select', options: ['Yes', 'No'] },
  { id: '28', question: "What's your desired hourly pay rate?", field: 'desiredHourlyPay', type: 'text' },
  { id: '29', question: "How many hours per week would you like to work?", field: 'idealHoursPerWeek', type: 'text' },
  { id: '30', question: "When would you be able to start?", field: 'desiredStartDate', type: 'date' },
  { id: '31', question: "Do you prefer working days or nights?", field: 'daysOrNights', type: 'select', options: ['Days', 'Nights', 'Either'] },
  { id: '32', question: "Are you available to work weekends?", field: 'availableWeekends', type: 'select', options: ['Yes', 'No'] },
  { id: '33', question: "Finally, what are you looking for in a team or workplace?", field: 'lookingForInTeam', type: 'textarea' }
];

const RESOURCES = [
  { id: 1, title: 'Frequently Asked Questions', filename: 'FAQ.pdf', description: 'Common questions about working with us' },
  { id: 2, title: 'Job Description', filename: 'Job-Description.pdf', description: 'Detailed role responsibilities' },
  { id: 3, title: 'Hiring Process Overview', filename: 'Hiring-Process.pdf', description: 'What to expect next' },
  { id: 4, title: 'Benefits Package', filename: 'Benefits.pdf', description: 'Healthcare, PTO, and more' }
];

export const VideoApplicationForm: React.FC<VideoApplicationFormProps> = ({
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

  const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0);
  const [userInput, setUserInput] = useState('');
  const [currentQuestion, setCurrentQuestion] = useState('');
  const [answeredQuestions, setAnsweredQuestions] = useState<AnsweredQuestion[]>([]);
  const [isAvatarSpeaking, setIsAvatarSpeaking] = useState(false);
  const [isVideoOn, setIsVideoOn] = useState(true);
  const [isMicOn, setIsMicOn] = useState(true);
  const [isListening, setIsListening] = useState(false);
  const [showWelcome, setShowWelcome] = useState(true);
  const [showResources, setShowResources] = useState(true);
  const [showQuestions, setShowQuestions] = useState(true);
  const videoRef = useRef<HTMLVideoElement>(null);
  const questionRefs = useRef<{ [key: string]: HTMLDivElement | null }>({});
  const speechSynthRef = useRef<SpeechSynthesisUtterance | null>(null);

  // Text-to-speech function
  const speakText = (text: string) => {
    // Cancel any ongoing speech
    if (speechSynthRef.current) {
      window.speechSynthesis.cancel();
    }

    const utterance = new SpeechSynthesisUtterance(text);
    
    // Configure voice settings for a friendly, professional female voice
    utterance.rate = 0.9; // Slightly slower for clarity
    utterance.pitch = 1.1; // Slightly higher pitch
    utterance.volume = 1.0;
    
    // Try to select a female voice
    const voices = window.speechSynthesis.getVoices();
    const femaleVoice = voices.find(voice => 
      voice.name.includes('Female') || 
      voice.name.includes('Samantha') ||
      voice.name.includes('Victoria') ||
      voice.name.includes('Google US English Female')
    ) || voices.find(voice => voice.lang.startsWith('en'));
    
    if (femaleVoice) {
      utterance.voice = femaleVoice;
    }

    utterance.onstart = () => {
      setIsAvatarSpeaking(true);
    };

    utterance.onend = () => {
      setIsAvatarSpeaking(false);
    };

    utterance.onerror = () => {
      setIsAvatarSpeaking(false);
    };

    speechSynthRef.current = utterance;
    window.speechSynthesis.speak(utterance);
  };

  useEffect(() => {
    // Initialize webcam
    if (videoRef.current && isVideoOn) {
      navigator.mediaDevices.getUserMedia({ video: true, audio: false })
        .then(stream => {
          if (videoRef.current) {
            videoRef.current.srcObject = stream;
          }
        })
        .catch(err => console.error('Camera access error:', err));
    }
  }, []);

  useEffect(() => {
    // Load voices (needed for some browsers)
    const loadVoices = () => {
      window.speechSynthesis.getVoices();
    };
    
    loadVoices();
    if (window.speechSynthesis.onvoiceschanged !== undefined) {
      window.speechSynthesis.onvoiceschanged = loadVoices;
    }
  }, []);

  useEffect(() => {
    // Show welcome message and speak it automatically
    if (showWelcome) {
      const welcomeMessage = `Hi ${applicant.firstName}! I'm Angel, and I'll be helping you complete your application today. This will be just like a friendly conversation - we'll go through some questions together, and you can answer naturally. Ready to get started?`;
      setCurrentQuestion(welcomeMessage);
      
      // Automatically speak the welcome message after a brief delay
      setTimeout(() => {
        speakText(welcomeMessage);
      }, 500);
    }
  }, [applicant.firstName, showWelcome]);

  useEffect(() => {
    // Auto-scroll to current question
    if (!showWelcome && currentQuestionIndex < APPLICATION_QUESTIONS.length) {
      const questionId = APPLICATION_QUESTIONS[currentQuestionIndex].id;
      const element = questionRefs.current[questionId];
      if (element) {
        element.scrollIntoView({ behavior: 'smooth', block: 'center' });
      }
    }
  }, [currentQuestionIndex, showWelcome]);

  const handleStartApplication = () => {
    setShowWelcome(false);
    askNextQuestion(0);
  };

  const askNextQuestion = (index: number) => {
    if (index < APPLICATION_QUESTIONS.length) {
      const question = APPLICATION_QUESTIONS[index];
      setCurrentQuestion(question.question);
      speakText(question.question);
    } else {
      // Application complete
      const completionMessage = "Perfect! We've covered everything. Thank you so much for your time today. I'm going to submit your application now. We'll be in touch soon!";
      setCurrentQuestion(completionMessage);
      speakText(completionMessage);
      setTimeout(() => {
        submitApplication();
      }, 5000);
    }
  };

  const handleSubmitAnswer = () => {
    if (!userInput.trim()) return;

    const answer = userInput.trim();
    
    // Process the answer
    if (currentQuestionIndex < APPLICATION_QUESTIONS.length) {
      const question = APPLICATION_QUESTIONS[currentQuestionIndex];
      
      let value: any = answer;
      if (question.type === 'boolean') {
        const lowerAnswer = answer.toLowerCase();
        value = lowerAnswer.includes('yes') || lowerAnswer.includes('yeah') || lowerAnswer.includes('sure');
      }

      setFormData(prev => ({
        ...prev,
        [question.field]: value
      }));

      // Add to answered questions
      setAnsweredQuestions(prev => [...prev, {
        questionId: question.id,
        question: question.question,
        answer: answer
      }]);

      setUserInput('');
      
      // Move to next question
      setTimeout(() => {
        const nextIndex = currentQuestionIndex + 1;
        setCurrentQuestionIndex(nextIndex);
        askNextQuestion(nextIndex);
      }, 1000);
    }
  };

  const submitApplication = async () => {
    try {
      const response = await fetch('/api/submit-application', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          ...formData,
          applicationMode: 'interactive',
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

  const toggleVideo = () => {
    setIsVideoOn(!isVideoOn);
    if (videoRef.current && videoRef.current.srcObject) {
      const stream = videoRef.current.srcObject as MediaStream;
      stream.getVideoTracks().forEach(track => {
        track.enabled = !isVideoOn;
      });
    }
  };

  const toggleMic = () => {
    setIsMicOn(!isMicOn);
  };

  const handleVoiceInput = () => {
    setIsListening(!isListening);
    // In a real implementation, this would use the Web Speech API
  };

  const handleDownload = (filename: string) => {
    // In a real implementation, this would download the actual file
    console.log('Downloading:', filename);
    alert(`Downloading ${filename}`);
  };

  const isQuestionAnswered = (questionId: string) => {
    return answeredQuestions.some(aq => aq.questionId === questionId);
  };

  const getAnswerForQuestion = (questionId: string) => {
    return answeredQuestions.find(aq => aq.questionId === questionId)?.answer || '';
  };

  const progress = ((currentQuestionIndex + 1) / APPLICATION_QUESTIONS.length) * 100;

  return (
    <div className="h-screen bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900 flex flex-col">
      
      {/* Top Bar - Zoom Style */}
      <div className="bg-black/40 backdrop-blur-sm px-4 py-2 flex items-center justify-between border-b border-white/10">
        <div className="flex items-center gap-3">
          <div className="w-2 h-2 bg-red-500 rounded-full animate-pulse" />
          <span className="text-white text-sm font-semibold">Interactive Application Session</span>
        </div>
        
        <div className="flex items-center gap-4">
          <div className="text-xs text-white/70">
            Question {currentQuestionIndex + 1} of {APPLICATION_QUESTIONS.length}
          </div>
          <div className="w-32 h-1.5 bg-white/20 rounded-full overflow-hidden">
            <div 
              className="h-full bg-gradient-to-r from-green-400 to-emerald-400 transition-all duration-500"
              style={{ width: `${progress}%` }}
            />
          </div>
        </div>
      </div>

      {/* Main Content Area */}
      <div className="flex-1 flex overflow-hidden">
        
        {/* Left Sidebar - Questions Tracker */}
        <div className="w-96 bg-slate-900/50 backdrop-blur-sm border-r border-white/10 flex flex-col">
          <div className="p-4 border-b border-white/10">
            <button
              onClick={() => setShowQuestions(!showQuestions)}
              className="w-full flex items-center justify-between text-white hover:bg-white/10 rounded-lg p-3 transition-colors"
            >
              <div className="flex items-center gap-2">
                <Circle className="w-5 h-5 text-blue-400" />
                <span className="font-bold">Application Progress</span>
              </div>
              {showQuestions ? <ChevronUp className="w-5 h-5" /> : <ChevronDown className="w-5 h-5" />}
            </button>
          </div>

          {showQuestions && (
            <div className="flex-1 overflow-y-auto p-4 space-y-2">
              {APPLICATION_QUESTIONS.map((q, index) => {
                const isAnswered = isQuestionAnswered(q.id);
                const isCurrent = index === currentQuestionIndex && !showWelcome;
                const answer = getAnswerForQuestion(q.id);

                return (
                  <div
                    key={q.id}
                    ref={(el) => { questionRefs.current[q.id] = el; }}
                    className={`rounded-xl p-4 border transition-all ${
                      isCurrent
                        ? 'bg-blue-500/20 border-blue-500/50 shadow-lg'
                        : isAnswered
                        ? 'bg-green-500/10 border-green-500/30'
                        : 'bg-white/5 border-white/10'
                    }`}
                  >
                    <div className="flex items-start gap-3">
                      <div className="flex-shrink-0 mt-1">
                        {isAnswered ? (
                          <div className="w-6 h-6 bg-green-500 rounded-full flex items-center justify-center">
                            <CheckCircle className="w-4 h-4 text-white fill-current" />
                          </div>
                        ) : (
                          <div className={`w-6 h-6 rounded-full flex items-center justify-center ${
                            isCurrent ? 'bg-blue-500' : 'bg-white/20'
                          }`}>
                            <span className="text-xs font-bold text-white">{index + 1}</span>
                          </div>
                        )}
                      </div>
                      
                      <div className="flex-1 min-w-0">
                        <p className={`text-sm font-medium leading-snug mb-1 ${
                          isCurrent ? 'text-blue-200' : isAnswered ? 'text-green-200' : 'text-white/70'
                        }`}>
                          {q.question}
                        </p>
                        
                        {isAnswered && answer && (
                          <div className="mt-2 p-2 bg-white/10 rounded-lg border border-white/10">
                            <div className="text-xs font-bold text-green-300 mb-1">Your Answer:</div>
                            <p className="text-xs text-white/90 leading-relaxed">
                              {answer}
                            </p>
                          </div>
                        )}

                        {isCurrent && !isAnswered && (
                          <div className="mt-2 flex items-center gap-1">
                            <div className="w-1.5 h-1.5 bg-blue-400 rounded-full animate-bounce" style={{ animationDelay: '0ms' }} />
                            <div className="w-1.5 h-1.5 bg-blue-400 rounded-full animate-bounce" style={{ animationDelay: '150ms' }} />
                            <div className="w-1.5 h-1.5 bg-blue-400 rounded-full animate-bounce" style={{ animationDelay: '300ms' }} />
                          </div>
                        )}
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        {/* Center - Video Area */}
        <div className="flex-1 relative bg-black overflow-hidden">
          {/* Angel's Video - Main/Speaker View */}
          <div className="absolute inset-0">
            <div className="w-full h-full relative">
              <img 
                src="https://019bc9be-70f3-7bdf-8ed9-1705f36f0b6a.mochausercontent.com/angel-recruiter-avatar.png"
                alt="Angel - Application Assistant"
                className="w-full h-full object-cover"
                style={{
                  filter: isAvatarSpeaking ? 'brightness(1.1)' : 'brightness(1)',
                  transition: 'filter 0.3s'
                }}
              />
              
              {/* Name tag */}
              <div className="absolute bottom-6 left-6 bg-black/60 backdrop-blur-md px-4 py-2 rounded-lg border border-white/20">
                <div className="flex items-center gap-2">
                  <div className="text-white font-bold text-lg">Angel - Application Assistant</div>
                  {isAvatarSpeaking && (
                    <div className="flex gap-1 ml-2">
                      {[1, 2, 3].map((i) => (
                        <div
                          key={i}
                          className="w-1 bg-green-400 rounded-full"
                          style={{
                            height: `${12 + (Math.sin(Date.now() / 100 + i) * 4)}px`,
                            animation: 'audioBar 0.6s ease-in-out infinite',
                            animationDelay: `${i * 100}ms`
                          }}
                        />
                      ))}
                    </div>
                  )}
                </div>
              </div>

              {/* Current Question Display - Top Center */}
              <div className="absolute top-6 left-1/2 -translate-x-1/2 max-w-3xl w-full px-6">
                <div className="bg-white/95 backdrop-blur-xl rounded-2xl shadow-2xl p-6 border border-white/20">
                  <div className="flex items-start gap-3">
                    <div className="w-10 h-10 bg-blue-500 rounded-xl flex items-center justify-center flex-shrink-0">
                      <span className="text-white font-black text-lg">{!showWelcome ? currentQuestionIndex + 1 : '👋'}</span>
                    </div>
                    <div className="flex-1">
                      <div className="text-xs font-bold text-blue-600 uppercase tracking-wider mb-2">
                        {showWelcome ? 'Welcome' : 'Current Question'}
                      </div>
                      <p className="text-lg font-semibold text-slate-900 leading-relaxed">
                        {currentQuestion}
                      </p>
                    </div>
                  </div>
                </div>
              </div>

              {/* Your Video - Picture in Picture (Bottom Right) */}
              <div className="absolute bottom-6 right-6 w-80 aspect-video rounded-xl overflow-hidden shadow-2xl border-2 border-white/30">
                {isVideoOn ? (
                  <video
                    ref={videoRef}
                    autoPlay
                    muted
                    playsInline
                    className="w-full h-full object-cover mirror"
                  />
                ) : (
                  <div className="w-full h-full bg-slate-800 flex items-center justify-center">
                    <VideoOff className="w-12 h-12 text-white/50" />
                  </div>
                )}
                <div className="absolute top-3 left-3 bg-black/70 backdrop-blur-sm px-3 py-1 rounded-lg">
                  <span className="text-sm font-bold text-white">You</span>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Right Sidebar - Resources Panel */}
        <div className="w-80 bg-slate-900/50 backdrop-blur-sm border-l border-white/10 flex flex-col">
          <div className="p-4 border-b border-white/10">
            <button
              onClick={() => setShowResources(!showResources)}
              className="w-full flex items-center justify-between text-white hover:bg-white/10 rounded-lg p-3 transition-colors"
            >
              <div className="flex items-center gap-2">
                <FileText className="w-5 h-5 text-purple-400" />
                <span className="font-bold">Resources</span>
              </div>
              {showResources ? <ChevronUp className="w-5 h-5" /> : <ChevronDown className="w-5 h-5" />}
            </button>
          </div>

          {showResources && (
            <div className="flex-1 overflow-y-auto p-4 space-y-3">
              {RESOURCES.map((resource) => (
                <div
                  key={resource.id}
                  className="bg-white/10 backdrop-blur-sm rounded-xl p-4 border border-white/10 hover:bg-white/15 transition-all group"
                >
                  <div className="flex items-start gap-3">
                    <div className="w-10 h-10 bg-purple-500/20 rounded-lg flex items-center justify-center flex-shrink-0 group-hover:bg-purple-500/30 transition-colors">
                      <FileText className="w-5 h-5 text-purple-400" />
                    </div>
                    <div className="flex-1 min-w-0">
                      <h4 className="text-white font-bold text-sm mb-1">{resource.title}</h4>
                      <p className="text-white/60 text-xs mb-3">{resource.description}</p>
                      <button
                        onClick={() => handleDownload(resource.filename)}
                        className="flex items-center gap-2 px-3 py-1.5 bg-purple-500 hover:bg-purple-600 text-white text-xs font-bold rounded-lg transition-colors"
                      >
                        <Download className="w-3.5 h-3.5" />
                        Download
                      </button>
                    </div>
                  </div>
                </div>
              ))}

              <div className="mt-4 p-4 bg-blue-500/10 border border-blue-500/20 rounded-xl">
                <p className="text-blue-200 text-xs font-medium leading-relaxed">
                  💡 <strong>Tip:</strong> Download these resources to review while completing your application.
                </p>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Bottom Controls - Zoom Style */}
      <div className="bg-black/40 backdrop-blur-sm px-6 py-4 border-t border-white/10">
        <div className="max-w-7xl mx-auto">
          
          {/* Answer Input Area */}
          <div className="mb-4">
            <div className="flex gap-3">
              <button
                onClick={handleVoiceInput}
                className={`p-4 rounded-xl transition-all ${
                  isListening
                    ? 'bg-red-500 hover:bg-red-600 text-white shadow-lg shadow-red-500/30'
                    : 'bg-white/20 hover:bg-white/30 text-white'
                }`}
                title="Use voice input"
              >
                <Mic className="w-5 h-5" />
              </button>
              
              <input
                type="text"
                value={userInput}
                onChange={(e) => setUserInput(e.target.value)}
                onKeyPress={(e) => e.key === 'Enter' && (showWelcome ? handleStartApplication() : handleSubmitAnswer())}
                placeholder={showWelcome ? "Type 'yes' to begin..." : "Type your answer here..."}
                className="flex-1 px-6 py-4 bg-white/10 backdrop-blur-sm border-2 border-white/20 focus:border-white/40 rounded-xl focus:outline-none focus:ring-4 focus:ring-white/10 transition-all font-medium text-white placeholder:text-white/50"
              />
              
              <button
                onClick={showWelcome ? handleStartApplication : handleSubmitAnswer}
                disabled={!userInput.trim()}
                className="px-8 py-4 bg-gradient-to-r from-blue-500 to-purple-500 hover:from-blue-600 hover:to-purple-600 text-white rounded-xl font-bold transition-all shadow-lg hover:shadow-xl disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {showWelcome ? 'Start' : 'Submit'}
              </button>
            </div>
          </div>

          {/* Video Controls */}
          <div className="flex items-center justify-center gap-3">
            <button
              onClick={toggleMic}
              className={`p-4 rounded-xl transition-all ${
                isMicOn 
                  ? 'bg-white/20 hover:bg-white/30 text-white' 
                  : 'bg-red-500 hover:bg-red-600 text-white'
              }`}
              title={isMicOn ? 'Mute' : 'Unmute'}
            >
              {isMicOn ? <Mic className="w-5 h-5" /> : <MicOff className="w-5 h-5" />}
            </button>
            
            <button
              onClick={toggleVideo}
              className={`p-4 rounded-xl transition-all ${
                isVideoOn 
                  ? 'bg-white/20 hover:bg-white/30 text-white' 
                  : 'bg-red-500 hover:bg-red-600 text-white'
              }`}
              title={isVideoOn ? 'Stop video' : 'Start video'}
            >
              {isVideoOn ? <Video className="w-5 h-5" /> : <VideoOff className="w-5 h-5" />}
            </button>

            <button
              className="p-4 rounded-xl bg-white/20 hover:bg-white/30 text-white transition-all"
              title="Share screen"
            >
              <Monitor className="w-5 h-5" />
            </button>

            <button
              className="p-4 rounded-xl bg-white/20 hover:bg-white/30 text-white transition-all"
              title="More options"
            >
              <MoreHorizontal className="w-5 h-5" />
            </button>

            <div className="w-px h-8 bg-white/20 mx-2" />

            <button
              className="px-6 py-4 rounded-xl bg-red-500 hover:bg-red-600 text-white font-bold transition-all shadow-lg"
              title="End application"
            >
              <PhoneOff className="w-5 h-5" />
            </button>
          </div>
        </div>
      </div>

      <style>{`
        .mirror {
          transform: scaleX(-1);
        }
        @keyframes audioBar {
          0%, 100% { 
            height: 12px;
            opacity: 0.6;
          }
          50% { 
            height: 18px;
            opacity: 1;
          }
        }
      `}</style>
    </div>
  );
};
