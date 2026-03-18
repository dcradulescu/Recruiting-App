import { useState, useEffect } from 'react';
import { TrendingUp, Users, Briefcase, Target, Eye, FileCheck, Award } from 'lucide-react';
import { BarChart, Bar, LineChart, Line, PieChart, Pie, Cell, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts';

interface OverviewMetrics {
  candidates: number;
  applications: number;
  hires: number;
  activeJobs: number;
  activePostings: number;
  totalViews: number;
}

interface SourceMetrics {
  [source: string]: {
    new: number;
    contacted: number;
    screening: number;
    interviewed: number;
    offered: number;
    hired: number;
    rejected: number;
  };
}

interface ConversionRates {
  [source: string]: {
    total_candidates: number;
    contact_rate: string;
    screen_rate: string;
    interview_rate: string;
    offer_rate: string;
    hire_rate: string;
  };
}

const COLORS = ['#3b82f6', '#10b981', '#f59e0b', '#ef4444', '#8b5cf6', '#ec4899', '#06b6d4'];

export default function RecruitingDashboard() {
  const [timeframe, setTimeframe] = useState('30');
  const [loading, setLoading] = useState(true);
  const [overview, setOverview] = useState<OverviewMetrics | null>(null);
  const [sourceMetrics, setSourceMetrics] = useState<SourceMetrics>({});
  const [conversionRates, setConversionRates] = useState<ConversionRates>({});
  const [boardPerformance, setBoardPerformance] = useState<any[]>([]);

  useEffect(() => {
    loadDashboardData();
  }, [timeframe]);

  const loadDashboardData = async () => {
    setLoading(true);
    try {
      const [overviewRes, funnelRes] = await Promise.all([
        fetch(`/api/recruiting-analytics/overview?timeframe=${timeframe}`),
        fetch(`/api/recruiting-analytics/funnel?timeframe=${timeframe}`)
      ]);

      const overviewData = await overviewRes.json();
      const funnelData = await funnelRes.json();

      setOverview(overviewData);
      setSourceMetrics(funnelData.sourceMetrics || {});
      setConversionRates(funnelData.conversionRates || {});
      setBoardPerformance(funnelData.boardPerformance || []);
    } catch (error) {
      console.error('Failed to load dashboard data:', error);
    } finally {
      setLoading(false);
    }
  };

  const getFunnelChartData = () => {
    const sources = Object.keys(sourceMetrics);
    if (sources.length === 0) return [];

    return sources.map(source => ({
      source,
      candidates: sourceMetrics[source].new + sourceMetrics[source].contacted + 
                  sourceMetrics[source].screening + sourceMetrics[source].interviewed +
                  sourceMetrics[source].offered + sourceMetrics[source].hired,
      contacted: sourceMetrics[source].contacted,
      screening: sourceMetrics[source].screening,
      interviewed: sourceMetrics[source].interviewed,
      offered: sourceMetrics[source].offered,
      hired: sourceMetrics[source].hired
    }));
  };

  const getSourcePieData = () => {
    return Object.keys(sourceMetrics).map(source => ({
      name: source,
      value: Object.values(sourceMetrics[source]).reduce((sum, val) => sum + val, 0)
    }));
  };

  const getConversionChartData = () => {
    return Object.keys(conversionRates).map(source => ({
      source,
      contact: parseFloat(conversionRates[source].contact_rate),
      screen: parseFloat(conversionRates[source].screen_rate),
      interview: parseFloat(conversionRates[source].interview_rate),
      offer: parseFloat(conversionRates[source].offer_rate),
      hire: parseFloat(conversionRates[source].hire_rate)
    }));
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-950 via-blue-950 to-slate-950 flex items-center justify-center">
        <div className="inline-block w-12 h-12 border-4 border-blue-500 border-t-transparent rounded-full animate-spin"></div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-950 via-blue-950 to-slate-950">
      <div className="max-w-7xl mx-auto px-6 py-8">
        {/* Header */}
        <div className="mb-8">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-4xl font-bold text-white mb-2">Recruiting Dashboard</h1>
              <p className="text-slate-400">Track your recruiting funnel and source performance</p>
            </div>
            <div className="flex gap-2">
              {['7', '30', '90'].map((days) => (
                <button
                  key={days}
                  onClick={() => setTimeframe(days)}
                  className={`px-4 py-2 rounded-lg font-medium transition-all ${
                    timeframe === days
                      ? 'bg-blue-500 text-white shadow-lg shadow-blue-500/25'
                      : 'bg-white/5 text-slate-300 hover:bg-white/10'
                  }`}
                >
                  {days} Days
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Overview Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 mb-8">
          <div className="bg-white/5 backdrop-blur-xl border border-white/10 rounded-2xl p-6">
            <div className="flex items-center justify-between mb-4">
              <div className="w-12 h-12 bg-blue-500/20 rounded-xl flex items-center justify-center">
                <Users className="w-6 h-6 text-blue-400" />
              </div>
              <span className="text-2xl font-bold text-white">{overview?.candidates || 0}</span>
            </div>
            <h3 className="text-slate-400 text-sm font-medium">New Candidates</h3>
          </div>

          <div className="bg-white/5 backdrop-blur-xl border border-white/10 rounded-2xl p-6">
            <div className="flex items-center justify-between mb-4">
              <div className="w-12 h-12 bg-green-500/20 rounded-xl flex items-center justify-center">
                <FileCheck className="w-6 h-6 text-green-400" />
              </div>
              <span className="text-2xl font-bold text-white">{overview?.applications || 0}</span>
            </div>
            <h3 className="text-slate-400 text-sm font-medium">Applications</h3>
          </div>

          <div className="bg-white/5 backdrop-blur-xl border border-white/10 rounded-2xl p-6">
            <div className="flex items-center justify-between mb-4">
              <div className="w-12 h-12 bg-purple-500/20 rounded-xl flex items-center justify-center">
                <Award className="w-6 h-6 text-purple-400" />
              </div>
              <span className="text-2xl font-bold text-white">{overview?.hires || 0}</span>
            </div>
            <h3 className="text-slate-400 text-sm font-medium">Hires</h3>
          </div>

          <div className="bg-white/5 backdrop-blur-xl border border-white/10 rounded-2xl p-6">
            <div className="flex items-center justify-between mb-4">
              <div className="w-12 h-12 bg-yellow-500/20 rounded-xl flex items-center justify-center">
                <Briefcase className="w-6 h-6 text-yellow-400" />
              </div>
              <span className="text-2xl font-bold text-white">{overview?.activeJobs || 0}</span>
            </div>
            <h3 className="text-slate-400 text-sm font-medium">Active Jobs</h3>
          </div>

          <div className="bg-white/5 backdrop-blur-xl border border-white/10 rounded-2xl p-6">
            <div className="flex items-center justify-between mb-4">
              <div className="w-12 h-12 bg-cyan-500/20 rounded-xl flex items-center justify-center">
                <Target className="w-6 h-6 text-cyan-400" />
              </div>
              <span className="text-2xl font-bold text-white">{overview?.activePostings || 0}</span>
            </div>
            <h3 className="text-slate-400 text-sm font-medium">Active Postings</h3>
          </div>

          <div className="bg-white/5 backdrop-blur-xl border border-white/10 rounded-2xl p-6">
            <div className="flex items-center justify-between mb-4">
              <div className="w-12 h-12 bg-pink-500/20 rounded-xl flex items-center justify-center">
                <Eye className="w-6 h-6 text-pink-400" />
              </div>
              <span className="text-2xl font-bold text-white">{overview?.totalViews || 0}</span>
            </div>
            <h3 className="text-slate-400 text-sm font-medium">Total Views</h3>
          </div>
        </div>

        {/* Funnel by Source */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-8">
          <div className="bg-white/5 backdrop-blur-xl border border-white/10 rounded-2xl p-6">
            <h3 className="text-xl font-semibold text-white mb-6 flex items-center gap-2">
              <TrendingUp className="w-6 h-6 text-blue-400" />
              Recruiting Funnel by Source
            </h3>
            <ResponsiveContainer width="100%" height={300}>
              <BarChart data={getFunnelChartData()}>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.1)" />
                <XAxis dataKey="source" stroke="#94a3b8" />
                <YAxis stroke="#94a3b8" />
                <Tooltip 
                  contentStyle={{ 
                    backgroundColor: 'rgba(15, 23, 42, 0.9)', 
                    border: '1px solid rgba(255,255,255,0.1)',
                    borderRadius: '8px'
                  }}
                />
                <Legend />
                <Bar dataKey="candidates" fill="#3b82f6" name="Candidates" />
                <Bar dataKey="interviewed" fill="#10b981" name="Interviewed" />
                <Bar dataKey="offered" fill="#f59e0b" name="Offered" />
                <Bar dataKey="hired" fill="#8b5cf6" name="Hired" />
              </BarChart>
            </ResponsiveContainer>
          </div>

          <div className="bg-white/5 backdrop-blur-xl border border-white/10 rounded-2xl p-6">
            <h3 className="text-xl font-semibold text-white mb-6">Candidates by Source</h3>
            <ResponsiveContainer width="100%" height={300}>
              <PieChart>
                <Pie
                  data={getSourcePieData()}
                  cx="50%"
                  cy="50%"
                  labelLine={false}
                  label={({ name, percent }: any) => `${name}: ${(percent * 100).toFixed(0)}%`}
                  outerRadius={100}
                  fill="#8884d8"
                  dataKey="value"
                >
                  {getSourcePieData().map((_entry, index) => (
                    <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip />
              </PieChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Conversion Rates */}
        <div className="bg-white/5 backdrop-blur-xl border border-white/10 rounded-2xl p-6 mb-8">
          <h3 className="text-xl font-semibold text-white mb-6">Conversion Rates by Source</h3>
          <ResponsiveContainer width="100%" height={350}>
            <LineChart data={getConversionChartData()}>
              <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.1)" />
              <XAxis dataKey="source" stroke="#94a3b8" />
              <YAxis stroke="#94a3b8" label={{ value: 'Rate (%)', angle: -90, position: 'insideLeft', fill: '#94a3b8' }} />
              <Tooltip 
                contentStyle={{ 
                  backgroundColor: 'rgba(15, 23, 42, 0.9)', 
                  border: '1px solid rgba(255,255,255,0.1)',
                  borderRadius: '8px'
                }}
              />
              <Legend />
              <Line type="monotone" dataKey="contact" stroke="#3b82f6" name="Contact Rate" strokeWidth={2} />
              <Line type="monotone" dataKey="screen" stroke="#10b981" name="Screen Rate" strokeWidth={2} />
              <Line type="monotone" dataKey="interview" stroke="#f59e0b" name="Interview Rate" strokeWidth={2} />
              <Line type="monotone" dataKey="offer" stroke="#ef4444" name="Offer Rate" strokeWidth={2} />
              <Line type="monotone" dataKey="hire" stroke="#8b5cf6" name="Hire Rate" strokeWidth={2} />
            </LineChart>
          </ResponsiveContainer>
        </div>

        {/* Job Board Performance */}
        <div className="bg-white/5 backdrop-blur-xl border border-white/10 rounded-2xl p-6">
          <h3 className="text-xl font-semibold text-white mb-6">Job Board Performance</h3>
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="border-b border-white/10">
                  <th className="text-left py-3 px-4 text-slate-300 font-medium">Board</th>
                  <th className="text-right py-3 px-4 text-slate-300 font-medium">Postings</th>
                  <th className="text-right py-3 px-4 text-slate-300 font-medium">Views</th>
                  <th className="text-right py-3 px-4 text-slate-300 font-medium">Applications</th>
                  <th className="text-right py-3 px-4 text-slate-300 font-medium">Candidates</th>
                  <th className="text-right py-3 px-4 text-slate-300 font-medium">View Rate</th>
                </tr>
              </thead>
              <tbody>
                {boardPerformance.map((board, index) => {
                  const viewRate = board.total_views > 0 
                    ? ((board.total_applications / board.total_views) * 100).toFixed(2) 
                    : '0.00';
                  
                  return (
                    <tr key={index} className="border-b border-white/5 hover:bg-white/5">
                      <td className="py-3 px-4 text-white font-medium">{board.board_name}</td>
                      <td className="py-3 px-4 text-right text-slate-300">{board.postings || 0}</td>
                      <td className="py-3 px-4 text-right text-slate-300">{board.total_views || 0}</td>
                      <td className="py-3 px-4 text-right text-slate-300">{board.total_applications || 0}</td>
                      <td className="py-3 px-4 text-right text-slate-300">{board.candidates_scraped || 0}</td>
                      <td className="py-3 px-4 text-right text-blue-400 font-medium">{viewRate}%</td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
}
