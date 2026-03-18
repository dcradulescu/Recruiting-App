import { useState, useEffect } from 'react';
import { Link } from 'react-router';
import { 
  Calendar, 
  TrendingUp, 
  Users, 
  FileText, 
  Video, 
  Shield, 
  CheckCircle,
  Clock,
  Mail,
  Phone,
  ChevronDown,
  ChevronUp,
  Download,
  ArrowLeft,
  BarChart3
} from 'lucide-react';

interface CandidateInStage {
  id: number;
  name: string;
  email: string;
  phone: string;
  enteredStageAt: string;
  daysInStage: number;
  source: 'scraped' | 'application';
}

interface FunnelStageData {
  stage: string;
  count: number;
  percentage: number;
  conversionRate?: number;
  candidates: CandidateInStage[];
}

interface FunnelMetrics {
  dateRange: { startDate: string; endDate: string };
  stages: FunnelStageData[];
  overallConversionRate: number;
  totalContacts: number;
  totalHires: number;
  averageTimeToHire: number;
}

const STAGE_ICONS: Record<string, any> = {
  'Contact': Mail,
  'Application': FileText,
  'Interview 1': Video,
  'Background Check': Shield,
  'Interview 2': Users,
  'Hired': CheckCircle
};

const STAGE_COLORS: Record<string, { bg: string; border: string; icon: string }> = {
  'Contact': { bg: 'from-blue-50 to-indigo-50', border: 'border-blue-200', icon: 'from-blue-500 to-indigo-600' },
  'Application': { bg: 'from-cyan-50 to-sky-50', border: 'border-cyan-200', icon: 'from-cyan-500 to-sky-600' },
  'Interview 1': { bg: 'from-emerald-50 to-teal-50', border: 'border-emerald-200', icon: 'from-emerald-500 to-teal-600' },
  'Background Check': { bg: 'from-amber-50 to-orange-50', border: 'border-amber-200', icon: 'from-amber-500 to-orange-600' },
  'Interview 2': { bg: 'from-purple-50 to-violet-50', border: 'border-purple-200', icon: 'from-purple-500 to-violet-600' },
  'Hired': { bg: 'from-rose-50 to-pink-50', border: 'border-rose-200', icon: 'from-rose-500 to-pink-600' }
};

