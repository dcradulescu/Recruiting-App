import { useState, useEffect } from 'react';
import { Briefcase, Users, TrendingUp, Clock, Target, Award } from 'lucide-react';

interface JobPerformance {
  id: number;
  title: string;
  status: string;
  postedAt: string;
  expiresAt: string;
  location: string;
  totalApplications: number;
  activeApplications: number;
  hiredCount: number;
  rejectedCount: number;
  conversionRate: number;
  avgTimeToHire: number;
  costPerHire: number;
  qualityScore: number;
  daysActive: number;
}

export default function JobPerformanceAnalytics() {
  const [jobs, setJobs] = useState<JobPerformance[]>([]);
  const [loading, setLoading] = useState(true);
  const [dateRange, setDateRange] = useState('30');

  useEffect(() => {
    loadJobPerformance();
  }, [dateRange]);

  const loadJobPerformance = async () => {
    try {
      setLoading(true);
      
      const params = new URLSearchParams();
      if (dateRange) params.append('days', dateRange);

      const response = await fetch(`/api/jobs/performance?${params}`);
      const data = await response.json();
      
      setJobs(data.jobs || []);
    } catch (error) {
      console.error('Failed to load job performance:', error);
    } finally {
      setLoading(false);
    }
  };

  const formatDuration = (hours: number) => {
    if (hours < 24) return `${Math.round(hours)}h`;
    const days = Math.round(hours / 24);
    return `${days}d`;
  };

  const getStatusColor = (status: string) => {
    const colors: Record<string, string> = {
      'active': 'bg-green-500/10 text-green-400 border-green-500/20',
      'draft': 'bg-gray-500/10 text-gray-400 border-gray-500/20',
      'expired': 'bg-red-500/10 text-red-400 border-red-500/20',
      'filled': 'bg-blue-500/10 text-blue-400 border-blue-500/20'
    };
    return colors[status] || 'bg-gray-500/10 text-gray-400 border-gray-500/20';
  };

  const totalApplications = jobs.reduce((sum, job) => sum + job.totalApplications, 0);
  const totalHired = jobs.reduce((sum, job) => sum + job.hiredCount, 0);
  const avgConversionRate = jobs.length > 0 
    ? jobs.reduce((sum, job) => sum + job.conversionRate, 0) / jobs.length 
    : 0;

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-950 via-blue-950 to-slate-950 flex items-center justify-center">
        <div className="inline-block w-8 h-8 border-4 border-blue-500 border-t-transparent rounded-full animate-spin"></div>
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
              <h1 className="text-4xl font-bold text-white mb-2">Job Performance Analytics</h1>
              <p className="text-slate-400">Track recruitment effectiveness and job posting metrics</p>
            </div>
            
            <select
              value={dateRange}
              onChange={(e) => setDateRange(e.target.value)}
              className="px-4 py-2 bg-white/5 border border-white/10 rounded-lg text-white 
                       focus:outline-none focus:ring-2 focus:ring-blue-500"
            >
              <option value="7">Last 7 days</option>
              <option value="30">Last 30 days</option>
              <option value="90">Last 90 days</option>
              <option value="">All time</option>
            </select>
          </div>
        </div>

        {/* Summary Cards */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
          <div className="bg-white/5 backdrop-blur-xl border border-white/10 rounded-2xl p-6">
            <div className="flex items-center gap-3 mb-2">
              <div className="p-2 bg-blue-500/10 rounded-lg">
                <Briefcase className="w-5 h-5 text-blue-400" />
              </div>
              <span className="text-slate-400 text-sm">Active Jobs</span>
            </div>
            <p className="text-3xl font-bold text-white">
              {jobs.filter(j => j.status === 'active').length}
            </p>
          </div>

          <div className="bg-white/5 backdrop-blur-xl border border-white/10 rounded-2xl p-6">
            <div className="flex items-center gap-3 mb-2">
              <div className="p-2 bg-purple-500/10 rounded-lg">
                <Users className="w-5 h-5 text-purple-400" />
              </div>
              <span className="text-slate-400 text-sm">Total Applications</span>
            </div>
            <p className="text-3xl font-bold text-white">{totalApplications}</p>
          </div>

          <div className="bg-white/5 backdrop-blur-xl border border-white/10 rounded-2xl p-6">
            <div className="flex items-center gap-3 mb-2">
              <div className="p-2 bg-green-500/10 rounded-lg">
                <Award className="w-5 h-5 text-green-400" />
              </div>
              <span className="text-slate-400 text-sm">Total Hired</span>
            </div>
            <p className="text-3xl font-bold text-white">{totalHired}</p>
          </div>

          <div className="bg-white/5 backdrop-blur-xl border border-white/10 rounded-2xl p-6">
            <div className="flex items-center gap-3 mb-2">
              <div className="p-2 bg-amber-500/10 rounded-lg">
                <TrendingUp className="w-5 h-5 text-amber-400" />
              </div>
              <span className="text-slate-400 text-sm">Avg Conversion</span>
            </div>
            <p className="text-3xl font-bold text-white">
              {avgConversionRate.toFixed(1)}%
            </p>
          </div>
        </div>

        {/* Job Performance Table */}
        <div className="bg-white/5 backdrop-blur-xl border border-white/10 rounded-2xl p-8">
          <h2 className="text-2xl font-bold text-white mb-6">Job Posting Performance</h2>
          
          {jobs.length === 0 ? (
            <div className="text-center py-12">
              <Briefcase className="w-16 h-16 text-slate-600 mx-auto mb-4" />
              <p className="text-slate-400 text-lg">No job postings found</p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead>
                  <tr className="border-b border-white/10">
                    <th className="text-left py-3 px-4 text-slate-400 font-medium">Job Title</th>
                    <th className="text-center py-3 px-4 text-slate-400 font-medium">Status</th>
                    <th className="text-right py-3 px-4 text-slate-400 font-medium">Applications</th>
                    <th className="text-right py-3 px-4 text-slate-400 font-medium">Active</th>
                    <th className="text-right py-3 px-4 text-slate-400 font-medium">Hired</th>
                    <th className="text-right py-3 px-4 text-slate-400 font-medium">Rejected</th>
                    <th className="text-right py-3 px-4 text-slate-400 font-medium">Conversion</th>
                    <th className="text-right py-3 px-4 text-slate-400 font-medium">Avg Time</th>
                    <th className="text-right py-3 px-4 text-slate-400 font-medium">Days Active</th>
                  </tr>
                </thead>
                <tbody>
                  {jobs.map((job) => (
                    <tr key={job.id} className="border-b border-white/5 hover:bg-white/5 transition-colors">
                      <td className="py-4 px-4">
                        <div>
                          <p className="text-white font-medium">{job.title}</p>
                          {job.location && (
                            <p className="text-slate-400 text-sm">{job.location}</p>
                          )}
                        </div>
                      </td>
                      <td className="py-4 px-4 text-center">
                        <span className={`px-3 py-1 rounded-full text-xs font-medium border ${getStatusColor(job.status)}`}>
                          {job.status}
                        </span>
                      </td>
                      <td className="py-4 px-4 text-right">
                        <span className="text-white font-semibold">{job.totalApplications}</span>
                      </td>
                      <td className="py-4 px-4 text-right">
                        <span className="text-blue-400">{job.activeApplications}</span>
                      </td>
                      <td className="py-4 px-4 text-right">
                        <span className="text-green-400">{job.hiredCount}</span>
                      </td>
                      <td className="py-4 px-4 text-right">
                        <span className="text-red-400">{job.rejectedCount}</span>
                      </td>
                      <td className="py-4 px-4 text-right">
                        <span className={`font-semibold ${
                          job.conversionRate >= 20 ? 'text-green-400' :
                          job.conversionRate >= 10 ? 'text-yellow-400' :
                          'text-red-400'
                        }`}>
                          {job.conversionRate.toFixed(1)}%
                        </span>
                      </td>
                      <td className="py-4 px-4 text-right text-slate-300">
                        {job.avgTimeToHire > 0 ? formatDuration(job.avgTimeToHire) : '-'}
                      </td>
                      <td className="py-4 px-4 text-right text-slate-300">
                        {job.daysActive}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>

        {/* Performance Insights */}
        {jobs.length > 0 && (
          <div className="mt-8 grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="bg-white/5 backdrop-blur-xl border border-white/10 rounded-2xl p-6">
              <div className="flex items-center gap-3 mb-4">
                <Target className="w-6 h-6 text-blue-400" />
                <h3 className="text-xl font-semibold text-white">Top Performing Jobs</h3>
              </div>
              <div className="space-y-3">
                {jobs
                  .sort((a, b) => b.conversionRate - a.conversionRate)
                  .slice(0, 5)
                  .map((job) => (
                    <div key={job.id} className="flex items-center justify-between p-3 bg-white/5 rounded-lg">
                      <span className="text-white">{job.title}</span>
                      <span className="text-green-400 font-semibold">
                        {job.conversionRate.toFixed(1)}%
                      </span>
                    </div>
                  ))}
              </div>
            </div>

            <div className="bg-white/5 backdrop-blur-xl border border-white/10 rounded-2xl p-6">
              <div className="flex items-center gap-3 mb-4">
                <Clock className="w-6 h-6 text-purple-400" />
                <h3 className="text-xl font-semibold text-white">Fastest Time to Hire</h3>
              </div>
              <div className="space-y-3">
                {jobs
                  .filter(j => j.avgTimeToHire > 0)
                  .sort((a, b) => a.avgTimeToHire - b.avgTimeToHire)
                  .slice(0, 5)
                  .map((job) => (
                    <div key={job.id} className="flex items-center justify-between p-3 bg-white/5 rounded-lg">
                      <span className="text-white">{job.title}</span>
                      <span className="text-purple-400 font-semibold">
                        {formatDuration(job.avgTimeToHire)}
                      </span>
                    </div>
                  ))}
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
