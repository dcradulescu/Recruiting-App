import { useState, useEffect } from "react";
import { 
  Users, Phone, Calendar, CheckCircle, XCircle, Clock, Star, 
  Filter, Search, MoreVertical, Mail, MessageSquare,
  TrendingUp, ArrowRight, GripVertical, Eye,
  AlertCircle, Briefcase, RefreshCw, ArrowLeft
} from "lucide-react";
import { useNavigate, Link } from "react-router";
import Tooltip from "../components/Tooltip";

interface Candidate {
  id: number;
  first_name: string;
  last_name: string;
  email: string;
  phone_mobile: string;
  ats_status: string;
  quality_score: number;
  created_at: string;
  last_contacted_at: string;
  position_applied: string;
}

interface FunnelStage {
  id: string;
  name: string;
  color: string;
  bgColor: string;
  borderColor: string;
  iconBg: string;
  icon: React.ReactNode;
  description: string;
  candidates: Candidate[];
  count: number;
}

export default function RecruiterFunnelView() {
  const navigate = useNavigate();
  const [stages, setStages] = useState<FunnelStage[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedStage, setSelectedStage] = useState<string | null>(null);
  const [draggedCandidate, setDraggedCandidate] = useState<Candidate | null>(null);
  const [dragOverStage, setDragOverStage] = useState<string | null>(null);
  const [showFilters, setShowFilters] = useState(false);
  const [actionMenuOpen, setActionMenuOpen] = useState<number | null>(null);

  const stageDefinitions = [
    { 
      id: "new", 
      name: "New Applicants", 
      color: "text-blue-700", 
      bgColor: "from-blue-50 to-indigo-50", 
      borderColor: "border-blue-200",
      iconBg: "from-blue-500 to-indigo-600",
      icon: <Users className="w-4 h-4" />,
      description: "Fresh applications awaiting initial review"
    },
    { 
      id: "contacted", 
      name: "Contacted", 
      color: "text-amber-700", 
      bgColor: "from-amber-50 to-yellow-50", 
      borderColor: "border-amber-200",
      iconBg: "from-amber-500 to-yellow-600",
      icon: <Phone className="w-4 h-4" />,
      description: "Initial outreach made, awaiting response"
    },
    { 
      id: "phone_screen", 
      name: "Phone Screen", 
      color: "text-orange-700", 
      bgColor: "from-orange-50 to-amber-50", 
      borderColor: "border-orange-200",
      iconBg: "from-orange-500 to-amber-600",
      icon: <Phone className="w-4 h-4" />,
      description: "Scheduled or completed phone screening"
    },
    { 
      id: "interview_scheduled", 
      name: "Interview Scheduled", 
      color: "text-purple-700", 
      bgColor: "from-purple-50 to-violet-50", 
      borderColor: "border-purple-200",
      iconBg: "from-purple-500 to-violet-600",
      icon: <Calendar className="w-4 h-4" />,
      description: "In-person or video interview confirmed"
    },
    { 
      id: "interview_completed", 
      name: "Interview Done", 
      color: "text-indigo-700", 
      bgColor: "from-indigo-50 to-blue-50", 
      borderColor: "border-indigo-200",
      iconBg: "from-indigo-500 to-blue-600",
      icon: <CheckCircle className="w-4 h-4" />,
      description: "Interview completed, pending decision"
    },
    { 
      id: "offer_extended", 
      name: "Offer Extended", 
      color: "text-teal-700", 
      bgColor: "from-teal-50 to-cyan-50", 
      borderColor: "border-teal-200",
      iconBg: "from-teal-500 to-cyan-600",
      icon: <Briefcase className="w-4 h-4" />,
      description: "Job offer sent, awaiting acceptance"
    },
    { 
      id: "hired", 
      name: "Hired", 
      color: "text-emerald-700", 
      bgColor: "from-emerald-50 to-green-50", 
      borderColor: "border-emerald-200",
      iconBg: "from-emerald-500 to-green-600",
      icon: <CheckCircle className="w-4 h-4" />,
      description: "Successfully onboarded"
    },
    { 
      id: "rejected", 
      name: "Not Proceeding", 
      color: "text-rose-700", 
      bgColor: "from-rose-50 to-red-50", 
      borderColor: "border-rose-200",
      iconBg: "from-rose-500 to-red-600",
      icon: <XCircle className="w-4 h-4" />,
      description: "Declined or did not qualify"
    }
  ];

  useEffect(() => {
    loadCandidates();
  }, []);

  const loadCandidates = async () => {
    setLoading(true);
    try {
      const response = await fetch('/api/candidates?limit=500');
      const data = await response.json();
      
      const candidatesByStage = stageDefinitions.map(stage => ({
        ...stage,
        candidates: (data.candidates || []).filter(
          (c: Candidate) => (c.ats_status || 'new') === stage.id
        ),
        count: (data.candidates || []).filter(
          (c: Candidate) => (c.ats_status || 'new') === stage.id
        ).length
      }));
      
      setStages(candidatesByStage);
    } catch (error) {
      console.error("Error loading candidates:", error);
      setStages(stageDefinitions.map(s => ({ ...s, candidates: [], count: 0 })));
    } finally {
      setLoading(false);
    }
  };

  const handleDragStart = (candidate: Candidate, e: React.DragEvent) => {
    setDraggedCandidate(candidate);
    e.dataTransfer.effectAllowed = 'move';
  };

  const handleDragOver = (stageId: string, e: React.DragEvent) => {
    e.preventDefault();
    e.dataTransfer.dropEffect = 'move';
    setDragOverStage(stageId);
  };

  const handleDragLeave = () => {
    setDragOverStage(null);
  };

  const handleDrop = async (targetStageId: string, e: React.DragEvent) => {
    e.preventDefault();
    setDragOverStage(null);
    
    if (!draggedCandidate || draggedCandidate.ats_status === targetStageId) {
      setDraggedCandidate(null);
      return;
    }

    setStages(prev => prev.map(stage => {
      if (stage.id === draggedCandidate.ats_status) {
        return {
          ...stage,
          candidates: stage.candidates.filter(c => c.id !== draggedCandidate.id),
          count: stage.count - 1
        };
      }
      if (stage.id === targetStageId) {
        const updatedCandidate = { ...draggedCandidate, ats_status: targetStageId };
        return {
          ...stage,
          candidates: [...stage.candidates, updatedCandidate],
          count: stage.count + 1
        };
      }
      return stage;
    }));

    try {
      await fetch(`/api/candidates/${draggedCandidate.id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ats_status: targetStageId })
      });
    } catch (error) {
      console.error("Error updating candidate status:", error);
      loadCandidates();
    }

    setDraggedCandidate(null);
  };

  const getTimeAgo = (dateString: string) => {
    if (!dateString) return 'N/A';
    const date = new Date(dateString);
    const now = new Date();
    const diffMs = now.getTime() - date.getTime();
    const diffDays = Math.floor(diffMs / (1000 * 60 * 60 * 24));
    
    if (diffDays === 0) return 'Today';
    if (diffDays === 1) return 'Yesterday';
    if (diffDays < 7) return `${diffDays}d ago`;
    if (diffDays < 30) return `${Math.floor(diffDays / 7)}w ago`;
    return `${Math.floor(diffDays / 30)}mo ago`;
  };

  const filteredStages = stages.map(stage => ({
    ...stage,
    candidates: stage.candidates.filter(c => {
      const matchesSearch = searchTerm === "" || 
        `${c.first_name} ${c.last_name}`.toLowerCase().includes(searchTerm.toLowerCase()) ||
        c.email?.toLowerCase().includes(searchTerm.toLowerCase());
      const matchesStage = !selectedStage || stage.id === selectedStage;
      return matchesSearch && matchesStage;
    })
  }));

  const totalCandidates = stages.reduce((sum, s) => sum + s.count, 0);
  const conversionRate = stages.find(s => s.id === 'hired')?.count || 0;

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-indigo-50 via-purple-50 to-violet-50 flex items-center justify-center">
        <div className="text-center">
          <div className="w-16 h-16 border-4 border-indigo-500 border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
          <p className="text-gray-600 font-semibold">Loading pipeline...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-indigo-50 via-purple-50 to-violet-50">
      {/* Header */}
      <header className="bg-white/90 backdrop-blur-sm shadow-lg border-b-2 border-indigo-200 sticky top-0 z-20">
        <div className="max-w-full mx-auto px-6 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-4">
              <Link 
                to="/portal/recruiter" 
                className="w-12 h-12 rounded-xl bg-gradient-to-br from-indigo-100 to-purple-100 hover:from-indigo-200 hover:to-purple-200 flex items-center justify-center transition-all border-2 border-indigo-300 shadow-md hover:scale-105"
              >
                <ArrowLeft className="w-5 h-5 text-indigo-600" />
              </Link>
              <div className="w-14 h-14 bg-gradient-to-br from-indigo-500 to-purple-600 rounded-xl flex items-center justify-center text-white shadow-lg">
                <TrendingUp className="w-7 h-7" />
              </div>
              <div>
                <h1 className="text-2xl font-bold text-gray-900 flex items-center gap-2">
                  Recruiting Pipeline
                  <Tooltip title="Pipeline View" content="Visual overview of all candidates organized by hiring stage. Drag and drop candidates between stages to update their status instantly." />
                </h1>
                <p className="text-sm text-indigo-600 font-semibold">
                  {totalCandidates} total candidates • {conversionRate} hired
                </p>
              </div>
            </div>

            <div className="flex items-center gap-3">
              <div className="relative">
                <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
                <input
                  type="text"
                  placeholder="Search candidates..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="pl-12 pr-4 py-3 border-2 border-indigo-200 rounded-xl text-sm focus:ring-2 focus:ring-indigo-500/50 focus:border-indigo-300 w-64 bg-gradient-to-r from-indigo-50/50 to-purple-50/50 font-medium"
                />
              </div>

              <button
                onClick={() => setShowFilters(!showFilters)}
                className={`px-5 py-3 rounded-xl border-2 transition-all flex items-center gap-2 font-bold ${
                  showFilters 
                    ? 'bg-gradient-to-r from-indigo-500 to-purple-600 text-white border-indigo-500 shadow-lg' 
                    : 'bg-white text-gray-700 border-gray-200 hover:border-indigo-300 hover:shadow-md'
                }`}
              >
                <Filter className="w-4 h-4" />
                Filters
              </button>

              <button
                onClick={loadCandidates}
                className="p-3 rounded-xl border-2 border-gray-200 hover:border-indigo-300 hover:bg-indigo-50 transition-all bg-white shadow-md hover:shadow-lg"
                title="Refresh data"
              >
                <RefreshCw className="w-5 h-5 text-indigo-600" />
              </button>
            </div>
          </div>

          {showFilters && (
            <div className="mt-4 flex flex-wrap gap-2">
              <button
                onClick={() => setSelectedStage(null)}
                className={`px-4 py-2 rounded-xl text-sm font-bold transition-all ${
                  !selectedStage 
                    ? 'bg-gradient-to-r from-indigo-500 to-purple-600 text-white shadow-lg' 
                    : 'bg-white text-gray-700 border-2 border-gray-200 hover:border-indigo-300'
                }`}
              >
                All Stages
              </button>
              {stageDefinitions.map(stage => (
                <button
                  key={stage.id}
                  onClick={() => setSelectedStage(selectedStage === stage.id ? null : stage.id)}
                  className={`px-4 py-2 rounded-xl text-sm font-bold transition-all flex items-center gap-2 ${
                    selectedStage === stage.id 
                      ? `bg-gradient-to-r ${stage.bgColor} ${stage.color} border-2 ${stage.borderColor} shadow-lg` 
                      : 'bg-white text-gray-700 border-2 border-gray-200 hover:border-indigo-300'
                  }`}
                >
                  {stage.icon}
                  {stage.name}
                  <span className="px-2 py-0.5 bg-white/60 rounded-lg text-xs font-black">
                    {stages.find(s => s.id === stage.id)?.count || 0}
                  </span>
                </button>
              ))}
            </div>
          )}
        </div>
      </header>

      {/* Funnel Stats Bar */}
      <div className="bg-white/80 backdrop-blur-sm border-b-2 border-indigo-100 px-6 py-4">
        <div className="flex items-center gap-2 overflow-x-auto">
          {stageDefinitions.slice(0, -1).map((stage, idx) => {
            const stageData = stages.find(s => s.id === stage.id);
            const nextStage = stages.find(s => s.id === stageDefinitions[idx + 1]?.id);
            const conversion = stageData && stageData.count > 0 && nextStage
              ? Math.round((nextStage.count / stageData.count) * 100)
              : 0;
            
            return (
              <div key={stage.id} className="flex items-center">
                <div className={`px-5 py-3 rounded-xl bg-gradient-to-r ${stage.bgColor} border-2 ${stage.borderColor} min-w-[130px] text-center shadow-md`}>
                  <div className={`text-xl font-black ${stage.color}`}>{stageData?.count || 0}</div>
                  <div className={`text-xs font-semibold ${stage.color} truncate`}>{stage.name}</div>
                </div>
                {idx < stageDefinitions.length - 2 && (
                  <div className="flex items-center px-2 text-gray-400">
                    <ArrowRight className="w-4 h-4" />
                    <span className="text-xs font-bold ml-1 bg-gray-100 px-2 py-1 rounded-lg">{conversion}%</span>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>

      {/* Pipeline Columns */}
      <div className="p-6 overflow-x-auto">
        <div className="flex gap-4 min-w-max">
          {filteredStages.filter(s => !selectedStage || s.id === selectedStage).map((stage) => (
            <div
              key={stage.id}
              className={`w-80 flex-shrink-0 rounded-2xl border-2 transition-all shadow-lg ${
                dragOverStage === stage.id 
                  ? `${stage.borderColor} bg-gradient-to-br ${stage.bgColor} scale-[1.02] shadow-2xl` 
                  : 'border-gray-200 bg-white'
              }`}
              onDragOver={(e) => handleDragOver(stage.id, e)}
              onDragLeave={handleDragLeave}
              onDrop={(e) => handleDrop(stage.id, e)}
            >
              {/* Column Header */}
              <div className={`p-4 rounded-t-2xl bg-gradient-to-r ${stage.bgColor} border-b-2 ${stage.borderColor}`}>
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <div className={`w-10 h-10 bg-gradient-to-br ${stage.iconBg} rounded-xl flex items-center justify-center text-white shadow-lg`}>
                      {stage.icon}
                    </div>
                    <div>
                      <h3 className={`font-bold ${stage.color}`}>{stage.name}</h3>
                    </div>
                    <Tooltip title={stage.name} content={stage.description} />
                  </div>
                  <span className={`px-3 py-1.5 rounded-xl text-sm font-black bg-white/60 ${stage.color} border-2 ${stage.borderColor}`}>
                    {stage.candidates.length}
                  </span>
                </div>
              </div>

              {/* Candidate Cards */}
              <div className="p-3 space-y-3 max-h-[calc(100vh-350px)] overflow-y-auto">
                {stage.candidates.map((candidate, idx) => {
                  const cardColors = [
                    'from-blue-50/50 to-indigo-50/50 border-blue-100',
                    'from-purple-50/50 to-violet-50/50 border-purple-100',
                    'from-emerald-50/50 to-teal-50/50 border-emerald-100',
                    'from-amber-50/50 to-orange-50/50 border-amber-100',
                  ];
                  return (
                    <div
                      key={candidate.id}
                      draggable
                      onDragStart={(e) => handleDragStart(candidate, e)}
                      className={`bg-gradient-to-br ${cardColors[idx % 4]} border-2 rounded-xl p-4 cursor-move hover:shadow-lg transition-all group ${
                        draggedCandidate?.id === candidate.id ? 'opacity-50 scale-95' : ''
                      }`}
                    >
                      <div className="flex items-start justify-between">
                        <div className="flex items-center gap-2">
                          <GripVertical className="w-4 h-4 text-gray-300 group-hover:text-gray-500 cursor-grab" />
                          <div>
                            <h4 className="font-bold text-gray-900 text-sm">
                              {candidate.first_name} {candidate.last_name}
                            </h4>
                            <p className="text-xs text-gray-500 truncate max-w-[180px]">
                              {candidate.email}
                            </p>
                          </div>
                        </div>
                        <div className="relative">
                          <button
                            onClick={(e) => {
                              e.stopPropagation();
                              setActionMenuOpen(actionMenuOpen === candidate.id ? null : candidate.id);
                            }}
                            className="p-1.5 hover:bg-white/60 rounded-lg opacity-0 group-hover:opacity-100 transition-all"
                          >
                            <MoreVertical className="w-4 h-4 text-gray-500" />
                          </button>
                          {actionMenuOpen === candidate.id && (
                            <div className="absolute right-0 top-full mt-1 bg-white border-2 border-gray-200 rounded-xl shadow-xl py-2 z-10 w-40">
                              <button
                                onClick={() => {
                                  navigate(`/admin/candidates/${candidate.id}`);
                                  setActionMenuOpen(null);
                                }}
                                className="w-full px-4 py-2 text-left text-sm hover:bg-indigo-50 flex items-center gap-2 font-medium"
                              >
                                <Eye className="w-4 h-4 text-indigo-500" /> View Profile
                              </button>
                              <button
                                onClick={() => setActionMenuOpen(null)}
                                className="w-full px-4 py-2 text-left text-sm hover:bg-blue-50 flex items-center gap-2 font-medium"
                              >
                                <Mail className="w-4 h-4 text-blue-500" /> Send Email
                              </button>
                              <button
                                onClick={() => setActionMenuOpen(null)}
                                className="w-full px-4 py-2 text-left text-sm hover:bg-purple-50 flex items-center gap-2 font-medium"
                              >
                                <MessageSquare className="w-4 h-4 text-purple-500" /> Send SMS
                              </button>
                              <button
                                onClick={() => setActionMenuOpen(null)}
                                className="w-full px-4 py-2 text-left text-sm hover:bg-amber-50 flex items-center gap-2 font-medium"
                              >
                                <Calendar className="w-4 h-4 text-amber-500" /> Schedule
                              </button>
                            </div>
                          )}
                        </div>
                      </div>

                      <div className="mt-3 flex items-center gap-2 flex-wrap">
                        {candidate.quality_score >= 70 && (
                          <span className="flex items-center gap-1 text-xs bg-gradient-to-r from-amber-100 to-yellow-100 text-amber-700 px-2.5 py-1 rounded-lg font-bold border border-amber-200">
                            <Star className="w-3 h-3 fill-amber-500 text-amber-500" />
                            {candidate.quality_score}
                          </span>
                        )}
                        {candidate.quality_score > 0 && candidate.quality_score < 70 && (
                          <span className="text-xs bg-gray-100 text-gray-600 px-2.5 py-1 rounded-lg font-bold border border-gray-200">
                            Score: {candidate.quality_score}
                          </span>
                        )}
                        {candidate.position_applied && (
                          <span className="text-xs bg-gradient-to-r from-blue-100 to-indigo-100 text-blue-700 px-2.5 py-1 rounded-lg truncate max-w-[100px] font-bold border border-blue-200">
                            {candidate.position_applied}
                          </span>
                        )}
                      </div>

                      <div className="mt-3 flex items-center justify-between text-xs text-gray-500">
                        <span className="flex items-center gap-1 bg-white/60 px-2 py-1 rounded-lg">
                          <Clock className="w-3 h-3" />
                          {getTimeAgo(candidate.created_at)}
                        </span>
                        {candidate.phone_mobile && (
                          <span className="flex items-center gap-1 bg-white/60 px-2 py-1 rounded-lg">
                            <Phone className="w-3 h-3" />
                            {candidate.phone_mobile.slice(-4)}
                          </span>
                        )}
                      </div>
                    </div>
                  );
                })}

                {stage.candidates.length === 0 && (
                  <div className="text-center py-10">
                    <div className="w-16 h-16 bg-gradient-to-br from-gray-100 to-slate-100 rounded-2xl flex items-center justify-center mx-auto mb-3 shadow-lg">
                      <Users className="w-8 h-8 text-gray-400" />
                    </div>
                    <p className="text-sm text-gray-500 font-medium">No candidates</p>
                    <p className="text-xs text-gray-400 mt-1">Drag candidates here</p>
                  </div>
                )}
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Help Tooltip */}
      <div className="fixed bottom-6 right-6 bg-white rounded-2xl shadow-xl border-2 border-indigo-200 p-5 max-w-xs">
        <div className="flex items-start gap-3">
          <div className="w-12 h-12 bg-gradient-to-br from-indigo-500 to-purple-600 rounded-xl flex items-center justify-center shadow-lg">
            <AlertCircle className="w-6 h-6 text-white" />
          </div>
          <div>
            <h4 className="font-bold text-gray-900 text-sm">Pipeline Tips</h4>
            <ul className="mt-2 text-xs text-gray-600 space-y-1.5 font-medium">
              <li className="flex items-center gap-1">• Drag cards between columns to update status</li>
              <li className="flex items-center gap-1">• Click the ⋮ menu for quick actions</li>
              <li className="flex items-center gap-1">• Use filters to focus on specific stages</li>
              <li className="flex items-center gap-1">• Conversion rates show in the stats bar</li>
            </ul>
          </div>
        </div>
      </div>
    </div>
  );
}
