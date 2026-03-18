import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowLeft, BarChart3, TrendingUp, Users, Calendar, Filter,
  Download, RefreshCw, ArrowUpRight, ArrowDownRight, Target, Clock
} from 'lucide-react';

interface FunnelData {
  stage: string;
  count: number;
  conversionRate: number;
  avgDaysInStage: number;
}

interface MetricCard {
  label: string;
  value: string | number;
  change: number;
  trend: 'up' | 'down' | 'neutral';
}

export default function AdminAnalyticsHub() {
  const [loading, setLoading] = useState(true);
  const [dateRange, setDateRange] = useState('30');
  const [metrics, setMetrics] = useState<MetricCard[]>([]);
  const [funnelData, setFunnelData] = useState<FunnelData[]>([]);
  const [sourceData, setSourceData] = useState<{ source: string; count: number; quality: number }[]>([]);

  useEffect(() => {
    fetchAnalytics();
  }, [dateRange]);

  const fetchAnalytics = async () => {
    setLoading(true);
    try {
      const [overviewRes, funnelRes, sourceRes] = await Promise.all([
        fetch(`/api/recruiting-analytics/overview?days=${dateRange}`),
        fetch(`/api/recruiting-analytics/funnel?days=${dateRange}`),
        fetch(`/api/source-analytics/performance`)
      ]);

      const overview = overviewRes.ok ? await overviewRes.json() : {};
      const funnel = funnelRes.ok ? await funnelRes.json() : { stages: [] };
      const sources = sourceRes.ok ? await sourceRes.json() : [];

      setMetrics([
        { label: 'Total Candidates', value: overview.totalCandidates || 0, change: 12, trend: 'up' },
        { label: 'Active in Pipeline', value: overview.activePipeline || 0, change: 5, trend: 'up' },
        { label: 'Hired This Period', value: overview.hired || 0, change: -2, trend: 'down' },
        { label: 'Avg. Time to Hire', value: `${overview.avgTimeToHire || 14} days`, change: -3, trend: 'up' },
        { label: 'Application Rate', value: `${overview.applicationRate || 68}%`, change: 8, trend: 'up' },
        { label: 'Offer Accept Rate', value: `${overview.offerAcceptRate || 85}%`, change: 2, trend: 'up' },
      ]);

      const stages = funnel.stages || [
        { stage: 'Applied', count: 245, conversionRate: 100, avgDaysInStage: 0 },
        { stage: 'Screening', count: 180, conversionRate: 73, avgDaysInStage: 2 },
        { stage: 'Phone Interview', count: 120, conversionRate: 67, avgDaysInStage: 3 },
        { stage: 'In-Person Interview', count: 75, conversionRate: 63, avgDaysInStage: 5 },
        { stage: 'Background Check', count: 50, conversionRate: 67, avgDaysInStage: 7 },
        { stage: 'Offer Extended', count: 40, conversionRate: 80, avgDaysInStage: 2 },
        { stage: 'Hired', count: 35, conversionRate: 88, avgDaysInStage: 3 },
      ];
      setFunnelData(stages);

      setSourceData(sources.sources || [
        { source: 'MyCNAJobs', count: 89, quality: 78 },
        { source: 'Indeed', count: 67, quality: 65 },
        { source: 'Direct Application', count: 45, quality: 82 },
        { source: 'Referral', count: 32, quality: 91 },
        { source: 'LinkedIn', count: 12, quality: 72 },
      ]);
    } catch (error) {
      console.error('Error fetching analytics:', error);
    } finally {
      setLoading(false);
    }
  };

  const maxFunnelCount = Math.max(...funnelData.map(d => d.count), 1);

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900">
      {/* Header */}
      <div className="bg-slate-800/50 border-b border-slate-700/50 backdrop-blur-sm sticky top-0 z-10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-4">
              <Link to="/admin" className="p-2 hover:bg-slate-700/50 rounded-lg transition-colors">
                <ArrowLeft className="w-5 h-5 text-slate-400" />
              </Link>
              <div>
                <h1 className="text-2xl font-bold text-white flex items-center gap-2">
                  <BarChart3 className="w-6 h-6 text-indigo-400" />
                  Analytics Hub
                </h1>
                <p className="text-slate-400 text-sm">Custom reports, funnels, and conversion tracking</p>
              </div>
            </div>
            <div className="flex items-center gap-3">
              <select
                value={dateRange}
                onChange={(e) => setDateRange(e.target.value)}
                className="px-4 py-2 bg-slate-700/50 border border-slate-600/50 rounded-lg text-white focus:outline-none focus:ring-2 focus:ring-indigo-500/50"
              >
                <option value="7">Last 7 days</option>
                <option value="30">Last 30 days</option>
                <option value="90">Last 90 days</option>
                <option value="365">Last year</option>
              </select>
              <button
                onClick={fetchAnalytics}
                className="flex items-center gap-2 px-4 py-2 bg-slate-700/50 text-slate-300 rounded-lg hover:bg-slate-600/50 transition-colors"
              >
                <RefreshCw className="w-4 h-4" />
                Refresh
              </button>
              <button className="flex items-center gap-2 px-4 py-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 transition-colors">
                <Download className="w-4 h-4" />
                Export Report
              </button>
            </div>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
        {loading ? (
          <div className="flex items-center justify-center py-20">
            <div className="animate-spin rounded-full h-12 w-12 border-2 border-indigo-500 border-t-transparent"></div>
          </div>
        ) : (
          <div className="space-y-6">
            {/* KPI Cards */}
            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4">
              {metrics.map((metric, idx) => (
                <div key={idx} className="bg-slate-800/50 rounded-xl p-4 border border-slate-700/50">
                  <p className="text-slate-400 text-xs mb-1">{metric.label}</p>
                  <p className="text-2xl font-bold text-white">{metric.value}</p>
                  <div className={`flex items-center gap-1 text-xs mt-1 ${
                    metric.trend === 'up' ? 'text-green-400' : metric.trend === 'down' ? 'text-red-400' : 'text-slate-400'
                  }`}>
                    {metric.trend === 'up' ? <ArrowUpRight className="w-3 h-3" /> : 
                     metric.trend === 'down' ? <ArrowDownRight className="w-3 h-3" /> : null}
                    {Math.abs(metric.change)}% vs last period
                  </div>
                </div>
              ))}
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              {/* Recruitment Funnel */}
              <div className="bg-slate-800/50 rounded-xl border border-slate-700/50 p-6">
                <h2 className="text-lg font-semibold text-white mb-4 flex items-center gap-2">
                  <Target className="w-5 h-5 text-indigo-400" />
                  Recruitment Funnel
                </h2>
                <div className="space-y-3">
                  {funnelData.map((stage, idx) => (
                    <div key={idx} className="relative">
                      <div className="flex items-center justify-between mb-1">
                        <span className="text-sm text-slate-300">{stage.stage}</span>
                        <div className="flex items-center gap-3 text-sm">
                          <span className="text-white font-medium">{stage.count}</span>
                          <span className="text-slate-400">{stage.conversionRate}%</span>
                        </div>
                      </div>
                      <div className="h-8 bg-slate-700/50 rounded-lg overflow-hidden">
                        <div
                          className="h-full bg-gradient-to-r from-indigo-500 to-purple-500 rounded-lg transition-all duration-500"
                          style={{ width: `${(stage.count / maxFunnelCount) * 100}%` }}
                        />
                      </div>
                      {idx < funnelData.length - 1 && (
                        <div className="absolute -bottom-1 left-1/2 transform -translate-x-1/2 text-slate-500">
                          ↓
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              </div>

              {/* Source Performance */}
              <div className="bg-slate-800/50 rounded-xl border border-slate-700/50 p-6">
                <h2 className="text-lg font-semibold text-white mb-4 flex items-center gap-2">
                  <TrendingUp className="w-5 h-5 text-indigo-400" />
                  Source Performance
                </h2>
                <div className="space-y-4">
                  {sourceData.map((source, idx) => (
                    <div key={idx} className="flex items-center gap-4">
                      <div className="flex-1">
                        <div className="flex items-center justify-between mb-1">
                          <span className="text-sm text-slate-300">{source.source}</span>
                          <span className="text-sm text-white font-medium">{source.count} candidates</span>
                        </div>
                        <div className="h-2 bg-slate-700/50 rounded-full overflow-hidden">
                          <div
                            className={`h-full rounded-full ${
                              source.quality >= 80 ? 'bg-green-500' :
                              source.quality >= 60 ? 'bg-yellow-500' : 'bg-red-500'
                            }`}
                            style={{ width: `${source.quality}%` }}
                          />
                        </div>
                      </div>
                      <div className="text-right w-16">
                        <span className={`text-sm font-medium ${
                          source.quality >= 80 ? 'text-green-400' :
                          source.quality >= 60 ? 'text-yellow-400' : 'text-red-400'
                        }`}>
                          {source.quality}%
                        </span>
                        <p className="text-xs text-slate-500">quality</p>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            {/* Time Metrics */}
            <div className="bg-slate-800/50 rounded-xl border border-slate-700/50 p-6">
              <h2 className="text-lg font-semibold text-white mb-4 flex items-center gap-2">
                <Clock className="w-5 h-5 text-indigo-400" />
                Time-to-Hire by Stage
              </h2>
              <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-7 gap-4">
                {funnelData.map((stage, idx) => (
                  <div key={idx} className="text-center p-4 bg-slate-700/30 rounded-lg">
                    <p className="text-2xl font-bold text-white">{stage.avgDaysInStage}</p>
                    <p className="text-xs text-slate-400 mt-1">days</p>
                    <p className="text-sm text-slate-300 mt-2 truncate">{stage.stage}</p>
                  </div>
                ))}
              </div>
            </div>

            {/* Quick Reports */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <Link to="/admin/hiring-funnel" className="bg-slate-800/50 rounded-xl border border-slate-700/50 p-6 hover:bg-slate-700/50 transition-colors group">
                <Users className="w-8 h-8 text-indigo-400 mb-3" />
                <h3 className="text-white font-medium group-hover:text-indigo-300">Hiring Funnel</h3>
                <p className="text-sm text-slate-400 mt-1">Detailed pipeline view with stage breakdown</p>
              </Link>
              <Link to="/admin/source-quality" className="bg-slate-800/50 rounded-xl border border-slate-700/50 p-6 hover:bg-slate-700/50 transition-colors group">
                <Filter className="w-8 h-8 text-purple-400 mb-3" />
                <h3 className="text-white font-medium group-hover:text-purple-300">Source Quality</h3>
                <p className="text-sm text-slate-400 mt-1">Compare candidate quality by source</p>
              </Link>
              <Link to="/admin/job-performance" className="bg-slate-800/50 rounded-xl border border-slate-700/50 p-6 hover:bg-slate-700/50 transition-colors group">
                <Calendar className="w-8 h-8 text-teal-400 mb-3" />
                <h3 className="text-white font-medium group-hover:text-teal-300">Job Performance</h3>
                <p className="text-sm text-slate-400 mt-1">Track job posting effectiveness</p>
              </Link>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
