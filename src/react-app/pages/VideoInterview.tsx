import { useState, useEffect, useRef } from 'react';
import { Link, useParams } from 'react-router-dom';
import {
  ArrowLeft, Video, Mic, MicOff, VideoOff, Phone, PhoneOff,
  MessageSquare, Clock, CheckCircle, AlertCircle, User, Star,
  Monitor, Settings, Volume2
} from 'lucide-react';

interface InterviewQuestion {
  id: number;
  question: string;
  category: string;
  timeLimit: number;
  notes: string;
  score: number | null;
}

export default function VideoInterview() {
  const { candidateId, interviewId } = useParams();
  const [loading, setLoading] = useState(true);
  const [isConnected, setIsConnected] = useState(false);
  const [isMuted, setIsMuted] = useState(false);
  const [isVideoOn, setIsVideoOn] = useState(true);
  const [elapsedTime, setElapsedTime] = useState(0);
  const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0);
  const [showChat, setShowChat] = useState(false);
  const [candidate, setCandidate] = useState({ name: '', email: '', position: '' });
  const [questions, setQuestions] = useState<InterviewQuestion[]>([]);
  const [notes, setNotes] = useState('');
  const [overallScore, setOverallScore] = useState(0);
  const localVideoRef = useRef<HTMLDivElement>(null);
  const timerRef = useRef<number | null>(null);

  useEffect(() => {
    fetchInterviewData();
    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
    };
  }, [candidateId, interviewId]);

  const fetchInterviewData = async () => {
    setLoading(true);
    await new Promise(resolve => setTimeout(resolve, 500));

    setCandidate({
      name: 'Maria Garcia',
      email: 'maria.garcia@email.com',
      position: 'Certified Nursing Assistant'
    });

    setQuestions([
      { id: 1, question: 'Tell me about your experience in home care.', category: 'Experience', timeLimit: 180, notes: '', score: null },
      { id: 2, question: 'How do you handle difficult patients or family members?', category: 'Behavior', timeLimit: 180, notes: '', score: null },
      { id: 3, question: 'Describe a challenging situation you faced and how you resolved it.', category: 'Problem Solving', timeLimit: 180, notes: '', score: null },
      { id: 4, question: 'What are your strengths as a caregiver?', category: 'Self-Assessment', timeLimit: 120, notes: '', score: null },
      { id: 5, question: 'Why do you want to work with our organization?', category: 'Motivation', timeLimit: 120, notes: '', score: null },
    ]);

    setLoading(false);
  };

  const startCall = () => {
    setIsConnected(true);
    timerRef.current = window.setInterval(() => {
      setElapsedTime(prev => prev + 1);
    }, 1000);
  };

  const endCall = () => {
    setIsConnected(false);
    if (timerRef.current) {
      clearInterval(timerRef.current);
      timerRef.current = null;
    }
  };

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  };

  const updateQuestionScore = (score: number) => {
    setQuestions(prev => prev.map((q, idx) => 
      idx === currentQuestionIndex ? { ...q, score } : q
    ));
    // Calculate overall score
    const scoredQuestions = questions.filter(q => q.score !== null);
    const totalScore = scoredQuestions.reduce((acc, q) => acc + (q.score || 0), 0) + score;
    setOverallScore(Math.round((totalScore / ((scoredQuestions.length + 1) * 5)) * 100));
  };

  const updateQuestionNotes = (notes: string) => {
    setQuestions(prev => prev.map((q, idx) => 
      idx === currentQuestionIndex ? { ...q, notes } : q
    ));
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900 flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-2 border-blue-500 border-t-transparent"></div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900">
      {/* Header */}
      <div className="bg-slate-800/50 border-b border-slate-700/50 backdrop-blur-sm sticky top-0 z-10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-3">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-4">
              <Link to="/admin/interviews" className="p-2 hover:bg-slate-700/50 rounded-lg transition-colors">
                <ArrowLeft className="w-5 h-5 text-slate-400" />
              </Link>
              <div>
                <h1 className="text-xl font-bold text-white flex items-center gap-2">
                  <Video className="w-5 h-5 text-blue-400" />
                  Video Interview
                </h1>
                <p className="text-slate-400 text-sm">{candidate.name} - {candidate.position}</p>
              </div>
            </div>
            <div className="flex items-center gap-4">
              {isConnected && (
                <div className="flex items-center gap-2 px-3 py-1.5 bg-green-500/20 rounded-lg">
                  <div className="w-2 h-2 bg-green-500 rounded-full animate-pulse"></div>
                  <span className="text-green-400 font-medium">{formatTime(elapsedTime)}</span>
                </div>
              )}
              <div className="flex items-center gap-2 px-3 py-1.5 bg-slate-700/50 rounded-lg">
                <Star className="w-4 h-4 text-amber-400" />
                <span className="text-white font-medium">{overallScore}%</span>
              </div>
            </div>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
          {/* Video Section */}
          <div className="lg:col-span-2 space-y-4">
            {/* Main Video */}
            <div className="bg-slate-800/50 rounded-xl border border-slate-700/50 overflow-hidden">
              <div className="aspect-video bg-slate-900 relative">
                {!isConnected ? (
                  <div className="absolute inset-0 flex flex-col items-center justify-center">
                    <div className="w-24 h-24 rounded-full bg-slate-700 flex items-center justify-center mb-4">
                      <User className="w-12 h-12 text-slate-400" />
                    </div>
                    <p className="text-slate-400 mb-6">Waiting to connect...</p>
                    <button
                      onClick={startCall}
                      className="flex items-center gap-2 px-6 py-3 bg-green-600 text-white rounded-xl hover:bg-green-700 transition-colors"
                    >
                      <Phone className="w-5 h-5" />
                      Start Call
                    </button>
                  </div>
                ) : (
                  <>
                    <div className="absolute inset-0 flex items-center justify-center">
                      <div className="w-32 h-32 rounded-full bg-slate-700 flex items-center justify-center">
                        <User className="w-16 h-16 text-slate-400" />
                      </div>
                    </div>
                    {/* Local video preview */}
                    <div 
                      ref={localVideoRef}
                      className="absolute bottom-4 right-4 w-48 h-36 bg-slate-800 rounded-lg border border-slate-600 overflow-hidden"
                    >
                      {isVideoOn ? (
                        <div className="w-full h-full flex items-center justify-center bg-slate-700">
                          <User className="w-8 h-8 text-slate-400" />
                        </div>
                      ) : (
                        <div className="w-full h-full flex items-center justify-center bg-slate-800">
                          <VideoOff className="w-8 h-8 text-slate-500" />
                        </div>
                      )}
                    </div>
                  </>
                )}
              </div>
              
              {/* Controls */}
              <div className="p-4 flex items-center justify-center gap-4">
                <button
                  onClick={() => setIsMuted(!isMuted)}
                  className={`p-3 rounded-full transition-colors ${
                    isMuted ? 'bg-red-500 text-white' : 'bg-slate-700 text-white hover:bg-slate-600'
                  }`}
                >
                  {isMuted ? <MicOff className="w-5 h-5" /> : <Mic className="w-5 h-5" />}
                </button>
                <button
                  onClick={() => setIsVideoOn(!isVideoOn)}
                  className={`p-3 rounded-full transition-colors ${
                    !isVideoOn ? 'bg-red-500 text-white' : 'bg-slate-700 text-white hover:bg-slate-600'
                  }`}
                >
                  {isVideoOn ? <Video className="w-5 h-5" /> : <VideoOff className="w-5 h-5" />}
                </button>
                <button className="p-3 rounded-full bg-slate-700 text-white hover:bg-slate-600 transition-colors">
                  <Monitor className="w-5 h-5" />
                </button>
                <button className="p-3 rounded-full bg-slate-700 text-white hover:bg-slate-600 transition-colors">
                  <Volume2 className="w-5 h-5" />
                </button>
                <button className="p-3 rounded-full bg-slate-700 text-white hover:bg-slate-600 transition-colors">
                  <Settings className="w-5 h-5" />
                </button>
                <button
                  onClick={() => setShowChat(!showChat)}
                  className={`p-3 rounded-full transition-colors ${
                    showChat ? 'bg-blue-500 text-white' : 'bg-slate-700 text-white hover:bg-slate-600'
                  }`}
                >
                  <MessageSquare className="w-5 h-5" />
                </button>
                {isConnected && (
                  <button
                    onClick={endCall}
                    className="p-3 rounded-full bg-red-600 text-white hover:bg-red-700 transition-colors"
                  >
                    <PhoneOff className="w-5 h-5" />
                  </button>
                )}
              </div>
            </div>

            {/* Interview Notes */}
            <div className="bg-slate-800/50 rounded-xl border border-slate-700/50 p-4">
              <h3 className="text-white font-semibold mb-3">Interview Notes</h3>
              <textarea
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                placeholder="General notes about the interview..."
                rows={4}
                className="w-full px-3 py-2 bg-slate-700/50 border border-slate-600/50 rounded-lg text-white placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-500/50"
              />
            </div>
          </div>

          {/* Questions Panel */}
          <div className="space-y-4">
            {/* Current Question */}
            <div className="bg-blue-500/10 rounded-xl border border-blue-500/30 p-4">
              <div className="flex items-center justify-between mb-3">
                <span className="text-blue-400 text-sm font-medium">
                  Question {currentQuestionIndex + 1} of {questions.length}
                </span>
                <div className="flex items-center gap-1 text-slate-400 text-sm">
                  <Clock className="w-4 h-4" />
                  {questions[currentQuestionIndex]?.timeLimit / 60} min
                </div>
              </div>
              <p className="text-white font-medium mb-3">
                {questions[currentQuestionIndex]?.question}
              </p>
              <span className="inline-block px-2 py-1 bg-slate-700/50 rounded text-xs text-slate-300">
                {questions[currentQuestionIndex]?.category}
              </span>
            </div>

            {/* Score Current Question */}
            <div className="bg-slate-800/50 rounded-xl border border-slate-700/50 p-4">
              <h4 className="text-white font-medium mb-3">Rate Response</h4>
              <div className="flex gap-2 mb-4">
                {[1, 2, 3, 4, 5].map(score => (
                  <button
                    key={score}
                    onClick={() => updateQuestionScore(score)}
                    className={`flex-1 py-2 rounded-lg font-medium transition-colors ${
                      questions[currentQuestionIndex]?.score === score
                        ? 'bg-blue-500 text-white'
                        : 'bg-slate-700/50 text-slate-300 hover:bg-slate-600/50'
                    }`}
                  >
                    {score}
                  </button>
                ))}
              </div>
              <textarea
                value={questions[currentQuestionIndex]?.notes || ''}
                onChange={(e) => updateQuestionNotes(e.target.value)}
                placeholder="Notes for this question..."
                rows={3}
                className="w-full px-3 py-2 bg-slate-700/50 border border-slate-600/50 rounded-lg text-white text-sm placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-500/50"
              />
            </div>

            {/* Question Navigation */}
            <div className="bg-slate-800/50 rounded-xl border border-slate-700/50 p-4">
              <h4 className="text-white font-medium mb-3">All Questions</h4>
              <div className="space-y-2 max-h-[300px] overflow-y-auto">
                {questions.map((q, idx) => (
                  <button
                    key={q.id}
                    onClick={() => setCurrentQuestionIndex(idx)}
                    className={`w-full p-3 rounded-lg text-left transition-colors ${
                      idx === currentQuestionIndex
                        ? 'bg-blue-500/20 border border-blue-500/50'
                        : 'bg-slate-700/30 border border-transparent hover:bg-slate-700/50'
                    }`}
                  >
                    <div className="flex items-center justify-between">
                      <span className="text-white text-sm font-medium truncate pr-2">
                        {idx + 1}. {q.question.substring(0, 40)}...
                      </span>
                      {q.score !== null ? (
                        <span className="flex items-center gap-1 text-green-400 text-sm">
                          <CheckCircle className="w-3 h-3" />
                          {q.score}/5
                        </span>
                      ) : (
                        <span className="flex items-center gap-1 text-slate-500 text-sm">
                          <AlertCircle className="w-3 h-3" />
                        </span>
                      )}
                    </div>
                  </button>
                ))}
              </div>
              <div className="flex gap-2 mt-4">
                <button
                  onClick={() => setCurrentQuestionIndex(Math.max(0, currentQuestionIndex - 1))}
                  disabled={currentQuestionIndex === 0}
                  className="flex-1 py-2 bg-slate-700/50 text-white rounded-lg hover:bg-slate-600/50 transition-colors disabled:opacity-50"
                >
                  Previous
                </button>
                <button
                  onClick={() => setCurrentQuestionIndex(Math.min(questions.length - 1, currentQuestionIndex + 1))}
                  disabled={currentQuestionIndex === questions.length - 1}
                  className="flex-1 py-2 bg-slate-700/50 text-white rounded-lg hover:bg-slate-600/50 transition-colors disabled:opacity-50"
                >
                  Next
                </button>
              </div>
            </div>

            {/* Submit Evaluation */}
            <button className="w-full py-3 bg-green-600 text-white rounded-xl font-medium hover:bg-green-700 transition-colors flex items-center justify-center gap-2">
              <CheckCircle className="w-5 h-5" />
              Complete Interview
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
