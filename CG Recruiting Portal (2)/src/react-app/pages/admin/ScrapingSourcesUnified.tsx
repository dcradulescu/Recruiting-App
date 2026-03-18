import { useState, useEffect } from 'react';
import { Plus, Edit, Trash2, Play, History, Lock, Settings, RefreshCw, CheckCircle2, AlertCircle, Clock, Users } from 'lucide-react';

interface ScrapingSource {
  id: number;
  name: string;
  description: string | null;
  sourceType: string;
  baseUrl: string;
  loginUrl: string | null;
  scrapingUrl: string;
  username: string | null;
  password: string | null;
  apiKey: string | null;
  isEnabled: boolean;
  scrapeFrequency: string;
  scrapeIntervalMinutes: number;
  lastScrapedAt: string | null;
  nextScrapeAt: string | null;
  maxResultsPerRun: number;
  authenticationType: string;
  authConfig: string | null;
  fieldMappings: string | null;
}

interface HistoryEntry {
  id: number;
  runDate: string;
  candidatesFound: number;
  candidatesCreated: number;
  candidatesUpdated: number;
  candidatesSkipped: number;
  errorMessage: string | null;
  completedAt: string;
}

export default function ScrapingSourcesUnified() {
  const [sources, setSources] = useState<ScrapingSource[]>([]);
  const [selectedSource, setSelectedSource] = useState<ScrapingSource | null>(null);
  const [history, setHistory] = useState<HistoryEntry[]>([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [showHistory, setShowHistory] = useState(false);
  const [running, setRunning] = useState<number | null>(null);

  const [formData, setFormData] = useState({
    name: '',
    description: '',
    sourceType: 'job_board',
    baseUrl: '',
    loginUrl: '',
    scrapingUrl: '',
    username: '',
    password: '',
    apiKey: '',
    isEnabled: true,
    scrapeFrequency: 'hourly',
    scrapeIntervalMinutes: 60,
    maxResultsPerRun: 50,
    authenticationType: 'form',
    authConfig: '',
    fieldMappings: ''
  });

  useEffect(() => {
    loadSources();
  }, []);

  const loadSources = async () => {
    try {
      setLoading(true);
      const response = await fetch('/api/scraping-sources/sources');
      const data = await response.json();
      setSources(data.sources || []);
    } catch (error) {
      console.error('Failed to load sources:', error);
    } finally {
      setLoading(false);
    }
  };

  const loadHistory = async (sourceId: number) => {
    try {
      const response = await fetch(`/api/scraping-sources/sources/${sourceId}/history`);
      const data = await response.json();
      setHistory(data.history || []);
    } catch (error) {
      console.error('Failed to load history:', error);
    }
  };

  const handleCreate = () => {
    setSelectedSource(null);
    setFormData({
      name: '',
      description: '',
      sourceType: 'job_board',
      baseUrl: '',
      loginUrl: '',
      scrapingUrl: '',
      username: '',
      password: '',
      apiKey: '',
      isEnabled: true,
      scrapeFrequency: 'hourly',
      scrapeIntervalMinutes: 60,
      maxResultsPerRun: 50,
      authenticationType: 'form',
      authConfig: '',
      fieldMappings: ''
    });
    setShowForm(true);
  };

  const handleEdit = (source: ScrapingSource) => {
    setSelectedSource(source);
    setFormData({
      name: source.name,
      description: source.description || '',
      sourceType: source.sourceType,
      baseUrl: source.baseUrl,
      loginUrl: source.loginUrl || '',
      scrapingUrl: source.scrapingUrl,
      username: source.username || '',
      password: source.password || '',
      apiKey: source.apiKey || '',
      isEnabled: source.isEnabled,
      scrapeFrequency: source.scrapeFrequency,
      scrapeIntervalMinutes: source.scrapeIntervalMinutes,
      maxResultsPerRun: source.maxResultsPerRun,
      authenticationType: source.authenticationType,
      authConfig: source.authConfig || '',
      fieldMappings: source.fieldMappings || ''
    });
    setShowForm(true);
  };

  const handleSave = async () => {
    try {
      const url = selectedSource 
        ? `/api/scraping-sources/sources/${selectedSource.id}`
        : '/api/scraping-sources/sources';
      
      const method = selectedSource ? 'PUT' : 'POST';

      const response = await fetch(url, {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(formData)
      });

      const result = await response.json();

      if (result.success) {
        alert(selectedSource ? 'Source updated successfully!' : 'Source created successfully!');
        setShowForm(false);
        loadSources();
      } else {
        alert('Failed to save source: ' + result.error);
      }
    } catch (error) {
      alert('Failed to save source: ' + error);
    }
  };

  const handleDelete = async (id: number, name: string) => {
    if (!confirm(`Are you sure you want to delete "${name}"? This will also delete all history for this source.`)) {
      return;
    }

    try {
      const response = await fetch(`/api/scraping-sources/sources/${id}`, {
        method: 'DELETE'
      });

      const result = await response.json();

      if (result.success) {
        alert('Source deleted successfully!');
        loadSources();
      } else {
        alert('Failed to delete source: ' + result.error);
      }
    } catch (error) {
      alert('Failed to delete source: ' + error);
    }
  };

  const handleRun = async (id: number, name: string) => {
    try {
      setRunning(id);
      const response = await fetch(`/api/scraping-sources/sources/${id}/run`, {
        method: 'POST'
      });

      const result = await response.json();

      if (result.success) {
        alert(`Scraping started for "${name}"! This may take several minutes. Check the history for results.`);
        setTimeout(() => loadSources(), 5000);
      } else {
        alert('Failed to start scraping: ' + result.error);
      }
    } catch (error) {
      alert('Failed to start scraping: ' + error);
    } finally {
      setRunning(null);
    }
  };

  const handleShowHistory = async (source: ScrapingSource) => {
    setSelectedSource(source);
    await loadHistory(source.id);
    setShowHistory(true);
  };

  const getSourceTypeColor = (type: string) => {
    switch(type) {
      case 'ats': return 'from-blue-500 to-indigo-600';
      case 'marketplace': return 'from-teal-500 to-emerald-600';
      case 'job_board': return 'from-purple-500 to-pink-600';
      default: return 'from-gray-500 to-slate-600';
    }
  };

  const getSourceTypeBorder = (type: string) => {
    switch(type) {
      case 'ats': return 'border-blue-200';
      case 'marketplace': return 'border-teal-200';
      case 'job_board': return 'border-purple-200';
      default: return 'border-gray-200';
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-purple-50 via-pink-50 to-blue-50 p-8">
        <div className="text-center py-12">
          <div className="w-16 h-16 border-4 border-purple-500 border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
          <div className="text-gray-600 text-lg font-semibold">Loading scraping sources...</div>
        </div>
      </div>
    );
  }

  if (showForm) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-purple-50 via-pink-50 to-blue-50 p-8">
        <div className="max-w-4xl mx-auto">
          <div className="bg-white rounded-3xl shadow-2xl border-2 border-purple-200 p-8">
            <div className="flex items-center justify-between mb-8">
              <h1 className="text-3xl font-bold bg-gradient-to-r from-purple-600 to-pink-600 bg-clip-text text-transparent">
                {selectedSource ? 'Edit' : 'Create'} Scraping Source
              </h1>
              <button
                onClick={() => setShowForm(false)}
                className="px-6 py-2.5 bg-gradient-to-r from-gray-100 to-gray-200 hover:from-gray-200 hover:to-gray-300 text-gray-900 font-bold rounded-xl transition-all border-2 border-gray-300"
              >
                Cancel
              </button>
            </div>

            <div className="space-y-6">
              {/* Basic Info */}
              <div>
                <label className="block text-sm font-bold text-gray-700 mb-2">Name *</label>
                <input
                  type="text"
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  className="w-full px-4 py-3 border-2 border-purple-200 rounded-xl focus:outline-none focus:border-purple-500 focus:ring-4 focus:ring-purple-100"
                  placeholder="e.g., Indeed Job Board, ZipRecruiter ATS"
                />
              </div>

              <div>
                <label className="block text-sm font-bold text-gray-700 mb-2">Description</label>
                <textarea
                  value={formData.description}
                  onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                  className="w-full px-4 py-3 border-2 border-purple-200 rounded-xl focus:outline-none focus:border-purple-500 focus:ring-4 focus:ring-purple-100"
                  rows={2}
                  placeholder="Optional description"
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-bold text-gray-700 mb-2">Source Type</label>
                  <select
                    value={formData.sourceType}
                    onChange={(e) => setFormData({ ...formData, sourceType: e.target.value })}
                    className="w-full px-4 py-3 border-2 border-purple-200 rounded-xl focus:outline-none focus:border-purple-500 focus:ring-4 focus:ring-purple-100"
                  >
                    <option value="ats">ATS System</option>
                    <option value="marketplace">Resume Marketplace</option>
                    <option value="job_board">Job Board</option>
                    <option value="other">Other</option>
                  </select>
                </div>

                <div>
                  <label className="block text-sm font-bold text-gray-700 mb-2">Scrape Frequency</label>
                  <select
                    value={formData.scrapeFrequency}
                    onChange={(e) => setFormData({ ...formData, scrapeFrequency: e.target.value })}
                    className="w-full px-4 py-3 border-2 border-purple-200 rounded-xl focus:outline-none focus:border-purple-500 focus:ring-4 focus:ring-purple-100"
                  >
                    <option value="hourly">Hourly</option>
                    <option value="daily">Daily</option>
                    <option value="weekly">Weekly</option>
                    <option value="manual">Manual Only</option>
                  </select>
                </div>
              </div>

              {/* URLs */}
              <div>
                <label className="block text-sm font-bold text-gray-700 mb-2">Base URL *</label>
                <input
                  type="url"
                  value={formData.baseUrl}
                  onChange={(e) => setFormData({ ...formData, baseUrl: e.target.value })}
                  className="w-full px-4 py-3 border-2 border-purple-200 rounded-xl focus:outline-none focus:border-purple-500 focus:ring-4 focus:ring-purple-100"
                  placeholder="https://www.example.com"
                />
              </div>

              <div>
                <label className="block text-sm font-bold text-gray-700 mb-2">Login URL (if authentication required)</label>
                <input
                  type="url"
                  value={formData.loginUrl}
                  onChange={(e) => setFormData({ ...formData, loginUrl: e.target.value })}
                  className="w-full px-4 py-3 border-2 border-purple-200 rounded-xl focus:outline-none focus:border-purple-500 focus:ring-4 focus:ring-purple-100"
                  placeholder="https://www.example.com/login"
                />
              </div>

              <div>
                <label className="block text-sm font-bold text-gray-700 mb-2">Scraping URL *</label>
                <input
                  type="url"
                  value={formData.scrapingUrl}
                  onChange={(e) => setFormData({ ...formData, scrapingUrl: e.target.value })}
                  className="w-full px-4 py-3 border-2 border-purple-200 rounded-xl focus:outline-none focus:border-purple-500 focus:ring-4 focus:ring-purple-100"
                  placeholder="https://www.example.com/candidates"
                />
              </div>

              {/* Authentication */}
              <div className="bg-gradient-to-br from-blue-50 to-indigo-50 rounded-2xl p-6 border-2 border-blue-200">
                <h3 className="text-lg font-bold text-gray-900 mb-4 flex items-center gap-2">
                  <Lock className="w-5 h-5 text-blue-600" />
                  Authentication
                </h3>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-bold text-gray-700 mb-2">Username/Email</label>
                    <input
                      type="text"
                      value={formData.username}
                      onChange={(e) => setFormData({ ...formData, username: e.target.value })}
                      className="w-full px-4 py-3 border-2 border-blue-200 rounded-xl focus:outline-none focus:border-blue-500 focus:ring-4 focus:ring-blue-100"
                      placeholder="username@example.com"
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-bold text-gray-700 mb-2">Password</label>
                    <input
                      type="password"
                      value={formData.password}
                      onChange={(e) => setFormData({ ...formData, password: e.target.value })}
                      className="w-full px-4 py-3 border-2 border-blue-200 rounded-xl focus:outline-none focus:border-blue-500 focus:ring-4 focus:ring-blue-100"
                      placeholder="••••••••"
                    />
                  </div>
                </div>

                <div className="mt-4">
                  <label className="block text-sm font-bold text-gray-700 mb-2">API Key (optional)</label>
                  <input
                    type="text"
                    value={formData.apiKey}
                    onChange={(e) => setFormData({ ...formData, apiKey: e.target.value })}
                    className="w-full px-4 py-3 border-2 border-blue-200 rounded-xl focus:outline-none focus:border-blue-500 focus:ring-4 focus:ring-blue-100"
                    placeholder="Optional API key"
                  />
                </div>
              </div>

              {/* Settings */}
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-bold text-gray-700 mb-2">Interval (minutes)</label>
                  <input
                    type="number"
                    value={formData.scrapeIntervalMinutes}
                    onChange={(e) => setFormData({ ...formData, scrapeIntervalMinutes: parseInt(e.target.value) })}
                    className="w-full px-4 py-3 border-2 border-purple-200 rounded-xl focus:outline-none focus:border-purple-500 focus:ring-4 focus:ring-purple-100"
                    min="15"
                  />
                </div>

                <div>
                  <label className="block text-sm font-bold text-gray-700 mb-2">Max Results Per Run</label>
                  <input
                    type="number"
                    value={formData.maxResultsPerRun}
                    onChange={(e) => setFormData({ ...formData, maxResultsPerRun: parseInt(e.target.value) })}
                    className="w-full px-4 py-3 border-2 border-purple-200 rounded-xl focus:outline-none focus:border-purple-500 focus:ring-4 focus:ring-purple-100"
                    min="1"
                  />
                </div>
              </div>

              <div className="flex items-center gap-3 p-4 bg-gradient-to-r from-purple-50 to-pink-50 rounded-xl border-2 border-purple-200">
                <input
                  type="checkbox"
                  id="isEnabled"
                  checked={formData.isEnabled}
                  onChange={(e) => setFormData({ ...formData, isEnabled: e.target.checked })}
                  className="w-5 h-5 text-purple-600 border-2 border-purple-300 rounded"
                />
                <label htmlFor="isEnabled" className="text-sm font-bold text-gray-700">
                  Enable this source for automatic scraping
                </label>
              </div>

              <div className="flex gap-4">
                <button
                  onClick={handleSave}
                  className="flex-1 px-6 py-3 bg-gradient-to-r from-purple-500 to-pink-600 hover:from-purple-600 hover:to-pink-700 text-white font-bold rounded-xl transition-all shadow-lg"
                >
                  {selectedSource ? 'Save Changes' : 'Create Source'}
                </button>
                <button
                  onClick={() => setShowForm(false)}
                  className="px-6 py-3 bg-gradient-to-r from-gray-100 to-gray-200 hover:from-gray-200 hover:to-gray-300 text-gray-900 font-bold rounded-xl transition-all border-2 border-gray-300"
                >
                  Cancel
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (showHistory && selectedSource) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-purple-50 via-pink-50 to-blue-50 p-8">
        <div className="max-w-6xl mx-auto">
          <div className="bg-white rounded-3xl shadow-2xl border-2 border-purple-200 p-8">
            <div className="flex items-center justify-between mb-8">
              <div>
                <h1 className="text-3xl font-bold bg-gradient-to-r from-purple-600 to-pink-600 bg-clip-text text-transparent mb-2">
                  Scraping History
                </h1>
                <p className="text-gray-600 font-semibold">{selectedSource.name}</p>
              </div>
              <button
                onClick={() => setShowHistory(false)}
                className="px-6 py-2.5 bg-gradient-to-r from-gray-100 to-gray-200 hover:from-gray-200 hover:to-gray-300 text-gray-900 font-bold rounded-xl transition-all border-2 border-gray-300"
              >
                Back
              </button>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full">
                <thead>
                  <tr className="bg-gradient-to-r from-purple-100 to-pink-100 border-b-2 border-purple-200">
                    <th className="px-6 py-4 text-left text-sm font-bold text-gray-900">Run Date</th>
                    <th className="px-6 py-4 text-left text-sm font-bold text-gray-900">Found</th>
                    <th className="px-6 py-4 text-left text-sm font-bold text-gray-900">Created</th>
                    <th className="px-6 py-4 text-left text-sm font-bold text-gray-900">Updated</th>
                    <th className="px-6 py-4 text-left text-sm font-bold text-gray-900">Skipped</th>
                    <th className="px-6 py-4 text-left text-sm font-bold text-gray-900">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-purple-100">
                  {history.map((entry) => (
                    <tr key={entry.id} className="hover:bg-purple-50 transition-colors">
                      <td className="px-6 py-4 text-sm font-medium text-gray-900">
                        {new Date(entry.runDate).toLocaleString()}
                      </td>
                      <td className="px-6 py-4 text-sm font-bold text-gray-900">{entry.candidatesFound}</td>
                      <td className="px-6 py-4">
                        <span className="px-3 py-1 bg-green-100 text-green-700 rounded-lg font-bold text-sm">
                          {entry.candidatesCreated}
                        </span>
                      </td>
                      <td className="px-6 py-4">
                        <span className="px-3 py-1 bg-blue-100 text-blue-700 rounded-lg font-bold text-sm">
                          {entry.candidatesUpdated}
                        </span>
                      </td>
                      <td className="px-6 py-4 text-sm font-bold text-gray-600">{entry.candidatesSkipped}</td>
                      <td className="px-6 py-4">
                        {entry.errorMessage ? (
                          <span className="px-3 py-1 bg-red-100 text-red-700 rounded-lg font-bold text-sm" title={entry.errorMessage}>
                            Error
                          </span>
                        ) : (
                          <span className="px-3 py-1 bg-green-100 text-green-700 rounded-lg font-bold text-sm">
                            Success
                          </span>
                        )}
                      </td>
                    </tr>
                  ))}
                  {history.length === 0 && (
                    <tr>
                      <td colSpan={6} className="px-6 py-12 text-center text-gray-500 font-medium">
                        No scraping history yet
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-purple-50 via-pink-50 to-blue-50 p-8">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="bg-white rounded-3xl shadow-2xl border-2 border-purple-200 p-8 mb-8">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-4xl font-bold bg-gradient-to-r from-purple-600 to-pink-600 bg-clip-text text-transparent mb-2">
                Job Board & ATS Scrapers
              </h1>
              <p className="text-gray-600 font-semibold text-lg">
                Manage all your scraping sources in one place
              </p>
            </div>
            <button
              onClick={handleCreate}
              className="px-8 py-4 bg-gradient-to-r from-purple-500 to-pink-600 hover:from-purple-600 hover:to-pink-700 text-white font-bold rounded-2xl transition-all shadow-lg hover:shadow-xl hover:scale-105 flex items-center gap-3"
            >
              <Plus className="w-6 h-6" />
              Add Source
            </button>
          </div>
        </div>

        {/* Stats Summary */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
          <div className="bg-white rounded-2xl shadow-lg border-2 border-blue-200 p-6">
            <div className="flex items-center justify-between mb-3">
              <span className="text-sm font-bold text-blue-700 uppercase tracking-wide">Total Sources</span>
              <Users className="w-10 h-10 text-blue-500" />
            </div>
            <div className="text-4xl font-black text-gray-900">{sources.length}</div>
          </div>

          <div className="bg-white rounded-2xl shadow-lg border-2 border-green-200 p-6">
            <div className="flex items-center justify-between mb-3">
              <span className="text-sm font-bold text-green-700 uppercase tracking-wide">Active</span>
              <CheckCircle2 className="w-10 h-10 text-green-500" />
            </div>
            <div className="text-4xl font-black text-gray-900">{sources.filter(s => s.isEnabled).length}</div>
          </div>

          <div className="bg-white rounded-2xl shadow-lg border-2 border-gray-200 p-6">
            <div className="flex items-center justify-between mb-3">
              <span className="text-sm font-bold text-gray-700 uppercase tracking-wide">Inactive</span>
              <AlertCircle className="w-10 h-10 text-gray-500" />
            </div>
            <div className="text-4xl font-black text-gray-900">{sources.filter(s => !s.isEnabled).length}</div>
          </div>

          <div className="bg-white rounded-2xl shadow-lg border-2 border-purple-200 p-6">
            <div className="flex items-center justify-between mb-3">
              <span className="text-sm font-bold text-purple-700 uppercase tracking-wide">Running</span>
              <RefreshCw className={`w-10 h-10 text-purple-500 ${running ? 'animate-spin' : ''}`} />
            </div>
            <div className="text-4xl font-black text-gray-900">{running ? '1' : '0'}</div>
          </div>
        </div>

        {/* Sources Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {sources.map((source) => (
            <div
              key={source.id}
              className={`bg-white rounded-2xl shadow-xl border-2 ${getSourceTypeBorder(source.sourceType)} p-6 hover:shadow-2xl hover:scale-105 transition-all`}
            >
              <div className="flex items-start justify-between mb-4">
                <div className="flex-1">
                  <div className="flex items-center gap-3 mb-2">
                    <h3 className="text-xl font-bold text-gray-900">{source.name}</h3>
                    {source.isEnabled ? (
                      <CheckCircle2 className="w-5 h-5 text-green-500" />
                    ) : (
                      <AlertCircle className="w-5 h-5 text-gray-400" />
                    )}
                  </div>
                  <p className="text-sm text-gray-600 mb-3">{source.description || 'No description'}</p>
                  <span className={`inline-block px-3 py-1 rounded-lg text-xs font-bold text-white bg-gradient-to-r ${getSourceTypeColor(source.sourceType)} shadow-md`}>
                    {source.sourceType.toUpperCase()}
                  </span>
                </div>
              </div>

              <div className="space-y-2 mb-4 text-sm">
                <div className="flex items-center gap-2">
                  <Clock className="w-4 h-4 text-gray-500" />
                  <span className="font-bold text-gray-700">Frequency:</span>
                  <span className="text-gray-900">{source.scrapeFrequency}</span>
                </div>
                <div className="flex items-center gap-2">
                  <Users className="w-4 h-4 text-gray-500" />
                  <span className="font-bold text-gray-700">Max per run:</span>
                  <span className="text-gray-900">{source.maxResultsPerRun}</span>
                </div>
                {source.lastScrapedAt && (
                  <div className="flex items-center gap-2">
                    <History className="w-4 h-4 text-gray-500" />
                    <span className="font-bold text-gray-700">Last run:</span>
                    <span className="text-gray-900 text-xs">
                      {new Date(source.lastScrapedAt).toLocaleDateString()}
                    </span>
                  </div>
                )}
              </div>

              <div className="grid grid-cols-2 gap-2">
                <button
                  onClick={() => handleRun(source.id, source.name)}
                  disabled={running === source.id || !source.isEnabled}
                  className={`px-4 py-2.5 rounded-xl font-bold text-sm transition-all flex items-center justify-center gap-2 shadow-md ${
                    running === source.id || !source.isEnabled
                      ? 'bg-gray-200 text-gray-500 cursor-not-allowed'
                      : 'bg-gradient-to-r from-green-500 to-emerald-600 hover:from-green-600 hover:to-emerald-700 text-white hover:shadow-lg'
                  }`}
                >
                  <Play className="w-4 h-4" />
                  {running === source.id ? 'Running...' : 'Run'}
                </button>
                <button
                  onClick={() => handleShowHistory(source)}
                  className="px-4 py-2.5 bg-gradient-to-r from-blue-100 to-indigo-100 hover:from-blue-200 hover:to-indigo-200 text-gray-900 font-bold rounded-xl transition-all border-2 border-blue-200 shadow-md hover:shadow-lg"
                >
                  <History className="w-4 h-4 mx-auto" />
                </button>
              </div>

              <div className="grid grid-cols-2 gap-2 mt-2">
                <button
                  onClick={() => handleEdit(source)}
                  className="px-4 py-2.5 bg-gradient-to-r from-purple-100 to-pink-100 hover:from-purple-200 hover:to-pink-200 text-gray-900 font-bold rounded-xl transition-all border-2 border-purple-200 shadow-md hover:shadow-lg flex items-center justify-center gap-2"
                >
                  <Edit className="w-4 h-4" />
                  Edit
                </button>
                <button
                  onClick={() => handleDelete(source.id, source.name)}
                  className="px-4 py-2.5 bg-gradient-to-r from-red-100 to-rose-100 hover:from-red-200 hover:to-rose-200 text-gray-900 font-bold rounded-xl transition-all border-2 border-red-200 shadow-md hover:shadow-lg flex items-center justify-center gap-2"
                >
                  <Trash2 className="w-4 h-4" />
                  Delete
                </button>
              </div>
            </div>
          ))}

          {sources.length === 0 && (
            <div className="col-span-full bg-white rounded-2xl shadow-xl border-2 border-purple-200 p-16 text-center">
              <div className="w-20 h-20 bg-gradient-to-br from-purple-100 to-pink-100 rounded-3xl flex items-center justify-center mx-auto mb-6 shadow-lg">
                <Settings className="w-10 h-10 text-purple-500" />
              </div>
              <h3 className="text-2xl font-bold text-gray-900 mb-3">No Scraping Sources</h3>
              <p className="text-gray-600 mb-8 max-w-md mx-auto">
                Get started by adding your first job board or ATS scraping source. You can add unlimited sources and manage them all in one place.
              </p>
              <button
                onClick={handleCreate}
                className="px-8 py-4 bg-gradient-to-r from-purple-500 to-pink-600 hover:from-purple-600 hover:to-pink-700 text-white font-bold rounded-2xl transition-all shadow-lg hover:shadow-xl inline-flex items-center gap-3"
              >
                <Plus className="w-6 h-6" />
                Add Your First Source
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