export default function PerformanceDashboard() {
  const [metrics, setMetrics] = useState<FunnelMetrics | null>(null);
  const [loading, setLoading] = useState(true);
  const [expandedStage, setExpandedStage] = useState<string | null>(null);
  
  const [startDate, setStartDate] = useState<string>(
    new Date(Date.now() - 30 * 24 * 60 * 60 * 1000).toISOString().split('T')[0]
  );
  const [endDate, setEndDate] = useState<string>(new Date().toISOString().split('T')[0]);

  useEffect(() => { loadMetrics(); }, [startDate, endDate]);

  const loadMetrics = async () => {
    try {
      setLoading(true);
      const params = new URLSearchParams();
      if (startDate) params.append('startDate', startDate);
      if (endDate) params.append('endDate', endDate);
      const response = await fetch(`/api/performance-analytics/funnel?${params.toString()}`);
      const data = await response.json();
      setMetrics(data);
    } catch (error) {
      console.error('Error loading metrics:', error);
    } finally {
      setLoading(false);
    }
  };

  const toggleStage = (stageName: string) => {
    setExpandedStage(expandedStage === stageName ? null : stageName);
  };

  const exportCSV = (stage: FunnelStageData) => {
    const headers = ['Name', 'Email', 'Phone', 'Source', 'Days in Stage', 'Entered Stage'];
    const rows = stage.candidates.map(c => [c.name, c.email, c.phone, c.source, c.daysInStage.toString(), new Date(c.enteredStageAt).toLocaleDateString()]);
    const csv = [headers.join(','), ...rows.map(row => row.map(cell => `"${cell}"`).join(','))].join('\n');
    const blob = new Blob([csv], { type: 'text/csv' });
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${stage.stage.toLowerCase().replace(' ', '-')}-candidates-${new Date().toISOString().split('T')[0]}.csv`;
    document.body.appendChild(a);
    a.click();
    window.URL.revokeObjectURL(url);
    document.body.removeChild(a);
  };

  const setQuickRange = (days: number) => {
    const end = new Date();
    const start = new Date(Date.now() - days * 24 * 60 * 60 * 1000);
    setEndDate(end.toISOString().split('T')[0]);
    setStartDate(start.toISOString().split('T')[0]);
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-emerald-50 via-teal-50 to-cyan-50 flex items-center justify-center">
        <div className="text-center">
          <div className="w-16 h-16 border-4 border-emerald-500 border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
          <p className="text-gray-600 font-semibold">Loading performance metrics...</p>
        </div>
      </div>
    );
  }

  if (!metrics) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-emerald-50 via-teal-50 to-cyan-50 flex items-center justify-center">
        <div className="text-center">
          <div className="w-20 h-20 bg-gradient-to-br from-emerald-100 to-teal-100 rounded-2xl flex items-center justify-center mx-auto mb-4 shadow-lg">
            <BarChart3 className="w-10 h-10 text-emerald-500" />
          </div>
          <p className="text-gray-600 font-semibold">No data available</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-emerald-50 via-teal-50 to-cyan-50">
      {/* Header */}
      <header className="bg-white/90 backdrop-blur-sm shadow-lg border-b-2 border-emerald-200 sticky top-0 z-10">
        <div className="max-w-7xl mx-auto px-6 py-4">
          <div className="flex items-center gap-4">
            <Link to="/admin" className="w-12 h-12 rounded-xl bg-gradient-to-br from-emerald-100 to-teal-100 hover:from-emerald-200 hover:to-teal-200 flex items-center justify-center transition-all border-2 border-emerald-300 shadow-md hover:scale-105">
              <ArrowLeft className="w-5 h-5 text-emerald-600" />
            </Link>
            <div className="flex items-center gap-3">
              <div className="w-12 h-12 bg-gradient-to-br from-emerald-500 to-teal-600 rounded-xl flex items-center justify-center text-white shadow-lg">
                <BarChart3 className="w-6 h-6" />
              </div>
              <div>
                <h1 className="text-2xl font-bold text-gray-900">Performance Dashboard</h1>
                <p className="text-sm text-emerald-600 font-semibold">Recruiting pipeline analytics</p>
              </div>
            </div>
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-6 py-8">
        {/* Date Range Filters */}
        <div className="bg-white rounded-2xl shadow-xl p-6 mb-6 border-2 border-emerald-200">
          <div className="flex flex-wrap items-end gap-4">
            <div className="flex-1 min-w-48">
              <label className="block text-sm font-bold text-gray-700 mb-2 flex items-center gap-2">
                <Calendar className="w-4 h-4 text-emerald-600" />
                Start Date
              </label>
              <input type="date" value={startDate} onChange={(e) => setStartDate(e.target.value)} className="w-full px-4 py-3 bg-gradient-to-r from-gray-50 to-slate-50 border-2 border-gray-200 rounded-xl focus:ring-4 focus:ring-emerald-100 focus:border-emerald-400 font-medium" />
            </div>

            <div className="flex-1 min-w-48">
              <label className="block text-sm font-bold text-gray-700 mb-2 flex items-center gap-2">
                <Calendar className="w-4 h-4 text-emerald-600" />
                End Date
              </label>
              <input type="date" value={endDate} onChange={(e) => setEndDate(e.target.value)} className="w-full px-4 py-3 bg-gradient-to-r from-gray-50 to-slate-50 border-2 border-gray-200 rounded-xl focus:ring-4 focus:ring-emerald-100 focus:border-emerald-400 font-medium" />
            </div>

            <div className="flex gap-2">
              {[{ days: 7, label: '7 Days' }, { days: 30, label: '30 Days' }, { days: 90, label: '90 Days' }].map(({ days, label }) => (
                <button key={days} onClick={() => setQuickRange(days)} className="px-4 py-3 bg-gradient-to-r from-emerald-500 to-teal-600 text-white rounded-xl text-sm font-bold hover:shadow-lg hover:scale-105 transition-all shadow-md">
                  Last {label}
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Key Metrics */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-6">
          {[
            { label: 'Total Contacts', value: metrics.totalContacts || 0, icon: Mail, color: 'from-blue-500 to-indigo-600', bg: 'from-blue-50 to-indigo-50', border: 'border-blue-200' },
            { label: 'Total Hires', value: metrics.totalHires || 0, icon: CheckCircle, color: 'from-emerald-500 to-teal-600', bg: 'from-emerald-50 to-teal-50', border: 'border-emerald-200' },
            { label: 'Conversion Rate', value: `${(metrics.overallConversionRate || 0).toFixed(1)}%`, icon: TrendingUp, color: 'from-purple-500 to-violet-600', bg: 'from-purple-50 to-violet-50', border: 'border-purple-200' },
            { label: 'Avg. Time to Hire', value: `${Math.round(metrics.averageTimeToHire || 0)} days`, icon: Clock, color: 'from-amber-500 to-orange-600', bg: 'from-amber-50 to-orange-50', border: 'border-amber-200' },
          ].map((stat, idx) => (
            <div key={idx} className={`bg-gradient-to-br ${stat.bg} rounded-2xl p-5 shadow-lg border-2 ${stat.border}`}>
              <div className="flex items-center justify-between mb-3">
                <span className="text-sm text-gray-600 font-semibold">{stat.label}</span>
                <div className={`w-10 h-10 bg-gradient-to-br ${stat.color} rounded-xl flex items-center justify-center text-white shadow-lg`}>
                  <stat.icon className="w-5 h-5" />
                </div>
              </div>
              <div className="text-3xl font-black text-gray-900">{stat.value}</div>
            </div>
          ))}
        </div>

        {/* Funnel Visualization */}
        <div className="bg-white rounded-2xl shadow-xl p-8 mb-6 border-2 border-emerald-200">
          <h2 className="text-xl font-bold text-gray-900 mb-6 flex items-center gap-3">
            <div className="w-10 h-10 bg-gradient-to-br from-emerald-500 to-teal-600 rounded-xl flex items-center justify-center text-white shadow-lg">
              <TrendingUp className="w-5 h-5" />
            </div>
            Recruitment Funnel
          </h2>
          
          <div className="space-y-4">
            {metrics.stages.map((stage, index) => {
              const Icon = STAGE_ICONS[stage.stage] || Users;
              const colors = STAGE_COLORS[stage.stage] || STAGE_COLORS['Contact'];
              const isExpanded = expandedStage === stage.stage;
              const percentage = stage.percentage || 0;
              const width = percentage > 0 ? `${Math.max(percentage, 15)}%` : '15%';
              
              return (
                <div key={stage.stage}>
                  <div 
                    className={`bg-gradient-to-r ${colors.bg} rounded-2xl p-5 transition-all cursor-pointer hover:shadow-xl hover:scale-[1.01] border-2 ${colors.border}`}
                    style={{ width }}
                    onClick={() => toggleStage(stage.stage)}
                  >
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-4">
                        <div className={`w-12 h-12 bg-gradient-to-br ${colors.icon} rounded-xl flex items-center justify-center text-white shadow-lg`}>
                          <Icon className="w-6 h-6" />
                        </div>
                        <div>
                          <div className="font-bold text-gray-900 text-lg">{stage.stage}</div>
                          <div className="text-sm text-gray-600 font-medium">
                            {stage.count} candidate{stage.count !== 1 ? 's' : ''} 
                            {stage.conversionRate !== undefined && (
                              <span className="ml-2 text-emerald-600">· {stage.conversionRate.toFixed(1)}% conversion</span>
                            )}
                          </div>
                        </div>
                      </div>
                      
                      <div className="flex items-center gap-4">
                        <div className="text-right">
                          <div className="text-2xl font-black text-gray-900">{percentage.toFixed(1)}%</div>
                          <div className="text-xs text-gray-500 font-semibold">of total</div>
                        </div>
                        {isExpanded ? <ChevronUp className="w-5 h-5 text-gray-500" /> : <ChevronDown className="w-5 h-5 text-gray-500" />}
                      </div>
                    </div>
                  </div>

                  {index < metrics.stages.length - 1 && (
                    <div className="flex items-center justify-center my-3">
                      <div className="text-sm text-gray-500 font-semibold bg-gradient-to-r from-gray-100 to-slate-100 px-4 py-2 rounded-xl border border-gray-200">
                        ↓ {(stage.conversionRate || 0).toFixed(1)}% conversion
                      </div>
                    </div>
                  )}

                  {isExpanded && stage.candidates.length > 0 && (
                    <div className="mt-4 ml-8 bg-gradient-to-r from-gray-50 to-slate-50 rounded-2xl p-5 border-2 border-gray-200">
                      <div className="flex justify-between items-center mb-4">
                        <h3 className="text-lg font-bold text-gray-900">Candidates in {stage.stage}</h3>
                        <button onClick={() => exportCSV(stage)} className="flex items-center gap-2 px-4 py-2.5 bg-gradient-to-r from-emerald-500 to-teal-600 text-white rounded-xl text-sm font-bold hover:shadow-lg transition-all shadow-md">
                          <Download className="w-4 h-4" />Export
                        </button>
                      </div>
                      
                      <div className="overflow-x-auto">
                        <table className="w-full">
                          <thead className="bg-white border-b-2 border-gray-200">
                            <tr>
                              {['Name', 'Contact', 'Source', 'Days in Stage', 'Entered'].map(h => (
                                <th key={h} className="px-4 py-3 text-left text-xs font-black text-gray-700 uppercase">{h}</th>
                              ))}
                            </tr>
                          </thead>
                          <tbody className="divide-y divide-gray-200">
                            {stage.candidates.map((candidate) => (
                              <tr key={candidate.id} className="hover:bg-white/60 transition-colors">
                                <td className="px-4 py-3 text-sm text-gray-900 font-bold">{candidate.name}</td>
                                <td className="px-4 py-3 text-sm">
                                  <div className="text-gray-600 flex items-center gap-1 font-medium"><Mail className="w-3 h-3" />{candidate.email}</div>
                                  <div className="text-gray-500 flex items-center gap-1"><Phone className="w-3 h-3" />{candidate.phone}</div>
                                </td>
                                <td className="px-4 py-3">
                                  <span className={`inline-block px-3 py-1.5 rounded-xl text-xs font-bold ${
                                    candidate.source === 'application' 
                                      ? 'bg-gradient-to-r from-blue-500 to-indigo-600 text-white' 
                                      : 'bg-gradient-to-r from-amber-500 to-orange-600 text-white'
                                  }`}>
                                    {candidate.source === 'application' ? 'Applied' : 'Scraped'}
                                  </span>
                                </td>
                                <td className="px-4 py-3 text-sm text-gray-600 font-medium">{candidate.daysInStage} day{candidate.daysInStage !== 1 ? 's' : ''}</td>
                                <td className="px-4 py-3 text-sm text-gray-600 font-medium">{new Date(candidate.enteredStageAt).toLocaleDateString()}</td>
                              </tr>
                            ))}
                          </tbody>
                        </table>
                      </div>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>

        {/* Pipeline Insights */}
        <div className="bg-white rounded-2xl shadow-xl p-6 border-2 border-emerald-200">
          <h2 className="text-xl font-bold text-gray-900 mb-4 flex items-center gap-3">
            <div className="w-10 h-10 bg-gradient-to-br from-purple-500 to-violet-600 rounded-xl flex items-center justify-center text-white shadow-lg">
              <BarChart3 className="w-5 h-5" />
            </div>
            Pipeline Insights
          </h2>
          
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {[
              { label: 'Strongest Conversion', value: metrics.stages.reduce((max, stage) => (stage.conversionRate || 0) > (max.conversionRate || 0) ? stage : max, metrics.stages[0])?.stage || 'N/A', bg: 'from-emerald-50 to-teal-50', border: 'border-emerald-200' },
              { label: 'Weakest Conversion', value: metrics.stages.filter(s => s.conversionRate !== undefined).reduce((min, stage) => (stage.conversionRate || 100) < (min.conversionRate || 100) ? stage : min, metrics.stages[1])?.stage || 'N/A', bg: 'from-amber-50 to-orange-50', border: 'border-amber-200' },
              { label: 'Current Pipeline', value: `${metrics.stages.reduce((sum, stage) => sum + stage.count, 0) - metrics.totalHires} active`, bg: 'from-blue-50 to-indigo-50', border: 'border-blue-200' },
              { label: 'Date Range', value: `${Math.ceil((new Date(metrics.dateRange.endDate).getTime() - new Date(metrics.dateRange.startDate).getTime()) / (1000 * 60 * 60 * 24))} days`, bg: 'from-purple-50 to-violet-50', border: 'border-purple-200' },
            ].map((insight, idx) => (
              <div key={idx} className={`p-5 bg-gradient-to-r ${insight.bg} rounded-2xl border-2 ${insight.border}`}>
                <div className="text-sm text-gray-600 font-semibold mb-1">{insight.label}</div>
                <div className="text-xl font-black text-gray-900">{insight.value}</div>
              </div>
            ))}
          </div>
        </div>
      </main>
    </div>
  );
}
