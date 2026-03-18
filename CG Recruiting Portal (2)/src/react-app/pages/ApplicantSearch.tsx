import { useState, useEffect, useCallback } from "react";
import { Link, useNavigate, useSearchParams } from "react-router";
import {
  Search, Filter, Users, Phone, Mail, MapPin, Calendar,
  X, Download, RefreshCw, Eye,
  Briefcase, Award,
  SlidersHorizontal, ArrowUpDown, ArrowLeft
} from "lucide-react";
import Tooltip from "../components/Tooltip";

interface Candidate {
  id: number;
  candidate_id: string;
  first_name: string;
  last_name: string;
  full_name: string;
  email: string;
  phone_mobile: string;
  city: string;
  state: string;
  zip_code: string;
  ats_status: string;
  application_date: string;
  profile_checked_in_date: string;
  years_experience: number;
  is_cna: boolean;
  quality_score: number;
  source_platform: string;
  last_contacted_at: string;
  desired_hourly_rate: number;
  available_shifts: string;
  cpr_certified: boolean;
  first_aid_certified: boolean;
  created_at: string;
}

interface FilterState {
  search: string;
  dateFrom: string;
  dateTo: string;
  status: string;
  stage: string;
  city: string;
  state: string;
  skillLevel: string;
  minExperience: string;
  maxExperience: string;
  source: string;
  qualityScoreMin: string;
  hasCertifications: string;
}

const STAGES = [
  { id: "all", name: "All Stages", color: "bg-gray-100 text-gray-700" },
  { id: "new", name: "New", color: "bg-blue-100 text-blue-700" },
  { id: "contacted", name: "Contacted", color: "bg-purple-100 text-purple-700" },
  { id: "phone_screen", name: "Phone Screen", color: "bg-indigo-100 text-indigo-700" },
  { id: "interview_scheduled", name: "Interview Scheduled", color: "bg-yellow-100 text-yellow-700" },
  { id: "interview_completed", name: "Interview Completed", color: "bg-orange-100 text-orange-700" },
  { id: "offer_extended", name: "Offer Extended", color: "bg-pink-100 text-pink-700" },
  { id: "hired", name: "Hired", color: "bg-green-100 text-green-700" },
  { id: "rejected", name: "Rejected", color: "bg-red-100 text-red-700" },
  { id: "withdrawn", name: "Withdrawn", color: "bg-gray-100 text-gray-700" },
];

const STATUSES = [
  { id: "all", name: "All Statuses" },
  { id: "active", name: "Active" },
  { id: "pending", name: "Pending" },
  { id: "on_hold", name: "On Hold" },
  { id: "inactive", name: "Inactive" },
];

const SKILL_LEVELS = [
  { id: "all", name: "All Skill Levels" },
  { id: "cna", name: "CNA/HHA (Certified)" },
  { id: "companion", name: "Companion (Non-certified)" },
];

const SOURCES = [
  { id: "all", name: "All Sources" },
  { id: "myCNAjobs", name: "myCNAjobs" },
  { id: "Indeed", name: "Indeed" },
  { id: "Care.com", name: "Care.com" },
  { id: "ZipRecruiter", name: "ZipRecruiter" },
  { id: "Facebook", name: "Facebook" },
  { id: "Referral", name: "Referral" },
  { id: "Website", name: "Website" },
  { id: "Other", name: "Other" },
];

const SC_CITIES = [
  "All Cities",
  "Charleston",
  "Columbia",
  "North Charleston",
  "Mount Pleasant",
  "Rock Hill",
  "Greenville",
  "Summerville",
  "Sumter",
  "Goose Creek",
  "Hilton Head Island",
  "Florence",
  "Spartanburg",
  "Myrtle Beach",
  "Anderson",
  "Aiken",
];

