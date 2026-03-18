import { useState, useEffect } from 'react';
import { Link } from 'react-router';
import {
  ArrowLeft, Star, CheckCircle, Clock, User,
  FileText, Award, ThumbsUp, ThumbsDown, Minus
} from 'lucide-react';

interface Candidate {
  id: number;
  name: string;
  position: string;
  interviewDate: string;
  interviewType: string;
  interviewer: string;
  scores: { category: string; score: number; maxScore: number }[];
  overallScore: number;
  recommendation: 'hire' | 'maybe' | 'reject';
  notes: string;
}

interface ScoringCriteria {
  id: number;
  category: string;
  description: string;
  weight: number;
  maxScore: number;
}

export default function InterviewScoring() {
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState<'pending' | 'completed' | 'criteria'>('pending');
  const [pendingScores, setPendingScores] = useState<Candidate[]>([]);
  const [completedScores, setCompletedScores] = useState<Candidate[]>([]);
  const [scoringCriteria, setScoringCriteria] = useState<ScoringCriteria[]>([]);
  const [selectedCandidate, setSelectedCandidate] = useState<Candidate | null>(null);

  useEffect(() => { fetchData(); }, []);

  const fetchData = async () => {
    setLoading(true);
    try {
      const pendingRes = await fetch('/api/interview-scoring/pending');
      const pendingData = await pendingRes.json();
      if (pendingData.success) {
        setPendingScores(pendingData.pending.map((app: any) => ({
          id: app.id,
          name: `${app.firstName} ${app.lastName}`,
          position: 'Caregiver',
          interviewDate: new Date(app.submittedAt).toLocaleDateString(),
          interviewType: 'Phone Interview',
          interviewer: 'AI Sarah',
          scores: [],
          overallScore: 0,
          recommendation: 'maybe' as const,
          notes: ''
        })));
      }

      const completedRes = await fetch('/api/interview-scoring/completed');
      const completedData = await completedRes.json();
      if (completedData.success) {
        setCompletedScores(completedData.completed.map((app: any) => {
          const scores = app.scores || {};
          return {
            id: app.id,
            name: `${app.firstName} ${app.lastName}`,
            position: 'Caregiver',
            interviewDate: new Date(app.submittedAt).toLocaleDateString(),
            interviewType: 'Phone Interview',
            interviewer: 'AI Sarah',
            scores: [
              { category: 'Skills', score: Math.round(scores.skills / 20), maxScore: 5 },
              { category: 'Certifications', score: Math.round(scores.certifications / 20), maxScore: 5 },
              { category: 'Experience', score: Math.round(scores.experience / 20), maxScore: 5 },
              { category: 'Availability', score: Math.round(scores.availability / 20), maxScore: 5 },
              { category: 'Professionalism', score: Math.round(scores.professionalism / 20), maxScore: 5 },
            ],
            overallScore: scores.overall || 0,
            recommendation: app.recommendation as 'hire' | 'maybe' | 'reject',
            notes: app.rejectionReason || ''
          };
        }));
      }
    } catch (error) { console.error('Error:', error); }

    setScoringCriteria([
      { id: 1, category: 'Skills', description: 'Caregiving skills (bathing, feeding, transferring, etc.)', weight: 35, maxScore: 5 },
      { id: 2, category: 'Certifications', description: 'CNA, CPR, BLS, First Aid certifications', weight: 25, maxScore: 5 },
      { id: 3, category: 'Experience', description: 'Years of caregiving experience', weight: 20, maxScore: 5 },
      { id: 4, category: 'Availability', description: 'Shift flexibility and transportation', weight: 10, maxScore: 5 },
      { id: 5, category: 'Professionalism', description: 'Background check, education, work authorization', weight: 10, maxScore: 5 },
    ]);
    setLoading(false);
  };

  const getRecommendationBadge = (rec: 'hire' | 'maybe' | 'reject') => {
    const styles = {
      hire: { bg: 'from-emerald-500 to-teal-600', icon: ThumbsUp, text: 'Hire' },
      maybe: { bg: 'from-amber-500 to-orange-600', icon: Minus, text: 'Maybe' },
      reject: { bg: 'from-red-500 to-rose-600', icon: ThumbsDown, text: 'Reject' },
    };
    const { bg, icon: Icon, text } = styles[rec];
    return (
      <span className={`flex items-center gap-1.5 px-3 py-1.5 bg-gradient-to-r ${bg} text-white rounded-xl text-xs font-bold shadow-sm`}>
        <Icon className="w-3 h-3" /> {text}
      </span>
    );
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-amber-50 via-orange-50 to-rose-50 flex items-center justify-center">
        <div className="text-center">
          <div className="w-16 h-16 border-4 border-amber-500 border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
          <p className="text-gray-600 font-semibold">Loading scoring data...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-amber-50 via-orange-50 to-rose-50">
      {/* Header */}
      <header className="bg-white/90 backdrop-blur-sm shadow-lg border-b-2 border-amber-200 sticky top-0 z-10">
        <div className="max-w-6xl mx-auto px-6 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-4">
              <Link to="/admin/interviews" className="w-12 h-12 rounded-xl bg-gradient-to-br from-amber-100 to-orange-100 hover:from-amber-200 hover:to-orange-200 flex items-center justify-center transition-all border-2 border-amber-300 shadow-md hover:scale-105">
                <ArrowLeft className="w-5 h-5 text-amber-600" />
              </Link>
              <div className="flex items-center gap-3">
                <div className="w-12 h-12 bg-gradient-to-br from-amber-500 to-orange-600 rounded-xl flex items-center justify-center text-white shadow-lg">
                  <Star className="w-6 h-6" />
                </div>
                <div>
                  <h1 className="text-2xl font-bold text-gray-900">Interview Scoring</h1>
                  <p className="text-sm text-amber-600 font-semibold">Evaluate candidate interviews</p>
                </div>
              </div>
            </div>
            <div className="px-4 py-2 bg-gradient-to-r from-amber-500 to-orange-600 text-white rounded-xl font-bold shadow-md">
              {pendingScores.length} pending
            </div>
          </div>
        </div>
      </header>

      <main className="max-w-6xl mx-auto px-6 py-6">
        {/* Tabs */}
        <div className="flex gap-2 mb-6">
          {[
            { key: 'pending', label: 'Pending Scores', count: pendingScores.length, color: 'from-amber-500 to-orange-600' },
            { key: 'completed', label: 'Completed', count: completedScores.length, color: 'from-emerald-500 to-teal-600' },
            { key: 'criteria', label: 'Scoring Criteria', color: 'from-purple-500 to-violet-600' },
          ].map(tab => (
            <button key={tab.key} onClick={() => setActiveTab(tab.key as typeof activeTab)} className={`flex items-center gap-2 px-5 py-2.5 rounded-xl font-bold transition-all ${activeTab === tab.key ? `bg-gradient-to-r ${tab.color} text-white shadow-lg` : 'bg-white text-gray-700 border-2 border-gray-200 hover:shadow-md'}`}>
              {tab.label}
              {tab.count !== undefined && (
                <span className={`text-xs px-2 py-0.5 rounded-lg ${activeTab === tab.key ? 'bg-white/20' : 'bg-gray-100'}`}>{tab.count}</span>
              )}
            </button>
          ))}
        </div>

        {/* Pending Tab */}
        {activeTab === 'pending' && (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <div className="space-y-4">
              <h2 className="text-lg font-bold text-gray-900">Awaiting Evaluation</h2>
              {pendingScores.length === 0 ? (
                <div className="bg-white rounded-2xl p-8 text-center shadow-xl border-2 border-amber-200">
                  <div className="w-16 h-16 bg-gradient-to-br from-amber-100 to-orange-100 rounded-2xl flex items-center justify-center mx-auto mb-3 shadow-lg">
                    <Star className="w-8 h-8 text-amber-500" />
                  </div>
                  <p className="text-gray-600 font-medium">No pending evaluations</p>
                </div>
              ) : pendingScores.map(candidate => (
                <button key={candidate.id} onClick={() => setSelectedCandidate(candidate)} className={`w-full p-5 rounded-2xl border-2 text-left transition-all ${selectedCandidate?.id === candidate.id ? 'bg-gradient-to-r from-amber-50 to-orange-50 border-amber-400 shadow-xl' : 'bg-white border-gray-200 hover:border-amber-300 hover:shadow-lg'}`}>
                  <div className="flex items-center gap-4">
                    <div className="w-14 h-14 rounded-xl bg-gradient-to-br from-amber-100 to-orange-100 flex items-center justify-center shadow-lg">
                      <User className="w-7 h-7 text-amber-600" />
                    </div>
                    <div className="flex-1">
                      <h3 className="text-gray-900 font-bold">{candidate.name}</h3>
                      <p className="text-sm text-gray-600 font-medium">{candidate.position}</p>
                      <div className="flex items-center gap-3 mt-1 text-xs text-gray-500 font-medium">
                        <span className="flex items-center gap-1"><Clock className="w-3 h-3" />{candidate.interviewDate}</span>
                        <span>{candidate.interviewType}</span>
                      </div>
                    </div>
                    <div className="text-right">
                      <p className="text-xs text-gray-500 font-medium">Interviewer</p>
                      <p className="text-sm text-gray-900 font-bold">{candidate.interviewer}</p>
                    </div>
                  </div>
                </button>
              ))}
            </div>

            {/* Scoring Form */}
            <div className="bg-white rounded-2xl border-2 border-amber-200 p-6 shadow-xl">
              {selectedCandidate ? (
                <>
                  <h2 className="text-lg font-bold text-gray-900 mb-4">Score: {selectedCandidate.name}</h2>
                  <div className="space-y-4">
                    {scoringCriteria.map((criteria, idx) => {
                      const colors = [
                        { bg: 'from-blue-50 to-indigo-50', border: 'border-blue-200', btn: 'hover:bg-blue-500' },
                        { bg: 'from-emerald-50 to-teal-50', border: 'border-emerald-200', btn: 'hover:bg-emerald-500' },
                        { bg: 'from-purple-50 to-violet-50', border: 'border-purple-200', btn: 'hover:bg-purple-500' },
                        { bg: 'from-amber-50 to-orange-50', border: 'border-amber-200', btn: 'hover:bg-amber-500' },
                        { bg: 'from-rose-50 to-pink-50', border: 'border-rose-200', btn: 'hover:bg-rose-500' },
                      ];
                      const color = colors[idx % colors.length];
                      return (
                        <div key={criteria.id} className={`p-4 bg-gradient-to-r ${color.bg} rounded-xl border-2 ${color.border}`}>
                          <div className="flex items-center justify-between mb-2">
                            <div>
                              <p className="text-gray-900 font-bold">{criteria.category}</p>
                              <p className="text-xs text-gray-600">{criteria.description}</p>
                            </div>
                            <span className="text-xs text-gray-500 font-bold bg-white/60 px-2 py-1 rounded-lg">{criteria.weight}% weight</span>
                          </div>
                          <div className="flex gap-2">
                            {[1, 2, 3, 4, 5].map(score => (
                              <button key={score} className={`flex-1 py-2.5 bg-white/60 text-gray-700 font-bold rounded-xl ${color.btn} hover:text-white transition-all border border-white/50`}>{score}</button>
                            ))}
                          </div>
                        </div>
                      );
                    })}

                    <div>
                      <label className="text-sm text-gray-700 mb-2 block font-bold">Notes</label>
                      <textarea placeholder="Additional observations..." rows={3} className="w-full px-4 py-3 bg-gradient-to-r from-gray-50 to-slate-50 border-2 border-gray-200 rounded-xl font-medium focus:ring-4 focus:ring-amber-100 focus:border-amber-400" />
                    </div>

                    <div>
                      <label className="text-sm text-gray-700 mb-2 block font-bold">Recommendation</label>
                      <div className="flex gap-2">
                        <button className="flex-1 flex items-center justify-center gap-2 py-3 bg-gradient-to-r from-emerald-500 to-teal-600 text-white rounded-xl font-bold hover:shadow-lg transition-all"><ThumbsUp className="w-4 h-4" /> Hire</button>
                        <button className="flex-1 flex items-center justify-center gap-2 py-3 bg-gradient-to-r from-amber-500 to-orange-600 text-white rounded-xl font-bold hover:shadow-lg transition-all"><Minus className="w-4 h-4" /> Maybe</button>
                        <button className="flex-1 flex items-center justify-center gap-2 py-3 bg-gradient-to-r from-red-500 to-rose-600 text-white rounded-xl font-bold hover:shadow-lg transition-all"><ThumbsDown className="w-4 h-4" /> Reject</button>
                      </div>
                    </div>

                    <button onClick={async () => {
                      if (!selectedCandidate) return;
                      try {
                        const res = await fetch(`/api/interview-scoring/calculate/${selectedCandidate.id}`, { method: 'POST' });
                        const data = await res.json();
                        if (data.success) { alert('Scores calculated!'); await fetchData(); setSelectedCandidate(null); }
                      } catch (error) { alert('Failed to calculate scores'); }
                    }} className="w-full py-3 bg-gradient-to-r from-amber-500 to-orange-600 text-white rounded-xl font-bold hover:shadow-lg hover:scale-[1.02] transition-all shadow-md flex items-center justify-center gap-2">
                      <CheckCircle className="w-5 h-5" />Auto-Calculate & Submit
                    </button>
                  </div>
                </>
              ) : (
                <div className="text-center py-12">
                  <div className="w-16 h-16 bg-gradient-to-br from-amber-100 to-orange-100 rounded-2xl flex items-center justify-center mx-auto mb-3 shadow-lg">
                    <Star className="w-8 h-8 text-amber-500" />
                  </div>
                  <p className="text-gray-600 font-medium">Select a candidate to start scoring</p>
                </div>
              )}
            </div>
          </div>
        )}

        {/* Completed Tab */}
        {activeTab === 'completed' && (
          <div className="bg-white rounded-2xl shadow-xl border-2 border-emerald-200 overflow-hidden">
            <h2 className="text-lg font-bold text-gray-900 p-6 border-b border-emerald-100">Completed Evaluations</h2>
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead className="bg-gradient-to-r from-emerald-50 to-teal-50 border-b-2 border-emerald-200">
                  <tr>
                    {['Candidate', 'Position', 'Interview Type', 'Score', 'Recommendation', 'Interviewer'].map(h => (
                      <th key={h} className="text-left py-4 px-4 text-xs font-black text-emerald-700 uppercase">{h}</th>
                    ))}
                  </tr>
                </thead>
                <tbody className="divide-y divide-emerald-100">
                  {completedScores.map((candidate, idx) => (
                    <tr key={candidate.id} className={idx % 2 === 0 ? 'bg-white' : 'bg-emerald-50/30'}>
                      <td className="py-4 px-4">
                        <div className="flex items-center gap-3">
                          <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-emerald-100 to-teal-100 flex items-center justify-center shadow"><User className="w-5 h-5 text-emerald-600" /></div>
                          <div>
                            <p className="text-gray-900 font-bold">{candidate.name}</p>
                            <p className="text-xs text-gray-500">{candidate.interviewDate}</p>
                          </div>
                        </div>
                      </td>
                      <td className="py-4 px-4 text-gray-700 font-medium">{candidate.position}</td>
                      <td className="py-4 px-4 text-gray-700 font-medium">{candidate.interviewType}</td>
                      <td className="py-4 px-4">
                        <span className={`text-xl font-black ${candidate.overallScore >= 70 ? 'text-emerald-600' : candidate.overallScore >= 50 ? 'text-amber-600' : 'text-red-600'}`}>
                          {candidate.overallScore}%
                        </span>
                      </td>
                      <td className="py-4 px-4">{getRecommendationBadge(candidate.recommendation)}</td>
                      <td className="py-4 px-4 text-gray-700 font-medium">{candidate.interviewer}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* Criteria Tab */}
        {activeTab === 'criteria' && (
          <div className="space-y-6">
            <div className="flex items-center justify-between">
              <h2 className="text-lg font-bold text-gray-900">Scoring Criteria</h2>
              <button className="px-5 py-2.5 bg-gradient-to-r from-purple-500 to-violet-600 text-white rounded-xl font-bold hover:shadow-lg transition-all shadow-md">+ Add Criteria</button>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {scoringCriteria.map((criteria, idx) => {
                const colors = [
                  { bg: 'from-blue-50 to-indigo-50', border: 'border-blue-200', badge: 'from-blue-500 to-indigo-600' },
                  { bg: 'from-emerald-50 to-teal-50', border: 'border-emerald-200', badge: 'from-emerald-500 to-teal-600' },
                  { bg: 'from-purple-50 to-violet-50', border: 'border-purple-200', badge: 'from-purple-500 to-violet-600' },
                  { bg: 'from-amber-50 to-orange-50', border: 'border-amber-200', badge: 'from-amber-500 to-orange-600' },
                  { bg: 'from-rose-50 to-pink-50', border: 'border-rose-200', badge: 'from-rose-500 to-pink-600' },
                ];
                const color = colors[idx % colors.length];
                return (
                  <div key={criteria.id} className={`bg-gradient-to-br ${color.bg} rounded-2xl border-2 ${color.border} p-6 shadow-lg hover:shadow-xl transition-all`}>
                    <div className="flex items-start justify-between mb-3">
                      <div>
                        <h3 className="text-gray-900 font-bold">{criteria.category}</h3>
                        <p className="text-sm text-gray-600">{criteria.description}</p>
                      </div>
                      <div className={`flex items-center gap-1 px-3 py-1.5 bg-gradient-to-r ${color.badge} text-white rounded-xl text-sm font-bold shadow-sm`}>
                        <Award className="w-3 h-3" />{criteria.weight}%
                      </div>
                    </div>
                    <div className="flex items-center justify-between text-sm">
                      <span className="text-gray-600 font-medium">Max Score: {criteria.maxScore}</span>
                      <div className="flex gap-3">
                        <button className="text-gray-600 hover:text-purple-600 font-bold">Edit</button>
                        <button className="text-red-500 hover:text-red-600 font-bold">Delete</button>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>

            {/* Scoring Guide */}
            <div className="bg-white rounded-2xl border-2 border-purple-200 p-6 shadow-xl">
              <h3 className="text-gray-900 font-bold mb-4 flex items-center gap-2">
                <div className="w-10 h-10 bg-gradient-to-br from-purple-500 to-violet-600 rounded-xl flex items-center justify-center text-white shadow-lg"><FileText className="w-5 h-5" /></div>
                Scoring Guide
              </h3>
              <div className="grid grid-cols-5 gap-4">
                {[
                  { score: 1, label: 'Poor', desc: 'Does not meet expectations', color: 'from-red-500 to-rose-600' },
                  { score: 2, label: 'Below Average', desc: 'Partially meets expectations', color: 'from-orange-500 to-amber-600' },
                  { score: 3, label: 'Average', desc: 'Meets basic expectations', color: 'from-yellow-500 to-amber-500' },
                  { score: 4, label: 'Good', desc: 'Exceeds expectations', color: 'from-blue-500 to-indigo-600' },
                  { score: 5, label: 'Excellent', desc: 'Significantly exceeds', color: 'from-emerald-500 to-teal-600' },
                ].map(item => (
                  <div key={item.score} className="text-center p-4 bg-gradient-to-r from-gray-50 to-slate-50 rounded-xl border-2 border-gray-200">
                    <div className={`w-12 h-12 rounded-xl mx-auto mb-2 flex items-center justify-center font-black text-lg text-white bg-gradient-to-r ${item.color} shadow-lg`}>{item.score}</div>
                    <p className="text-gray-900 font-bold text-sm">{item.label}</p>
                    <p className="text-xs text-gray-500 mt-1">{item.desc}</p>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}
      </main>
    </div>
  );
}
