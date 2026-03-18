import { useState, useEffect } from "react";
import { Link } from "react-router";
import { 
  ArrowLeft, Search, Filter, Clock, UserCheck, Phone, Video, 
  FileCheck, TrendingUp, Mail, MapPin, 
  Star, Award, MessageSquare, Eye, Users, ChevronDown
} from "lucide-react";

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
  is_cna: boolean;
  cpr_certified: boolean;
  quality_score: number;
  quality_rating: string;
  created_at: string;
  updated_at: string;
  last_contacted_at: string;
}

interface Pipeline {
  new: Candidate[];
  contacted: Candidate[];
  screening: Candidate[];
  phone_interview: Candidate[];
  in_person_interview: Candidate[];
  background_check: Candidate[];
  offer: Candidate[];
  hired: Candidate[];
  rejected: Candidate[];
  withdrawn: Candidate[];
}

interface StatusCounts {
  [key: string]: number;
}

const STAGES = [
  { id: 'new', label: 'New Leads', icon: Clock, gradient: 'from-blue-500 to-indigo-600', bg: 'from-blue-50 to-indigo-100', border: 'border-blue-300' },
  { id: 'contacted', label: 'Contacted', icon: Phone, gradient: 'from-indigo-500 to-purple-600', bg: 'from-indigo-50 to-purple-100', border: 'border-indigo-300' },
  { id: 'screening', label: 'Screening', icon: FileCheck, gradient: 'from-purple-500 to-pink-600', bg: 'from-purple-50 to-pink-100', border: 'border-purple-300' },
  { id: 'phone_interview', label: 'Phone Screen', icon: Phone, gradient: 'from-pink-500 to-rose-600', bg: 'from-pink-50 to-rose-100', border: 'border-pink-300' },
  { id: 'in_person_interview', label: 'Interview', icon: Video, gradient: 'from-orange-500 to-amber-600', bg: 'from-orange-50 to-amber-100', border: 'border-orange-300' },
  { id: 'background_check', label: 'Background', icon: UserCheck, gradient: 'from-amber-500 to-yellow-600', bg: 'from-amber-50 to-yellow-100', border: 'border-amber-300' },
  { id: 'offer', label: 'Offer', icon: TrendingUp, gradient: 'from-lime-500 to-green-600', bg: 'from-lime-50 to-green-100', border: 'border-lime-300' },
  { id: 'hired', label: 'Hired', icon: Award, gradient: 'from-emerald-500 to-teal-600', bg: 'from-emerald-50 to-teal-100', border: 'border-emerald-300' },
];

