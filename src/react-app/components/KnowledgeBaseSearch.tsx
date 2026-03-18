import { useState, useEffect, useRef } from 'react';
import { Search, FileText, BookOpen, Video, ExternalLink, Clock, X } from 'lucide-react';

export interface SearchResult {
  id: string;
  type: 'article' | 'guide' | 'video' | 'faq';
  title: string;
  excerpt: string;
  category: string;
  tags: string[];
  url?: string;
  lastUpdated?: string;
}

interface KnowledgeBaseSearchProps {
  placeholder?: string;
  onResultClick?: (result: SearchResult) => void;
  searchData?: SearchResult[];
  className?: string;
}

// Default search data
const defaultSearchData: SearchResult[] = [
  // Admin articles
  { id: 'a1', type: 'article', title: 'Managing User Permissions', excerpt: 'Learn how to assign and manage user roles and permissions across the platform.', category: 'Admin', tags: ['users', 'permissions', 'roles'], lastUpdated: '2025-01-15' },
  { id: 'a2', type: 'guide', title: 'Setting Up Integrations', excerpt: 'Step-by-step guide to connecting third-party services and background check providers.', category: 'Admin', tags: ['integrations', 'api', 'setup'], lastUpdated: '2025-01-10' },
  { id: 'a3', type: 'video', title: 'Dashboard Overview Tutorial', excerpt: 'Video walkthrough of the admin dashboard features and analytics.', category: 'Admin', tags: ['dashboard', 'tutorial', 'getting started'], lastUpdated: '2025-01-05' },
  
  // Recruiter articles
  { id: 'r1', type: 'article', title: 'Screening Best Practices', excerpt: 'Tips and techniques for effectively screening candidates during initial calls.', category: 'Recruiter', tags: ['screening', 'candidates', 'interviews'], lastUpdated: '2025-01-18' },
  { id: 'r2', type: 'guide', title: 'Interview Scheduling Guide', excerpt: 'How to schedule, reschedule, and manage candidate interviews efficiently.', category: 'Recruiter', tags: ['interviews', 'scheduling', 'calendar'], lastUpdated: '2025-01-12' },
  { id: 'r3', type: 'faq', title: 'Pipeline Management FAQ', excerpt: 'Common questions about managing candidates through the hiring pipeline.', category: 'Recruiter', tags: ['pipeline', 'faq', 'workflow'], lastUpdated: '2025-01-08' },
  { id: 'r4', type: 'video', title: 'Using Communication Templates', excerpt: 'Learn how to use and customize email and SMS templates.', category: 'Recruiter', tags: ['templates', 'email', 'sms', 'communication'], lastUpdated: '2025-01-03' },
  
  // Candidate articles
  { id: 'c1', type: 'article', title: 'Application Process Overview', excerpt: 'Understanding each step of the application and onboarding process.', category: 'Candidate', tags: ['application', 'onboarding', 'process'], lastUpdated: '2025-01-20' },
  { id: 'c2', type: 'guide', title: 'Document Upload Requirements', excerpt: 'What documents you need and how to upload them correctly.', category: 'Candidate', tags: ['documents', 'upload', 'requirements'], lastUpdated: '2025-01-14' },
  { id: 'c3', type: 'faq', title: 'Interview Preparation FAQ', excerpt: 'Common questions about preparing for your caregiver interview.', category: 'Candidate', tags: ['interview', 'preparation', 'faq'], lastUpdated: '2025-01-06' },
  
  // General
  { id: 'g1', type: 'article', title: 'Platform Security Overview', excerpt: 'How we protect your data and maintain compliance standards.', category: 'General', tags: ['security', 'compliance', 'data protection'], lastUpdated: '2025-01-16' },
  { id: 'g2', type: 'guide', title: 'Getting Started Guide', excerpt: 'Everything you need to know to get started with the platform.', category: 'General', tags: ['getting started', 'basics', 'introduction'], lastUpdated: '2025-01-01' },
];

const typeIcons = {
  article: FileText,
  guide: BookOpen,
  video: Video,
  faq: FileText,
};

const typeColors = {
  article: 'text-blue-400 bg-blue-500/20',
  guide: 'text-green-400 bg-green-500/20',
  video: 'text-purple-400 bg-purple-500/20',
  faq: 'text-amber-400 bg-amber-500/20',
};

