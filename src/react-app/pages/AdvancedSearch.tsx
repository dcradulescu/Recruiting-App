import { useState, useEffect, useCallback, useRef } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import {
  Search, X, User, Briefcase, FileText, Mail, Calendar,
  ChevronRight, Star,
  Users, BookOpen, Settings, ArrowLeft,
  Sliders, History, Bookmark, Download
} from 'lucide-react';

interface SearchResult {
  id: string;
  type: 'candidate' | 'job' | 'application' | 'document' | 'knowledge' | 'email' | 'interview';
  title: string;
  subtitle: string;
  description: string;
  url: string;
  metadata: Record<string, string>;
  score: number;
  highlights: string[];
  timestamp?: string;
}

interface SearchFilter {
  types: string[];
  dateRange: 'all' | 'today' | 'week' | 'month' | 'quarter' | 'year' | 'custom';
  status?: string[];
  location?: string[];
  tags?: string[];
}

interface SavedSearch {
  id: string;
  name: string;
  query: string;
  filters: SearchFilter;
  createdAt: string;
}

const typeConfig = {
  candidate: { icon: User, color: 'text-cyan-400', bg: 'bg-cyan-500/20', label: 'Candidate' },
  job: { icon: Briefcase, color: 'text-purple-400', bg: 'bg-purple-500/20', label: 'Job' },
  application: { icon: FileText, color: 'text-green-400', bg: 'bg-green-500/20', label: 'Application' },
  document: { icon: FileText, color: 'text-orange-400', bg: 'bg-orange-500/20', label: 'Document' },
  knowledge: { icon: BookOpen, color: 'text-blue-400', bg: 'bg-blue-500/20', label: 'Knowledge' },
  email: { icon: Mail, color: 'text-pink-400', bg: 'bg-pink-500/20', label: 'Email' },
  interview: { icon: Calendar, color: 'text-yellow-400', bg: 'bg-yellow-500/20', label: 'Interview' },
};

