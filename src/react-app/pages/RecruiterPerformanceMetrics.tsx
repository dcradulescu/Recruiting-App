import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowLeft, Award, TrendingUp, Users, Phone, Mail, Calendar,
  Target, Clock, CheckCircle, Star, ArrowUpRight, ArrowDownRight
} from 'lucide-react';

interface PerformanceMetric {
  label: string;
  value: number;
  target: number;
  unit: string;
  trend: number;
}

interface WeeklyActivity {
  week: string;
  calls: number;
  emails: number;
  interviews: number;
  hires: number;
}

export default function RecruiterPerformanceMetrics() {
  const [loading, setLoading] = useState(true);
  const [period, setPeriod] = useState('month');
  const [metrics, setMetrics] = useState<PerformanceMetric[]>([]);
  const [weeklyData, setWeeklyData] = useState<WeeklyActivity[]>([]);
  const [ranking] = useState({ position: 2, total: 8 });

  useEffect(() => {
    fetchMetrics();
  }, [period]);

  const fetchMetrics = async () => {
    setLoading(true);
    await new Promise(resolve => setTimeout(resolve, 500));
    
    setMetrics([
      { label: 'Candidates Contacted', value: 145, target: 150, unit: '', trend: 12 },
      { label: 'Phone Screens', value: 42, target: 40, unit: '', trend: 8 },
      { label: 'Interviews Scheduled', value: 28, target: 30, unit: '', trend: -5 },
      { label: 'Offers Extended', value: 12, target: 10, unit: '', trend: 20 },
      { label: 'Hires', value: 8, target: 8, unit: '', trend: 0 },
      { label: 'Avg Response Time', value: 2.4, target: 4, unit: 'hrs', trend: -15 },
      { label: 'Conversion Rate', value: 18, target: 15, unit: '%', trend: 5 },
      { label: 'Quality Score', value: 87, target: 85, unit: '%', trend: 3 },
    ]);

    setWeeklyData([
      { week: 'Week 1', calls: 35, emails: 120, interviews: 8, hires: 2 },
      { week: 'Week 2', calls: 42, emails: 98, interviews: 7, hires: 3 },
      { week: 'Week 3', calls: 38, emails: 115, interviews: 9, hires: 2 },
      { week: 'Week 4', calls: 30, emails: 105, interviews: 6, hires: 1 },
    ]);

    setLoading(false);
  };

  const getProgressColor = (value: number, target: number) => {
    const ratio = value / target;
    if (ratio >= 1) return 'from-emerald-400 to-teal-500';
    if (ratio >= 0.8) return 'from-amber-400 to-orange-500';
    return 'from-red-400 to-rose-500';
  };

  const maxWeeklyValue = Math.max(...weeklyData.flatMap(w => [w.calls, w.emails]));

  const metricColors = [
    { bg: 'from-blue-50 to-indigo-50', border: 'border-blue-200', icon: 'from-blue-500 to-indigo-600' },
    { bg: 'from-emerald-50 to-teal-50', border: 'border-emerald-200', icon: 'from-emerald-500 to-teal-600' },
    { bg: 'from-purple-50 to-violet-50', border: 'border-purple-200', icon: 'from-purple-500 to-violet-600' },
    { bg: 'from-amber-50 to-orange-50', border: 'border-amber-200', icon: 'from-amber-500 to-orange-600' },
    { bg: 'from-cyan-50 to-sky-50', border: 'border-cyan-200', icon: 'from-cyan-500 to-sky-600' },
    { bg: 'from-rose-50 to-pink-50', border: 'border-rose-200', icon: 'from-rose-500 to-pink-600' },
    { bg: 'from-indigo-50 to-blue-50', border: 'border-indigo-200', icon: 'from-indigo-500 to-blue-600' },
    { bg: 'from-teal-50 to-emerald-50', border: 'border-teal-200', icon: 'from-teal-500 to-emerald-600' },
  ];

  return (
    <div className="min-h-screen bg-gradient-to-br from-amber-50 via-orange-50 to-rose-50">
      {/* Header */}
      <header className="bg-white/90 backdrop-blur-sm shadow-lg border-b-2 border-amber-200 sticky top-0 z-10">
        <div className="max-w-6xl mx-auto px-6 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-4">
              <Link 
                to="/portal/recruiter" 
                className="w-12 h-12 rounded-xl bg-gradient-to-br from-amber-100 to-orange-100 hover:from-amber-200 hover:to-orange-200 flex items-center justify-center transition-all border-2 border-amber-300 shadow-md hover:scale-105"
              >
                <ArrowLeft className="w-5 h-5 text-amber-600" />
              </Link>
              <div className="w-14 h-14 bg-gradient-to-br from-amber-500 to-orange-600 rounded-xl flex items-center justify-center text-white shadow-lg">
                <Award className="w-7 h-7" />
              </div>
              <div>
                <h1 className="text-2xl font-bold text-gray-900">Performance Metrics</h1>
                <p className="text-sm text-amber-600 font-semibold">Track your recruiting performance and goals</p>
              </div>
            </div>
            <div className="flex items-center gap-2">
              {['week', 'month', 'quarter'].map((p) => (
                <button
                  key={p}
                  onClick={() => setPeriod(p)}
                  className={`px-5 py-2.5 rounded-xl text-sm font-bold transition-all ${
                    period === p
                      ? 'bg-gradient-to-r from-amber-500 to-orange-600 text-white shadow-lg scale-105'
                      : 'bg-white text-gray-700 border-2 border-gray-200 hover:border-amber-300 hover:shadow-md'
                  }`}
                >
                  {p.charAt(0).toUpperCase() + p.slice(1)}
                </button>
              ))}
            </div>
          </div>
        </div>
      </header>

      <main className="max-w-6xl mx-auto px-6 py-8">
        {loading ? (
          <div className="flex items-center justify-center py-20">
            <div className="w-16 h-16 border-4 border-amber-500 border-t-transparent rounded-full animate-spin"></div>
          </div>
        ) : (
          <div className="space-y-6">
            {/* Ranking Card */}
            <div className="bg-gradient-to-r from-amber-100 via-orange-100 to-rose-100 rounded-2xl border-2 border-amber-300 p-6 shadow-xl">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-4">
                  <div className="w-20 h-20 rounded-2xl bg-gradient-to-br from-amber-500 to-orange-600 flex items-center justify-center shadow-lg">
                    <Star className="w-10 h-10 text-white" />
                  </div>
                  <div>
                    <p className="text-amber-700 text-sm font-semibold">Team Ranking</p>
                    <p className="text-4xl font-black text-gray-900">#{ranking.position} <span className="text-xl text-gray-600">of {ranking.total}</span></p>
                  </div>
                </div>
                <div className="text-right bg-white/60 rounded-2xl p-4 border-2 border-amber-200">
                  <p className="text-amber-600 text-sm font-semibold">Overall Score</p>
                  <p className="text-5xl font-black bg-gradient-to-r from-amber-500 to-orange-600 bg-clip-text text-transparent">92%</p>
                </div>
              </div>
            </div>

            {/* Metrics Grid */}
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              {metrics.map((metric, idx) => {
                const colors = metricColors[idx % metricColors.length];
                return (
                  <div key={idx} className={`bg-gradient-to-br ${colors.bg} rounded-2xl border-2 ${colors.border} p-5 shadow-lg hover:shadow-xl hover:scale-[1.02] transition-all`}>
                    <div className="flex items-center justify-between mb-3">
                      <p className="text-sm text-gray-700 font-semibold">{metric.label}</p>
                      <div className={`flex items-center gap-1 text-xs font-bold px-2 py-1 rounded-lg ${
                        metric.trend > 0 ? 'bg-emerald-100 text-emerald-700' : 
                        metric.trend < 0 ? 'bg-red-100 text-red-700' : 'bg-gray-100 text-gray-600'
                      }`}>
                        {metric.trend > 0 ? <ArrowUpRight className="w-3 h-3" /> : 
                         metric.trend < 0 ? <ArrowDownRight className="w-3 h-3" /> : null}
                        {Math.abs(metric.trend)}%
                      </div>
                    </div>
                    <p className="text-3xl font-black text-gray-900 mb-3">
                      {metric.value}{metric.unit}
                    </p>
                    <div>
                      <div className="flex items-center justify-between text-xs text-gray-600 font-medium mb-1.5">
                        <span>Target: {metric.target}{metric.unit}</span>
                        <span className="font-bold">{Math.round((metric.value / metric.target) * 100)}%</span>
                      </div>
                      <div className="h-3 bg-white/60 rounded-full overflow-hidden border border-white/50">
                        <div
                          className={`h-full rounded-full bg-gradient-to-r ${getProgressColor(metric.value, metric.target)} shadow-sm`}
                          style={{ width: `${Math.min((metric.value / metric.target) * 100, 100)}%` }}
                        />
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>

            {/* Weekly Activity Chart */}
            <div className="bg-white rounded-2xl border-2 border-purple-200 p-6 shadow-xl">
              <h2 className="text-lg font-bold text-gray-900 mb-6 flex items-center gap-3">
                <div className="w-10 h-10 bg-gradient-to-br from-purple-500 to-violet-600 rounded-xl flex items-center justify-center text-white shadow-lg">
                  <TrendingUp className="w-5 h-5" />
                </div>
                Weekly Activity
              </h2>
              <div className="space-y-5">
                {weeklyData.map((week, idx) => (
                  <div key={idx} className="grid grid-cols-5 gap-4 items-center p-3 bg-gradient-to-r from-purple-50/50 to-violet-50/50 rounded-xl">
                    <p className="text-gray-900 font-bold">{week.week}</p>
                    <div className="col-span-4 grid grid-cols-4 gap-3">
                      <div className="bg-white rounded-xl p-2 border border-emerald-200">
                        <div className="flex items-center gap-2 mb-1.5">
                          <div className="w-6 h-6 bg-gradient-to-br from-emerald-500 to-teal-600 rounded-lg flex items-center justify-center">
                            <Phone className="w-3 h-3 text-white" />
                          </div>
                          <span className="text-xs text-gray-600 font-semibold">Calls: {week.calls}</span>
                        </div>
                        <div className="h-2.5 bg-emerald-100 rounded-full overflow-hidden">
                          <div className="h-full bg-gradient-to-r from-emerald-400 to-teal-500 rounded-full" style={{ width: `${(week.calls / maxWeeklyValue) * 100}%` }} />
                        </div>
                      </div>
                      <div className="bg-white rounded-xl p-2 border border-blue-200">
                        <div className="flex items-center gap-2 mb-1.5">
                          <div className="w-6 h-6 bg-gradient-to-br from-blue-500 to-indigo-600 rounded-lg flex items-center justify-center">
                            <Mail className="w-3 h-3 text-white" />
                          </div>
                          <span className="text-xs text-gray-600 font-semibold">Emails: {week.emails}</span>
                        </div>
                        <div className="h-2.5 bg-blue-100 rounded-full overflow-hidden">
                          <div className="h-full bg-gradient-to-r from-blue-400 to-indigo-500 rounded-full" style={{ width: `${(week.emails / maxWeeklyValue) * 100}%` }} />
                        </div>
                      </div>
                      <div className="bg-white rounded-xl p-2 border border-purple-200">
                        <div className="flex items-center gap-2 mb-1.5">
                          <div className="w-6 h-6 bg-gradient-to-br from-purple-500 to-violet-600 rounded-lg flex items-center justify-center">
                            <Calendar className="w-3 h-3 text-white" />
                          </div>
                          <span className="text-xs text-gray-600 font-semibold">Interviews: {week.interviews}</span>
                        </div>
                        <div className="h-2.5 bg-purple-100 rounded-full overflow-hidden">
                          <div className="h-full bg-gradient-to-r from-purple-400 to-violet-500 rounded-full" style={{ width: `${(week.interviews / 10) * 100}%` }} />
                        </div>
                      </div>
                      <div className="bg-white rounded-xl p-2 border border-amber-200">
                        <div className="flex items-center gap-2 mb-1.5">
                          <div className="w-6 h-6 bg-gradient-to-br from-amber-500 to-orange-600 rounded-lg flex items-center justify-center">
                            <CheckCircle className="w-3 h-3 text-white" />
                          </div>
                          <span className="text-xs text-gray-600 font-semibold">Hires: {week.hires}</span>
                        </div>
                        <div className="h-2.5 bg-amber-100 rounded-full overflow-hidden">
                          <div className="h-full bg-gradient-to-r from-amber-400 to-orange-500 rounded-full" style={{ width: `${(week.hires / 5) * 100}%` }} />
                        </div>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Goals Summary */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div className="bg-gradient-to-br from-emerald-50 to-teal-50 rounded-2xl border-2 border-emerald-200 p-6 text-center shadow-lg hover:shadow-xl hover:scale-[1.02] transition-all">
                <div className="w-16 h-16 bg-gradient-to-br from-emerald-500 to-teal-600 rounded-2xl flex items-center justify-center mx-auto mb-4 shadow-lg">
                  <Target className="w-8 h-8 text-white" />
                </div>
                <p className="text-3xl font-black text-gray-900">6/8</p>
                <p className="text-sm text-emerald-600 font-semibold">Goals Met</p>
              </div>
              <div className="bg-gradient-to-br from-blue-50 to-indigo-50 rounded-2xl border-2 border-blue-200 p-6 text-center shadow-lg hover:shadow-xl hover:scale-[1.02] transition-all">
                <div className="w-16 h-16 bg-gradient-to-br from-blue-500 to-indigo-600 rounded-2xl flex items-center justify-center mx-auto mb-4 shadow-lg">
                  <Clock className="w-8 h-8 text-white" />
                </div>
                <p className="text-3xl font-black text-gray-900">18 days</p>
                <p className="text-sm text-blue-600 font-semibold">Avg Time-to-Fill</p>
              </div>
              <div className="bg-gradient-to-br from-purple-50 to-violet-50 rounded-2xl border-2 border-purple-200 p-6 text-center shadow-lg hover:shadow-xl hover:scale-[1.02] transition-all">
                <div className="w-16 h-16 bg-gradient-to-br from-purple-500 to-violet-600 rounded-2xl flex items-center justify-center mx-auto mb-4 shadow-lg">
                  <Users className="w-8 h-8 text-white" />
                </div>
                <p className="text-3xl font-black text-gray-900">145</p>
                <p className="text-sm text-purple-600 font-semibold">Active Candidates</p>
              </div>
            </div>
          </div>
        )}
      </main>
    </div>
  );
}
