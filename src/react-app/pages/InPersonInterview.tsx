import { useState, useEffect } from 'react';
import { Link, useParams } from 'react-router-dom';
import {
  ArrowLeft, MapPin, Clock, User, CheckCircle, AlertCircle,
  Star, FileText, Calendar, Building, ChevronRight, Save
} from 'lucide-react';

interface InterviewQuestion {
  id: number;
  question: string;
  category: string;
  notes: string;
  score: number | null;
}

interface ChecklistItem {
  id: number;
  label: string;
  completed: boolean;
}

export default function InPersonInterview() {
  const { candidateId, interviewId } = useParams();
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState<'questions' | 'checklist' | 'notes'>('questions');
  const [candidate, setCandidate] = useState({ name: '', email: '', position: '', phone: '' });
  const [questions, setQuestions] = useState<InterviewQuestion[]>([]);
  const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0);
  const [checklist, setChecklist] = useState<ChecklistItem[]>([]);
  const [generalNotes, setGeneralNotes] = useState('');
  const [overallScore, setOverallScore] = useState(0);
  const [interviewDetails] = useState({
    date: '2025-01-25',
    time: '10:00 AM',
    location: 'Main Office - Conference Room A',
    interviewer: 'Sarah Johnson'
  });

  useEffect(() => {
    fetchInterviewData();
  }, [candidateId, interviewId]);

  const fetchInterviewData = async () => {
    setLoading(true);
    await new Promise(resolve => setTimeout(resolve, 500));

    setCandidate({
      name: 'John Smith',
      email: 'john.smith@email.com',
      phone: '(555) 123-4567',
      position: 'Home Health Aide'
    });

    setQuestions([
      { id: 1, question: 'Walk me through your typical day when caring for a patient.', category: 'Experience', notes: '', score: null },
      { id: 2, question: 'How do you maintain patient dignity during personal care?', category: 'Ethics', notes: '', score: null },
      { id: 3, question: 'Describe your experience with medication reminders.', category: 'Skills', notes: '', score: null },
      { id: 4, question: 'How do you handle emergency situations?', category: 'Safety', notes: '', score: null },
      { id: 5, question: 'Tell me about a time you went above and beyond for a patient.', category: 'Behavior', notes: '', score: null },
      { id: 6, question: 'What is your availability and scheduling flexibility?', category: 'Logistics', notes: '', score: null },
    ]);

    setChecklist([
      { id: 1, label: 'Verify photo ID', completed: false },
      { id: 2, label: 'Collect signed application', completed: false },
      { id: 3, label: 'Review certifications', completed: false },
      { id: 4, label: 'Confirm background check authorization', completed: false },
      { id: 5, label: 'Discuss compensation expectations', completed: false },
      { id: 6, label: 'Explain next steps in process', completed: false },
      { id: 7, label: 'Answer candidate questions', completed: false },
      { id: 8, label: 'Schedule follow-up if needed', completed: false },
    ]);

    setLoading(false);
  };

  const updateQuestionScore = (score: number) => {
    setQuestions(prev => prev.map((q, idx) => 
      idx === currentQuestionIndex ? { ...q, score } : q
    ));
    const scoredQuestions = questions.filter(q => q.score !== null);
    const totalScore = scoredQuestions.reduce((acc, q) => acc + (q.score || 0), 0) + score;
    setOverallScore(Math.round((totalScore / ((scoredQuestions.length + 1) * 5)) * 100));
  };

  const updateQuestionNotes = (notes: string) => {
    setQuestions(prev => prev.map((q, idx) => 
      idx === currentQuestionIndex ? { ...q, notes } : q
    ));
  };

  const toggleChecklistItem = (id: number) => {
    setChecklist(prev => prev.map(item => 
      item.id === id ? { ...item, completed: !item.completed } : item
    ));
  };

  const completedCount = checklist.filter(c => c.completed).length;
  const answeredCount = questions.filter(q => q.score !== null).length;

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900 flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-2 border-green-500 border-t-transparent"></div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900">
      {/* Header */}
      <div className="bg-slate-800/50 border-b border-slate-700/50 backdrop-blur-sm sticky top-0 z-10">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-4">
              <Link to="/admin/interviews" className="p-2 hover:bg-slate-700/50 rounded-lg transition-colors">
                <ArrowLeft className="w-5 h-5 text-slate-400" />
              </Link>
              <div>
                <h1 className="text-xl font-bold text-white flex items-center gap-2">
                  <MapPin className="w-5 h-5 text-green-400" />
                  In-Person Interview
                </h1>
                <p className="text-slate-400 text-sm">{candidate.name} - {candidate.position}</p>
              </div>
            </div>
            <div className="flex items-center gap-4">
              <div className="flex items-center gap-2 px-3 py-1.5 bg-slate-700/50 rounded-lg">
                <Star className="w-4 h-4 text-amber-400" />
                <span className="text-white font-medium">{overallScore}%</span>
              </div>
              <button className="flex items-center gap-2 px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors">
                <Save className="w-4 h-4" />
                Save Progress
              </button>
            </div>
          </div>
        </div>
      </div>

      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Main Content */}
          <div className="lg:col-span-2 space-y-6">
            {/* Candidate Info */}
            <div className="bg-slate-800/50 rounded-xl border border-slate-700/50 p-6">
              <div className="flex items-center gap-4">
                <div className="w-16 h-16 rounded-full bg-slate-700 flex items-center justify-center">
                  <User className="w-8 h-8 text-slate-400" />
                </div>
                <div className="flex-1">
                  <h2 className="text-xl font-bold text-white">{candidate.name}</h2>
                  <p className="text-slate-400">{candidate.position}</p>
                  <div className="flex gap-4 mt-1 text-sm text-slate-400">
                    <span>{candidate.email}</span>
                    <span>{candidate.phone}</span>
                  </div>
                </div>
              </div>
            </div>

            {/* Interview Details */}
            <div className="bg-green-500/10 rounded-xl border border-green-500/30 p-4">
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-sm">
                <div className="flex items-center gap-2">
                  <Calendar className="w-4 h-4 text-green-400" />
                  <div>
                    <p className="text-slate-400">Date</p>
                    <p className="text-white font-medium">{interviewDetails.date}</p>
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <Clock className="w-4 h-4 text-green-400" />
                  <div>
                    <p className="text-slate-400">Time</p>
                    <p className="text-white font-medium">{interviewDetails.time}</p>
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <Building className="w-4 h-4 text-green-400" />
                  <div>
                    <p className="text-slate-400">Location</p>
                    <p className="text-white font-medium">{interviewDetails.location}</p>
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <User className="w-4 h-4 text-green-400" />
                  <div>
                    <p className="text-slate-400">Interviewer</p>
                    <p className="text-white font-medium">{interviewDetails.interviewer}</p>
                  </div>
                </div>
              </div>
            </div>

            {/* Tab Navigation */}
            <div className="flex gap-2">
              {[
                { key: 'questions', label: 'Questions', count: `${answeredCount}/${questions.length}` },
                { key: 'checklist', label: 'Checklist', count: `${completedCount}/${checklist.length}` },
                { key: 'notes', label: 'Notes' },
              ].map(tab => (
                <button
                  key={tab.key}
                  onClick={() => setActiveTab(tab.key as 'questions' | 'checklist' | 'notes')}
                  className={`flex items-center gap-2 px-4 py-2 rounded-lg font-medium transition-colors ${
                    activeTab === tab.key
                      ? 'bg-green-500 text-white'
                      : 'bg-slate-700/50 text-slate-300 hover:bg-slate-600/50'
                  }`}
                >
                  {tab.label}
                  {tab.count && (
                    <span className={`text-xs px-1.5 py-0.5 rounded ${
                      activeTab === tab.key ? 'bg-green-600' : 'bg-slate-600'
                    }`}>
                      {tab.count}
                    </span>
                  )}
                </button>
              ))}
            </div>

            {/* Tab Content */}
            {activeTab === 'questions' && (
              <div className="bg-slate-800/50 rounded-xl border border-slate-700/50 p-6">
                {/* Current Question */}
                <div className="mb-6">
                  <div className="flex items-center justify-between mb-3">
                    <span className="text-green-400 font-medium">
                      Question {currentQuestionIndex + 1} of {questions.length}
                    </span>
                    <span className="text-xs px-2 py-1 bg-slate-700/50 rounded text-slate-300">
                      {questions[currentQuestionIndex]?.category}
                    </span>
                  </div>
                  <p className="text-xl text-white font-medium mb-4">
                    {questions[currentQuestionIndex]?.question}
                  </p>
                  
                  {/* Score */}
                  <div className="mb-4">
                    <label className="text-sm text-slate-400 mb-2 block">Rate Response (1-5)</label>
                    <div className="flex gap-2">
                      {[1, 2, 3, 4, 5].map(score => (
                        <button
                          key={score}
                          onClick={() => updateQuestionScore(score)}
                          className={`w-12 h-12 rounded-lg font-bold transition-colors ${
                            questions[currentQuestionIndex]?.score === score
                              ? 'bg-green-500 text-white'
                              : 'bg-slate-700/50 text-slate-300 hover:bg-slate-600/50'
                          }`}
                        >
                          {score}
                        </button>
                      ))}
                    </div>
                  </div>

                  {/* Notes */}
                  <div>
                    <label className="text-sm text-slate-400 mb-2 block">Notes</label>
                    <textarea
                      value={questions[currentQuestionIndex]?.notes || ''}
                      onChange={(e) => updateQuestionNotes(e.target.value)}
                      placeholder="Capture key points from the response..."
                      rows={4}
                      className="w-full px-3 py-2 bg-slate-700/50 border border-slate-600/50 rounded-lg text-white placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-green-500/50"
                    />
                  </div>
                </div>

                {/* Navigation */}
                <div className="flex gap-3">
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
                    className="flex-1 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors disabled:opacity-50 flex items-center justify-center gap-2"
                  >
                    Next
                    <ChevronRight className="w-4 h-4" />
                  </button>
                </div>
              </div>
            )}

            {activeTab === 'checklist' && (
              <div className="bg-slate-800/50 rounded-xl border border-slate-700/50 p-6">
                <h3 className="text-white font-semibold mb-4">Interview Checklist</h3>
                <div className="space-y-2">
                  {checklist.map(item => (
                    <button
                      key={item.id}
                      onClick={() => toggleChecklistItem(item.id)}
                      className={`w-full flex items-center gap-3 p-3 rounded-lg text-left transition-colors ${
                        item.completed
                          ? 'bg-green-500/10 border border-green-500/30'
                          : 'bg-slate-700/30 border border-slate-600/50 hover:bg-slate-700/50'
                      }`}
                    >
                      <div className={`w-6 h-6 rounded-full flex items-center justify-center ${
                        item.completed ? 'bg-green-500' : 'bg-slate-600'
                      }`}>
                        {item.completed && <CheckCircle className="w-4 h-4 text-white" />}
                      </div>
                      <span className={item.completed ? 'text-green-400' : 'text-white'}>
                        {item.label}
                      </span>
                    </button>
                  ))}
                </div>
              </div>
            )}

            {activeTab === 'notes' && (
              <div className="bg-slate-800/50 rounded-xl border border-slate-700/50 p-6">
                <h3 className="text-white font-semibold mb-4 flex items-center gap-2">
                  <FileText className="w-5 h-5 text-green-400" />
                  General Notes
                </h3>
                <textarea
                  value={generalNotes}
                  onChange={(e) => setGeneralNotes(e.target.value)}
                  placeholder="Overall impressions, observations, and recommendations..."
                  rows={12}
                  className="w-full px-4 py-3 bg-slate-700/50 border border-slate-600/50 rounded-lg text-white placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-green-500/50"
                />
              </div>
            )}
          </div>

          {/* Sidebar */}
          <div className="space-y-4">
            {/* Progress Summary */}
            <div className="bg-slate-800/50 rounded-xl border border-slate-700/50 p-4">
              <h3 className="text-white font-semibold mb-4">Progress</h3>
              <div className="space-y-4">
                <div>
                  <div className="flex justify-between text-sm mb-1">
                    <span className="text-slate-400">Questions Scored</span>
                    <span className="text-white">{answeredCount}/{questions.length}</span>
                  </div>
                  <div className="h-2 bg-slate-700/50 rounded-full overflow-hidden">
                    <div 
                      className="h-full bg-green-500 rounded-full transition-all"
                      style={{ width: `${(answeredCount / questions.length) * 100}%` }}
                    />
                  </div>
                </div>
                <div>
                  <div className="flex justify-between text-sm mb-1">
                    <span className="text-slate-400">Checklist</span>
                    <span className="text-white">{completedCount}/{checklist.length}</span>
                  </div>
                  <div className="h-2 bg-slate-700/50 rounded-full overflow-hidden">
                    <div 
                      className="h-full bg-blue-500 rounded-full transition-all"
                      style={{ width: `${(completedCount / checklist.length) * 100}%` }}
                    />
                  </div>
                </div>
              </div>
            </div>

            {/* Question List */}
            <div className="bg-slate-800/50 rounded-xl border border-slate-700/50 p-4">
              <h3 className="text-white font-semibold mb-3">All Questions</h3>
              <div className="space-y-2 max-h-[400px] overflow-y-auto">
                {questions.map((q, idx) => (
                  <button
                    key={q.id}
                    onClick={() => {
                      setActiveTab('questions');
                      setCurrentQuestionIndex(idx);
                    }}
                    className={`w-full p-2 rounded-lg text-left text-sm transition-colors ${
                      idx === currentQuestionIndex && activeTab === 'questions'
                        ? 'bg-green-500/20 border border-green-500/50'
                        : 'bg-slate-700/30 hover:bg-slate-700/50'
                    }`}
                  >
                    <div className="flex items-center justify-between">
                      <span className="text-white truncate pr-2">{idx + 1}. {q.question.substring(0, 30)}...</span>
                      {q.score !== null ? (
                        <span className="text-green-400 text-xs flex items-center gap-1">
                          <CheckCircle className="w-3 h-3" />
                          {q.score}
                        </span>
                      ) : (
                        <AlertCircle className="w-3 h-3 text-slate-500" />
                      )}
                    </div>
                  </button>
                ))}
              </div>
            </div>

            {/* Complete Button */}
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