export default function KnowledgeBaseSearch({
  placeholder = 'Search knowledge base...',
  onResultClick,
  searchData = defaultSearchData,
  className = '',
}: KnowledgeBaseSearchProps) {
  const [query, setQuery] = useState('');
  const [results, setResults] = useState<SearchResult[]>([]);
  const [isOpen, setIsOpen] = useState(false);
  const [selectedIndex, setSelectedIndex] = useState(0);
  const inputRef = useRef<HTMLInputElement>(null);
  const resultsRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (query.trim().length < 2) {
      setResults([]);
      return;
    }

    const searchTerms = query.toLowerCase().split(' ').filter(t => t.length > 0);
    
    const filtered = searchData.filter(item => {
      const searchText = `${item.title} ${item.excerpt} ${item.category} ${item.tags.join(' ')}`.toLowerCase();
      return searchTerms.every(term => searchText.includes(term));
    });

    // Sort by relevance (title matches first, then by date)
    filtered.sort((a, b) => {
      const aTitle = a.title.toLowerCase().includes(query.toLowerCase()) ? 1 : 0;
      const bTitle = b.title.toLowerCase().includes(query.toLowerCase()) ? 1 : 0;
      if (aTitle !== bTitle) return bTitle - aTitle;
      return (b.lastUpdated || '').localeCompare(a.lastUpdated || '');
    });

    setResults(filtered.slice(0, 8));
    setSelectedIndex(0);
  }, [query, searchData]);

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (
        resultsRef.current &&
        !resultsRef.current.contains(e.target as Node) &&
        inputRef.current &&
        !inputRef.current.contains(e.target as Node)
      ) {
        setIsOpen(false);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'ArrowDown') {
      e.preventDefault();
      setSelectedIndex(i => Math.min(i + 1, results.length - 1));
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      setSelectedIndex(i => Math.max(i - 1, 0));
    } else if (e.key === 'Enter' && results[selectedIndex]) {
      handleSelect(results[selectedIndex]);
    } else if (e.key === 'Escape') {
      setIsOpen(false);
      inputRef.current?.blur();
    }
  };

  const handleSelect = (result: SearchResult) => {
    onResultClick?.(result);
    setQuery('');
    setIsOpen(false);
  };

  return (
    <div className={`relative ${className}`}>
      <div className="relative">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-400" />
        <input
          ref={inputRef}
          type="text"
          value={query}
          onChange={(e) => {
            setQuery(e.target.value);
            setIsOpen(true);
          }}
          onFocus={() => setIsOpen(true)}
          onKeyDown={handleKeyDown}
          placeholder={placeholder}
          className="w-full pl-10 pr-10 py-2.5 bg-slate-700/50 border border-slate-600/50 rounded-lg text-white placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-purple-500/50 focus:border-transparent"
        />
        {query && (
          <button
            onClick={() => {
              setQuery('');
              inputRef.current?.focus();
            }}
            className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-300"
          >
            <X className="w-4 h-4" />
          </button>
        )}
      </div>

      {/* Results dropdown */}
      {isOpen && results.length > 0 && (
        <div
          ref={resultsRef}
          className="absolute top-full left-0 right-0 mt-2 bg-slate-800 rounded-xl border border-slate-700 shadow-2xl overflow-hidden z-50"
        >
          <div className="p-2 border-b border-slate-700">
            <p className="text-xs text-slate-400 px-2">
              {results.length} result{results.length !== 1 ? 's' : ''} for "{query}"
            </p>
          </div>
          <div className="max-h-96 overflow-y-auto">
            {results.map((result, idx) => {
              const Icon = typeIcons[result.type];
              const colorClass = typeColors[result.type];
              
              return (
                <button
                  key={result.id}
                  onClick={() => handleSelect(result)}
                  className={`w-full p-3 text-left flex items-start gap-3 transition-colors ${
                    idx === selectedIndex
                      ? 'bg-purple-500/20'
                      : 'hover:bg-slate-700/50'
                  }`}
                >
                  <div className={`p-2 rounded-lg ${colorClass}`}>
                    <Icon className="w-4 h-4" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2">
                      <h4 className="text-white font-medium truncate">{result.title}</h4>
                      <span className="text-xs text-slate-500 capitalize">{result.type}</span>
                    </div>
                    <p className="text-sm text-slate-400 line-clamp-2 mt-0.5">{result.excerpt}</p>
                    <div className="flex items-center gap-2 mt-1.5">
                      <span className="text-xs text-slate-500 bg-slate-700/50 px-2 py-0.5 rounded">
                        {result.category}
                      </span>
                      {result.lastUpdated && (
                        <span className="text-xs text-slate-500 flex items-center gap-1">
                          <Clock className="w-3 h-3" />
                          {result.lastUpdated}
                        </span>
                      )}
                    </div>
                  </div>
                  <ExternalLink className="w-4 h-4 text-slate-500 flex-shrink-0" />
                </button>
              );
            })}
          </div>
          <div className="p-2 border-t border-slate-700 bg-slate-700/30">
            <p className="text-xs text-slate-500 text-center">
              Press <kbd className="px-1.5 py-0.5 bg-slate-600 rounded text-slate-300">↑↓</kbd> to navigate, 
              <kbd className="px-1.5 py-0.5 bg-slate-600 rounded text-slate-300 ml-1">Enter</kbd> to select
            </p>
          </div>
        </div>
      )}

      {/* No results message */}
      {isOpen && query.length >= 2 && results.length === 0 && (
        <div
          ref={resultsRef}
          className="absolute top-full left-0 right-0 mt-2 bg-slate-800 rounded-xl border border-slate-700 shadow-2xl p-6 text-center z-50"
        >
          <Search className="w-8 h-8 text-slate-500 mx-auto mb-2" />
          <p className="text-slate-400">No results found for "{query}"</p>
          <p className="text-sm text-slate-500 mt-1">Try different keywords or browse categories</p>
        </div>
      )}
    </div>
  );
}
