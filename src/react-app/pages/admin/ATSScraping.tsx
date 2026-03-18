import { useState, useEffect } from "react";
import { RefreshCw, Clock, CheckCircle2, XCircle, Settings, ExternalLink, Calendar } from "lucide-react";

interface ATSConfig {
  isEnabled: boolean;
  scrapeIntervalMinutes: number;
  atsUrl: string;
  lastRunAt: string | null;
}

interface ATSHistoryEntry {
  id: number;
  runDate: string;
  applicantsFound: number;
  applicantsCreated: number;
  applicantsUpdated: number;
  applicantsSkipped: number;
  errorMessage: string | null;
  completedAt: string;
}

export default function ATSScraping() {
  const [config, setConfig] = useState<ATSConfig | null>(null);
  const [history, setHistory] = useState<ATSHistoryEntry[]>([]);
  const [loading, setLoading] = useState(true);
  const [running, setRunning] = useState(false);
  const [editMode, setEditMode] = useState(false);
  const [formData, setFormData] = useState({
    isEnabled: true,
    scrapeIntervalMinutes: 60,
    atsUrl: ''
  });

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    try {
      setLoading(true);
      const [configRes, historyRes] = await Promise.all([
        fetch('/api/ats-scraping/config'),
        fetch('/api/ats-scraping/history')
      ]);

      const configData = await configRes.json();
      const historyData = await historyRes.json();

      if (configData.config) {
        setConfig(configData.config);
        setFormData({
          isEnabled: configData.config.isEnabled,
          scrapeIntervalMinutes: configData.config.scrapeIntervalMinutes,
          atsUrl: configData.config.atsUrl
        });
      }

      setHistory(historyData.history || []);
    } catch (error) {
      console.error('Failed to load data:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleRunNow = async () => {
    try {
      setRunning(true);
      const response = await fetch('/api/ats-scraping/run-now', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        }
      });

      // Check if response is OK
      if (!response.ok) {
        const text = await response.text();
        console.error('Response not OK:', response.status, text);
        alert(`Failed to start ATS scraping: HTTP ${response.status} - ${text}`);
        return;
      }

      // Try to parse JSON
      let result;
      try {
        result = await response.json();
      } catch (parseError) {
        const text = await response.text();
        console.error('JSON parse error. Response was:', text);
        alert('Server returned invalid response. Check console for details.');
        return;
      }

      if (result.success) {
        alert('ATS scraping started! This may take several minutes. Check the history table below for results.');
        setTimeout(() => loadData(), 5000);
      } else {
        alert('Failed to start ATS scraping: ' + (result.error || 'Unknown error'));
      }
    } catch (error) {
      console.error('Error running ATS scraper:', error);
      alert('Failed to run ATS scraper: ' + error);
    } finally {
      setRunning(false);
    }
  };

  const handleSaveConfig = async () => {
    try {
      const response = await fetch('/api/ats-scraping/config', {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify(formData)
      });

      const result = await response.json();

      if (result.success) {
        setConfig(result.config);
        setEditMode(false);
        alert('Configuration saved successfully!');
      } else {
        alert('Failed to save configuration: ' + result.error);
      }
    } catch (error) {
      alert('Failed to save configuration: ' + error);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-blue-50 via-indigo-50 to-purple-50 p-8 flex items-center justify-center">
        <div className="text-lg text-gray-600">Loading...</div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-indigo-50 to-purple-50 p-8">
      <div className="max-w-6xl mx-auto space-y-6">
        {/* Header */}
        <div className="bg-white rounded-2xl shadow-lg border-2 border-blue-100 p-8">
          <div className="flex items-start justify-between mb-6">
            <div>
              <h1 className="text-3xl font-bold bg-gradient-to-r from-blue-600 to-indigo-600 bg-clip-text text-transparent mb-2">
                ATS Applicant Scraping
              </h1>
              <p className="text-gray-600">
                Automatically check for new job applicants from your MyCNAJobs ATS every hour
              </p>
            </div>
            <button
              onClick={() => setEditMode(!editMode)}
              className="px-4 py-2 bg-gradient-to-r from-blue-500 to-indigo-500 text-white rounded-xl hover:shadow-lg transition-all duration-200 flex items-center gap-2"
            >
              <Settings className="w-4 h-4" />
              {editMode ? 'Cancel' : 'Configure'}
            </button>
          </div>

          {/* Current Status */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="bg-gradient-to-br from-green-50 to-emerald-50 rounded-xl p-4 border-2 border-green-200">
              <div className="flex items-center gap-3">
                <div className={`w-12 h-12 rounded-full flex items-center justify-center ${config?.isEnabled ? 'bg-green-500' : 'bg-gray-400'}`}>
                  {config?.isEnabled ? <CheckCircle2 className="w-6 h-6 text-white" /> : <XCircle className="w-6 h-6 text-white" />}
                </div>
                <div>
                  <p className="text-xs font-semibold text-green-700 uppercase tracking-wide">Status</p>
                  <p className="text-lg font-bold text-gray-900">{config?.isEnabled ? 'Active' : 'Disabled'}</p>
                </div>
              </div>
            </div>

            <div className="bg-gradient-to-br from-blue-50 to-cyan-50 rounded-xl p-4 border-2 border-blue-200">
              <div className="flex items-center gap-3">
                <div className="w-12 h-12 rounded-full bg-gradient-to-br from-blue-500 to-cyan-500 flex items-center justify-center">
                  <Clock className="w-6 h-6 text-white" />
                </div>
                <div>
                  <p className="text-xs font-semibold text-blue-700 uppercase tracking-wide">Interval</p>
                  <p className="text-lg font-bold text-gray-900">Every {config?.scrapeIntervalMinutes || 60} min</p>
                </div>
              </div>
            </div>

            <div className="bg-gradient-to-br from-purple-50 to-pink-50 rounded-xl p-4 border-2 border-purple-200">
              <div className="flex items-center gap-3">
                <div className="w-12 h-12 rounded-full bg-gradient-to-br from-purple-500 to-pink-500 flex items-center justify-center">
                  <Calendar className="w-6 h-6 text-white" />
                </div>
                <div>
                  <p className="text-xs font-semibold text-purple-700 uppercase tracking-wide">Last Run</p>
                  <p className="text-sm font-bold text-gray-900">
                    {config?.lastRunAt ? new Date(config.lastRunAt).toLocaleString() : 'Never'}
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Configuration Form */}
        {editMode && (
          <div className="bg-white rounded-2xl shadow-lg border-2 border-blue-100 p-8">
            <h2 className="text-2xl font-bold text-gray-900 mb-6">Configuration</h2>
            
            <div className="space-y-6">
              <div>
                <label className="flex items-center gap-3 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={formData.isEnabled}
                    onChange={(e) => setFormData({ ...formData, isEnabled: e.target.checked })}
                    className="w-6 h-6 rounded border-gray-300 text-blue-600 focus:ring-blue-500"
                  />
                  <div>
                    <p className="font-semibold text-gray-900">Enable Automatic ATS Scraping</p>
                    <p className="text-sm text-gray-500">Automatically check for new applicants every hour</p>
                  </div>
                </label>
              </div>

              <div>
                <label className="block text-sm font-bold text-gray-700 mb-2">
                  Scrape Interval (Minutes)
                </label>
                <input
                  type="number"
                  min="15"
                  max="1440"
                  value={formData.scrapeIntervalMinutes}
                  onChange={(e) => setFormData({ ...formData, scrapeIntervalMinutes: parseInt(e.target.value) })}
                  className="w-full px-4 py-3 bg-gradient-to-r from-gray-50 to-slate-50 border-2 border-gray-200 rounded-xl focus:ring-4 focus:ring-blue-100 focus:border-blue-400 font-medium"
                />
                <p className="text-sm text-gray-500 mt-1">How often to check for new applicants (15-1440 minutes)</p>
              </div>

              <div>
                <label className="block text-sm font-bold text-gray-700 mb-2">
                  MyCNAJobs ATS URL
                </label>
                <input
                  type="url"
                  value={formData.atsUrl}
                  onChange={(e) => setFormData({ ...formData, atsUrl: e.target.value })}
                  className="w-full px-4 py-3 bg-gradient-to-r from-gray-50 to-slate-50 border-2 border-gray-200 rounded-xl focus:ring-4 focus:ring-blue-100 focus:border-blue-400 font-medium"
                  placeholder="https://www.mycnajobs.com/ats/?jobId=0&atsStatus[]=1"
                />
                <p className="text-sm text-gray-500 mt-1">
                  The ATS URL from MyCNAJobs showing your job applicants
                </p>
              </div>

              <div className="flex gap-3">
                <button
                  onClick={handleSaveConfig}
                  className="px-6 py-3 bg-gradient-to-r from-blue-500 to-indigo-500 text-white font-semibold rounded-xl hover:shadow-lg transition-all duration-200"
                >
                  Save Configuration
                </button>
                <button
                  onClick={() => setEditMode(false)}
                  className="px-6 py-3 bg-gray-200 text-gray-700 font-semibold rounded-xl hover:bg-gray-300 transition-all duration-200"
                >
                  Cancel
                </button>
              </div>
            </div>
          </div>
        )}

        {/* Manual Run */}
        <div className="bg-white rounded-2xl shadow-lg border-2 border-blue-100 p-8">
          <h2 className="text-2xl font-bold text-gray-900 mb-4">Manual Run</h2>
          <p className="text-gray-600 mb-6">
            Click the button below to manually check for new applicants right now. This may take several minutes.
          </p>
          <button
            onClick={handleRunNow}
            disabled={running}
            className="px-8 py-4 bg-gradient-to-r from-green-500 to-emerald-500 text-white font-bold rounded-xl hover:shadow-xl transition-all duration-200 disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-3"
          >
            <RefreshCw className={`w-5 h-5 ${running ? 'animate-spin' : ''}`} />
            {running ? 'Running...' : 'Run ATS Scraper Now'}
          </button>
        </div>

        {/* Scraping History */}
        <div className="bg-white rounded-2xl shadow-lg border-2 border-blue-100 p-8">
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-2xl font-bold text-gray-900">Scraping History</h2>
            <button
              onClick={loadData}
              className="px-4 py-2 bg-gray-100 hover:bg-gray-200 rounded-lg text-sm font-medium text-gray-700 transition-colors"
            >
              Refresh
            </button>
          </div>

          {history.length === 0 ? (
            <p className="text-gray-500 text-center py-8">No scraping history yet</p>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead>
                  <tr className="bg-gradient-to-r from-blue-50 to-indigo-50 border-b-2 border-blue-200">
                    <th className="px-6 py-4 text-left text-xs font-bold text-blue-900 uppercase tracking-wider">Date</th>
                    <th className="px-6 py-4 text-left text-xs font-bold text-blue-900 uppercase tracking-wider">Found</th>
                    <th className="px-6 py-4 text-left text-xs font-bold text-blue-900 uppercase tracking-wider">Created</th>
                    <th className="px-6 py-4 text-left text-xs font-bold text-blue-900 uppercase tracking-wider">Updated</th>
                    <th className="px-6 py-4 text-left text-xs font-bold text-blue-900 uppercase tracking-wider">Skipped</th>
                    <th className="px-6 py-4 text-left text-xs font-bold text-blue-900 uppercase tracking-wider">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-200">
                  {history.map((entry) => (
                    <tr key={entry.id} className="hover:bg-blue-50 transition-colors">
                      <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">
                        {new Date(entry.runDate).toLocaleString()}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-700 font-semibold">
                        {entry.applicantsFound}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <span className="px-3 py-1 rounded-full bg-green-100 text-green-800 text-sm font-semibold">
                          {entry.applicantsCreated} new
                        </span>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <span className="px-3 py-1 rounded-full bg-blue-100 text-blue-800 text-sm font-semibold">
                          {entry.applicantsUpdated} updated
                        </span>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                        {entry.applicantsSkipped}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        {entry.errorMessage ? (
                          <span className="px-3 py-1 rounded-full bg-red-100 text-red-800 text-xs font-semibold" title={entry.errorMessage}>
                            Error
                          </span>
                        ) : (
                          <span className="px-3 py-1 rounded-full bg-green-100 text-green-800 text-xs font-semibold">
                            Success
                          </span>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>

        {/* Info Box */}
        <div className="bg-gradient-to-br from-blue-100 to-indigo-100 rounded-2xl border-2 border-blue-300 p-6">
          <h3 className="font-bold text-blue-900 mb-3 flex items-center gap-2">
            <ExternalLink className="w-5 h-5" />
            How ATS Scraping Works
          </h3>
          <ul className="space-y-2 text-sm text-blue-900">
            <li>• <strong>ATS Applicants:</strong> People who applied to YOUR specific job postings on MyCNAJobs</li>
            <li>• <strong>Automatic:</strong> Runs every hour to check for new applicants</li>
            <li>• <strong>Smart Deduplication:</strong> Won't create duplicates if applicant already exists</li>
            <li>• <strong>Webhook Integration:</strong> New applicants automatically trigger Zapier webhooks</li>
            <li>• <strong>Pipeline Ready:</strong> All applicants automatically enter your recruitment pipeline</li>
          </ul>
        </div>
      </div>
    </div>
  );
}
