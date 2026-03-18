import { useState, useEffect } from 'react';
import { Users, TrendingUp, TrendingDown, Filter } from 'lucide-react';

interface FunnelStage {
  stageName: string;
  candidateCount: number;
  conversionRate: number;
  avgTimeInStage: number;
}

interface FunnelMetrics {
  stages: FunnelStage[];
  totalCandidates: number;
  hiredCount: number;
  rejectedCount: number;
  overallConversionRate: number;
}

interface SourceMetrics {
  source: string;
  totalCandidates: number;
  hiredCount: number;
  rejectedCount: number;
  activeCount: number;
  conversionRate: number;
  avgTimeToHire: number;
}

export default function HiringFunnelPage() {
  const [metrics, setMetrics] = useState<FunnelMetrics | null>(null);
  const [sourceMetrics, setSourceMetrics] = useState<SourceMetrics[]>([]);
  const [loading, setLoading] = useState(true);
  const [dateRange, setDateRange] = useState('30');
  const [selectedJob, setSelectedJob] = useState('');

  useEffect(() => {
    loadMetrics();
  }, [dateRange, selectedJob]);

  const loadMetrics = async () => {
    try {
      setLoading(true);
      
      const params = new URLSearchParams();
      if (dateRange) params.append('days', dateRange);
      if (selectedJob) params.append('job_id', selectedJob);

      const [funnelResponse, sourceResponse] = await Promise.all([
        fetch(`/api/job-applications/funnel-metrics?${params}`),
        fetch(`/api/job-applications/source-metrics?${params}`)
      ]);

      const funnelData = await funnelResponse.json();
      const sourceData = await sourceResponse.json();

      setMetrics(funnelData);
      setSourceMetrics(sourceData.sources || []);
    } catch (error) {
      console.error('Failed to load metrics:', error);
    } finally {
      setLoading(false);
    }
  };

  const getStageColor = (index: number) => {
    const colors = [
      'from-blue-500 to-blue-600',
      'from-purple-500 to-purple-600',
      'from-pink-500 to-pink-600',
      'from-orange-500 to-orange-600',
      'from-green-500 to-green-600'
    ];
    return colors[index % colors.length];
  };

  const formatDuration = (hours: number) => {
    if (hours < 24) return `${Math.round(hours)}h`;
    const days = Math.round(hours / 24);
    return `${days}d`;
  };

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
          <h1 className="text-4xl font-bold text-white mb-2">Hiring Funnel Analytics</h1>
          <p className="text-slate-400">Track candidate progression and conversion rates</p>
        </div>

        {/* Filters */}
        <div className="bg-white/5 backdrop-blur-xl border border-white/10 rounded-2xl p-6 mb-6">
          <div className="flex items-center gap-4">
            <div className="flex items-center gap-2 text-slate-300">
              <Filter className="w-5 h-5" />
              <span className="font-medium">Filters:</span>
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

            <select
              value={selectedJob}
              onChange={(e) => setSelectedJob(e.target.value)}
              className="px-4 py-2 bg-white/5 border border-white/10 rounded-lg text-white 
                       focus:outline-none focus:ring-2 focus:ring-blue-500"
            >
              <option value="">All Jobs</option>
            </select>
          </div>
        </div>

        {/* Summary Cards */}
        {metrics && (
          <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
            <div className="bg-white/5 backdrop-blur-xl border border-white/10 rounded-2xl p-6">
              <div className="flex items-center gap-3 mb-2">
                <div className="p-2 bg-blue-500/10 rounded-lg">
                  <Users className="w-5 h-5 text-blue-400" />
                </div>
                <span className="text-slate-400 text-sm">Total Candidates</span>
              </div>
              <p className="text-3xl font-bold text-white">{metrics.totalCandidates ?? 0}</p>
            </div>

            <div className="bg-white/5 backdrop-blur-xl border border-white/10 rounded-2xl p-6">
              <div className="flex items-center gap-3 mb-2">
                <div className="p-2 bg-green-500/10 rounded-lg">
                  <TrendingUp className="w-5 h-5 text-green-400" />
                </div>
                <span className="text-slate-400 text-sm">Hired</span>
              </div>
              <p className="text-3xl font-bold text-white">{metrics.hiredCount ?? 0}</p>
            </div>

            <div className="bg-white/5 backdrop-blur-xl border border-white/10 rounded-2xl p-6">
              <div className="flex items-center gap-3 mb-2">
                <div className="p-2 bg-red-500/10 rounded-lg">
                  <TrendingDown className="w-5 h-5 text-red-400" />
                </div>
                <span className="text-slate-400 text-sm">Rejected</span>
              </div>
              <p className="text-3xl font-bold text-white">{metrics.rejectedCount ?? 0}</p>
            </div>

            <div className="bg-white/5 backdrop-blur-xl border border-white/10 rounded-2xl p-6">
              <div className="flex items-center gap-3 mb-2">
                <div className="p-2 bg-purple-500/10 rounded-lg">
                  <TrendingUp className="w-5 h-5 text-purple-400" />
                </div>
                <span className="text-slate-400 text-sm">Conversion Rate</span>
              </div>
              <p className="text-3xl font-bold text-white">
                {(metrics.overallConversionRate ?? 0).toFixed(1)}%
              </p>
            </div>
          </div>
        )}

        {/* Funnel Visualization */}
        {metrics && metrics.stages && metrics.stages.length > 0 && (
          <div className="bg-white/5 backdrop-blur-xl border border-white/10 rounded-2xl p-8 mb-8">
            <h2 className="text-2xl font-bold text-white mb-6">Candidate Funnel</h2>
            
            <div className="space-y-4">
              {metrics.stages.map((stage, index) => {
                const widthPercent = metrics.totalCandidates > 0 
                  ? (stage.candidateCount / metrics.totalCandidates) * 100 
                  : 0;
                
                return (
                  <div key={stage.stageName} className="relative">
                    <div className="flex items-center justify-between mb-2">
                      <div className="flex items-center gap-3">
                        <span className="text-white font-semibold">{stage.stageName}</span>
                        <span className="text-slate-400 text-sm">
                          {stage.candidateCount} candidates
                        </span>
                      </div>
                      <div className="flex items-center gap-4 text-sm">
                        {(stage.conversionRate ?? 0) > 0 && (
                          <span className="text-green-400">
                            {(stage.conversionRate ?? 0).toFixed(1)}% conversion
                          </span>
                        )}
                        {stage.avgTimeInStage > 0 && (
                          <span className="text-slate-400">
                            Avg: {formatDuration(stage.avgTimeInStage)}
                          </span>
                        )}
                      </div>
                    </div>
                    
                    <div className="relative h-12 bg-white/5 rounded-xl overflow-hidden">
                      <div
                        className={`h-full bg-gradient-to-r ${getStageColor(index)} 
                                 transition-all duration-500 flex items-center px-4`}
                        style={{ width: `${widthPercent}%` }}
                      >
                        <span className="text-white font-semibold text-sm">
                          {widthPercent.toFixed(0)}%
                        </span>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {/* Source Performance */}
        {sourceMetrics.length > 0 && (
          <div className="bg-white/5 backdrop-blur-xl border border-white/10 rounded-2xl p-8">
            <h2 className="text-2xl font-bold text-white mb-6">Source Performance</h2>
            
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead>
                  <tr className="border-b border-white/10">
                    <th className="text-left py-3 px-4 text-slate-400 font-medium">Source</th>
                    <th className="text-right py-3 px-4 text-slate-400 font-medium">Total</th>
                    <th className="text-right py-3 px-4 text-slate-400 font-medium">Active</th>
                    <th className="text-right py-3 px-4 text-slate-400 font-medium">Hired</th>
                    <th className="text-right py-3 px-4 text-slate-400 font-medium">Rejected</th>
                    <th className="text-right py-3 px-4 text-slate-400 font-medium">Conversion</th>
                    <th className="text-right py-3 px-4 text-slate-400 font-medium">Avg Time</th>
                  </tr>
                </thead>
                <tbody>
                  {sourceMetrics.map((source) => (
                    <tr key={source.source} className="border-b border-white/5 hover:bg-white/5 transition-colors">
                      <td className="py-4 px-4">
                        <span className="text-white font-medium">{source.source || 'Unknown'}</span>
                      </td>
                      <td className="py-4 px-4 text-right text-slate-300">
                        {source.totalCandidates}
                      </td>
                      <td className="py-4 px-4 text-right text-blue-400">
                        {source.activeCount}
                      </td>
                      <td className="py-4 px-4 text-right text-green-400">
                        {source.hiredCount}
                      </td>
                      <td className="py-4 px-4 text-right text-red-400">
                        {source.rejectedCount}
                      </td>
                      <td className="py-4 px-4 text-right">
                        <span className={`font-semibold ${
                          (source.conversionRate ?? 0) >= 20 ? 'text-green-400' :
                          (source.conversionRate ?? 0) >= 10 ? 'text-yellow-400' :
                          'text-red-400'
                        }`}>
                          {(source.conversionRate ?? 0).toFixed(1)}%
                        </span>
                      </td>
                      <td className="py-4 px-4 text-right text-slate-400">
                        {source.avgTimeToHire > 0 ? formatDuration(source.avgTimeToHire) : '-'}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
