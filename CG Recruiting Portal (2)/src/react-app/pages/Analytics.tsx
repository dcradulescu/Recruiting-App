import { useState, useEffect } from "react";
import { Link } from "react-router";
import { ArrowLeft, TrendingUp, Users, Clock, Target, Award, Calendar } from "lucide-react";

interface RecruitingAnalytics {
  timeToHire: { avgDays: number };
  volumeByDay: any[];
  conversionRates: any[];
  modeEffectiveness: any[];
  referralSources: any[];
}

interface InterviewAnalytics {
  completionRate: {
    total: number;
    completed: number;
    noShow: number;
    cancelled: number;
    rate: number;
  };
  byType: any[];
  upcomingCount: number;
}

export default function Analytics() {
  const [recruiting, setRecruiting] = useState<RecruitingAnalytics | null>(null);
  const [interviews, setInterviews] = useState<InterviewAnalytics | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadAnalytics();
  }, []);

  const loadAnalytics = async () => {
    try {
      const [recruitingRes, interviewsRes] = await Promise.all([
        fetch("/api/analytics/recruiting"),
        fetch("/api/analytics/interviews")
      ]);

      const recruitingData = await recruitingRes.json();
      const interviewsData = await interviewsRes.json();

      setRecruiting(recruitingData);
      setInterviews(interviewsData);
    } catch (error) {
      console.error("Error loading analytics:", error);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-violet-50 via-purple-50 to-fuchsia-50 flex items-center justify-center">
        <div className="text-center">
          <div className="w-16 h-16 border-4 border-purple-500 border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
          <p className="text-gray-600 font-semibold">Loading analytics...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-violet-50 via-purple-50 to-fuchsia-50">
      {/* Header */}
      <header className="bg-white/90 backdrop-blur-sm shadow-lg border-b-2 border-purple-200 sticky top-0 z-10">
        <div className="max-w-7xl mx-auto px-6 py-4">
          <div className="flex items-center gap-4">
            <Link 
              to="/admin" 
              className="w-12 h-12 rounded-xl bg-gradient-to-br from-purple-100 to-fuchsia-100 hover:from-purple-200 hover:to-fuchsia-200 flex items-center justify-center transition-all border-2 border-purple-300 shadow-md hover:scale-105"
            >
              <ArrowLeft className="w-5 h-5 text-purple-600" />
            </Link>
            <div>
              <h1 className="text-2xl font-bold text-gray-900">Analytics & Insights</h1>
              <p className="text-sm text-purple-600 font-semibold">Track your recruiting performance</p>
            </div>
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-6 py-8 space-y-6">
        {/* Key Metrics */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          <MetricCard
            icon={<Clock />}
            label="Avg Time to Hire"
            value={`${recruiting?.timeToHire.avgDays || 0} days`}
            gradient="from-blue-50 to-cyan-100"
            border="border-blue-300"
            iconBg="from-blue-500 to-cyan-600"
          />
          <MetricCard
            icon={<Target />}
            label="Interview Completion"
            value={`${interviews?.completionRate.rate || 0}%`}
            gradient="from-emerald-50 to-green-100"
            border="border-emerald-300"
            iconBg="from-emerald-500 to-green-600"
          />
          <MetricCard
            icon={<Calendar />}
            label="Upcoming Interviews"
            value={interviews?.upcomingCount.toString() || "0"}
            gradient="from-purple-50 to-pink-100"
            border="border-purple-300"
            iconBg="from-purple-500 to-pink-600"
          />
          <MetricCard
            icon={<Users />}
            label="Total Interviews"
            value={interviews?.completionRate.total.toString() || "0"}
            gradient="from-amber-50 to-orange-100"
            border="border-amber-300"
            iconBg="from-amber-500 to-orange-600"
          />
        </div>

        {/* Application Mode Effectiveness */}
        <div className="bg-white rounded-2xl p-6 shadow-xl border-2 border-indigo-200 hover:shadow-2xl transition-all">
          <div className="flex items-center gap-3 mb-6">
            <div className="w-12 h-12 bg-gradient-to-br from-indigo-500 to-purple-600 rounded-xl flex items-center justify-center shadow-lg">
              <TrendingUp className="w-6 h-6 text-white" />
            </div>
            <div>
              <h2 className="text-lg font-bold text-gray-900">Application Mode Effectiveness</h2>
              <p className="text-sm text-gray-600 font-medium">Compare hire rates across different application modes</p>
            </div>
          </div>

          <div className="space-y-4">
            {recruiting?.modeEffectiveness.map((mode: any) => (
              <div key={mode.application_mode} className="border-b-2 border-indigo-100 last:border-0 pb-4 last:pb-0">
                <div className="flex items-center justify-between mb-2">
                  <span className="font-bold text-gray-900 capitalize">
                    {mode.application_mode?.replace('_', ' ') || 'Unknown'}
                  </span>
                  <span className="text-sm font-bold text-emerald-600 bg-emerald-50 px-3 py-1 rounded-lg">{mode.hire_rate}% hired</span>
                </div>
                <div className="flex items-center gap-4 text-sm text-gray-600 font-medium">
                  <span>{mode.total} applications</span>
                  <span>•</span>
                  <span>{mode.hired} hired</span>
                </div>
                <div className="mt-2 h-3 bg-gradient-to-r from-indigo-100 to-purple-100 rounded-full overflow-hidden">
                  <div 
                    className="h-full bg-gradient-to-r from-emerald-500 to-teal-500 rounded-full"
                    style={{ width: `${mode.hire_rate}%` }}
                  />
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Conversion Funnel */}
        <div className="bg-white rounded-2xl p-6 shadow-xl border-2 border-blue-200 hover:shadow-2xl transition-all">
          <div className="flex items-center gap-3 mb-6">
            <div className="w-12 h-12 bg-gradient-to-br from-blue-500 to-indigo-600 rounded-xl flex items-center justify-center shadow-lg">
              <Target className="w-6 h-6 text-white" />
            </div>
            <div>
              <h2 className="text-lg font-bold text-gray-900">Conversion Funnel</h2>
              <p className="text-sm text-gray-600 font-medium">Candidate progression through pipeline stages</p>
            </div>
          </div>

          <div className="space-y-3">
            {recruiting?.conversionRates.map((stage: any, index: number) => {
              const colors = [
                { bg: 'from-blue-100 to-indigo-100', bar: 'from-blue-500 to-indigo-600' },
                { bg: 'from-purple-100 to-pink-100', bar: 'from-purple-500 to-pink-600' },
                { bg: 'from-emerald-100 to-teal-100', bar: 'from-emerald-500 to-teal-600' },
                { bg: 'from-amber-100 to-orange-100', bar: 'from-amber-500 to-orange-600' },
                { bg: 'from-cyan-100 to-blue-100', bar: 'from-cyan-500 to-blue-600' },
              ];
              const color = colors[index % colors.length];
              
              return (
                <div key={stage.status} className="flex items-center gap-4">
                  <div className="flex-1">
                    <div className="flex items-center justify-between mb-1">
                      <span className="text-sm font-bold text-gray-900 capitalize">
                        {stage.status?.replace('_', ' ') || 'Unknown'}
                      </span>
                      <span className="text-sm font-bold text-gray-600">{stage.percentage}%</span>
                    </div>
                    <div className={`h-10 bg-gradient-to-r ${color.bg} rounded-xl overflow-hidden flex items-center px-3 border border-gray-200`}>
                      <div 
                        className={`h-6 bg-gradient-to-r ${color.bar} rounded-lg`}
                        style={{ width: `${stage.percentage}%` }}
                      />
                      <span className="ml-3 text-xs font-bold text-gray-700">{stage.count} candidates</span>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Top Referral Sources */}
        <div className="bg-white rounded-2xl p-6 shadow-xl border-2 border-emerald-200 hover:shadow-2xl transition-all">
          <div className="flex items-center gap-3 mb-6">
            <div className="w-12 h-12 bg-gradient-to-br from-emerald-500 to-teal-600 rounded-xl flex items-center justify-center shadow-lg">
              <Award className="w-6 h-6 text-white" />
            </div>
            <div>
              <h2 className="text-lg font-bold text-gray-900">Top Referral Sources</h2>
              <p className="text-sm text-gray-600 font-medium">Where your best candidates come from</p>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {recruiting?.referralSources.map((source: any, index: number) => {
              const colors = [
                { bg: 'from-blue-50 to-indigo-100', border: 'border-blue-300' },
                { bg: 'from-purple-50 to-pink-100', border: 'border-purple-300' },
                { bg: 'from-emerald-50 to-teal-100', border: 'border-emerald-300' },
                { bg: 'from-amber-50 to-orange-100', border: 'border-amber-300' },
              ];
              const color = colors[index % colors.length];
              
              return (
                <div key={index} className={`p-5 bg-gradient-to-br ${color.bg} rounded-xl border-2 ${color.border} hover:shadow-lg hover:scale-105 transition-all`}>
                  <div className="flex items-center justify-between">
                    <span className="font-bold text-gray-900">{source.referral_source || 'Direct'}</span>
                    <span className="text-3xl font-black text-emerald-600">{source.count}</span>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </main>
    </div>
  );
}

function MetricCard({ 
  icon, 
  label, 
  value, 
  gradient,
  border,
  iconBg
}: { 
  icon: React.ReactNode; 
  label: string; 
  value: string;
  gradient: string;
  border: string;
  iconBg: string;
}) {
  return (
    <div className={`bg-gradient-to-br ${gradient} rounded-2xl p-5 shadow-lg border-2 ${border} hover:shadow-xl hover:scale-105 transition-all`}>
      <div className="flex items-start justify-between mb-3">
        <div className={`w-14 h-14 bg-gradient-to-br ${iconBg} rounded-xl flex items-center justify-center text-white shadow-lg`}>
          {icon}
        </div>
      </div>
      <p className="text-xs font-bold text-gray-600 uppercase tracking-wide mb-1">{label}</p>
      <p className="text-3xl font-black text-gray-900">{value}</p>
    </div>
  );
}
