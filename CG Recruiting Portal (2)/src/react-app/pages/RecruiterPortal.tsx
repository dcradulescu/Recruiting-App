import { useState, useEffect } from "react";
import { Users, Clock, CheckCircle, TrendingUp, Calendar, Phone, Mail, MessageSquare, ArrowRight, Star, AlertCircle, Search, ArrowLeft } from "lucide-react";
import { useNavigate, Link } from "react-router";

interface RecruiterStats {
  activeCandidates: number;
  interviewsScheduled: number;
  interviewsCompleted: number;
  hiredThisMonth: number;
  avgQualityScore: number;
  responseRate: number;
}

interface Candidate {
  id: number;
  first_name: string;
  last_name: string;
  email: string;
  phone_mobile: string;
  ats_status: string;
  quality_score: number;
  last_contacted_at: string;
  next_action: string;
  created_at: string;
}

interface Interview {
  id: number;
  candidate_id: number;
  candidate_name: string;
  interview_type: string;
  scheduled_at: string;
  status: string;
  interviewer_name: string;
}

export default function RecruiterPortal() {
  const navigate = useNavigate();
  const [stats, setStats] = useState<RecruiterStats>({
    activeCandidates: 0,
    interviewsScheduled: 0,
    interviewsCompleted: 0,
    hiredThisMonth: 0,
    avgQualityScore: 0,
    responseRate: 0
  });
  const [candidates, setCandidates] = useState<Candidate[]>([]);
  const [interviews, setInterviews] = useState<Interview[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadDashboardData();
  }, []);

  const loadDashboardData = async () => {
    setLoading(true);
    try {
      const [candidatesRes, interviewsRes] = await Promise.all([
        fetch('/api/candidates?limit=10&sort=last_contacted_at'),
        fetch('/api/interviews?status=scheduled&limit=10')
      ]);

      const [candidatesData, interviewsData] = await Promise.all([
        candidatesRes.json(),
        interviewsRes.json()
      ]);

      setCandidates(candidatesData.candidates || []);
      setInterviews(interviewsData.interviews || []);

      const activeCandidates = candidatesData.total || 0;
      const scheduledInterviews = interviewsData.interviews?.filter((i: Interview) => i.status === 'scheduled').length || 0;
      const completedInterviews = interviewsData.interviews?.filter((i: Interview) => i.status === 'completed').length || 0;
      
      const avgScore = candidatesData.candidates?.reduce((acc: number, c: Candidate) => acc + (c.quality_score || 0), 0) / 
                       Math.max(candidatesData.candidates?.length || 1, 1);

      setStats({
        activeCandidates,
        interviewsScheduled: scheduledInterviews,
        interviewsCompleted: completedInterviews,
        hiredThisMonth: 0,
        avgQualityScore: Math.round(avgScore),
        responseRate: 0
      });

    } catch (error) {
      console.error("Error loading dashboard data:", error);
    } finally {
      setLoading(false);
    }
  };

  const getStatusStyles = (status: string) => {
    const styles: Record<string, { bg: string; text: string; border: string }> = {
      'new': { bg: 'from-blue-100 to-indigo-100', text: 'text-blue-700', border: 'border-blue-300' },
      'contacted': { bg: 'from-amber-100 to-yellow-100', text: 'text-amber-700', border: 'border-amber-300' },
      'interview_scheduled': { bg: 'from-purple-100 to-violet-100', text: 'text-purple-700', border: 'border-purple-300' },
      'interview_completed': { bg: 'from-emerald-100 to-teal-100', text: 'text-emerald-700', border: 'border-emerald-300' },
      'offer_extended': { bg: 'from-indigo-100 to-blue-100', text: 'text-indigo-700', border: 'border-indigo-300' },
      'hired': { bg: 'from-green-100 to-emerald-100', text: 'text-green-700', border: 'border-green-300' },
      'rejected': { bg: 'from-red-100 to-rose-100', text: 'text-red-700', border: 'border-red-300' }
    };
    return styles[status] || { bg: 'from-gray-100 to-slate-100', text: 'text-gray-700', border: 'border-gray-300' };
  };

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' });
  };

  const getTimeAgo = (dateString: string) => {
    const date = new Date(dateString);
    const now = new Date();
    const diffMs = now.getTime() - date.getTime();
    const diffMins = Math.floor(diffMs / 60000);
    const diffHours = Math.floor(diffMins / 60);
    const diffDays = Math.floor(diffHours / 24);

    if (diffMins < 60) return `${diffMins}m ago`;
    if (diffHours < 24) return `${diffHours}h ago`;
    return `${diffDays}d ago`;
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-cyan-50 via-sky-50 to-blue-50 flex items-center justify-center">
        <div className="text-center">
          <div className="w-16 h-16 border-4 border-cyan-500 border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
          <p className="text-gray-600 font-semibold">Loading dashboard...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-cyan-50 via-sky-50 to-blue-50">
      {/* Header */}
      <header className="bg-white/90 backdrop-blur-sm shadow-lg border-b-2 border-cyan-200 sticky top-0 z-10">
        <div className="max-w-7xl mx-auto px-6 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-4">
              <Link 
                to="/admin" 
                className="w-12 h-12 rounded-xl bg-gradient-to-br from-cyan-100 to-sky-100 hover:from-cyan-200 hover:to-sky-200 flex items-center justify-center transition-all border-2 border-cyan-300 shadow-md hover:scale-105"
              >
                <ArrowLeft className="w-5 h-5 text-cyan-600" />
              </Link>
              <div className="w-14 h-14 bg-gradient-to-br from-cyan-500 to-blue-600 rounded-xl flex items-center justify-center text-white shadow-lg">
                <Users className="w-7 h-7" />
              </div>
              <div>
                <h1 className="text-2xl font-bold text-gray-900">Recruiter Dashboard</h1>
                <p className="text-sm text-cyan-600 font-semibold">Track your recruiting pipeline</p>
              </div>
            </div>
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-6 py-8">
        {/* Stats Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
          {[
            { label: 'Active Candidates', value: stats.activeCandidates, icon: Users, color: 'from-blue-500 to-indigo-600', bg: 'from-blue-50 to-indigo-50', border: 'border-blue-200', trend: '+12% from last month', trendColor: 'text-emerald-600' },
            { label: 'Interviews Scheduled', value: stats.interviewsScheduled, icon: Calendar, color: 'from-purple-500 to-violet-600', bg: 'from-purple-50 to-violet-50', border: 'border-purple-200', trend: `${stats.interviewsCompleted} completed this week`, trendColor: 'text-gray-600' },
            { label: 'Avg Quality Score', value: stats.avgQualityScore, icon: Star, color: 'from-amber-500 to-orange-600', bg: 'from-amber-50 to-orange-50', border: 'border-amber-200', trend: 'Out of 100 points', trendColor: 'text-gray-600' },
            { label: 'Hired This Month', value: stats.hiredThisMonth, icon: CheckCircle, color: 'from-emerald-500 to-teal-600', bg: 'from-emerald-50 to-teal-50', border: 'border-emerald-200', trend: 'Goal: 15 new hires', trendColor: 'text-gray-600' },
          ].map((stat, index) => (
            <div key={index} className={`bg-gradient-to-br ${stat.bg} rounded-2xl p-6 shadow-lg border-2 ${stat.border} hover:shadow-xl hover:scale-[1.02] transition-all`}>
              <div className="flex justify-between items-start mb-4">
                <div className={`w-14 h-14 bg-gradient-to-br ${stat.color} rounded-xl flex items-center justify-center text-white shadow-lg`}>
                  <stat.icon className="w-7 h-7" />
                </div>
              </div>
              <p className="text-3xl font-black text-gray-900 mb-1">{stat.value}</p>
              <p className="text-sm text-gray-700 font-semibold mb-2">{stat.label}</p>
              <p className={`text-xs font-medium ${stat.trendColor} flex items-center gap-1`}>
                {stat.trendColor === 'text-emerald-600' && <TrendingUp className="w-3 h-3" />}
                {stat.trend}
              </p>
            </div>
          ))}
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Recent Candidates */}
          <div className="lg:col-span-2 bg-white rounded-2xl shadow-xl border-2 border-cyan-200 overflow-hidden">
            <div className="p-6 border-b-2 border-cyan-100 bg-gradient-to-r from-cyan-50 to-sky-50">
              <div className="flex justify-between items-center">
                <h2 className="text-xl font-bold text-gray-900 flex items-center gap-3">
                  <div className="w-10 h-10 bg-gradient-to-br from-cyan-500 to-sky-600 rounded-xl flex items-center justify-center text-white shadow-lg">
                    <Users className="w-5 h-5" />
                  </div>
                  Recent Candidates
                </h2>
                <button
                  onClick={() => navigate('/admin/candidates')}
                  className="px-4 py-2 bg-gradient-to-r from-cyan-500 to-sky-600 text-white font-bold rounded-xl text-sm shadow-lg hover:shadow-xl hover:scale-105 transition-all flex items-center gap-2"
                >
                  View All
                  <ArrowRight className="w-4 h-4" />
                </button>
              </div>
            </div>

            <div className="divide-y divide-cyan-100">
              {candidates.slice(0, 8).map((candidate, index) => {
                const statusStyles = getStatusStyles(candidate.ats_status || 'new');
                const cardColors = [
                  'hover:bg-blue-50/50',
                  'hover:bg-purple-50/50',
                  'hover:bg-emerald-50/50',
                  'hover:bg-amber-50/50',
                ];
                return (
                  <div
                    key={candidate.id}
                    onClick={() => navigate(`/admin/candidates/${candidate.id}`)}
                    className={`p-5 ${cardColors[index % 4]} cursor-pointer transition-all`}
                  >
                    <div className="flex justify-between items-start">
                      <div className="flex-1">
                        <div className="flex items-center gap-3">
                          <h3 className="font-bold text-gray-900 text-lg">
                            {candidate.first_name} {candidate.last_name}
                          </h3>
                          <span className={`px-3 py-1 text-xs font-bold rounded-xl bg-gradient-to-r ${statusStyles.bg} ${statusStyles.text} border-2 ${statusStyles.border}`}>
                            {candidate.ats_status?.replace('_', ' ') || 'New'}
                          </span>
                          {candidate.quality_score >= 70 && (
                            <Star className="w-5 h-5 text-amber-500 fill-amber-500" />
                          )}
                        </div>
                        <div className="flex gap-4 mt-2 text-sm text-gray-600">
                          <span className="flex items-center gap-1.5 bg-gray-100 px-3 py-1 rounded-lg">
                            <Mail className="w-4 h-4 text-gray-500" />
                            {candidate.email}
                          </span>
                          <span className="flex items-center gap-1.5 bg-gray-100 px-3 py-1 rounded-lg">
                            <Phone className="w-4 h-4 text-gray-500" />
                            {candidate.phone_mobile}
                          </span>
                        </div>
                        {candidate.next_action && (
                          <div className="mt-3 flex items-center gap-2 text-sm">
                            <AlertCircle className="w-4 h-4 text-orange-500" />
                            <span className="text-orange-600 font-semibold bg-orange-100 px-3 py-1 rounded-lg">{candidate.next_action}</span>
                          </div>
                        )}
                      </div>
                      <div className="text-right">
                        <div className="px-3 py-1 bg-gradient-to-r from-emerald-100 to-teal-100 rounded-xl border-2 border-emerald-200">
                          <span className="text-sm font-bold text-emerald-700">Score: {candidate.quality_score || 0}</span>
                        </div>
                        <div className="text-xs text-gray-500 mt-2 font-medium">
                          {candidate.last_contacted_at ? getTimeAgo(candidate.last_contacted_at) : 'Not contacted'}
                        </div>
                      </div>
                    </div>
                  </div>
                );
              })}

              {candidates.length === 0 && (
                <div className="p-12 text-center">
                  <div className="w-20 h-20 bg-gradient-to-br from-cyan-100 to-sky-100 rounded-2xl flex items-center justify-center mx-auto mb-4 shadow-lg">
                    <Users className="w-10 h-10 text-cyan-500" />
                  </div>
                  <p className="text-gray-600 font-medium">No candidates yet</p>
                </div>
              )}
            </div>
          </div>

          {/* Upcoming Interviews */}
          <div className="bg-white rounded-2xl shadow-xl border-2 border-purple-200 overflow-hidden">
            <div className="p-6 border-b-2 border-purple-100 bg-gradient-to-r from-purple-50 to-violet-50">
              <h2 className="text-xl font-bold text-gray-900 flex items-center gap-3">
                <div className="w-10 h-10 bg-gradient-to-br from-purple-500 to-violet-600 rounded-xl flex items-center justify-center text-white shadow-lg">
                  <Calendar className="w-5 h-5" />
                </div>
                Upcoming Interviews
              </h2>
            </div>

            <div className="divide-y divide-purple-100">
              {interviews.slice(0, 5).map((interview, index) => {
                const cardColors = [
                  'from-purple-50 to-violet-50',
                  'from-blue-50 to-indigo-50',
                  'from-emerald-50 to-teal-50',
                ];
                return (
                  <div
                    key={interview.id}
                    onClick={() => navigate('/admin/interviews')}
                    className={`p-4 hover:bg-gradient-to-r ${cardColors[index % 3]} cursor-pointer transition-all`}
                  >
                    <div className="flex items-start justify-between">
                      <div className="flex-1">
                        <h3 className="font-bold text-gray-900">{interview.candidate_name}</h3>
                        <div className="flex items-center gap-2 mt-2">
                          <span className="px-3 py-1 text-xs font-bold bg-gradient-to-r from-purple-100 to-violet-100 text-purple-700 rounded-xl border-2 border-purple-200">
                            {interview.interview_type}
                          </span>
                        </div>
                        <p className="text-sm text-gray-600 mt-2 font-medium flex items-center gap-2">
                          <Clock className="w-4 h-4 text-purple-500" />
                          {formatDate(interview.scheduled_at)}
                        </p>
                      </div>
                    </div>
                  </div>
                );
              })}

              {interviews.length === 0 && (
                <div className="p-8 text-center">
                  <div className="w-16 h-16 bg-gradient-to-br from-purple-100 to-violet-100 rounded-2xl flex items-center justify-center mx-auto mb-3 shadow-lg">
                    <Calendar className="w-8 h-8 text-purple-500" />
                  </div>
                  <p className="text-sm text-gray-600 font-medium">No upcoming interviews</p>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Quick Actions */}
        <div className="mt-8 grid grid-cols-1 md:grid-cols-5 gap-4">
          {[
            { label: 'Quick Search', icon: Search, color: 'from-cyan-500 to-blue-600', path: '/applicant-search', primary: true },
            { label: 'View All Candidates', icon: Users, color: 'from-blue-500 to-indigo-600', path: '/admin/candidates' },
            { label: 'Schedule Interview', icon: Calendar, color: 'from-purple-500 to-violet-600', path: '/admin/interviews' },
            { label: 'Communications Hub', icon: MessageSquare, color: 'from-emerald-500 to-teal-600', path: '/portal/recruiter/communications' },
            { label: 'View Pipeline Funnel', icon: TrendingUp, color: 'from-amber-500 to-orange-600', path: '/portal/recruiter/funnel' },
          ].map((action, index) => (
            <button
              key={index}
              onClick={() => navigate(action.path)}
              className={`flex items-center gap-3 p-4 rounded-xl transition-all hover:scale-105 hover:shadow-xl ${
                action.primary
                  ? `bg-gradient-to-r ${action.color} text-white shadow-lg`
                  : 'bg-white border-2 border-gray-200 hover:border-cyan-300 shadow-md'
              }`}
            >
              <div className={action.primary ? '' : `w-10 h-10 bg-gradient-to-br ${action.color} rounded-lg flex items-center justify-center text-white shadow-md`}>
                <action.icon className={`w-5 h-5 ${action.primary ? '' : ''}`} />
              </div>
              <span className={`font-bold ${action.primary ? '' : 'text-gray-700'}`}>{action.label}</span>
            </button>
          ))}
        </div>
      </main>
    </div>
  );
}
