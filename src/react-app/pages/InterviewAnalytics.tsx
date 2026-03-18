import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowLeft, BarChart3, TrendingUp, Users, Clock,
  CheckCircle, Calendar, Star, Download
} from 'lucide-react';

interface InterviewStats {
  totalInterviews: number;
  completed: number;
  scheduled: number;
  cancelled: number;
  avgScore: number;
  avgDuration: number;
  passRate: number;
}

interface InterviewerStats {
  name: string;
  interviews: number;
  avgScore: number;
  passRate: number;
}

interface WeeklyData {
  week: string;
  interviews: number;
  passed: number;
  failed: number;
}

interface QuestionPerformance {
  question: string;
  category: string;
  avgScore: number;
  askedCount: number;
}

export default function InterviewAnalytics() {
  const [loading, setLoading] = useState(true);
  const [dateRange, setDateRange] = useState('30');
  const [stats, setStats] = useState<InterviewStats | null>(null);
  const [interviewerStats, setInterviewerStats] = useState<InterviewerStats[]>([]);
  const [weeklyData, setWeeklyData] = useState<WeeklyData[]>([]);
  const [questionPerformance, setQuestionPerformance] = useState<QuestionPerformance[]>([]);

  useEffect(() => {
    fetchAnalytics();
  }, [dateRange]);

  const fetchAnalytics = async () => {
    setLoading(true);
    await new Promise(resolve => setTimeout(resolve, 500));

    setStats({
      totalInterviews: 156,
      completed: 142,
      scheduled: 8,
      cancelled: 6,
      avgScore: 78,
      avgDuration: 32,
      passRate: 72,
    });

    setInterviewerStats([
      { name: 'Sarah Johnson', interviews: 45, avgScore: 82, passRate: 78 },
      { name: 'Mike Thompson', interviews: 38, avgScore: 76, passRate: 68 },
      { name: 'Emily Davis', interviews: 32, avgScore: 80, passRate: 75 },
      { name: 'James Wilson', interviews: 27, avgScore: 74, passRate: 67 },
    ]);

    setWeeklyData([
      { week: 'Week 1', interviews: 35, passed: 26, failed: 9 },
      { week: 'Week 2', interviews: 42, passed: 30, failed: 12 },
      { week: 'Week 3', interviews: 38, passed: 28, failed: 10 },
      { week: 'Week 4', interviews: 27, passed: 18, failed: 9 },
    ]);

    setQuestionPerformance([
      { question: 'Tell me about your caregiving experience', category: 'Experience', avgScore: 4.2, askedCount: 142 },
      { question: 'How do you handle difficult patients?', category: 'Behavior', avgScore: 3.8, askedCount: 138 },
      { question: 'Describe an emergency you handled', category: 'Safety', avgScore: 3.5, askedCount: 130 },
      { question: 'What are your scheduling preferences?', category: 'Logistics', avgScore: 4.5, askedCount: 142 },
      { question: 'Why do you want this position?', category: 'Motivation', avgScore: 4.0, askedCount: 140 },
    ]);

    setLoading(false);
  };

  const maxInterviews = Math.max(...weeklyData.map(w => w.interviews));

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900 flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-2 border-purple-500 border-t-transparent"></div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900">
      {/* Header */}
      <div className="bg-slate-800/50 border-b border-slate-700/50 backdrop-blur-sm sticky top-0 z-10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-4">
              <Link to="/admin/interviews" className="p-2 hover:bg-slate-700/50 rounded-lg transition-colors">
                <ArrowLeft className="w-5 h-5 text-slate-400" />
              </Link>
              <div>
                <h1 className="text-2xl font-bold text-white flex items-center gap-2">
                  <BarChart3 className="w-6 h-6 text-purple-400" />
                  Interview Analytics
                </h1>
                <p className="text-slate-400 text-sm">Performance metrics and insights</p>
              </div>
            </div>
            <div className="flex items-center gap-3">
              <select
                value={dateRange}
                onChange={(e) => setDateRange(e.target.value)}
                className="px-4 py-2 bg-slate-700/50 border border-slate-600/50 rounded-lg text-white focus:outline-none focus:ring-2 focus:ring-purple-500/50"
              >
                <option value="7">Last 7 days</option>
                <option value="30">Last 30 days</option>
                <option value="90">Last 90 days</option>
                <option value="365">Last year</option>
              </select>
              <button className="flex items-center gap-2 px-4 py-2 bg-purple-600 text-white rounded-lg hover:bg-purple-700 transition-colors">
                <Download className="w-4 h-4" />
                Export
              </button>
            </div>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
        <div className="space-y-6">
          {/* Stats Cards */}
          <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-7 gap-4">
            <div className="bg-slate-800/50 rounded-xl border border-slate-700/50 p-4">
              <p className="text-slate-400 text-xs mb-1">Total Interviews</p>
              <p className="text-2xl font-bold text-white">{stats?.totalInterviews}</p>
            </div>
            <div className="bg-slate-800/50 rounded-xl border border-slate-700/50 p-4">
              <p className="text-slate-400 text-xs mb-1">Completed</p>
              <p className="text-2xl font-bold text-green-400">{stats?.completed}</p>
            </div>
            <div className="bg-slate-800/50 rounded-xl border border-slate-700/50 p-4">
              <p className="text-slate-400 text-xs mb-1">Scheduled</p>
              <p className="text-2xl font-bold text-blue-400">{stats?.scheduled}</p>
            </div>
            <div className="bg-slate-800/50 rounded-xl border border-slate-700/50 p-4">
              <p className="text-slate-400 text-xs mb-1">Cancelled</p>
              <p className="text-2xl font-bold text-red-400">{stats?.cancelled}</p>
            </div>
            <div className="bg-slate-800/50 rounded-xl border border-slate-700/50 p-4">
              <p className="text-slate-400 text-xs mb-1">Avg Score</p>
              <p className="text-2xl font-bold text-amber-400">{stats?.avgScore}%</p>
            </div>
            <div className="bg-slate-800/50 rounded-xl border border-slate-700/50 p-4">
              <p className="text-slate-400 text-xs mb-1">Avg Duration</p>
              <p className="text-2xl font-bold text-purple-400">{stats?.avgDuration}m</p>
            </div>
            <div className="bg-slate-800/50 rounded-xl border border-slate-700/50 p-4">
              <p className="text-slate-400 text-xs mb-1">Pass Rate</p>
              <p className="text-2xl font-bold text-teal-400">{stats?.passRate}%</p>
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* Weekly Trend */}
            <div className="bg-slate-800/50 rounded-xl border border-slate-700/50 p-6">
              <h2 className="text-lg font-semibold text-white mb-4 flex items-center gap-2">
                <Calendar className="w-5 h-5 text-purple-400" />
                Weekly Interview Volume
              </h2>
              <div className="space-y-4">
                {weeklyData.map((week, idx) => (
                  <div key={idx}>
                    <div className="flex items-center justify-between mb-1">
                      <span className="text-sm text-slate-300">{week.week}</span>
                      <div className="flex items-center gap-3 text-sm">
                        <span className="text-green-400">{week.passed} passed</span>
                        <span className="text-red-400">{week.failed} failed</span>
                      </div>
                    </div>
                    <div className="h-6 bg-slate-700/50 rounded-lg overflow-hidden flex">
                      <div 
                        className="h-full bg-green-500 transition-all"
                        style={{ width: `${(week.passed / maxInterviews) * 100}%` }}
                      />
                      <div 
                        className="h-full bg-red-500 transition-all"
                        style={{ width: `${(week.failed / maxInterviews) * 100}%` }}
                      />
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Interviewer Performance */}
            <div className="bg-slate-800/50 rounded-xl border border-slate-700/50 p-6">
              <h2 className="text-lg font-semibold text-white mb-4 flex items-center gap-2">
                <Users className="w-5 h-5 text-purple-400" />
                Interviewer Performance
              </h2>
              <div className="space-y-3">
                {interviewerStats.map((interviewer, idx) => (
                  <div key={idx} className="p-3 bg-slate-700/30 rounded-lg">
                    <div className="flex items-center justify-between mb-2">
                      <span className="text-white font-medium">{interviewer.name}</span>
                      <span className="text-sm text-slate-400">{interviewer.interviews} interviews</span>
                    </div>
                    <div className="grid grid-cols-2 gap-4 text-sm">
                      <div>
                        <span className="text-slate-400">Avg Score: </span>
                        <span className={`font-medium ${
                          interviewer.avgScore >= 80 ? 'text-green-400' :
                          interviewer.avgScore >= 70 ? 'text-yellow-400' : 'text-red-400'
                        }`}>{interviewer.avgScore}%</span>
                      </div>
                      <div>
                        <span className="text-slate-400">Pass Rate: </span>
                        <span className={`font-medium ${
                          interviewer.passRate >= 75 ? 'text-green-400' :
                          interviewer.passRate >= 65 ? 'text-yellow-400' : 'text-red-400'
                        }`}>{interviewer.passRate}%</span>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Question Performance */}
          <div className="bg-slate-800/50 rounded-xl border border-slate-700/50 p-6">
            <h2 className="text-lg font-semibold text-white mb-4 flex items-center gap-2">
              <Star className="w-5 h-5 text-purple-400" />
              Question Performance
            </h2>
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead>
                  <tr className="border-b border-slate-700/50">
                    <th className="text-left py-3 px-4 text-slate-400 font-medium text-sm">Question</th>
                    <th className="text-left py-3 px-4 text-slate-400 font-medium text-sm">Category</th>
                    <th className="text-center py-3 px-4 text-slate-400 font-medium text-sm">Times Asked</th>
                    <th className="text-center py-3 px-4 text-slate-400 font-medium text-sm">Avg Score</th>
                    <th className="text-left py-3 px-4 text-slate-400 font-medium text-sm">Performance</th>
                  </tr>
                </thead>
                <tbody>
                  {questionPerformance.map((q, idx) => (
                    <tr key={idx} className="border-b border-slate-700/30 hover:bg-slate-700/20">
                      <td className="py-3 px-4 text-white">{q.question}</td>
                      <td className="py-3 px-4">
                        <span className="px-2 py-1 bg-slate-700/50 rounded text-xs text-slate-300">
                          {q.category}
                        </span>
                      </td>
                      <td className="py-3 px-4 text-center text-slate-300">{q.askedCount}</td>
                      <td className="py-3 px-4 text-center">
                        <span className={`font-medium ${
                          q.avgScore >= 4 ? 'text-green-400' :
                          q.avgScore >= 3 ? 'text-yellow-400' : 'text-red-400'
                        }`}>
                          {q.avgScore.toFixed(1)}/5
                        </span>
                      </td>
                      <td className="py-3 px-4">
                        <div className="w-24 h-2 bg-slate-700/50 rounded-full overflow-hidden">
                          <div 
                            className={`h-full rounded-full ${
                              q.avgScore >= 4 ? 'bg-green-500' :
                              q.avgScore >= 3 ? 'bg-yellow-500' : 'bg-red-500'
                            }`}
                            style={{ width: `${(q.avgScore / 5) * 100}%` }}
                          />
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          {/* Insights */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="bg-green-500/10 rounded-xl border border-green-500/30 p-6">
              <div className="flex items-center gap-3 mb-3">
                <TrendingUp className="w-8 h-8 text-green-400" />
                <div>
                  <p className="text-green-400 font-semibold">Top Performing</p>
                  <p className="text-white text-lg font-bold">Sarah Johnson</p>
                </div>
              </div>
              <p className="text-sm text-slate-400">Highest pass rate at 78% with consistent scoring</p>
            </div>
            <div className="bg-amber-500/10 rounded-xl border border-amber-500/30 p-6">
              <div className="flex items-center gap-3 mb-3">
                <Clock className="w-8 h-8 text-amber-400" />
                <div>
                  <p className="text-amber-400 font-semibold">Avg Interview Time</p>
                  <p className="text-white text-lg font-bold">32 minutes</p>
                </div>
              </div>
              <p className="text-sm text-slate-400">Within optimal range of 25-40 minutes</p>
            </div>
            <div className="bg-purple-500/10 rounded-xl border border-purple-500/30 p-6">
              <div className="flex items-center gap-3 mb-3">
                <CheckCircle className="w-8 h-8 text-purple-400" />
                <div>
                  <p className="text-purple-400 font-semibold">Completion Rate</p>
                  <p className="text-white text-lg font-bold">91%</p>
                </div>
              </div>
              <p className="text-sm text-slate-400">Low cancellation and no-show rate</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
