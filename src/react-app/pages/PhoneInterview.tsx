import { useState, useEffect } from "react";
import { useParams, useNavigate, Link } from "react-router";
import { 
  ArrowLeft, Phone, User, Mail, MapPin, Clock, CheckCircle, 
  AlertCircle, Send, ChevronRight, ChevronLeft, Star,
  FileText, TrendingUp, Award, MessageSquare
} from "lucide-react";

interface Candidate {
  id: number;
  full_name: string;
  first_name: string;
  last_name: string;
  email: string;
  phone_mobile: string;
  city: string;
  state: string;
  years_experience: number;
  is_cna: boolean;
  cpr_certified: boolean;
  bls_certified: boolean;
  employment_type_preference: string;
  available_shifts: string;
  specializations: string;
}

interface Question {
  id: number;
  question_text: string;
  question_category: string;
  interview_type: string;
  weight: number;
  is_required: boolean;
  display_order: number;
}

interface Response {
  question_id: number;
  response_text: string;
  score: number;
  notes: string;
}

export default function PhoneInterview() {
  const { candidateId, interviewId } = useParams();
  const navigate = useNavigate();
  
  const [candidate, setCandidate] = useState<Candidate | null>(null);
  const [questions, setQuestions] = useState<Question[]>([]);
  const [responses, setResponses] = useState<Record<number, Response>>({});
  const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [interviewStartTime] = useState<Date>(new Date());
  
  // Evaluation fields
  const [communicationScore, setCommunicationScore] = useState(0);
  const [experienceScore, setExperienceScore] = useState(0);
  const [cultureFitScore, setCultureFitScore] = useState(0);
  const [professionalismScore, setProfessionalismScore] = useState(0);
  const [strengths, setStrengths] = useState("");
  const [concerns, setConcerns] = useState("");
  const [nextSteps, setNextSteps] = useState("");
  const [showEvaluation, setShowEvaluation] = useState(false);

  useEffect(() => {
    loadData();
  }, [candidateId]);

  const loadData = async () => {
    try {
      // Load candidate
      const candidateRes = await fetch(`/api/candidates/${candidateId}`);
      const candidateData = await candidateRes.json();
      setCandidate(candidateData.candidate);

      // Load questions
      const questionsRes = await fetch('/api/interview-questions?type=phone');
      const questionsData = await questionsRes.json();
      setQuestions(questionsData.questions || []);

      // Initialize responses
      const initialResponses: Record<number, Response> = {};
      questionsData.questions?.forEach((q: Question) => {
        initialResponses[q.id] = {
          question_id: q.id,
          response_text: '',
          score: 0,
          notes: ''
        };
      });
      setResponses(initialResponses);

    } catch (error) {
      console.error("Error loading data:", error);
    } finally {
      setLoading(false);
    }
  };

  const currentQuestion = questions[currentQuestionIndex];

  const updateResponse = (questionId: number, field: keyof Response, value: string | number) => {
    setResponses(prev => ({
      ...prev,
      [questionId]: {
        ...prev[questionId],
        [field]: value
      }
    }));
  };

  const handleNext = () => {
    if (currentQuestionIndex < questions.length - 1) {
      setCurrentQuestionIndex(prev => prev + 1);
    } else {
      setShowEvaluation(true);
    }
  };

  const handlePrevious = () => {
    if (currentQuestionIndex > 0) {
      setCurrentQuestionIndex(prev => prev - 1);
    }
  };

  const calculateOverallScore = () => {
    let totalWeightedScore = 0;
    let totalWeight = 0;

    questions.forEach(q => {
      const response = responses[q.id];
      if (response && response.score > 0) {
        totalWeightedScore += response.score * q.weight;
        totalWeight += q.weight * 5; // Max score per question is 5
      }
    });

    const evaluationScore = (communicationScore + experienceScore + cultureFitScore + professionalismScore) / 4;
    
    // Combine question scores (70%) and evaluation scores (30%)
    const questionPercentage = totalWeight > 0 ? (totalWeightedScore / totalWeight) * 70 : 0;
    const evaluationPercentage = (evaluationScore / 5) * 30;
    
    return Math.round(questionPercentage + evaluationPercentage);
  };

  const getRecommendation = (score: number) => {
    if (score >= 80) return { text: 'Strong Hire', color: 'text-green-400', bgColor: 'bg-green-500/20', borderColor: 'border-green-500/30' };
    if (score >= 70) return { text: 'Hire', color: 'text-blue-400', bgColor: 'bg-blue-500/20', borderColor: 'border-blue-500/30' };
    if (score >= 60) return { text: 'Maybe', color: 'text-yellow-400', bgColor: 'bg-yellow-500/20', borderColor: 'border-yellow-500/30' };
    return { text: 'No Hire', color: 'text-red-400', bgColor: 'bg-red-500/20', borderColor: 'border-red-500/30' };
  };

  const handleSaveAndComplete = async () => {
    setSaving(true);
    try {
      const overallScore = calculateOverallScore();
      const recommendation = getRecommendation(overallScore);

      // Save all responses
      await fetch('/api/interview-responses', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          interviewId,
          responses: Object.values(responses)
        })
      });

      // Save evaluation
      await fetch('/api/interview-evaluations', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          interviewId,
          overallScore,
          communicationScore,
          experienceScore,
          cultureFitScore,
          professionalismScore,
          recommendation: recommendation.text,
          strengths,
          concerns,
          nextSteps
        })
      });

      // Update interview status
      await fetch(`/api/interviews/${interviewId}/status`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status: 'completed' })
      });

      navigate('/admin/interviews');
    } catch (error) {
      console.error("Error saving interview:", error);
      alert("Failed to save interview. Please try again.");
    } finally {
      setSaving(false);
    }
  };

  const getProgressPercentage = () => {
    const answeredQuestions = Object.values(responses).filter(r => r.response_text.trim() !== '').length;
    return Math.round((answeredQuestions / questions.length) * 100);
  };

  const getDuration = () => {
    const now = new Date();
    const diff = now.getTime() - interviewStartTime.getTime();
    const minutes = Math.floor(diff / 60000);
    return `${minutes} min`;
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-50 via-white to-blue-50 flex items-center justify-center">
        <div className="text-center">
          <div className="w-16 h-16 border-4 border-va-blue border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
          <p className="text-slate-700 font-semibold">Loading interview...</p>
        </div>
      </div>
    );
  }

  if (!candidate) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-50 via-white to-blue-50 flex items-center justify-center">
        <div className="text-center">
          <AlertCircle className="w-16 h-16 text-red-500 mx-auto mb-4" />
          <h2 className="text-2xl font-bold text-slate-900 mb-2">Candidate Not Found</h2>
          <Link to="/admin/interviews" className="text-va-blue hover:text-va-blue-accent font-semibold">
            Back to Interviews
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-white to-blue-50">
      {/* Header */}
      <header className="bg-white border-b border-slate-200 sticky top-0 z-10 shadow-sm">
        <div className="max-w-7xl mx-auto px-6 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-4">
              <Link
                to="/admin/interviews"
                className="w-10 h-10 rounded-xl bg-slate-100 hover:bg-slate-200 flex items-center justify-center transition-colors"
              >
                <ArrowLeft className="w-5 h-5 text-slate-700" />
              </Link>
              <div>
                <div className="flex items-center gap-3 mb-1">
                  <Phone className="w-5 h-5 text-va-blue" />
                  <h1 className="text-xl font-black text-slate-900">Phone Interview</h1>
                  <span className="px-3 py-1 bg-va-blue/10 text-va-blue text-xs font-bold rounded-full border border-va-blue/20">
                    IN PROGRESS
                  </span>
                </div>
                <p className="text-sm text-slate-600 font-medium">
                  {candidate.full_name || `${candidate.first_name} ${candidate.last_name}`}
                </p>
              </div>
            </div>
            
            <div className="flex items-center gap-4">
              <div className="flex items-center gap-2 px-4 py-2 bg-slate-100 rounded-xl">
                <Clock className="w-4 h-4 text-slate-600" />
                <span className="text-sm font-bold text-slate-900">{getDuration()}</span>
              </div>
              <div className="flex items-center gap-2 px-4 py-2 bg-va-green/10 rounded-xl border border-va-green/20">
                <TrendingUp className="w-4 h-4 text-va-green" />
                <span className="text-sm font-bold text-va-green">{getProgressPercentage()}% Complete</span>
              </div>
            </div>
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-6 py-8">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Main Interview Panel */}
          <div className="lg:col-span-2">
            {!showEvaluation ? (
              <div className="bg-white rounded-2xl shadow-lg border border-slate-200 p-8">
                {/* Progress Bar */}
                <div className="mb-8">
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-sm font-bold text-slate-700">
                      Question {currentQuestionIndex + 1} of {questions.length}
                    </span>
                    <span className="text-xs font-medium text-slate-500 uppercase tracking-wider">
                      {currentQuestion?.question_category}
                    </span>
                  </div>
                  <div className="h-2 bg-slate-100 rounded-full overflow-hidden">
                    <div 
                      className="h-full bg-gradient-to-r from-va-blue to-va-green transition-all duration-500"
                      style={{ width: `${((currentQuestionIndex + 1) / questions.length) * 100}%` }}
                    />
                  </div>
                </div>

                {/* Question */}
                <div className="mb-8">
                  <div className="flex items-start gap-3 mb-4">
                    <div className="w-10 h-10 bg-gradient-to-br from-va-blue to-va-green rounded-xl flex items-center justify-center text-white font-black shadow-lg flex-shrink-0">
                      {currentQuestionIndex + 1}
                    </div>
                    <div className="flex-1">
                      <h2 className="text-2xl font-black text-slate-900 leading-tight">
                        {currentQuestion?.question_text}
                      </h2>
                      {currentQuestion?.is_required && (
                        <span className="inline-flex items-center gap-1 mt-2 px-2 py-1 bg-red-50 text-red-600 text-xs font-bold rounded-lg">
                          <AlertCircle className="w-3 h-3" />
                          Required
                        </span>
                      )}
                    </div>
                  </div>
                </div>

                {/* Response Area */}
                <div className="space-y-6">
                  <div>
                    <label className="block text-sm font-bold text-slate-700 mb-3">
                      Candidate's Response
                    </label>
                    <textarea
                      value={responses[currentQuestion?.id]?.response_text || ''}
                      onChange={(e) => updateResponse(currentQuestion?.id, 'response_text', e.target.value)}
                      rows={6}
                      placeholder="Type the candidate's answer here as they speak..."
                      className="w-full px-4 py-3 bg-slate-50 border-2 border-slate-200 rounded-xl text-slate-900 placeholder-slate-400 focus:outline-none focus:ring-4 focus:ring-va-blue/20 focus:border-va-blue transition-all resize-none font-medium"
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-bold text-slate-700 mb-3">
                      Score (1-5 stars)
                    </label>
                    <div className="flex gap-2">
                      {[1, 2, 3, 4, 5].map((score) => (
                        <button
                          key={score}
                          type="button"
                          onClick={() => updateResponse(currentQuestion?.id, 'score', score)}
                          className={`w-14 h-14 rounded-xl border-2 flex items-center justify-center transition-all ${
                            responses[currentQuestion?.id]?.score >= score
                              ? 'bg-gradient-to-br from-yellow-400 to-orange-500 border-yellow-400 shadow-lg scale-110'
                              : 'bg-white border-slate-200 hover:border-yellow-400 hover:scale-105'
                          }`}
                        >
                          <Star 
                            className={`w-7 h-7 ${
                              responses[currentQuestion?.id]?.score >= score
                                ? 'text-white fill-current'
                                : 'text-slate-300'
                            }`}
                          />
                        </button>
                      ))}
                    </div>
                    <p className="mt-2 text-xs text-slate-500 font-medium">
                      1 = Poor • 2 = Below Average • 3 = Average • 4 = Good • 5 = Excellent
                    </p>
                  </div>

                  <div>
                    <label className="block text-sm font-bold text-slate-700 mb-3">
                      Interviewer Notes (Optional)
                    </label>
                    <textarea
                      value={responses[currentQuestion?.id]?.notes || ''}
                      onChange={(e) => updateResponse(currentQuestion?.id, 'notes', e.target.value)}
                      rows={3}
                      placeholder="Add any observations, red flags, or follow-up items..."
                      className="w-full px-4 py-3 bg-slate-50 border-2 border-slate-200 rounded-xl text-slate-900 placeholder-slate-400 focus:outline-none focus:ring-4 focus:ring-va-blue/20 focus:border-va-blue transition-all resize-none font-medium"
                    />
                  </div>
                </div>

                {/* Navigation */}
                <div className="flex gap-3 mt-8 pt-8 border-t border-slate-200">
                  <button
                    onClick={handlePrevious}
                    disabled={currentQuestionIndex === 0}
                    className="px-6 py-3 bg-slate-100 hover:bg-slate-200 disabled:bg-slate-50 disabled:text-slate-400 text-slate-900 rounded-xl font-bold transition-all flex items-center gap-2"
                  >
                    <ChevronLeft className="w-5 h-5" />
                    Previous
                  </button>
                  
                  <button
                    onClick={handleNext}
                    className="flex-1 px-6 py-3 bg-gradient-to-r from-va-blue to-va-green hover:shadow-lg text-white rounded-xl font-bold transition-all flex items-center justify-center gap-2"
                  >
                    {currentQuestionIndex === questions.length - 1 ? (
                      <>
                        Complete Questions
                        <CheckCircle className="w-5 h-5" />
                      </>
                    ) : (
                      <>
                        Next Question
                        <ChevronRight className="w-5 h-5" />
                      </>
                    )}
                  </button>
                </div>
              </div>
            ) : (
              /* Evaluation Panel */
              <div className="bg-white rounded-2xl shadow-lg border border-slate-200 p-8">
                <div className="mb-8">
                  <h2 className="text-3xl font-black text-slate-900 mb-2">Final Evaluation</h2>
                  <p className="text-slate-600 font-medium">
                    Rate the candidate's overall performance across key areas
                  </p>
                </div>

                <div className="space-y-6">
                  {/* Score Categories */}
                  {[
                    { label: 'Communication Skills', value: communicationScore, setter: setCommunicationScore, icon: MessageSquare },
                    { label: 'Experience & Qualifications', value: experienceScore, setter: setExperienceScore, icon: Award },
                    { label: 'Culture Fit', value: cultureFitScore, setter: setCultureFitScore, icon: User },
                    { label: 'Professionalism', value: professionalismScore, setter: setProfessionalismScore, icon: CheckCircle }
                  ].map((category) => (
                    <div key={category.label} className="p-6 bg-slate-50 rounded-xl border-2 border-slate-200">
                      <div className="flex items-center gap-3 mb-4">
                        <category.icon className="w-5 h-5 text-va-blue" />
                        <label className="text-sm font-bold text-slate-900">{category.label}</label>
                      </div>
                      <div className="flex gap-2">
                        {[1, 2, 3, 4, 5].map((score) => (
                          <button
                            key={score}
                            onClick={() => category.setter(score)}
                            className={`flex-1 h-12 rounded-lg border-2 font-bold transition-all ${
                              category.value >= score
                                ? 'bg-gradient-to-r from-va-blue to-va-green border-va-blue text-white shadow-md'
                                : 'bg-white border-slate-200 text-slate-400 hover:border-va-blue/50'
                            }`}
                          >
                            {score}
                          </button>
                        ))}
                      </div>
                    </div>
                  ))}

                  {/* Overall Score Display */}
                  <div className="p-8 bg-gradient-to-br from-va-blue/5 to-va-green/5 rounded-2xl border-2 border-va-blue/20">
                    <div className="text-center mb-6">
                      <p className="text-sm font-bold text-slate-600 uppercase tracking-wider mb-2">Overall Score</p>
                      <div className="text-6xl font-black text-va-blue mb-2">{calculateOverallScore()}</div>
                      <div className={`inline-flex px-6 py-2 rounded-full font-black text-lg border-2 ${getRecommendation(calculateOverallScore()).bgColor} ${getRecommendation(calculateOverallScore()).color} ${getRecommendation(calculateOverallScore()).borderColor}`}>
                        {getRecommendation(calculateOverallScore()).text}
                      </div>
                    </div>
                  </div>

                  {/* Text Fields */}
                  <div>
                    <label className="block text-sm font-bold text-slate-700 mb-3">
                      Key Strengths
                    </label>
                    <textarea
                      value={strengths}
                      onChange={(e) => setStrengths(e.target.value)}
                      rows={3}
                      placeholder="What stood out positively about this candidate?"
                      className="w-full px-4 py-3 bg-slate-50 border-2 border-slate-200 rounded-xl text-slate-900 placeholder-slate-400 focus:outline-none focus:ring-4 focus:ring-va-blue/20 focus:border-va-blue transition-all resize-none font-medium"
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-bold text-slate-700 mb-3">
                      Concerns or Red Flags
                    </label>
                    <textarea
                      value={concerns}
                      onChange={(e) => setConcerns(e.target.value)}
                      rows={3}
                      placeholder="Any concerns or areas that need attention?"
                      className="w-full px-4 py-3 bg-slate-50 border-2 border-slate-200 rounded-xl text-slate-900 placeholder-slate-400 focus:outline-none focus:ring-4 focus:ring-va-blue/20 focus:border-va-blue transition-all resize-none font-medium"
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-bold text-slate-700 mb-3">
                      Next Steps
                    </label>
                    <textarea
                      value={nextSteps}
                      onChange={(e) => setNextSteps(e.target.value)}
                      rows={3}
                      placeholder="What should happen next with this candidate?"
                      className="w-full px-4 py-3 bg-slate-50 border-2 border-slate-200 rounded-xl text-slate-900 placeholder-slate-400 focus:outline-none focus:ring-4 focus:ring-va-blue/20 focus:border-va-blue transition-all resize-none font-medium"
                    />
                  </div>

                  {/* Action Buttons */}
                  <div className="flex gap-3 pt-6">
                    <button
                      onClick={() => setShowEvaluation(false)}
                      className="px-6 py-3 bg-slate-100 hover:bg-slate-200 text-slate-900 rounded-xl font-bold transition-all flex items-center gap-2"
                    >
                      <ChevronLeft className="w-5 h-5" />
                      Back to Questions
                    </button>
                    
                    <button
                      onClick={handleSaveAndComplete}
                      disabled={saving}
                      className="flex-1 px-6 py-4 bg-gradient-to-r from-va-blue to-va-green hover:shadow-xl disabled:opacity-50 text-white rounded-xl font-black text-lg transition-all flex items-center justify-center gap-3"
                    >
                      {saving ? (
                        <>
                          <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin" />
                          Saving...
                        </>
                      ) : (
                        <>
                          <Send className="w-5 h-5" />
                          Complete Interview
                        </>
                      )}
                    </button>
                  </div>
                </div>
              </div>
            )}
          </div>

          {/* Candidate Info Sidebar */}
          <div className="space-y-6">
            {/* Candidate Card */}
            <div className="bg-white rounded-2xl shadow-lg border border-slate-200 p-6">
              <div className="flex items-center gap-3 mb-6">
                <div className="w-14 h-14 bg-gradient-to-br from-va-blue to-va-green rounded-xl flex items-center justify-center text-white font-black text-xl shadow-lg">
                  {candidate.first_name[0]}{candidate.last_name[0]}
                </div>
                <div>
                  <h3 className="text-lg font-black text-slate-900">
                    {candidate.full_name || `${candidate.first_name} ${candidate.last_name}`}
                  </h3>
                  <p className="text-sm text-slate-500 font-medium">Candidate</p>
                </div>
              </div>

              <div className="space-y-3">
                <div className="flex items-center gap-3 text-sm">
                  <Mail className="w-4 h-4 text-slate-400 flex-shrink-0" />
                  <span className="text-slate-700 font-medium">{candidate.email}</span>
                </div>
                <div className="flex items-center gap-3 text-sm">
                  <Phone className="w-4 h-4 text-slate-400 flex-shrink-0" />
                  <span className="text-slate-700 font-medium">{candidate.phone_mobile}</span>
                </div>
                <div className="flex items-center gap-3 text-sm">
                  <MapPin className="w-4 h-4 text-slate-400 flex-shrink-0" />
                  <span className="text-slate-700 font-medium">{candidate.city}, {candidate.state}</span>
                </div>
                {candidate.years_experience > 0 && (
                  <div className="flex items-center gap-3 text-sm">
                    <Clock className="w-4 h-4 text-slate-400 flex-shrink-0" />
                    <span className="text-slate-700 font-medium">{candidate.years_experience} years experience</span>
                  </div>
                )}
              </div>

              {/* Certifications */}
              {(candidate.is_cna || candidate.cpr_certified || candidate.bls_certified) && (
                <div className="mt-6 pt-6 border-t border-slate-200">
                  <p className="text-xs font-bold text-slate-500 uppercase tracking-wider mb-3">Certifications</p>
                  <div className="flex flex-wrap gap-2">
                    {candidate.is_cna && (
                      <span className="px-3 py-1.5 bg-va-green/10 text-va-green text-xs font-bold rounded-lg border border-va-green/20">
                        CNA
                      </span>
                    )}
                    {candidate.cpr_certified && (
                      <span className="px-3 py-1.5 bg-va-blue/10 text-va-blue text-xs font-bold rounded-lg border border-va-blue/20">
                        CPR
                      </span>
                    )}
                    {candidate.bls_certified && (
                      <span className="px-3 py-1.5 bg-va-blue/10 text-va-blue text-xs font-bold rounded-lg border border-va-blue/20">
                        BLS
                      </span>
                    )}
                  </div>
                </div>
              )}

              {/* Quick Stats */}
              {(candidate.employment_type_preference || candidate.available_shifts) && (
                <div className="mt-6 pt-6 border-t border-slate-200">
                  <p className="text-xs font-bold text-slate-500 uppercase tracking-wider mb-3">Preferences</p>
                  <div className="space-y-2 text-sm">
                    {candidate.employment_type_preference && (
                      <div className="text-slate-700 font-medium">
                        <span className="text-slate-500">Type:</span> {candidate.employment_type_preference}
                      </div>
                    )}
                    {candidate.available_shifts && (
                      <div className="text-slate-700 font-medium">
                        <span className="text-slate-500">Shifts:</span> {candidate.available_shifts}
                      </div>
                    )}
                  </div>
                </div>
              )}
            </div>

            {/* Quick Tips */}
            <div className="bg-gradient-to-br from-va-blue/5 to-va-green/5 rounded-2xl border-2 border-va-blue/20 p-6">
              <div className="flex items-center gap-2 mb-4">
                <FileText className="w-5 h-5 text-va-blue" />
                <h3 className="text-sm font-black text-slate-900 uppercase tracking-wider">Interview Tips</h3>
              </div>
              <ul className="space-y-3 text-sm text-slate-700 font-medium">
                <li className="flex items-start gap-2">
                  <CheckCircle className="w-4 h-4 text-va-green flex-shrink-0 mt-0.5" />
                  <span>Listen actively and take detailed notes</span>
                </li>
                <li className="flex items-start gap-2">
                  <CheckCircle className="w-4 h-4 text-va-green flex-shrink-0 mt-0.5" />
                  <span>Ask follow-up questions for clarity</span>
                </li>
                <li className="flex items-start gap-2">
                  <CheckCircle className="w-4 h-4 text-va-green flex-shrink-0 mt-0.5" />
                  <span>Score each question immediately</span>
                </li>
                <li className="flex items-start gap-2">
                  <CheckCircle className="w-4 h-4 text-va-green flex-shrink-0 mt-0.5" />
                  <span>Note any red flags or concerns</span>
                </li>
              </ul>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}
