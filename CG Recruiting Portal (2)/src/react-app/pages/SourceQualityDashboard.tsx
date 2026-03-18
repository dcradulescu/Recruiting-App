import { useState, useEffect } from 'react';
import { Target, TrendingDown, AlertCircle, CheckCircle, XCircle } from 'lucide-react';

interface SourceMetrics {
  source: string;
  totalCandidates: number;
  activeCount: number;
  hiredCount: number;
  rejectedCount: number;
  conversionRate: number;
  avgTimeToHire: number;
  rejectionsByStage: { stage: string; count: number }[];
}

interface RejectionPoint {
  stage: string;
  count: number;
  percentage: number;
}

export default function SourceQualityDashboard() {
  const [sources, setSources] = useState<SourceMetrics[]>([]);
  const [selectedSource, setSelectedSource] = useState<string | null>(null);
  const [rejectionPoints, setRejectionPoints] = useState<RejectionPoint[]>([]);
  const [loading, setLoading] = useState(true);
  const [dateRange, setDateRange] = useState('30');

  useEffect(() => {
    loadSourceMetrics();
  }, [dateRange]);

  useEffect(() => {
    if (selectedSource) {
      loadRejectionPoints(selectedSource);
    }
  }, [selectedSource, dateRange]);

  const loadSourceMetrics = async () => {
    try {
      setLoading(true);
      
      const params = new URLSearchParams();
      if (dateRange) params.append('days', dateRange);

      const response = await fetch(`/api/job-applications/source-metrics?${params}`);
      const data = await response.json();
      
      setSources(data.sources || []);
      
      if (data.sources && data.sources.length > 0 && !selectedSource) {
        setSelectedSource(data.sources[0].source);
      }
    } catch (error) {
      console.error('Failed to load source metrics:', error);
    } finally {
      setLoading(false);
    }
  };

  const loadRejectionPoints = async (source: string) => {
    try {
      const params = new URLSearchParams();
      params.append('source', source);
      if (dateRange) params.append('days', dateRange);

      const response = await fetch(`/api/job-applications/rejection-points?${params}`);
      const data = await response.json();
      
      setRejectionPoints(data.rejectionPoints || []);
    } catch (error) {
      console.error('Failed to load rejection points:', error);
    }
  };

  const getQualityBadge = (conversionRate: number) => {
    if (conversionRate >= 20) {
      return (
        <div className="flex items-center gap-2 px-3 py-1 bg-green-500/10 border border-green-500/20 rounded-lg">
          <CheckCircle className="w-4 h-4 text-green-400" />
          <span className="text-green-400 font-medium">Excellent</span>
        </div>
      );
    } else if (conversionRate >= 10) {
      return (
        <div className="flex items-center gap-2 px-3 py-1 bg-yellow-500/10 border border-yellow-500/20 rounded-lg">
          <AlertCircle className="w-4 h-4 text-yellow-400" />
          <span className="text-yellow-400 font-medium">Good</span>
        </div>
      );
    } else {
      return (
        <div className="flex items-center gap-2 px-3 py-1 bg-red-500/10 border border-red-500/20 rounded-lg">
          <XCircle className="w-4 h-4 text-red-400" />
          <span className="text-red-400 font-medium">Needs Improvement</span>
        </div>
      );
    }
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

  const selectedSourceData = sources.find(s => s.source === selectedSource);

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-950 via-blue-950 to-slate-950">
      <div className="max-w-7xl mx-auto px-6 py-8">
        {/* Header */}
        <div className="mb-8">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-4xl font-bold text-white mb-2">Source Quality Analytics</h1>
              <p className="text-slate-400">Track candidate source performance and rejection patterns</p>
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

        {sources.length === 0 ? (
          <div className="bg-white/5 backdrop-blur-xl border border-white/10 rounded-2xl p-12 text-center">
            <Target className="w-16 h-16 text-slate-600 mx-auto mb-4" />
            <p className="text-slate-400 text-lg">No source data available</p>
          </div>
        ) : (
          <>
            {/* Source Comparison Cards */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
              {sources.slice(0, 3).map((source) => (
                <div 
                  key={source.source}
                  onClick={() => setSelectedSource(source.source)}
                  className={`bg-white/5 backdrop-blur-xl border rounded-2xl p-6 cursor-pointer transition-all
                           ${selectedSource === source.source 
                             ? 'border-blue-500 shadow-lg shadow-blue-500/20' 
                             : 'border-white/10 hover:border-white/20'}`}
                >
                  <div className="flex items-center justify-between mb-4">
                    <h3 className="text-xl font-bold text-white">{source.source || 'Unknown'}</h3>
                    {getQualityBadge(source.conversionRate)}
                  </div>
                  
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <p className="text-slate-400 text-sm mb-1">Total</p>
                      <p className="text-2xl font-bold text-white">{source.totalCandidates}</p>
                    </div>
                    <div>
                      <p className="text-slate-400 text-sm mb-1">Hired</p>
                      <p className="text-2xl font-bold text-green-400">{source.hiredCount}</p>
                    </div>
                    <div>
                      <p className="text-slate-400 text-sm mb-1">Conversion</p>
                      <p className={`text-lg font-semibold ${
                        source.conversionRate >= 20 ? 'text-green-400' :
                        source.conversionRate >= 10 ? 'text-yellow-400' :
                        'text-red-400'
                      }`}>
                        {source.conversionRate.toFixed(1)}%
                      </p>
                    </div>
                    <div>
                      <p className="text-slate-400 text-sm mb-1">Avg Time</p>
                      <p className="text-lg font-semibold text-purple-400">
                        {source.avgTimeToHire > 0 ? formatDuration(source.avgTimeToHire) : '-'}
                      </p>
                    </div>
                  </div>
                </div>
              ))}
            </div>

            {/* Detailed Source Analysis */}
            {selectedSourceData && (
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-8">
                {/* Source Details */}
                <div className="bg-white/5 backdrop-blur-xl border border-white/10 rounded-2xl p-8">
                  <div className="flex items-center gap-3 mb-6">
                    <Target className="w-6 h-6 text-blue-400" />
                    <h2 className="text-2xl font-bold text-white">
                      {selectedSourceData.source || 'Unknown Source'}
                    </h2>
                  </div>

                  <div className="space-y-4">
                    <div className="flex items-center justify-between p-4 bg-white/5 rounded-xl">
                      <span className="text-slate-400">Total Candidates</span>
                      <span className="text-2xl font-bold text-white">
                        {selectedSourceData.totalCandidates}
                      </span>
                    </div>

                    <div className="flex items-center justify-between p-4 bg-white/5 rounded-xl">
                      <span className="text-slate-400">Active in Pipeline</span>
                      <span className="text-2xl font-bold text-blue-400">
                        {selectedSourceData.activeCount}
                      </span>
                    </div>

                    <div className="flex items-center justify-between p-4 bg-white/5 rounded-xl">
                      <span className="text-slate-400">Successfully Hired</span>
                      <span className="text-2xl font-bold text-green-400">
                        {selectedSourceData.hiredCount}
                      </span>
                    </div>

                    <div className="flex items-center justify-between p-4 bg-white/5 rounded-xl">
                      <span className="text-slate-400">Rejected</span>
                      <span className="text-2xl font-bold text-red-400">
                        {selectedSourceData.rejectedCount}
                      </span>
                    </div>

                    <div className="flex items-center justify-between p-4 bg-gradient-to-r from-blue-500/10 to-purple-500/10 rounded-xl border border-blue-500/20">
                      <span className="text-slate-300 font-medium">Conversion Rate</span>
                      <span className={`text-3xl font-bold ${
                        selectedSourceData.conversionRate >= 20 ? 'text-green-400' :
                        selectedSourceData.conversionRate >= 10 ? 'text-yellow-400' :
                        'text-red-400'
                      }`}>
                        {selectedSourceData.conversionRate.toFixed(1)}%
                      </span>
                    </div>
                  </div>
                </div>

                {/* Rejection Points */}
                <div className="bg-white/5 backdrop-blur-xl border border-white/10 rounded-2xl p-8">
                  <div className="flex items-center gap-3 mb-6">
                    <TrendingDown className="w-6 h-6 text-red-400" />
                    <h2 className="text-2xl font-bold text-white">Rejection Points</h2>
                  </div>

                  {rejectionPoints.length === 0 ? (
                    <div className="text-center py-8">
                      <CheckCircle className="w-12 h-12 text-green-400 mx-auto mb-3" />
                      <p className="text-slate-400">No rejections recorded</p>
                    </div>
                  ) : (
                    <div className="space-y-3">
                      {rejectionPoints.map((point) => (
                        <div key={point.stage} className="p-4 bg-white/5 rounded-xl">
                          <div className="flex items-center justify-between mb-2">
                            <span className="text-white font-medium">{point.stage}</span>
                            <span className="text-red-400 font-bold">{point.count}</span>
                          </div>
                          <div className="relative h-2 bg-white/5 rounded-full overflow-hidden">
                            <div
                              className="absolute inset-y-0 left-0 bg-gradient-to-r from-red-500 to-red-600"
                              style={{ width: `${point.percentage}%` }}
                            />
                          </div>
                          <div className="mt-1 text-right">
                            <span className="text-xs text-slate-400">
                              {point.percentage.toFixed(1)}% of rejections
                            </span>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            )}

            {/* All Sources Table */}
            <div className="bg-white/5 backdrop-blur-xl border border-white/10 rounded-2xl p-8">
              <h2 className="text-2xl font-bold text-white mb-6">All Sources Comparison</h2>
              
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
                      <th className="text-center py-3 px-4 text-slate-400 font-medium">Quality</th>
                    </tr>
                  </thead>
                  <tbody>
                    {sources.map((source) => (
                      <tr 
                        key={source.source}
                        onClick={() => setSelectedSource(source.source)}
                        className={`border-b border-white/5 cursor-pointer transition-colors
                                 ${selectedSource === source.source ? 'bg-blue-500/10' : 'hover:bg-white/5'}`}
                      >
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
                            source.conversionRate >= 20 ? 'text-green-400' :
                            source.conversionRate >= 10 ? 'text-yellow-400' :
                            'text-red-400'
                          }`}>
                            {source.conversionRate.toFixed(1)}%
                          </span>
                        </td>
                        <td className="py-4 px-4 text-center">
                          {getQualityBadge(source.conversionRate)}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </>
        )}
      </div>
    </div>
  );
}