export default function AdvancedSearch() {
  const navigate = useNavigate();
  const [searchParams, setSearchParams] = useSearchParams();
  const searchInputRef = useRef<HTMLInputElement>(null);
  
  const [query, setQuery] = useState(searchParams.get('q') || '');
  const [results, setResults] = useState<SearchResult[]>([]);
  const [loading, setLoading] = useState(false);
  const [showFilters, setShowFilters] = useState(false);
  const [showSavedSearches, setShowSavedSearches] = useState(false);
  const [recentSearches, setRecentSearches] = useState<string[]>([]);
  const [savedSearches, setSavedSearches] = useState<SavedSearch[]>([]);
  const [filters, setFilters] = useState<SearchFilter>({
    types: [],
    dateRange: 'all',
    status: [],
    location: [],
    tags: [],
  });
  const [sortBy, setSortBy] = useState<'relevance' | 'date' | 'name'>('relevance');
  const [totalResults, setTotalResults] = useState(0);

  // Load saved searches on mount
  useEffect(() => {
    const saved = localStorage.getItem('recentSearches');
    if (saved) setRecentSearches(JSON.parse(saved));
    
    setSavedSearches([
      { id: '1', name: 'Active CNAs in Phoenix', query: 'CNA', filters: { types: ['candidate'], dateRange: 'all', status: ['active'], location: ['Phoenix'], tags: [] }, createdAt: '2025-01-15' },
      { id: '2', name: 'Open RN positions', query: 'Registered Nurse', filters: { types: ['job'], dateRange: 'all', status: ['open'], location: [], tags: [] }, createdAt: '2025-01-10' },
      { id: '3', name: 'Pending interviews this week', query: '', filters: { types: ['interview'], dateRange: 'week', status: ['scheduled'], location: [], tags: [] }, createdAt: '2025-01-12' },
    ]);
  }, []);

  // Perform search
  const performSearch = useCallback(async (searchQuery: string, searchFilters: SearchFilter) => {
    if (!searchQuery.trim() && searchFilters.types.length === 0) {
      setResults([]);
      setTotalResults(0);
      return;
    }

    setLoading(true);
    
    // Simulate API call
    await new Promise(resolve => setTimeout(resolve, 300));
    
    // Generate mock results based on query
    const mockResults: SearchResult[] = [];
    const lowerQuery = searchQuery.toLowerCase();
    
    // Candidate results
    if (searchFilters.types.length === 0 || searchFilters.types.includes('candidate')) {
      const candidates = [
        { id: '1', name: 'Maria Garcia', role: 'CNA', location: 'Phoenix, AZ', status: 'Active', email: 'maria.garcia@email.com', phone: '(555) 123-4567' },
        { id: '2', name: 'John Smith', role: 'RN', location: 'Scottsdale, AZ', status: 'Interview', email: 'john.smith@email.com', phone: '(555) 234-5678' },
        { id: '3', name: 'Emily Davis', role: 'LPN', location: 'Tempe, AZ', status: 'New', email: 'emily.davis@email.com', phone: '(555) 345-6789' },
        { id: '4', name: 'Michael Johnson', role: 'CNA', location: 'Mesa, AZ', status: 'Hired', email: 'm.johnson@email.com', phone: '(555) 456-7890' },
        { id: '5', name: 'Sarah Thompson', role: 'Caregiver', location: 'Glendale, AZ', status: 'Background Check', email: 's.thompson@email.com', phone: '(555) 567-8901' },
      ].filter(c => 
        !searchQuery || 
        c.name.toLowerCase().includes(lowerQuery) || 
        c.role.toLowerCase().includes(lowerQuery) ||
        c.location.toLowerCase().includes(lowerQuery)
      );
      
      candidates.forEach(c => {
        mockResults.push({
          id: `candidate-${c.id}`,
          type: 'candidate',
          title: c.name,
          subtitle: `${c.role} • ${c.location}`,
          description: `Status: ${c.status} | ${c.email} | ${c.phone}`,
          url: `/admin/candidates/${c.id}`,
          metadata: { role: c.role, location: c.location, status: c.status },
          score: searchQuery ? (c.name.toLowerCase().includes(lowerQuery) ? 95 : 75) : 50,
          highlights: searchQuery ? [c.name, c.role] : [],
        });
      });
    }
    
    // Job results
    if (searchFilters.types.length === 0 || searchFilters.types.includes('job')) {
      const jobs = [
        { id: '1', title: 'Certified Nursing Assistant', location: 'Phoenix, AZ', department: 'Home Care', status: 'Open', applicants: 24 },
        { id: '2', title: 'Registered Nurse - Full Time', location: 'Scottsdale, AZ', department: 'Skilled Nursing', status: 'Open', applicants: 12 },
        { id: '3', title: 'Licensed Practical Nurse', location: 'Tempe, AZ', department: 'Home Care', status: 'Open', applicants: 8 },
        { id: '4', title: 'Caregiver - Part Time', location: 'Mesa, AZ', department: 'Home Care', status: 'Closed', applicants: 45 },
      ].filter(j => 
        !searchQuery || 
        j.title.toLowerCase().includes(lowerQuery) || 
        j.location.toLowerCase().includes(lowerQuery) ||
        j.department.toLowerCase().includes(lowerQuery)
      );
      
      jobs.forEach(j => {
        mockResults.push({
          id: `job-${j.id}`,
          type: 'job',
          title: j.title,
          subtitle: `${j.location} • ${j.department}`,
          description: `${j.status} • ${j.applicants} applicants`,
          url: `/admin/jobs/${j.id}`,
          metadata: { location: j.location, department: j.department, status: j.status },
          score: searchQuery ? (j.title.toLowerCase().includes(lowerQuery) ? 90 : 70) : 50,
          highlights: searchQuery ? [j.title] : [],
        });
      });
    }
    
    // Application results
    if (searchFilters.types.length === 0 || searchFilters.types.includes('application')) {
      const applications = [
        { id: '1', candidate: 'Maria Garcia', job: 'CNA Position', status: 'Under Review', date: '2025-01-18' },
        { id: '2', candidate: 'John Smith', job: 'RN Position', status: 'Interview Scheduled', date: '2025-01-17' },
        { id: '3', candidate: 'Emily Davis', job: 'LPN Position', status: 'New', date: '2025-01-19' },
      ].filter(a => 
        !searchQuery || 
        a.candidate.toLowerCase().includes(lowerQuery) || 
        a.job.toLowerCase().includes(lowerQuery)
      );
      
      applications.forEach(a => {
        mockResults.push({
          id: `application-${a.id}`,
          type: 'application',
          title: a.candidate,
          subtitle: `Applied for: ${a.job}`,
          description: `Status: ${a.status}`,
          url: `/admin/applications/${a.id}`,
          metadata: { status: a.status },
          score: searchQuery ? 80 : 50,
          highlights: searchQuery ? [a.candidate, a.job] : [],
          timestamp: a.date,
        });
      });
    }
    
    // Document results
    if (searchFilters.types.length === 0 || searchFilters.types.includes('document')) {
      const documents = [
        { id: '1', name: 'Employee Handbook 2025', type: 'PDF', category: 'Policy', size: '2.4 MB' },
        { id: '2', name: 'CNA Certification Requirements', type: 'PDF', category: 'Compliance', size: '1.1 MB' },
        { id: '3', name: 'Interview Guidelines', type: 'DOCX', category: 'Training', size: '856 KB' },
        { id: '4', name: 'Background Check Form', type: 'PDF', category: 'Forms', size: '342 KB' },
      ].filter(d => 
        !searchQuery || 
        d.name.toLowerCase().includes(lowerQuery) || 
        d.category.toLowerCase().includes(lowerQuery)
      );
      
      documents.forEach(d => {
        mockResults.push({
          id: `document-${d.id}`,
          type: 'document',
          title: d.name,
          subtitle: `${d.type} • ${d.category}`,
          description: `Size: ${d.size}`,
          url: `/admin/documents?id=${d.id}`,
          metadata: { fileType: d.type, category: d.category },
          score: searchQuery ? 75 : 50,
          highlights: searchQuery ? [d.name] : [],
        });
      });
    }
    
    // Knowledge base results
    if (searchFilters.types.length === 0 || searchFilters.types.includes('knowledge')) {
      const articles = [
        { id: '1', title: 'How to Schedule Interviews', category: 'Recruiting', views: 234 },
        { id: '2', title: 'Background Check Process Guide', category: 'Compliance', views: 189 },
        { id: '3', title: 'Onboarding New Caregivers', category: 'Training', views: 156 },
        { id: '4', title: 'Managing Candidate Pipeline', category: 'Best Practices', views: 312 },
      ].filter(a => 
        !searchQuery || 
        a.title.toLowerCase().includes(lowerQuery) || 
        a.category.toLowerCase().includes(lowerQuery)
      );
      
      articles.forEach(a => {
        mockResults.push({
          id: `knowledge-${a.id}`,
          type: 'knowledge',
          title: a.title,
          subtitle: a.category,
          description: `${a.views} views`,
          url: `/admin/knowledge-base?article=${a.id}`,
          metadata: { category: a.category },
          score: searchQuery ? 70 : 50,
          highlights: searchQuery ? [a.title] : [],
        });
      });
    }
    
    // Interview results
    if (searchFilters.types.length === 0 || searchFilters.types.includes('interview')) {
      const interviews = [
        { id: '1', candidate: 'Maria Garcia', type: 'Phone Screen', date: '2025-01-20', time: '10:00 AM', status: 'Scheduled' },
        { id: '2', candidate: 'John Smith', type: 'Video Interview', date: '2025-01-21', time: '2:00 PM', status: 'Scheduled' },
        { id: '3', candidate: 'Emily Davis', type: 'In-Person', date: '2025-01-22', time: '11:00 AM', status: 'Pending' },
      ].filter(i => 
        !searchQuery || 
        i.candidate.toLowerCase().includes(lowerQuery) || 
        i.type.toLowerCase().includes(lowerQuery)
      );
      
      interviews.forEach(i => {
        mockResults.push({
          id: `interview-${i.id}`,
          type: 'interview',
          title: `${i.type} - ${i.candidate}`,
          subtitle: `${i.date} at ${i.time}`,
          description: `Status: ${i.status}`,
          url: `/admin/interviews?id=${i.id}`,
          metadata: { interviewType: i.type, status: i.status },
          score: searchQuery ? 85 : 50,
          highlights: searchQuery ? [i.candidate] : [],
          timestamp: i.date,
        });
      });
    }
    
    // Sort results
    const sortedResults = [...mockResults].sort((a, b) => {
      if (sortBy === 'relevance') return b.score - a.score;
      if (sortBy === 'date' && a.timestamp && b.timestamp) return new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime();
      if (sortBy === 'name') return a.title.localeCompare(b.title);
      return 0;
    });
    
    setResults(sortedResults);
    setTotalResults(sortedResults.length);
    setLoading(false);
    
    // Save to recent searches
    if (searchQuery.trim()) {
      const updated = [searchQuery, ...recentSearches.filter(s => s !== searchQuery)].slice(0, 10);
      setRecentSearches(updated);
      localStorage.setItem('recentSearches', JSON.stringify(updated));
    }
  }, [sortBy, recentSearches]);

  // Auto-search on query change
  useEffect(() => {
    const timeout = setTimeout(() => {
      performSearch(query, filters);
      if (query) {
        setSearchParams({ q: query });
      } else {
        setSearchParams({});
      }
    }, 300);
    
    return () => clearTimeout(timeout);
  }, [query, filters, performSearch, setSearchParams]);

  // Focus search on mount
  useEffect(() => {
    searchInputRef.current?.focus();
  }, []);

  const handleTypeToggle = (type: string) => {
    setFilters(prev => ({
      ...prev,
      types: prev.types.includes(type) 
        ? prev.types.filter(t => t !== type)
        : [...prev.types, type],
    }));
  };

  const clearFilters = () => {
    setFilters({
      types: [],
      dateRange: 'all',
      status: [],
      location: [],
      tags: [],
    });
  };

  const saveSearch = () => {
    const newSearch: SavedSearch = {
      id: Date.now().toString(),
      name: query || 'Filtered Search',
      query,
      filters,
      createdAt: new Date().toISOString().split('T')[0],
    };
    setSavedSearches([newSearch, ...savedSearches]);
  };

  const loadSavedSearch = (search: SavedSearch) => {
    setQuery(search.query);
    setFilters(search.filters);
    setShowSavedSearches(false);
  };

  const ResultCard = ({ result }: { result: SearchResult }) => {
    const config = typeConfig[result.type];
    const Icon = config.icon;
    
    return (
      <Link
        to={result.url}
        className="block p-4 bg-slate-800/50 rounded-xl border border-slate-700/50 hover:border-slate-600/50 hover:bg-slate-700/30 transition-all group"
      >
        <div className="flex items-start gap-4">
          <div className={`p-3 rounded-lg ${config.bg}`}>
            <Icon className={`w-5 h-5 ${config.color}`} />
          </div>
          <div className="flex-1 min-w-0">
            <div className="flex items-center gap-2 mb-1">
              <span className={`text-xs px-2 py-0.5 rounded ${config.bg} ${config.color}`}>
                {config.label}
              </span>
              {result.score >= 90 && (
                <Star className="w-3 h-3 text-yellow-400 fill-yellow-400" />
              )}
            </div>
            <h3 className="text-white font-medium truncate group-hover:text-cyan-400 transition-colors">
              {result.title}
            </h3>
            <p className="text-sm text-slate-400 truncate">{result.subtitle}</p>
            <p className="text-xs text-slate-500 mt-1 line-clamp-2">{result.description}</p>
            {result.highlights.length > 0 && (
              <div className="flex flex-wrap gap-1 mt-2">
                {result.highlights.slice(0, 3).map((h, i) => (
                  <span key={i} className="text-xs px-2 py-0.5 bg-cyan-500/20 text-cyan-400 rounded">
                    {h}
                  </span>
                ))}
              </div>
            )}
          </div>
          <ChevronRight className="w-5 h-5 text-slate-500 group-hover:text-slate-300 transition-colors" />
        </div>
      </Link>
    );
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900">
      {/* Header */}
      <div className="bg-slate-800/50 border-b border-slate-700/50 backdrop-blur-sm sticky top-0 z-20">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
          <div className="flex items-center gap-4">
            <button onClick={() => navigate(-1)} className="p-2 hover:bg-slate-700/50 rounded-lg transition-colors">
              <ArrowLeft className="w-5 h-5 text-slate-400" />
            </button>
            
            {/* Search Input */}
            <div className="flex-1 relative">
              <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-400" />
              <input
                ref={searchInputRef}
                type="text"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search candidates, jobs, documents, interviews..."
                className="w-full pl-12 pr-12 py-3 bg-slate-700/50 border border-slate-600/50 rounded-xl text-white placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-cyan-500/50 focus:border-cyan-500/50"
              />
              {query && (
                <button
                  onClick={() => setQuery('')}
                  className="absolute right-4 top-1/2 -translate-y-1/2 p-1 hover:bg-slate-600/50 rounded-lg transition-colors"
                >
                  <X className="w-4 h-4 text-slate-400" />
                </button>
              )}
            </div>
            
            <button
              onClick={() => setShowFilters(!showFilters)}
              className={`p-3 rounded-xl border transition-colors ${
                showFilters || filters.types.length > 0
                  ? 'bg-cyan-500/20 border-cyan-500/50 text-cyan-400'
                  : 'bg-slate-700/50 border-slate-600/50 text-slate-400 hover:text-white'
              }`}
            >
              <Sliders className="w-5 h-5" />
            </button>
            
            <button
              onClick={() => setShowSavedSearches(!showSavedSearches)}
              className={`p-3 rounded-xl border transition-colors ${
                showSavedSearches
                  ? 'bg-cyan-500/20 border-cyan-500/50 text-cyan-400'
                  : 'bg-slate-700/50 border-slate-600/50 text-slate-400 hover:text-white'
              }`}
            >
              <Bookmark className="w-5 h-5" />
            </button>
          </div>
        </div>
      </div>

      <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
        <div className="flex gap-6">
          {/* Main Content */}
          <div className="flex-1">
            {/* Quick Type Filters */}
            <div className="flex flex-wrap gap-2 mb-6">
              {Object.entries(typeConfig).map(([type, config]) => (
                <button
                  key={type}
                  onClick={() => handleTypeToggle(type)}
                  className={`flex items-center gap-2 px-3 py-1.5 rounded-lg text-sm transition-colors ${
                    filters.types.includes(type)
                      ? `${config.bg} ${config.color}`
                      : 'bg-slate-700/50 text-slate-400 hover:bg-slate-600/50'
                  }`}
                >
                  <config.icon className="w-4 h-4" />
                  {config.label}s
                </button>
              ))}
              {filters.types.length > 0 && (
                <button
                  onClick={clearFilters}
                  className="px-3 py-1.5 text-sm text-slate-400 hover:text-white transition-colors"
                >
                  Clear all
                </button>
              )}
            </div>

            {/* Results Header */}
            {(query || filters.types.length > 0) && (
              <div className="flex items-center justify-between mb-4">
                <p className="text-slate-400 text-sm">
                  {loading ? 'Searching...' : `${totalResults} results found`}
                </p>
                <div className="flex items-center gap-2">
                  <span className="text-sm text-slate-400">Sort by:</span>
                  <select
                    value={sortBy}
                    onChange={(e) => setSortBy(e.target.value as typeof sortBy)}
                    className="px-3 py-1.5 bg-slate-700/50 border border-slate-600/50 rounded-lg text-white text-sm focus:outline-none focus:ring-2 focus:ring-cyan-500/50"
                  >
                    <option value="relevance">Relevance</option>
                    <option value="date">Date</option>
                    <option value="name">Name</option>
                  </select>
                  <button
                    onClick={saveSearch}
                    className="p-2 text-slate-400 hover:text-cyan-400 transition-colors"
                    title="Save search"
                  >
                    <Bookmark className="w-4 h-4" />
                  </button>
                  <button
                    className="p-2 text-slate-400 hover:text-cyan-400 transition-colors"
                    title="Export results"
                  >
                    <Download className="w-4 h-4" />
                  </button>
                </div>
              </div>
            )}

            {/* Loading State */}
            {loading && (
              <div className="space-y-4">
                {[1, 2, 3].map(i => (
                  <div key={i} className="p-4 bg-slate-800/50 rounded-xl animate-pulse">
                    <div className="flex items-start gap-4">
                      <div className="w-12 h-12 bg-slate-700 rounded-lg" />
                      <div className="flex-1 space-y-2">
                        <div className="h-4 bg-slate-700 rounded w-1/4" />
                        <div className="h-5 bg-slate-700 rounded w-1/2" />
                        <div className="h-4 bg-slate-700 rounded w-3/4" />
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}

            {/* Results */}
            {!loading && results.length > 0 && (
              <div className="space-y-3">
                {results.map(result => (
                  <ResultCard key={result.id} result={result} />
                ))}
              </div>
            )}

            {/* Empty State */}
            {!loading && query && results.length === 0 && (
              <div className="text-center py-12">
                <Search className="w-12 h-12 text-slate-600 mx-auto mb-4" />
                <h3 className="text-lg font-medium text-white mb-2">No results found</h3>
                <p className="text-slate-400 mb-4">
                  Try adjusting your search terms or filters
                </p>
                <button
                  onClick={clearFilters}
                  className="text-cyan-400 hover:text-cyan-300 transition-colors"
                >
                  Clear filters
                </button>
              </div>
            )}

            {/* Initial State */}
            {!loading && !query && filters.types.length === 0 && (
              <div className="space-y-8">
                {/* Recent Searches */}
                {recentSearches.length > 0 && (
                  <div>
                    <h3 className="text-sm font-medium text-slate-400 mb-3 flex items-center gap-2">
                      <History className="w-4 h-4" />
                      Recent Searches
                    </h3>
                    <div className="flex flex-wrap gap-2">
                      {recentSearches.map((search, i) => (
                        <button
                          key={i}
                          onClick={() => setQuery(search)}
                          className="px-3 py-1.5 bg-slate-700/50 text-slate-300 rounded-lg text-sm hover:bg-slate-600/50 transition-colors"
                        >
                          {search}
                        </button>
                      ))}
                    </div>
                  </div>
                )}

                {/* Quick Links */}
                <div>
                  <h3 className="text-sm font-medium text-slate-400 mb-3">Quick Links</h3>
                  <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
                    {[
                      { icon: Users, label: 'All Candidates', url: '/admin/candidates', color: 'text-cyan-400' },
                      { icon: Briefcase, label: 'Open Jobs', url: '/admin/jobs', color: 'text-purple-400' },
                      { icon: Calendar, label: 'Interviews', url: '/admin/interviews', color: 'text-yellow-400' },
                      { icon: FileText, label: 'Documents', url: '/admin/documents', color: 'text-orange-400' },
                      { icon: BookOpen, label: 'Knowledge Base', url: '/admin/knowledge-base', color: 'text-blue-400' },
                      { icon: Settings, label: 'Settings', url: '/admin/settings', color: 'text-slate-400' },
                    ].map(link => (
                      <Link
                        key={link.label}
                        to={link.url}
                        className="flex items-center gap-3 p-3 bg-slate-800/50 rounded-xl border border-slate-700/50 hover:border-slate-600/50 transition-colors"
                      >
                        <link.icon className={`w-5 h-5 ${link.color}`} />
                        <span className="text-white text-sm">{link.label}</span>
                      </Link>
                    ))}
                  </div>
                </div>

                {/* Search Tips */}
                <div className="p-4 bg-slate-800/30 rounded-xl border border-slate-700/50">
                  <h3 className="text-sm font-medium text-white mb-2">Search Tips</h3>
                  <ul className="space-y-1 text-sm text-slate-400">
                    <li>• Use filters to narrow down results by type</li>
                    <li>• Search by name, email, phone, or location</li>
                    <li>• Save frequently used searches for quick access</li>
                    <li>• Press Ctrl+K from anywhere to open search</li>
                  </ul>
                </div>
              </div>
            )}
          </div>

          {/* Sidebar - Filters Panel */}
          {showFilters && (
            <div className="w-72 flex-shrink-0">
              <div className="bg-slate-800/50 rounded-xl border border-slate-700/50 p-4 sticky top-24">
                <div className="flex items-center justify-between mb-4">
                  <h3 className="text-white font-medium">Filters</h3>
                  <button onClick={clearFilters} className="text-xs text-cyan-400 hover:text-cyan-300">
                    Reset all
                  </button>
                </div>

                {/* Date Range */}
                <div className="mb-4">
                  <label className="text-sm text-slate-400 mb-2 block">Date Range</label>
                  <select
                    value={filters.dateRange}
                    onChange={(e) => setFilters({ ...filters, dateRange: e.target.value as SearchFilter['dateRange'] })}
                    className="w-full px-3 py-2 bg-slate-700/50 border border-slate-600/50 rounded-lg text-white text-sm focus:outline-none focus:ring-2 focus:ring-cyan-500/50"
                  >
                    <option value="all">All time</option>
                    <option value="today">Today</option>
                    <option value="week">This week</option>
                    <option value="month">This month</option>
                    <option value="quarter">This quarter</option>
                    <option value="year">This year</option>
                  </select>
                </div>

                {/* Status Filter */}
                <div className="mb-4">
                  <label className="text-sm text-slate-400 mb-2 block">Status</label>
                  <div className="space-y-2">
                    {['New', 'Active', 'Interview', 'Hired', 'Rejected'].map(status => (
                      <label key={status} className="flex items-center gap-2 cursor-pointer">
                        <input
                          type="checkbox"
                          checked={filters.status?.includes(status) || false}
                          onChange={(e) => {
                            setFilters({
                              ...filters,
                              status: e.target.checked
                                ? [...(filters.status || []), status]
                                : filters.status?.filter(s => s !== status) || [],
                            });
                          }}
                          className="rounded border-slate-600 bg-slate-700 text-cyan-500 focus:ring-cyan-500"
                        />
                        <span className="text-sm text-slate-300">{status}</span>
                      </label>
                    ))}
                  </div>
                </div>

                {/* Location Filter */}
                <div>
                  <label className="text-sm text-slate-400 mb-2 block">Location</label>
                  <div className="space-y-2">
                    {['Phoenix', 'Scottsdale', 'Tempe', 'Mesa', 'Glendale'].map(location => (
                      <label key={location} className="flex items-center gap-2 cursor-pointer">
                        <input
                          type="checkbox"
                          checked={filters.location?.includes(location) || false}
                          onChange={(e) => {
                            setFilters({
                              ...filters,
                              location: e.target.checked
                                ? [...(filters.location || []), location]
                                : filters.location?.filter(l => l !== location) || [],
                            });
                          }}
                          className="rounded border-slate-600 bg-slate-700 text-cyan-500 focus:ring-cyan-500"
                        />
                        <span className="text-sm text-slate-300">{location}</span>
                      </label>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* Sidebar - Saved Searches */}
          {showSavedSearches && (
            <div className="w-72 flex-shrink-0">
              <div className="bg-slate-800/50 rounded-xl border border-slate-700/50 p-4 sticky top-24">
                <h3 className="text-white font-medium mb-4">Saved Searches</h3>
                <div className="space-y-2">
                  {savedSearches.map(search => (
                    <button
                      key={search.id}
                      onClick={() => loadSavedSearch(search)}
                      className="w-full text-left p-3 bg-slate-700/30 rounded-lg hover:bg-slate-700/50 transition-colors"
                    >
                      <p className="text-white text-sm font-medium truncate">{search.name}</p>
                      <p className="text-xs text-slate-400 mt-1">
                        {search.query || 'Filtered search'} • {search.createdAt}
                      </p>
                    </button>
                  ))}
                  {savedSearches.length === 0 && (
                    <p className="text-sm text-slate-400 text-center py-4">
                      No saved searches yet
                    </p>
                  )}
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