export default function Pipeline() {
  const [pipeline, setPipeline] = useState<Pipeline>({
    new: [], contacted: [], screening: [], phone_interview: [],
    in_person_interview: [], background_check: [], offer: [],
    hired: [], rejected: [], withdrawn: []
  });
  const [statusCounts, setStatusCounts] = useState<StatusCounts>({});
  const [loading, setLoading] = useState(true);
  const [draggedCandidate, setDraggedCandidate] = useState<{ candidate: Candidate; fromStage: string } | null>(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [sourceFilter, setSourceFilter] = useState('');
  const [qualityFilter, setQualityFilter] = useState('');
  const [showFilters, setShowFilters] = useState(false);
  const [selectedCandidate, setSelectedCandidate] = useState<Candidate | null>(null);
  const [noteText, setNoteText] = useState('');

  useEffect(() => {
    loadPipeline();
  }, [sourceFilter, qualityFilter]);

  const loadPipeline = async () => {
    try {
      setLoading(true);
      const params = new URLSearchParams();
      if (sourceFilter) params.append('source', sourceFilter);
      if (qualityFilter) params.append('quality_rating', qualityFilter);

      const response = await fetch(`/api/scraped-candidates?${params}`);
      const data = await response.json();
      
      const grouped: Pipeline = {
        new: [], contacted: [], screening: [], phone_interview: [],
        in_person_interview: [], background_check: [], offer: [],
        hired: [], rejected: [], withdrawn: []
      };

      const counts: StatusCounts = {};
      
      (data.candidates || []).forEach((candidate: any) => {
        // Map scraped_candidates to the Candidate interface
        const mappedCandidate: Candidate = {
          id: candidate.id,
          candidate_id: candidate.candidate_id || String(candidate.id),
          source_platform: candidate.source || candidate.source_platform || 'scraped',
          first_name: candidate.first_name || '',
          last_name: candidate.last_name || '',
          full_name: candidate.full_name || `${candidate.first_name || ''} ${candidate.last_name || ''}`.trim(),
          email: candidate.email || '',
          phone_mobile: candidate.phone || '',
          city: candidate.city || '',
          state: candidate.state || '',
          ats_status: candidate.ats_status || candidate.status || 'new',
          years_experience: candidate.years_experience || candidate.experience_years || 0,
          is_cna: candidate.is_cna || false,
          cpr_certified: candidate.cpr_certified || false,
          quality_score: candidate.quality_score || 0,
          quality_rating: candidate.quality_rating || '',
          created_at: candidate.created_at || '',
          updated_at: candidate.updated_at || '',
          last_contacted_at: candidate.last_contacted_at || ''
        };
        
        const status = (mappedCandidate.ats_status || 'new').toLowerCase().replace(/ /g, '_');
        if (grouped[status as keyof Pipeline]) {
          grouped[status as keyof Pipeline].push(mappedCandidate);
          counts[status] = (counts[status] || 0) + 1;
        }
      });

      setPipeline(grouped);
      setStatusCounts(counts);
    } catch (error) {
      console.error("Error loading pipeline:", error);
    } finally {
      setLoading(false);
    }
  };

  const handleDragStart = (candidate: Candidate, fromStage: string) => {
    setDraggedCandidate({ candidate, fromStage });
  };

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
  };

  const handleDrop = async (toStage: string) => {
    if (!draggedCandidate) return;

    const statusMap: { [key: string]: string } = {
      new: 'New',
      contacted: 'Contacted',
      screening: 'Screening',
      phone_interview: 'Phone Interview',
      in_person_interview: 'In-Person Interview',
      background_check: 'Background Check',
      offer: 'Offer',
      hired: 'Hired',
      rejected: 'Rejected',
      withdrawn: 'Withdrawn'
    };

    try {
      await fetch(`/api/scraped-candidates/${draggedCandidate.candidate.id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ats_status: statusMap[toStage] })
      });

      await loadPipeline();
    } catch (error) {
      console.error("Error updating status:", error);
    }

    setDraggedCandidate(null);
  };

  const handleAddNote = async () => {
    if (!selectedCandidate || !noteText.trim()) return;

    try {
      await fetch(`/api/scraped-candidates/${selectedCandidate.id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ 
          internal_notes: noteText,
          last_contacted_at: new Date().toISOString()
        })
      });

      setNoteText('');
      setSelectedCandidate(null);
      await loadPipeline();
    } catch (error) {
      console.error("Error adding note:", error);
    }
  };

  const getFilteredCandidates = (candidates: Candidate[]) => {
    if (!searchTerm) return candidates;
    
    const term = searchTerm.toLowerCase();
    return candidates.filter(c => 
      c.full_name?.toLowerCase().includes(term) ||
      c.first_name?.toLowerCase().includes(term) ||
      c.last_name?.toLowerCase().includes(term) ||
      c.email?.toLowerCase().includes(term) ||
      c.phone_mobile?.includes(term)
    );
  };

  const getQualityColor = (rating: string) => {
    const colors: { [key: string]: string } = {
      'excellent': 'text-emerald-600',
      'good': 'text-green-600',
      'fair': 'text-amber-600',
      'poor': 'text-red-600'
    };
    return colors[rating] || 'text-gray-400';
  };

  const getTotalActive = () => {
    return Object.entries(statusCounts)
      .filter(([key]) => !['hired', 'rejected', 'withdrawn'].includes(key))
      .reduce((sum, [_, count]) => sum + count, 0);
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-indigo-50 via-purple-50 to-pink-50 flex items-center justify-center">
        <div className="text-center">
          <div className="w-16 h-16 border-4 border-purple-500 border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
          <p className="text-gray-600 font-semibold">Loading pipeline...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-indigo-50 via-purple-50 to-pink-50">
      {/* Header */}
      <header className="bg-white/90 backdrop-blur-sm shadow-lg border-b-2 border-purple-200 sticky top-0 z-20">
        <div className="max-w-[2000px] mx-auto px-6 py-4">
          <div className="flex items-center justify-between gap-4">
            <div className="flex items-center gap-4">
              <Link 
                to="/admin" 
                className="w-12 h-12 rounded-xl bg-gradient-to-br from-purple-100 to-indigo-100 hover:from-purple-200 hover:to-indigo-200 flex items-center justify-center transition-all border-2 border-purple-300 shadow-md hover:scale-105"
              >
                <ArrowLeft className="w-5 h-5 text-purple-600" />
              </Link>
              <div>
                <h1 className="text-2xl font-bold text-gray-900">Candidate Pipeline</h1>
                <p className="text-sm text-purple-600 font-semibold">Drag candidates between stages to update their status</p>
              </div>
            </div>

            <div className="flex items-center gap-3">
              {/* Stats */}
              <div className="flex items-center gap-4 px-5 py-2.5 bg-gradient-to-r from-indigo-50 to-purple-100 rounded-xl border-2 border-indigo-200 shadow-md">
                <div className="flex items-center gap-2">
                  <Users className="w-4 h-4 text-indigo-600" />
                  <span className="text-sm text-gray-600 font-medium">Active:</span>
                  <span className="text-sm font-bold text-gray-900">{getTotalActive()}</span>
                </div>
                <div className="w-px h-4 bg-indigo-200"></div>
                <div className="flex items-center gap-2">
                  <Award className="w-4 h-4 text-emerald-600" />
                  <span className="text-sm text-gray-600 font-medium">Hired:</span>
                  <span className="text-sm font-bold text-gray-900">{statusCounts.hired || 0}</span>
                </div>
              </div>

              {/* Search */}
              <div className="relative">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-purple-500" />
                <input
                  type="text"
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  placeholder="Search candidates..."
                  className="pl-10 pr-4 py-2.5 bg-white border-2 border-purple-200 rounded-xl text-gray-900 placeholder-gray-400 focus:outline-none focus:ring-4 focus:ring-purple-100 focus:border-purple-400 w-64 font-medium"
                />
              </div>

              {/* Filters */}
              <button
                onClick={() => setShowFilters(!showFilters)}
                className="px-5 py-2.5 bg-gradient-to-r from-purple-100 to-indigo-100 hover:from-purple-200 hover:to-indigo-200 border-2 border-purple-200 rounded-xl text-gray-700 transition-all flex items-center gap-2 font-bold shadow-md"
              >
                <Filter className="w-4 h-4" />
                Filters
                <ChevronDown className={`w-4 h-4 transition-transform ${showFilters ? 'rotate-180' : ''}`} />
              </button>
            </div>
          </div>

          {/* Filter Panel */}
          {showFilters && (
            <div className="mt-4 p-5 bg-gradient-to-r from-purple-50 to-indigo-50 rounded-xl border-2 border-purple-200">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-bold text-gray-700 mb-2">Source</label>
                  <select
                    value={sourceFilter}
                    onChange={(e) => setSourceFilter(e.target.value)}
                    className="w-full bg-white border-2 border-purple-200 rounded-xl px-4 py-2.5 text-gray-900 focus:outline-none focus:ring-4 focus:ring-purple-100 focus:border-purple-400 font-medium"
                  >
                    <option value="">All Sources</option>
                    <option value="MyCNAJobs">MyCNAJobs</option>
                    <option value="Indeed">Indeed</option>
                    <option value="LinkedIn">LinkedIn</option>
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-bold text-gray-700 mb-2">Quality</label>
                  <select
                    value={qualityFilter}
                    onChange={(e) => setQualityFilter(e.target.value)}
                    className="w-full bg-white border-2 border-purple-200 rounded-xl px-4 py-2.5 text-gray-900 focus:outline-none focus:ring-4 focus:ring-purple-100 focus:border-purple-400 font-medium"
                  >
                    <option value="">All Quality Levels</option>
                    <option value="excellent">Excellent (80+)</option>
                    <option value="good">Good (60-79)</option>
                    <option value="fair">Fair (40-59)</option>
                    <option value="poor">Needs Work (&lt;40)</option>
                  </select>
                </div>
              </div>
            </div>
          )}
        </div>
      </header>

      {/* Pipeline Board */}
      <main className="max-w-[2000px] mx-auto px-6 py-6">
        <div className="flex gap-4 overflow-x-auto pb-4">
          {STAGES.map((stage) => {
            const Icon = stage.icon;
            const allCandidates = pipeline[stage.id as keyof Pipeline] || [];
            const candidates = getFilteredCandidates(allCandidates);
            const count = statusCounts[stage.id] || 0;
            
            return (
              <div
                key={stage.id}
                className="flex-shrink-0 w-80"
                onDragOver={handleDragOver}
                onDrop={() => handleDrop(stage.id)}
              >
                {/* Stage Header */}
                <div className={`bg-gradient-to-r ${stage.gradient} rounded-t-2xl p-4 text-white shadow-lg`}>
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <Icon className="w-5 h-5" />
                      <h2 className="font-bold text-sm">{stage.label}</h2>
                    </div>
                    <span className="bg-white/30 backdrop-blur-sm px-3 py-1 rounded-xl text-sm font-bold">
                      {count}
                    </span>
                  </div>
                </div>

                {/* Candidates */}
                <div className={`bg-gradient-to-b ${stage.bg} rounded-b-2xl border-2 border-t-0 ${stage.border} p-3 min-h-[600px] space-y-3`}>
                  {candidates.length === 0 ? (
                    <div className="text-center py-12">
                      <div className="w-16 h-16 bg-white/60 rounded-2xl flex items-center justify-center mx-auto mb-3 shadow-md">
                        <Icon className="w-8 h-8 text-gray-400" />
                      </div>
                      <p className="text-sm text-gray-500 font-semibold">
                        {searchTerm ? 'No matches' : 'No candidates'}
                      </p>
                    </div>
                  ) : (
                    candidates.map((candidate) => (
                      <div
                        key={candidate.id}
                        draggable
                        onDragStart={() => handleDragStart(candidate, stage.id)}
                        className="bg-white rounded-xl p-4 shadow-lg border-2 border-gray-100 hover:border-purple-300 hover:shadow-xl hover:scale-[1.02] transition-all cursor-move group"
                      >
                        <div className="mb-3">
                          <div className="flex items-start justify-between mb-2">
                            <h3 className="font-bold text-gray-900 text-sm group-hover:text-purple-600 transition-colors leading-tight">
                              {candidate.full_name || `${candidate.first_name} ${candidate.last_name}`}
                            </h3>
                            {candidate.quality_score > 0 && (
                              <Star className={`w-4 h-4 flex-shrink-0 ${getQualityColor(candidate.quality_rating)} fill-current`} />
                            )}
                          </div>
                          
                          {candidate.email && (
                            <div className="flex items-center gap-1.5 text-xs text-gray-600 mb-1">
                              <Mail className="w-3 h-3 text-purple-400 flex-shrink-0" />
                              <span className="truncate font-medium">{candidate.email}</span>
                            </div>
                          )}
                          
                          {candidate.phone_mobile && (
                            <div className="flex items-center gap-1.5 text-xs text-gray-600 mb-1">
                              <Phone className="w-3 h-3 text-purple-400 flex-shrink-0" />
                              <span className="font-medium">{candidate.phone_mobile}</span>
                            </div>
                          )}
                          
                          {(candidate.city || candidate.state) && (
                            <div className="flex items-center gap-1.5 text-xs text-gray-600">
                              <MapPin className="w-3 h-3 text-purple-400 flex-shrink-0" />
                              <span className="font-medium">{candidate.city}, {candidate.state}</span>
                            </div>
                          )}
                        </div>

                        <div className="flex flex-wrap gap-1.5 mb-3">
                          {candidate.is_cna && (
                            <span className="px-2 py-0.5 bg-gradient-to-r from-emerald-100 to-green-100 text-emerald-700 text-xs rounded-lg border border-emerald-200 font-bold">
                              CNA
                            </span>
                          )}
                          {candidate.cpr_certified && (
                            <span className="px-2 py-0.5 bg-gradient-to-r from-blue-100 to-cyan-100 text-blue-700 text-xs rounded-lg border border-blue-200 font-bold">
                              CPR
                            </span>
                          )}
                          {candidate.years_experience > 0 && (
                            <span className="px-2 py-0.5 bg-gradient-to-r from-purple-100 to-pink-100 text-purple-700 text-xs rounded-lg border border-purple-200 font-bold">
                              {candidate.years_experience}y exp
                            </span>
                          )}
                        </div>

                        <div className="flex items-center justify-between text-xs">
                          <span className="text-gray-500 font-medium">
                            {new Date(candidate.created_at).toLocaleDateString()}
                          </span>
                          <div className="flex gap-1.5">
                            <button
                              onClick={() => setSelectedCandidate(candidate)}
                              className="p-1.5 bg-gradient-to-r from-blue-100 to-indigo-100 hover:from-blue-200 hover:to-indigo-200 text-blue-600 rounded-lg transition-colors border border-blue-200"
                              title="Add note"
                            >
                              <MessageSquare className="w-3.5 h-3.5" />
                            </button>
                            <Link
                              to={`/admin/candidates/${candidate.id}`}
                              className="p-1.5 bg-gradient-to-r from-purple-100 to-pink-100 hover:from-purple-200 hover:to-pink-200 text-purple-600 rounded-lg transition-colors border border-purple-200"
                              title="View details"
                            >
                              <Eye className="w-3.5 h-3.5" />
                            </Link>
                          </div>
                        </div>
                      </div>
                    ))
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </main>

      {/* Note Modal */}
      {selectedCandidate && (
        <div 
          className="fixed inset-0 bg-black/40 backdrop-blur-sm flex items-center justify-center p-6 z-50"
          onClick={() => setSelectedCandidate(null)}
        >
          <div 
            className="bg-white border-2 border-purple-200 rounded-2xl p-6 max-w-md w-full shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <h3 className="text-xl font-bold text-gray-900 mb-4">
              Add Note - {selectedCandidate.full_name}
            </h3>
            
            <textarea
              value={noteText}
              onChange={(e) => setNoteText(e.target.value)}
              placeholder="Enter your note here..."
              className="w-full h-32 bg-gradient-to-br from-purple-50 to-indigo-50 border-2 border-purple-200 rounded-xl px-4 py-3 text-gray-900 placeholder-gray-400 focus:outline-none focus:ring-4 focus:ring-purple-100 focus:border-purple-400 resize-none mb-4 font-medium"
              autoFocus
            />

            <div className="flex gap-3">
              <button
                onClick={handleAddNote}
                disabled={!noteText.trim()}
                className="flex-1 px-4 py-2.5 bg-gradient-to-r from-purple-500 to-indigo-600 hover:from-purple-600 hover:to-indigo-700 disabled:from-purple-300 disabled:to-indigo-400 disabled:cursor-not-allowed text-white rounded-xl font-bold transition-all shadow-lg"
              >
                Save Note
              </button>
              <button
                onClick={() => {
                  setSelectedCandidate(null);
                  setNoteText('');
                }}
                className="px-4 py-2.5 bg-gradient-to-r from-gray-100 to-slate-100 hover:from-gray-200 hover:to-slate-200 text-gray-700 rounded-xl font-bold transition-all border-2 border-gray-200"
              >
                Cancel
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