export default function ApplicantSearch() {
  const navigate = useNavigate();
  const [searchParams, setSearchParams] = useSearchParams();
  
  const [candidates, setCandidates] = useState<Candidate[]>([]);
  const [loading, setLoading] = useState(true);
  const [totalCount, setTotalCount] = useState(0);
  const [page, setPage] = useState(1);
  const [pageSize] = useState(25);
  const [showFilters, setShowFilters] = useState(true);
  const [sortField, setSortField] = useState<string>("created_at");
  const [sortDirection, setSortDirection] = useState<"asc" | "desc">("desc");

  const [filters, setFilters] = useState<FilterState>({
    search: searchParams.get("search") || "",
    dateFrom: searchParams.get("dateFrom") || "",
    dateTo: searchParams.get("dateTo") || "",
    status: searchParams.get("status") || "all",
    stage: searchParams.get("stage") || "all",
    city: searchParams.get("city") || "All Cities",
    state: searchParams.get("state") || "SC",
    skillLevel: searchParams.get("skillLevel") || "all",
    minExperience: searchParams.get("minExperience") || "",
    maxExperience: searchParams.get("maxExperience") || "",
    source: searchParams.get("source") || "all",
    qualityScoreMin: searchParams.get("qualityScoreMin") || "",
    hasCertifications: searchParams.get("hasCertifications") || "all",
  });

  const loadCandidates = useCallback(async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams();
      params.set("page", page.toString());
      params.set("limit", pageSize.toString());
      params.set("sort", sortField);
      params.set("direction", sortDirection);

      if (filters.search) params.set("search", filters.search);
      if (filters.dateFrom) params.set("dateFrom", filters.dateFrom);
      if (filters.dateTo) params.set("dateTo", filters.dateTo);
      if (filters.status !== "all") params.set("status", filters.status);
      if (filters.stage !== "all") params.set("stage", filters.stage);
      if (filters.city !== "All Cities") params.set("city", filters.city);
      if (filters.state) params.set("state", filters.state);
      if (filters.skillLevel !== "all") params.set("skillLevel", filters.skillLevel);
      if (filters.minExperience) params.set("minExperience", filters.minExperience);
      if (filters.maxExperience) params.set("maxExperience", filters.maxExperience);
      if (filters.source !== "all") params.set("source", filters.source);
      if (filters.qualityScoreMin) params.set("qualityScoreMin", filters.qualityScoreMin);
      if (filters.hasCertifications !== "all") params.set("hasCertifications", filters.hasCertifications);

      const response = await fetch(`/api/candidates/search?${params.toString()}`);
      const data = await response.json();
      
      setCandidates(data.candidates || []);
      setTotalCount(data.total || 0);
    } catch (error) {
      console.error("Error loading candidates:", error);
      setCandidates([]);
    } finally {
      setLoading(false);
    }
  }, [page, pageSize, sortField, sortDirection, filters]);

  useEffect(() => {
    loadCandidates();
  }, [loadCandidates]);

  // Update URL params when filters change
  useEffect(() => {
    const params = new URLSearchParams();
    Object.entries(filters).forEach(([key, value]) => {
      if (value && value !== "all" && value !== "All Cities") {
        params.set(key, value);
      }
    });
    setSearchParams(params, { replace: true });
  }, [filters, setSearchParams]);

  const handleFilterChange = (key: keyof FilterState, value: string) => {
    setFilters(prev => ({ ...prev, [key]: value }));
    setPage(1);
  };

  const clearFilters = () => {
    setFilters({
      search: "",
      dateFrom: "",
      dateTo: "",
      status: "all",
      stage: "all",
      city: "All Cities",
      state: "SC",
      skillLevel: "all",
      minExperience: "",
      maxExperience: "",
      source: "all",
      qualityScoreMin: "",
      hasCertifications: "all",
    });
    setPage(1);
  };

  const handleSort = (field: string) => {
    if (sortField === field) {
      setSortDirection(prev => prev === "asc" ? "desc" : "asc");
    } else {
      setSortField(field);
      setSortDirection("desc");
    }
  };

  const getStageColor = (stage: string) => {
    const found = STAGES.find(s => s.id === stage);
    return found?.color || "bg-gray-100 text-gray-700";
  };

  const getStageName = (stage: string) => {
    const found = STAGES.find(s => s.id === stage);
    return found?.name || stage;
  };

  const formatDate = (dateStr: string) => {
    if (!dateStr) return "—";
    return new Date(dateStr).toLocaleDateString();
  };

  const formatPhone = (phone: string) => {
    if (!phone) return "—";
    const cleaned = phone.replace(/\D/g, "");
    if (cleaned.length === 10) {
      return `(${cleaned.slice(0, 3)}) ${cleaned.slice(3, 6)}-${cleaned.slice(6)}`;
    }
    return phone;
  };

  const activeFilterCount = Object.entries(filters).filter(([key, value]) => {
    if (key === "search") return false;
    if (key === "state" && value === "SC") return false;
    if (value === "all" || value === "All Cities" || value === "") return false;
    return true;
  }).length;

  const totalPages = Math.ceil(totalCount / pageSize);

  const exportResults = async () => {
    const params = new URLSearchParams();
    Object.entries(filters).forEach(([key, value]) => {
      if (value && value !== "all" && value !== "All Cities") {
        params.set(key, value);
      }
    });
    params.set("export", "csv");
    
    window.open(`/api/candidates/search?${params.toString()}`, "_blank");
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50 to-indigo-50">
      {/* Header */}
      <header className="bg-white/80 backdrop-blur-lg border-b border-gray-200 sticky top-0 z-20">
        <div className="max-w-7xl mx-auto px-6 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-4">
              <Link 
                to="/admin" 
                className="w-10 h-10 rounded-xl bg-gray-100 hover:bg-gray-200 flex items-center justify-center transition-colors"
              >
                <ArrowLeft className="w-5 h-5 text-gray-700" />
              </Link>
              <div>
                <h1 className="text-2xl font-bold text-gray-900 flex items-center gap-2">
                  <Users className="w-7 h-7 text-va-blue" />
                  Applicant Search
                  <Tooltip 
                    title="Applicant Search" 
                    content="Search and filter all applicants by name, status, stage, location, skill level, and more. Perfect for quick lookups when candidates call in." 
                  />
                </h1>
                <p className="text-sm text-gray-600">
                  {totalCount.toLocaleString()} applicant{totalCount !== 1 ? "s" : ""} found
                </p>
              </div>
            </div>
            
            <div className="flex items-center gap-3">
              <button
                onClick={loadCandidates}
                className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
                title="Refresh"
              >
                <RefreshCw className={`w-5 h-5 text-gray-600 ${loading ? "animate-spin" : ""}`} />
              </button>
              <button
                onClick={exportResults}
                className="flex items-center gap-2 px-4 py-2 bg-gray-100 hover:bg-gray-200 rounded-lg text-gray-700 font-medium transition-colors"
              >
                <Download className="w-4 h-4" />
                Export
              </button>
            </div>
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-6 py-6">
        {/* Quick Search Bar */}
        <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-4 mb-6">
          <div className="flex gap-4">
            <div className="flex-1 relative">
              <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
              <input
                type="text"
                placeholder="Quick search by name, email, or phone..."
                value={filters.search}
                onChange={(e) => handleFilterChange("search", e.target.value)}
                className="w-full pl-12 pr-4 py-3 border border-gray-200 rounded-xl text-lg focus:ring-2 focus:ring-va-blue focus:border-transparent"
                autoFocus
              />
              {filters.search && (
                <button
                  onClick={() => handleFilterChange("search", "")}
                  className="absolute right-4 top-1/2 -translate-y-1/2 p-1 hover:bg-gray-100 rounded-full"
                >
                  <X className="w-4 h-4 text-gray-400" />
                </button>
              )}
            </div>
            <button
              onClick={() => setShowFilters(!showFilters)}
              className={`flex items-center gap-2 px-4 py-3 rounded-xl font-medium transition-colors ${
                showFilters 
                  ? "bg-va-blue text-white" 
                  : "bg-gray-100 text-gray-700 hover:bg-gray-200"
              }`}
            >
              <SlidersHorizontal className="w-5 h-5" />
              Filters
              {activeFilterCount > 0 && (
                <span className={`w-5 h-5 rounded-full text-xs flex items-center justify-center ${
                  showFilters ? "bg-white text-va-blue" : "bg-va-blue text-white"
                }`}>
                  {activeFilterCount}
                </span>
              )}
            </button>
          </div>
        </div>

        {/* Advanced Filters Panel */}
        {showFilters && (
          <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6 mb-6">
            <div className="flex items-center justify-between mb-4">
              <h3 className="font-semibold text-gray-900 flex items-center gap-2">
                <Filter className="w-5 h-5 text-va-blue" />
                Advanced Filters
              </h3>
              {activeFilterCount > 0 && (
                <button
                  onClick={clearFilters}
                  className="text-sm text-va-blue hover:text-blue-700 font-medium flex items-center gap-1"
                >
                  <X className="w-4 h-4" />
                  Clear All Filters
                </button>
              )}
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
              {/* Date Range */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Application Date From
                </label>
                <input
                  type="date"
                  value={filters.dateFrom}
                  onChange={(e) => handleFilterChange("dateFrom", e.target.value)}
                  className="w-full px-3 py-2 border border-gray-200 rounded-lg focus:ring-2 focus:ring-va-blue"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Application Date To
                </label>
                <input
                  type="date"
                  value={filters.dateTo}
                  onChange={(e) => handleFilterChange("dateTo", e.target.value)}
                  className="w-full px-3 py-2 border border-gray-200 rounded-lg focus:ring-2 focus:ring-va-blue"
                />
              </div>

              {/* Stage */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Pipeline Stage
                </label>
                <select
                  value={filters.stage}
                  onChange={(e) => handleFilterChange("stage", e.target.value)}
                  className="w-full px-3 py-2 border border-gray-200 rounded-lg focus:ring-2 focus:ring-va-blue"
                >
                  {STAGES.map(stage => (
                    <option key={stage.id} value={stage.id}>{stage.name}</option>
                  ))}
                </select>
              </div>

              {/* Status */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Status
                </label>
                <select
                  value={filters.status}
                  onChange={(e) => handleFilterChange("status", e.target.value)}
                  className="w-full px-3 py-2 border border-gray-200 rounded-lg focus:ring-2 focus:ring-va-blue"
                >
                  {STATUSES.map(status => (
                    <option key={status.id} value={status.id}>{status.name}</option>
                  ))}
                </select>
              </div>

              {/* City */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  City
                </label>
                <select
                  value={filters.city}
                  onChange={(e) => handleFilterChange("city", e.target.value)}
                  className="w-full px-3 py-2 border border-gray-200 rounded-lg focus:ring-2 focus:ring-va-blue"
                >
                  {SC_CITIES.map(city => (
                    <option key={city} value={city}>{city}</option>
                  ))}
                </select>
              </div>

              {/* State */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  State
                </label>
                <input
                  type="text"
                  value={filters.state}
                  onChange={(e) => handleFilterChange("state", e.target.value.toUpperCase())}
                  maxLength={2}
                  placeholder="SC"
                  className="w-full px-3 py-2 border border-gray-200 rounded-lg focus:ring-2 focus:ring-va-blue uppercase"
                />
              </div>

              {/* Skill Level */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Skill Level
                </label>
                <select
                  value={filters.skillLevel}
                  onChange={(e) => handleFilterChange("skillLevel", e.target.value)}
                  className="w-full px-3 py-2 border border-gray-200 rounded-lg focus:ring-2 focus:ring-va-blue"
                >
                  {SKILL_LEVELS.map(level => (
                    <option key={level.id} value={level.id}>{level.name}</option>
                  ))}
                </select>
              </div>

              {/* Source */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Source
                </label>
                <select
                  value={filters.source}
                  onChange={(e) => handleFilterChange("source", e.target.value)}
                  className="w-full px-3 py-2 border border-gray-200 rounded-lg focus:ring-2 focus:ring-va-blue"
                >
                  {SOURCES.map(source => (
                    <option key={source.id} value={source.id}>{source.name}</option>
                  ))}
                </select>
              </div>

              {/* Experience Range */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Min Years Experience
                </label>
                <input
                  type="number"
                  min="0"
                  value={filters.minExperience}
                  onChange={(e) => handleFilterChange("minExperience", e.target.value)}
                  placeholder="0"
                  className="w-full px-3 py-2 border border-gray-200 rounded-lg focus:ring-2 focus:ring-va-blue"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Max Years Experience
                </label>
                <input
                  type="number"
                  min="0"
                  value={filters.maxExperience}
                  onChange={(e) => handleFilterChange("maxExperience", e.target.value)}
                  placeholder="Any"
                  className="w-full px-3 py-2 border border-gray-200 rounded-lg focus:ring-2 focus:ring-va-blue"
                />
              </div>

              {/* Quality Score */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Min Quality Score
                </label>
                <input
                  type="number"
                  min="0"
                  max="100"
                  value={filters.qualityScoreMin}
                  onChange={(e) => handleFilterChange("qualityScoreMin", e.target.value)}
                  placeholder="0"
                  className="w-full px-3 py-2 border border-gray-200 rounded-lg focus:ring-2 focus:ring-va-blue"
                />
              </div>

              {/* Certifications */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Certifications
                </label>
                <select
                  value={filters.hasCertifications}
                  onChange={(e) => handleFilterChange("hasCertifications", e.target.value)}
                  className="w-full px-3 py-2 border border-gray-200 rounded-lg focus:ring-2 focus:ring-va-blue"
                >
                  <option value="all">Any</option>
                  <option value="cpr">CPR Certified</option>
                  <option value="first_aid">First Aid Certified</option>
                  <option value="both">CPR & First Aid</option>
                </select>
              </div>
            </div>
          </div>
        )}

        {/* Results Table */}
        <div className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden">
          {loading ? (
            <div className="p-12 text-center">
              <div className="w-12 h-12 border-4 border-va-blue border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
              <p className="text-gray-600">Searching applicants...</p>
            </div>
          ) : candidates.length === 0 ? (
            <div className="p-12 text-center">
              <Users className="w-16 h-16 text-gray-300 mx-auto mb-4" />
              <h3 className="text-lg font-semibold text-gray-900 mb-2">No applicants found</h3>
              <p className="text-gray-600">Try adjusting your filters or search terms</p>
            </div>
          ) : (
            <>
              {/* Table */}
              <div className="overflow-x-auto">
                <table className="w-full">
                  <thead className="bg-gray-50 border-b border-gray-200">
                    <tr>
                      <th 
                        className="px-4 py-3 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider cursor-pointer hover:bg-gray-100"
                        onClick={() => handleSort("last_name")}
                      >
                        <div className="flex items-center gap-1">
                          Name
                          <ArrowUpDown className="w-3 h-3" />
                        </div>
                      </th>
                      <th className="px-4 py-3 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider">
                        Contact
                      </th>
                      <th className="px-4 py-3 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider">
                        Location
                      </th>
                      <th 
                        className="px-4 py-3 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider cursor-pointer hover:bg-gray-100"
                        onClick={() => handleSort("ats_status")}
                      >
                        <div className="flex items-center gap-1">
                          Stage
                          <ArrowUpDown className="w-3 h-3" />
                        </div>
                      </th>
                      <th className="px-4 py-3 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider">
                        Skill Level
                      </th>
                      <th 
                        className="px-4 py-3 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider cursor-pointer hover:bg-gray-100"
                        onClick={() => handleSort("years_experience")}
                      >
                        <div className="flex items-center gap-1">
                          Exp
                          <ArrowUpDown className="w-3 h-3" />
                        </div>
                      </th>
                      <th 
                        className="px-4 py-3 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider cursor-pointer hover:bg-gray-100"
                        onClick={() => handleSort("quality_score")}
                      >
                        <div className="flex items-center gap-1">
                          Score
                          <ArrowUpDown className="w-3 h-3" />
                        </div>
                      </th>
                      <th 
                        className="px-4 py-3 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider cursor-pointer hover:bg-gray-100"
                        onClick={() => handleSort("application_date")}
                      >
                        <div className="flex items-center gap-1">
                          Applied
                          <ArrowUpDown className="w-3 h-3" />
                        </div>
                      </th>
                      <th className="px-4 py-3 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider">
                        Actions
                      </th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-100">
                    {candidates.map((candidate) => (
                      <tr 
                        key={candidate.id} 
                        className="hover:bg-blue-50 transition-colors cursor-pointer"
                        onClick={() => navigate(`/admin/candidates/${candidate.id}`)}
                      >
                        <td className="px-4 py-3">
                          <div>
                            <p className="font-semibold text-gray-900">
                              {candidate.first_name} {candidate.last_name}
                            </p>
                            <p className="text-xs text-gray-500">{candidate.source_platform || "—"}</p>
                          </div>
                        </td>
                        <td className="px-4 py-3">
                          <div className="space-y-1">
                            {candidate.phone_mobile && (
                              <a 
                                href={`tel:${candidate.phone_mobile}`}
                                onClick={(e) => e.stopPropagation()}
                                className="flex items-center gap-1.5 text-sm text-gray-600 hover:text-va-blue"
                              >
                                <Phone className="w-3.5 h-3.5" />
                                {formatPhone(candidate.phone_mobile)}
                              </a>
                            )}
                            {candidate.email && (
                              <a 
                                href={`mailto:${candidate.email}`}
                                onClick={(e) => e.stopPropagation()}
                                className="flex items-center gap-1.5 text-sm text-gray-600 hover:text-va-blue truncate max-w-[180px]"
                              >
                                <Mail className="w-3.5 h-3.5 flex-shrink-0" />
                                <span className="truncate">{candidate.email}</span>
                              </a>
                            )}
                          </div>
                        </td>
                        <td className="px-4 py-3">
                          <div className="flex items-center gap-1.5 text-sm text-gray-600">
                            <MapPin className="w-3.5 h-3.5" />
                            {candidate.city || "—"}{candidate.city && candidate.state ? ", " : ""}{candidate.state || ""}
                          </div>
                        </td>
                        <td className="px-4 py-3">
                          <span className={`px-2.5 py-1 rounded-full text-xs font-semibold ${getStageColor(candidate.ats_status || 'new')}`}>
                            {getStageName(candidate.ats_status || 'new')}
                          </span>
                        </td>
                        <td className="px-4 py-3">
                          <div className="flex items-center gap-1.5">
                            {candidate.is_cna ? (
                              <span className="flex items-center gap-1 px-2 py-0.5 bg-green-100 text-green-700 rounded text-xs font-medium">
                                <Award className="w-3 h-3" />
                                CNA/HHA
                              </span>
                            ) : (
                              <span className="px-2 py-0.5 bg-gray-100 text-gray-600 rounded text-xs font-medium">
                                Companion
                              </span>
                            )}
                          </div>
                        </td>
                        <td className="px-4 py-3">
                          <div className="flex items-center gap-1.5 text-sm">
                            <Briefcase className="w-3.5 h-3.5 text-gray-400" />
                            {candidate.years_experience ? `${candidate.years_experience}yr` : "—"}
                          </div>
                        </td>
                        <td className="px-4 py-3">
                          {candidate.quality_score ? (
                            <div className="flex items-center gap-1.5">
                              <div className={`w-8 h-8 rounded-full flex items-center justify-center text-xs font-bold ${
                                candidate.quality_score >= 80 ? 'bg-green-100 text-green-700' :
                                candidate.quality_score >= 60 ? 'bg-yellow-100 text-yellow-700' :
                                'bg-red-100 text-red-700'
                              }`}>
                                {candidate.quality_score}
                              </div>
                            </div>
                          ) : (
                            <span className="text-gray-400">—</span>
                          )}
                        </td>
                        <td className="px-4 py-3">
                          <div className="flex items-center gap-1.5 text-sm text-gray-600">
                            <Calendar className="w-3.5 h-3.5" />
                            {formatDate(candidate.application_date || candidate.created_at)}
                          </div>
                        </td>
                        <td className="px-4 py-3">
                          <button
                            onClick={(e) => {
                              e.stopPropagation();
                              navigate(`/admin/candidates/${candidate.id}`);
                            }}
                            className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
                            title="View Profile"
                          >
                            <Eye className="w-4 h-4 text-gray-600" />
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              {/* Pagination */}
              {totalPages > 1 && (
                <div className="px-6 py-4 border-t border-gray-200 flex items-center justify-between">
                  <p className="text-sm text-gray-600">
                    Showing {((page - 1) * pageSize) + 1} to {Math.min(page * pageSize, totalCount)} of {totalCount.toLocaleString()} results
                  </p>
                  <div className="flex items-center gap-2">
                    <button
                      onClick={() => setPage(p => Math.max(1, p - 1))}
                      disabled={page === 1}
                      className="px-3 py-1.5 rounded-lg border border-gray-200 text-sm font-medium disabled:opacity-50 disabled:cursor-not-allowed hover:bg-gray-50"
                    >
                      Previous
                    </button>
                    <span className="px-3 py-1.5 text-sm text-gray-600">
                      Page {page} of {totalPages}
                    </span>
                    <button
                      onClick={() => setPage(p => Math.min(totalPages, p + 1))}
                      disabled={page === totalPages}
                      className="px-3 py-1.5 rounded-lg border border-gray-200 text-sm font-medium disabled:opacity-50 disabled:cursor-not-allowed hover:bg-gray-50"
                    >
                      Next
                    </button>
                  </div>
                </div>
              )}
            </>
          )}
        </div>
      </main>
    </div>
  );
}
