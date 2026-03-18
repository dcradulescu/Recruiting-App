import { useState, useEffect } from 'react';
import { Link } from 'react-router';
import { Filter, UserPlus, Mail, Phone, MapPin, Clock, Eye, Star, TrendingUp, Users } from 'lucide-react';

interface Candidate {
  id: number;
  candidate_id: string;
  source_platform: string;
  first_name: string;
  last_name: string;
  full_name: string;
  email: string;
  phone_mobile: string;
  city: string;
  state: string;
  ats_status: string;
  years_experience: number;
  desired_hourly_rate: number;
  employment_type_preference: string;
  specializations: string;
  is_cna: boolean;
  cpr_certified: boolean;
  bls_certified: boolean;
  profile_url: string;
  created_at: string;
  quality_score?: number;
  quality_rating?: 'excellent' | 'good' | 'fair' | 'poor';
  quality_details?: {
    overall: number;
    completeness: number;
    recency: number;
    engagement: number;
    details: any;
  };
}

export default function CandidatesPage() {
  const [candidates, setCandidates] = useState<Candidate[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedCandidate, setSelectedCandidate] = useState<Candidate | null>(null);
  const [filters, setFilters] = useState({
    status: '',
    city: '',
    state: '',
    source: '',
    min_experience: '',
    min_quality: '',
    quality_rating: ''
  });

  useEffect(() => {
    loadCandidates();
  }, [filters]);

  const loadCandidates = async () => {
    try {
      const params = new URLSearchParams();
      Object.entries(filters).forEach(([key, value]) => {
        if (value) params.append(key, value);
      });

      const response = await fetch(`/api/candidates?${params}`);
      const data = await response.json();
      setCandidates(data.candidates || []);
    } catch (error) {
      console.error('Failed to load candidates:', error);
    } finally {
      setLoading(false);
    }
  };

  const getStatusColor = (status: string) => {
    const colors: Record<string, string> = {
      'New': 'bg-blue-500/10 text-blue-400 border-blue-500/20',
      'Contacted': 'bg-yellow-500/10 text-yellow-400 border-yellow-500/20',
      'Interviewing': 'bg-purple-500/10 text-purple-400 border-purple-500/20',
      'Hired': 'bg-green-500/10 text-green-400 border-green-500/20',
      'Rejected': 'bg-red-500/10 text-red-400 border-red-500/20'
    };
    return colors[status] || 'bg-gray-500/10 text-gray-400 border-gray-500/20';
  };

  const getQualityColor = (rating: string) => {
    const colors: Record<string, string> = {
      'excellent': 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20',
      'good': 'bg-green-500/10 text-green-400 border-green-500/20',
      'fair': 'bg-yellow-500/10 text-yellow-400 border-yellow-500/20',
      'poor': 'bg-red-500/10 text-red-400 border-red-500/20'
    };
    return colors[rating] || 'bg-gray-500/10 text-gray-400 border-gray-500/20';
  };

  const getQualityLabel = (rating: string) => {
    const labels: Record<string, string> = {
      'excellent': 'Excellent',
      'good': 'Good',
      'fair': 'Fair',
      'poor': 'Needs Work'
    };
    return labels[rating] || 'Unknown';
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-950 via-blue-950 to-slate-950">
      <div className="max-w-7xl mx-auto px-6 py-8">
        {/* Header */}
        <div className="mb-8 flex items-start justify-between">
          <div>
            <h1 className="text-4xl font-bold text-white mb-2">Candidates</h1>
            <p className="text-slate-400">Manage and track all job candidates</p>
          </div>
          <Link
            to="/admin/candidates/duplicates"
            className="px-6 py-3 bg-gradient-to-r from-red-500 to-orange-600 text-white font-semibold rounded-xl hover:from-red-600 hover:to-orange-700 transition-all flex items-center gap-2 shadow-lg shadow-red-500/25"
          >
            <Users className="w-5 h-5" />
            Find Duplicates
          </Link>
        </div>

        {/* Filters */}
        <div className="bg-white/5 backdrop-blur-xl border border-white/10 rounded-2xl p-6 mb-6">
          <div className="grid grid-cols-1 md:grid-cols-7 gap-4">
            <div>
              <label className="block text-sm font-medium text-slate-300 mb-2">
                <Filter className="w-4 h-4 inline mr-2" />
                Status
              </label>
              <select
                value={filters.status}
                onChange={(e) => setFilters({ ...filters, status: e.target.value })}
                className="w-full bg-white/5 border border-white/10 rounded-lg px-4 py-2 text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
              >
                <option value="">All Statuses</option>
                <option value="New">New</option>
                <option value="Contacted">Contacted</option>
                <option value="Interviewing">Interviewing</option>
                <option value="Hired">Hired</option>
                <option value="Rejected">Rejected</option>
              </select>
            </div>

            <div>
              <label className="block text-sm font-medium text-slate-300 mb-2">
                <Star className="w-4 h-4 inline mr-2" />
                Quality Rating
              </label>
              <select
                value={filters.quality_rating}
                onChange={(e) => setFilters({ ...filters, quality_rating: e.target.value })}
                className="w-full bg-white/5 border border-white/10 rounded-lg px-4 py-2 text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
              >
                <option value="">All Ratings</option>
                <option value="excellent">Excellent (80+)</option>
                <option value="good">Good (60-79)</option>
                <option value="fair">Fair (40-59)</option>
                <option value="poor">Needs Work (&lt;40)</option>
              </select>
            </div>

            <div>
              <label className="block text-sm font-medium text-slate-300 mb-2">
                <TrendingUp className="w-4 h-4 inline mr-2" />
                Min Quality
              </label>
              <input
                type="number"
                value={filters.min_quality}
                onChange={(e) => setFilters({ ...filters, min_quality: e.target.value })}
                placeholder="0-100"
                min="0"
                max="100"
                className="w-full bg-white/5 border border-white/10 rounded-lg px-4 py-2 text-white placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-slate-300 mb-2">City</label>
              <input
                type="text"
                value={filters.city}
                onChange={(e) => setFilters({ ...filters, city: e.target.value })}
                placeholder="Enter city"
                className="w-full bg-white/5 border border-white/10 rounded-lg px-4 py-2 text-white placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-slate-300 mb-2">State</label>
              <input
                type="text"
                value={filters.state}
                onChange={(e) => setFilters({ ...filters, state: e.target.value })}
                placeholder="SC"
                className="w-full bg-white/5 border border-white/10 rounded-lg px-4 py-2 text-white placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-slate-300 mb-2">Source</label>
              <select
                value={filters.source}
                onChange={(e) => setFilters({ ...filters, source: e.target.value })}
                className="w-full bg-white/5 border border-white/10 rounded-lg px-4 py-2 text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
              >
                <option value="">All Sources</option>
                <option value="MyCNAJobs">MyCNAJobs</option>
                <option value="Indeed">Indeed</option>
                <option value="LinkedIn">LinkedIn</option>
              </select>
            </div>

            <div>
              <label className="block text-sm font-medium text-slate-300 mb-2">Min Experience</label>
              <input
                type="number"
                value={filters.min_experience}
                onChange={(e) => setFilters({ ...filters, min_experience: e.target.value })}
                placeholder="Years"
                className="w-full bg-white/5 border border-white/10 rounded-lg px-4 py-2 text-white placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>
          </div>
        </div>

        {/* Candidates Grid */}
        {loading ? (
          <div className="text-center py-12">
            <div className="inline-block w-8 h-8 border-4 border-blue-500 border-t-transparent rounded-full animate-spin"></div>
            <p className="text-slate-400 mt-4">Loading candidates...</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-4">
            {candidates.map((candidate) => (
              <Link
                key={candidate.id}
                to={`/admin/candidates/${candidate.id}`}
                className="bg-white/5 backdrop-blur-xl border border-white/10 rounded-2xl p-6 hover:bg-white/10 transition-all cursor-pointer group block"
              >
                <div className="flex items-start justify-between">
                  <div className="flex-1">
                    <div className="flex items-center gap-3 mb-3">
                      <h3 className="text-xl font-semibold text-white group-hover:text-blue-400 transition-colors">
                        {candidate.full_name || `${candidate.first_name} ${candidate.last_name}`}
                      </h3>
                      <span className={`px-3 py-1 rounded-full text-xs font-medium border ${getStatusColor(candidate.ats_status || 'New')}`}>
                        {candidate.ats_status || 'New'}
                      </span>
                      {candidate.quality_rating && (
                        <span className={`px-3 py-1 rounded-full text-xs font-bold border flex items-center gap-1 ${getQualityColor(candidate.quality_rating)}`}>
                          <Star className="w-3 h-3 fill-current" />
                          {getQualityLabel(candidate.quality_rating)} ({candidate.quality_score})
                        </span>
                      )}
                      {candidate.source_platform && (
                        <span className="px-3 py-1 rounded-full text-xs font-medium bg-purple-500/10 text-purple-400 border border-purple-500/20">
                          {candidate.source_platform}
                        </span>
                      )}
                    </div>

                    <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-4">
                      {candidate.email && (
                        <div className="flex items-center gap-2 text-slate-300">
                          <Mail className="w-4 h-4 text-slate-500" />
                          <span className="text-sm">{candidate.email}</span>
                        </div>
                      )}
                      {candidate.phone_mobile && (
                        <div className="flex items-center gap-2 text-slate-300">
                          <Phone className="w-4 h-4 text-slate-500" />
                          <span className="text-sm">{candidate.phone_mobile}</span>
                        </div>
                      )}
                      {(candidate.city || candidate.state) && (
                        <div className="flex items-center gap-2 text-slate-300">
                          <MapPin className="w-4 h-4 text-slate-500" />
                          <span className="text-sm">{candidate.city}, {candidate.state}</span>
                        </div>
                      )}
                      {candidate.years_experience > 0 && (
                        <div className="flex items-center gap-2 text-slate-300">
                          <Clock className="w-4 h-4 text-slate-500" />
                          <span className="text-sm">{candidate.years_experience} years exp</span>
                        </div>
                      )}
                    </div>

                    <div className="flex flex-wrap gap-2">
                      {candidate.is_cna && (
                        <span className="px-2 py-1 bg-green-500/10 text-green-400 text-xs rounded-full border border-green-500/20">
                          CNA Certified
                        </span>
                      )}
                      {candidate.cpr_certified && (
                        <span className="px-2 py-1 bg-blue-500/10 text-blue-400 text-xs rounded-full border border-blue-500/20">
                          CPR
                        </span>
                      )}
                      {candidate.bls_certified && (
                        <span className="px-2 py-1 bg-blue-500/10 text-blue-400 text-xs rounded-full border border-blue-500/20">
                          BLS
                        </span>
                      )}
                      {candidate.employment_type_preference && (
                        <span className="px-2 py-1 bg-amber-500/10 text-amber-400 text-xs rounded-full border border-amber-500/20">
                          {candidate.employment_type_preference}
                        </span>
                      )}
                    </div>
                  </div>

                  <button className="px-4 py-2 bg-blue-500/20 text-blue-400 rounded-lg hover:bg-blue-500/30 transition-colors border border-blue-500/30">
                    <Eye className="w-4 h-4" />
                  </button>
                </div>
              </Link>
            ))}

            {candidates.length === 0 && (
              <div className="text-center py-12">
                <UserPlus className="w-16 h-16 text-slate-600 mx-auto mb-4" />
                <p className="text-slate-400 text-lg">No candidates found</p>
                <p className="text-slate-500 text-sm mt-2">Try adjusting your filters</p>
              </div>
            )}
          </div>
        )}
      </div>

      {/* Candidate Detail Modal */}
      {selectedCandidate && (
        <div 
          className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center p-6 z-50"
          onClick={() => setSelectedCandidate(null)}
        >
          <div 
            className="bg-slate-900 border border-white/10 rounded-2xl p-8 max-w-3xl w-full max-h-[90vh] overflow-y-auto"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between mb-6">
              <div>
                <h2 className="text-3xl font-bold text-white mb-2">
                  {selectedCandidate.full_name || `${selectedCandidate.first_name} ${selectedCandidate.last_name}`}
                </h2>
                <p className="text-slate-400">ID: {selectedCandidate.candidate_id}</p>
              </div>
              <button
                onClick={() => setSelectedCandidate(null)}
                className="text-slate-400 hover:text-white transition-colors"
              >
                ✕
              </button>
            </div>

            <div className="space-y-6">
              {/* Quality Score Display */}
              {selectedCandidate.quality_details && (
                <div className="bg-white/5 rounded-xl p-6 border border-white/10">
                  <h3 className="text-lg font-bold text-white mb-4 flex items-center gap-2">
                    <Star className="w-5 h-5 text-yellow-400 fill-current" />
                    Quality Score
                  </h3>
                  <div className="grid grid-cols-4 gap-4 mb-4">
                    <div>
                      <div className="text-sm text-slate-400 mb-1">Overall</div>
                      <div className="text-3xl font-bold text-white">{selectedCandidate.quality_details.overall}</div>
                      <div className={`text-xs font-medium mt-1 ${getQualityColor(selectedCandidate.quality_rating || 'fair').split(' ')[1]}`}>
                        {getQualityLabel(selectedCandidate.quality_rating || 'fair')}
                      </div>
                    </div>
                    <div>
                      <div className="text-sm text-slate-400 mb-1">Completeness</div>
                      <div className="text-2xl font-bold text-blue-400">{selectedCandidate.quality_details.completeness}</div>
                    </div>
                    <div>
                      <div className="text-sm text-slate-400 mb-1">Recency</div>
                      <div className="text-2xl font-bold text-green-400">{selectedCandidate.quality_details.recency}</div>
                    </div>
                    <div>
                      <div className="text-sm text-slate-400 mb-1">Engagement</div>
                      <div className="text-2xl font-bold text-purple-400">{selectedCandidate.quality_details.engagement}</div>
                    </div>
                  </div>
                  <div className="flex flex-wrap gap-2">
                    {selectedCandidate.quality_details.details.hasName && (
                      <span className="px-2 py-1 bg-green-500/10 text-green-400 text-xs rounded-full">✓ Name</span>
                    )}
                    {selectedCandidate.quality_details.details.hasEmail && (
                      <span className="px-2 py-1 bg-green-500/10 text-green-400 text-xs rounded-full">✓ Email</span>
                    )}
                    {selectedCandidate.quality_details.details.hasPhone && (
                      <span className="px-2 py-1 bg-green-500/10 text-green-400 text-xs rounded-full">✓ Phone</span>
                    )}
                    {selectedCandidate.quality_details.details.hasLocation && (
                      <span className="px-2 py-1 bg-green-500/10 text-green-400 text-xs rounded-full">✓ Location</span>
                    )}
                    {selectedCandidate.quality_details.details.hasCertifications && (
                      <span className="px-2 py-1 bg-green-500/10 text-green-400 text-xs rounded-full">✓ Certifications</span>
                    )}
                    {selectedCandidate.quality_details.details.hasExperience && (
                      <span className="px-2 py-1 bg-green-500/10 text-green-400 text-xs rounded-full">✓ Experience</span>
                    )}
                    {selectedCandidate.quality_details.details.daysOld < 30 && (
                      <span className="px-2 py-1 bg-blue-500/10 text-blue-400 text-xs rounded-full">🕒 Recent ({selectedCandidate.quality_details.details.daysOld}d)</span>
                    )}
                  </div>
                </div>
              )}

              <div className="grid grid-cols-2 gap-6">
                <div>
                  <label className="block text-sm font-medium text-slate-400 mb-2">Email</label>
                  <p className="text-white">{selectedCandidate.email || 'N/A'}</p>
                </div>
                <div>
                  <label className="block text-sm font-medium text-slate-400 mb-2">Phone</label>
                  <p className="text-white">{selectedCandidate.phone_mobile || 'N/A'}</p>
                </div>
                <div>
                  <label className="block text-sm font-medium text-slate-400 mb-2">Location</label>
                  <p className="text-white">{selectedCandidate.city}, {selectedCandidate.state}</p>
                </div>
                <div>
                  <label className="block text-sm font-medium text-slate-400 mb-2">Experience</label>
                  <p className="text-white">{selectedCandidate.years_experience} years</p>
                </div>
              </div>

              {selectedCandidate.specializations && (
                <div>
                  <label className="block text-sm font-medium text-slate-400 mb-2">Specializations</label>
                  <div className="flex flex-wrap gap-2">
                    {selectedCandidate.specializations.split(';').map((spec, i) => (
                      <span key={i} className="px-3 py-1 bg-blue-500/10 text-blue-400 text-sm rounded-full border border-blue-500/20">
                        {spec.trim()}
                      </span>
                    ))}
                  </div>
                </div>
              )}

              {selectedCandidate.profile_url && (
                <div>
                  <a
                    href={selectedCandidate.profile_url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-2 px-4 py-2 bg-blue-500 text-white rounded-lg hover:bg-blue-600 transition-colors"
                  >
                    View Full Profile
                  </a>
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
