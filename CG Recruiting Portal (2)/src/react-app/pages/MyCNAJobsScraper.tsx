import { useState, useEffect } from 'react';
import { Link } from 'react-router';
import { 
  Download, Globe, AlertCircle, CheckCircle2, Loader, 
  ArrowLeft, Search, UserPlus, Trash2, StickyNote,
  ExternalLink, Filter, RefreshCw, Users
} from 'lucide-react';

interface ScrapedCandidate {
  id: number;
  firstName: string;
  lastName: string;
  email: string;
  phone: string;
  location: string;
  certifications: string[];
  experienceYears: number;
  availability: string;
  source: string;
  sourceUrl: string;
  status: string;
  notes: string;
  createdAt: string;
  updatedAt: string;
}

export default function MyCNAJobsScraper() {
  const [url, setUrl] = useState('');
  const [scrapeType, setScrapeType] = useState('search_results');
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<any>(null);
  const [error, setError] = useState<string | null>(null);
  
  const [candidates, setCandidates] = useState<ScrapedCandidate[]>([]);
  const [loadingCandidates, setLoadingCandidates] = useState(false);
  const [filterStatus, setFilterStatus] = useState('all');
  
  const [selectedCandidate, setSelectedCandidate] = useState<ScrapedCandidate | null>(null);
  const [showNoteModal, setShowNoteModal] = useState(false);
  const [note, setNote] = useState('');
  
  const [testResult, setTestResult] = useState<any>(null);
  const [testLoading, setTestLoading] = useState(false);
  
  const [config, setConfig] = useState<any>(null);

  useEffect(() => { loadConfig(); }, []);
  useEffect(() => { loadCandidates().catch(() => setCandidates([])); }, [filterStatus]);

  const loadConfig = async () => {
    try {
      const response = await fetch('/api/mycnajobs-config');
      if (response.ok) setConfig(await response.json());
    } catch (err) { console.error('Error loading config:', err); }
  };

  const loadCandidates = async () => {
    setLoadingCandidates(true);
    try {
      const params = new URLSearchParams();
      if (filterStatus !== 'all') params.set('status', filterStatus);
      params.set('source', 'mycnajobs');
      const response = await fetch(`/api/scraped-candidates?${params}`);
      const contentType = response.headers.get('content-type');
      if (!contentType || !contentType.includes('application/json')) { setCandidates([]); return; }
      const data = await response.json();
      setCandidates(data.candidates || []);
    } catch (err) { setCandidates([]); } finally { setLoadingCandidates(false); }
  };

  const scrapeSingleUrl = async () => {
    if (!url) { setError('Please enter a URL'); return; }
    setLoading(true); setError(null); setResult(null);
    try {
      const response = await fetch('/api/scrape-mycnajobs', {
        method: 'POST', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ url, scrapeType })
      });
      const contentType = response.headers.get('content-type');
      if (!contentType || !contentType.includes('application/json')) { setError('Database error'); return; }
      const data = await response.json();
      if (data.success) { setResult(data); setUrl(''); loadCandidates().catch(() => {}); }
      else setError(data.error || 'Failed to scrape');
    } catch (err: any) { setError(err.message || 'Error'); } finally { setLoading(false); }
  };

  const importCandidate = async (candidateId: number) => {
    if (!confirm('Import this candidate?')) return;
    try {
      const response = await fetch(`/api/scraped-candidates/${candidateId}/import`, { method: 'POST' });
      const data = await response.json();
      if (data.success) { alert('Imported!'); loadCandidates().catch(() => {}); }
      else alert(data.error || 'Failed');
    } catch (err: any) { alert('Error: ' + err.message); }
  };

  const deleteCandidate = async (candidateId: number) => {
    if (!confirm('Delete?')) return;
    try { await fetch(`/api/scraped-candidates/${candidateId}`, { method: 'DELETE' }); loadCandidates().catch(() => {}); }
    catch (err) { console.error(err); }
  };

  const updateStatus = async (candidateId: number, status: string) => {
    try {
      await fetch(`/api/scraped-candidates/${candidateId}`, {
        method: 'PUT', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status })
      });
      loadCandidates().catch(() => {});
    } catch (err) { console.error(err); }
  };

  const saveNote = async () => {
    if (!selectedCandidate) return;
    try {
      await fetch(`/api/scraped-candidates/${selectedCandidate.id}`, {
        method: 'PUT', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ notes: note })
      });
      setShowNoteModal(false); setNote(''); setSelectedCandidate(null); loadCandidates().catch(() => {});
    } catch (err) { console.error(err); }
  };

  const runTest = async () => {
    setTestLoading(true); setTestResult(null); setError(null);
    try {
      const response = await fetch('/api/test-mycnajobs-scraper/test', { method: 'POST', headers: { 'Content-Type': 'application/json' } });
      const contentType = response.headers.get('content-type');
      if (!contentType || !contentType.includes('application/json')) { setError('Server error'); return; }
      const data = await response.json();
      if (data.success) setTestResult(data); else setError(data.error || 'Test failed');
    } catch (err: any) { setError(err.message || 'Error'); } finally { setTestLoading(false); }
  };

  const getStatusStyles = (status: string) => {
    switch(status) {
      case 'new': return 'bg-gradient-to-r from-blue-500 to-indigo-600 text-white';
      case 'contacted': return 'bg-gradient-to-r from-amber-500 to-orange-600 text-white';
      case 'interested': return 'bg-gradient-to-r from-emerald-500 to-teal-600 text-white';
      case 'imported': return 'bg-gradient-to-r from-purple-500 to-violet-600 text-white';
      default: return 'bg-gradient-to-r from-gray-400 to-slate-500 text-white';
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-indigo-50 via-purple-50 to-pink-50">
      {/* Header */}
      <header className="bg-white/90 backdrop-blur-sm shadow-lg border-b-2 border-indigo-200 sticky top-0 z-10">
        <div className="max-w-7xl mx-auto px-6 py-4">
          <div className="flex items-center gap-4">
            <Link to="/admin" className="w-12 h-12 rounded-xl bg-gradient-to-br from-indigo-100 to-purple-100 hover:from-indigo-200 hover:to-purple-200 flex items-center justify-center transition-all border-2 border-indigo-300 shadow-md hover:scale-105">
              <ArrowLeft className="w-5 h-5 text-indigo-600" />
            </Link>
            <div className="flex items-center gap-3">
              <div className="w-12 h-12 bg-gradient-to-br from-indigo-500 to-purple-600 rounded-xl flex items-center justify-center text-white shadow-lg">
                <Globe className="w-6 h-6" />
              </div>
              <div>
                <h1 className="text-2xl font-bold text-gray-900">MyCNAJobs Scraper</h1>
                <p className="text-sm text-indigo-600 font-semibold">Find and import candidates</p>
              </div>
            </div>
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-6 py-8">
        {/* Config */}
        {config && (
          <div className="bg-white rounded-2xl shadow-xl p-6 mb-6 border-2 border-indigo-200">
            <h3 className="font-bold text-gray-900 mb-4 flex items-center gap-2">
              <div className="w-10 h-10 bg-gradient-to-br from-indigo-500 to-purple-600 rounded-xl flex items-center justify-center text-white shadow-lg"><Globe className="w-5 h-5" /></div>
              Job Board Configuration
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="bg-gradient-to-r from-indigo-50 to-purple-50 rounded-xl p-3 border-2 border-indigo-200">
                <label className="text-xs font-bold text-indigo-600 uppercase">Job Board</label>
                <div className="text-sm font-bold text-gray-900 mt-1">{config.jobboardName}</div>
              </div>
              <div className="bg-gradient-to-r from-indigo-50 to-purple-50 rounded-xl p-3 border-2 border-indigo-200">
                <label className="text-xs font-bold text-indigo-600 uppercase">Auth Status</label>
                <div className="mt-1 flex items-center gap-2">
                  {config.hasCredentials ? (
                    <><CheckCircle2 className="w-4 h-4 text-emerald-600" /><span className="text-sm font-bold text-emerald-700">Configured</span></>
                  ) : (
                    <><AlertCircle className="w-4 h-4 text-amber-600" /><span className="text-sm font-bold text-amber-700">No Credentials</span></>
                  )}
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Test Button */}
        <div className="bg-gradient-to-r from-purple-50 to-pink-50 border-2 border-purple-200 rounded-2xl p-6 mb-6">
          <div className="flex items-center justify-between">
            <div className="flex-1">
              <h3 className="font-bold text-purple-900 mb-2">Test Scraper</h3>
              <p className="text-sm text-purple-700 font-medium">Run a test scrape without saving to database</p>
            </div>
            <button onClick={runTest} disabled={testLoading} className="ml-4 px-6 py-3 bg-gradient-to-r from-purple-500 to-pink-600 text-white font-bold rounded-xl hover:shadow-xl transition-all shadow-lg disabled:opacity-50 flex items-center gap-2">
              {testLoading ? <><Loader className="w-5 h-5 animate-spin" />Testing...</> : <><CheckCircle2 className="w-5 h-5" />Run Test</>}
            </button>
          </div>

          {testResult && (
            <div className="mt-4 bg-white rounded-xl p-4 border-2 border-purple-200">
              <div className="flex items-start gap-3 mb-3">
                <CheckCircle2 className="w-5 h-5 text-emerald-600 flex-shrink-0 mt-0.5" />
                <div className="flex-1">
                  <h4 className="font-bold text-gray-900 mb-1">Test Results</h4>
                  <p className="text-sm text-gray-700">{testResult.message}</p>
                </div>
              </div>
              <div className="bg-gradient-to-r from-emerald-50 to-teal-50 rounded-xl p-4 border-2 border-emerald-200">
                <div className="text-3xl font-black text-emerald-700">{testResult.results.candidatesFound}</div>
                <div className="text-sm text-emerald-600 font-semibold">Candidates Found</div>
              </div>
            </div>
          )}
        </div>

        {/* Notices */}
        <div className="bg-gradient-to-r from-blue-50 to-indigo-50 border-2 border-blue-200 rounded-2xl p-6 mb-6">
          <div className="flex gap-4">
            <CheckCircle2 className="w-6 h-6 text-blue-600 flex-shrink-0" />
            <div>
              <h3 className="font-bold text-blue-900 mb-2">Authentication Configured</h3>
              <p className="text-sm text-blue-700 font-medium">The scraper will automatically log in to MyCNAJobs.com using your configured credentials.</p>
            </div>
          </div>
        </div>

        <div className="bg-gradient-to-r from-amber-50 to-orange-50 border-2 border-amber-200 rounded-2xl p-6 mb-8">
          <div className="flex gap-4">
            <AlertCircle className="w-6 h-6 text-amber-600 flex-shrink-0" />
            <div>
              <h3 className="font-bold text-amber-900 mb-2">Important Guidelines</h3>
              <ul className="text-sm text-amber-800 space-y-1 font-medium">
                <li>• Scraper logs in automatically using your credentials</li>
                <li>• Verify candidate info before contacting</li>
                <li>• Comply with privacy laws and recruiting regulations</li>
              </ul>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          {/* Scraping Form */}
          <div className="bg-white rounded-2xl shadow-xl p-6 border-2 border-indigo-200">
            <div className="flex items-center gap-3 mb-6">
              <div className="w-12 h-12 bg-gradient-to-br from-blue-500 to-indigo-600 rounded-xl flex items-center justify-center text-white shadow-lg">
                <Download className="w-6 h-6" />
              </div>
              <h2 className="text-xl font-bold text-gray-900">Scrape Candidates</h2>
            </div>
            
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-bold text-gray-700 mb-2">MyCNAJobs.com URL</label>
                <div className="relative">
                  <Globe className="absolute left-3 top-1/2 transform -translate-y-1/2 w-5 h-5 text-gray-400" />
                  <input type="url" value={url} onChange={(e) => setUrl(e.target.value)} placeholder="https://www.mycnajobs.com/..." className="w-full pl-10 pr-4 py-3 bg-gradient-to-r from-gray-50 to-slate-50 border-2 border-gray-200 rounded-xl focus:ring-4 focus:ring-indigo-100 focus:border-indigo-400 font-medium" />
                </div>
              </div>

              <div>
                <label className="block text-sm font-bold text-gray-700 mb-2">Page Type</label>
                <select value={scrapeType} onChange={(e) => setScrapeType(e.target.value)} className="w-full px-4 py-3 bg-gradient-to-r from-gray-50 to-slate-50 border-2 border-gray-200 rounded-xl focus:ring-4 focus:ring-indigo-100 focus:border-indigo-400 font-medium">
                  <option value="search_results">Search Results (Multiple)</option>
                  <option value="candidate_profile">Candidate Profile (Single)</option>
                  <option value="job_posting">Job Posting (Applicants)</option>
                </select>
              </div>

              <button onClick={scrapeSingleUrl} disabled={loading || !url} className="w-full px-6 py-3 bg-gradient-to-r from-blue-500 to-indigo-600 text-white font-bold rounded-xl hover:shadow-xl transition-all shadow-lg disabled:opacity-50 flex items-center justify-center gap-2">
                {loading ? <><Loader className="w-5 h-5 animate-spin" />Scraping...</> : <><Search className="w-5 h-5" />Scrape This Page</>}
              </button>
            </div>

            {error && (
              <div className="mt-4 bg-gradient-to-r from-red-50 to-rose-50 border-2 border-red-200 rounded-xl p-4">
                <div className="flex gap-3"><AlertCircle className="w-5 h-5 text-red-600" /><p className="text-sm text-red-800 font-medium">{error}</p></div>
              </div>
            )}

            {result && (
              <div className="mt-4 bg-gradient-to-r from-emerald-50 to-teal-50 border-2 border-emerald-200 rounded-xl p-4">
                <div className="flex gap-3 mb-3"><CheckCircle2 className="w-5 h-5 text-emerald-600" /><p className="text-sm text-emerald-800 font-bold">{result.message}</p></div>
                <div className="grid grid-cols-3 gap-3">
                  <div className="text-center bg-white/60 rounded-xl p-3"><div className="text-2xl font-black text-gray-900">{result.results.scraped}</div><div className="text-xs text-gray-600 font-semibold">Found</div></div>
                  <div className="text-center bg-white/60 rounded-xl p-3"><div className="text-2xl font-black text-emerald-600">{result.results.created}</div><div className="text-xs text-gray-600 font-semibold">New</div></div>
                  <div className="text-center bg-white/60 rounded-xl p-3"><div className="text-2xl font-black text-blue-600">{result.results.existing}</div><div className="text-xs text-gray-600 font-semibold">Existing</div></div>
                </div>
              </div>
            )}
          </div>

          {/* How It Works */}
          <div className="bg-gradient-to-br from-blue-50 to-indigo-50 rounded-2xl p-6 border-2 border-blue-200">
            <h3 className="font-bold text-blue-900 mb-4 flex items-center gap-2">
              <div className="w-10 h-10 bg-gradient-to-br from-blue-500 to-indigo-600 rounded-xl flex items-center justify-center text-white shadow-lg"><Search className="w-5 h-5" /></div>
              How to Use
            </h3>
            <ol className="space-y-3 text-sm text-blue-900 font-medium">
              {['Visit MyCNAJobs.com', 'Search for candidates in your area', 'Copy the URL', 'Paste here and click "Scrape"', 'Review and import candidates'].map((step, idx) => (
                <li key={idx} className="flex items-start gap-3">
                  <span className="flex-shrink-0 w-7 h-7 rounded-full bg-gradient-to-r from-blue-500 to-indigo-600 text-white flex items-center justify-center text-xs font-black shadow-md">{idx + 1}</span>
                  <span>{step}</span>
                </li>
              ))}
            </ol>
          </div>
        </div>

        {/* Candidates Table */}
        <div className="mt-8 bg-white rounded-2xl shadow-xl border-2 border-indigo-200 overflow-hidden">
          <div className="p-6 border-b-2 border-indigo-100 bg-gradient-to-r from-indigo-50 to-purple-50">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-xl font-bold text-gray-900 flex items-center gap-3">
                <div className="w-10 h-10 bg-gradient-to-br from-indigo-500 to-purple-600 rounded-xl flex items-center justify-center text-white shadow-lg"><Users className="w-5 h-5" /></div>
                Scraped Candidates
              </h2>
              <button onClick={() => loadCandidates()} className="px-4 py-2.5 bg-gradient-to-r from-indigo-500 to-purple-600 text-white rounded-xl flex items-center gap-2 font-bold hover:shadow-lg transition-all shadow-md">
                <RefreshCw className="w-4 h-4" />Refresh
              </button>
            </div>
            <div className="flex items-center gap-3">
              <Filter className="w-5 h-5 text-indigo-600" />
              <select value={filterStatus} onChange={(e) => setFilterStatus(e.target.value)} className="px-4 py-2.5 bg-white border-2 border-indigo-200 rounded-xl focus:ring-4 focus:ring-indigo-100 focus:border-indigo-400 font-bold text-sm">
                <option value="all">All Candidates</option>
                <option value="new">New</option>
                <option value="contacted">Contacted</option>
                <option value="interested">Interested</option>
                <option value="not_interested">Not Interested</option>
                <option value="imported">Imported</option>
              </select>
            </div>
          </div>

          <div className="overflow-x-auto">
            {loadingCandidates ? (
              <div className="flex items-center justify-center py-12"><Loader className="w-10 h-10 animate-spin text-indigo-600" /></div>
            ) : candidates.length === 0 ? (
              <div className="text-center py-12">
                <div className="w-16 h-16 bg-gradient-to-br from-indigo-100 to-purple-100 rounded-2xl flex items-center justify-center mx-auto mb-3 shadow-lg"><Search className="w-8 h-8 text-indigo-500" /></div>
                <p className="text-gray-600 font-bold">No candidates found</p>
                <p className="text-sm text-gray-500 mt-1">Start by scraping MyCNAJobs URLs above</p>
              </div>
            ) : (
              <table className="w-full">
                <thead className="bg-gradient-to-r from-indigo-50 to-purple-50 border-b-2 border-indigo-200">
                  <tr>
                    {['Name', 'Contact', 'Location', 'Certifications', 'Experience', 'Status', 'Actions'].map(h => (
                      <th key={h} className="text-left px-6 py-4 text-xs font-black text-indigo-700 uppercase tracking-wider">{h}</th>
                    ))}
                  </tr>
                </thead>
                <tbody className="divide-y divide-indigo-100">
                  {candidates.map((candidate, idx) => (
                    <tr key={candidate.id} className={idx % 2 === 0 ? 'bg-white' : 'bg-indigo-50/30'}>
                      <td className="px-6 py-4">
                        <div className="font-bold text-gray-900">{candidate.firstName} {candidate.lastName}</div>
                        {candidate.notes && <div className="text-xs text-gray-500 mt-1 flex items-center gap-1"><StickyNote className="w-3 h-3" />{candidate.notes.substring(0, 30)}...</div>}
                      </td>
                      <td className="px-6 py-4"><div className="text-sm text-gray-900 font-medium">{candidate.email}</div><div className="text-xs text-gray-600">{candidate.phone}</div></td>
                      <td className="px-6 py-4 text-sm text-gray-700 font-medium">{candidate.location || 'N/A'}</td>
                      <td className="px-6 py-4">
                        <div className="flex flex-wrap gap-1">{candidate.certifications?.map((cert, i) => (<span key={i} className="px-2 py-1 bg-gradient-to-r from-blue-100 to-indigo-100 text-blue-700 text-xs rounded-lg font-bold border border-blue-200">{cert}</span>))}</div>
                      </td>
                      <td className="px-6 py-4 text-sm text-gray-700 font-medium">{candidate.experienceYears ? `${candidate.experienceYears} yrs` : 'N/A'}</td>
                      <td className="px-6 py-4">
                        <select value={candidate.status} onChange={(e) => updateStatus(candidate.id, e.target.value)} className={`text-xs px-3 py-1.5 rounded-xl font-bold shadow-sm ${getStatusStyles(candidate.status)}`}>
                          <option value="new">New</option>
                          <option value="contacted">Contacted</option>
                          <option value="interested">Interested</option>
                          <option value="not_interested">Not Interested</option>
                          <option value="imported">Imported</option>
                        </select>
                      </td>
                      <td className="px-6 py-4">
                        <div className="flex items-center gap-2">
                          <button onClick={() => importCandidate(candidate.id)} className="p-2 bg-gradient-to-r from-emerald-500 to-teal-600 text-white rounded-xl shadow-md hover:shadow-lg transition-all" title="Import"><UserPlus className="w-4 h-4" /></button>
                          <button onClick={() => { setSelectedCandidate(candidate); setNote(candidate.notes || ''); setShowNoteModal(true); }} className="p-2 bg-gradient-to-r from-blue-500 to-indigo-600 text-white rounded-xl shadow-md hover:shadow-lg transition-all" title="Note"><StickyNote className="w-4 h-4" /></button>
                          <a href={candidate.sourceUrl} target="_blank" rel="noopener noreferrer" className="p-2 bg-gradient-to-r from-gray-100 to-slate-100 text-gray-700 rounded-xl border-2 border-gray-200 hover:shadow-md transition-all" title="View Source"><ExternalLink className="w-4 h-4" /></a>
                          <button onClick={() => deleteCandidate(candidate.id)} className="p-2 bg-gradient-to-r from-red-500 to-rose-600 text-white rounded-xl shadow-md hover:shadow-lg transition-all" title="Delete"><Trash2 className="w-4 h-4" /></button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </div>
        </div>
      </main>

      {/* Note Modal */}
      {showNoteModal && selectedCandidate && (
        <div className="fixed inset-0 bg-black/40 backdrop-blur-sm flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-2xl shadow-2xl max-w-md w-full p-6 border-2 border-indigo-200">
            <h3 className="text-xl font-bold text-gray-900 mb-4 flex items-center gap-2">
              <div className="w-10 h-10 bg-gradient-to-br from-blue-500 to-indigo-600 rounded-xl flex items-center justify-center text-white shadow-lg"><StickyNote className="w-5 h-5" /></div>
              Add Note for {selectedCandidate.firstName}
            </h3>
            <textarea value={note} onChange={(e) => setNote(e.target.value)} rows={4} className="w-full px-4 py-3 bg-gradient-to-r from-gray-50 to-slate-50 border-2 border-gray-200 rounded-xl focus:ring-4 focus:ring-indigo-100 focus:border-indigo-400 font-medium" placeholder="Enter notes..." />
            <div className="flex gap-3 mt-4">
              <button onClick={saveNote} className="flex-1 px-4 py-3 bg-gradient-to-r from-blue-500 to-indigo-600 text-white rounded-xl font-bold hover:shadow-lg transition-all shadow-md">Save Note</button>
              <button onClick={() => { setShowNoteModal(false); setNote(''); setSelectedCandidate(null); }} className="flex-1 px-4 py-3 bg-gradient-to-r from-gray-100 to-slate-100 text-gray-700 rounded-xl font-bold border-2 border-gray-200 hover:from-gray-200 hover:to-slate-200 transition-all">Cancel</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
