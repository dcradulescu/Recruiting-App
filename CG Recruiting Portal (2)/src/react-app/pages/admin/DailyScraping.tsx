import { useState, useEffect } from "react";
import { Link } from "react-router";
import { Calendar, Clock, Users, TrendingUp, Play, CheckCircle, XCircle, AlertCircle, ArrowLeft, Settings } from "lucide-react";

interface Config {
  id: number;
  isEnabled: boolean;
  dailyLimit: number;
  monthlyViewLimit: number;
  searchUrl: string;
  lastRunAt: string | null;
}

interface HistoryRecord {
  id: number;
  runDate: string;
  candidatesScraped: number;
  candidatesCreated: number;
  candidatesSkipped: number;
  viewsUsed: number;
  errorMessage: string | null;
  completedAt: string;
  createdAt: string;
}

export default function DailyScraping() {
  const [config, setConfig] = useState<Config | null>(null);
  const [monthlyViews, setMonthlyViews] = useState(0);
  const [viewsRemaining, setViewsRemaining] = useState(0);
  const [percentUsed, setPercentUsed] = useState(0);
  const [history, setHistory] = useState<HistoryRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [running, setRunning] = useState(false);

  const [formData, setFormData] = useState({ isEnabled: true, dailyLimit: 12, monthlyViewLimit: 350, searchUrl: "" });

  useEffect(() => { loadData(); }, []);

  const loadData = async () => {
    try {
      setLoading(true);
      const configRes = await fetch("/api/daily-scraping/config");
      const configData = await configRes.json();
      if (configData.config) {
        setConfig(configData.config);
        setMonthlyViews(configData.monthlyViews);
        setViewsRemaining(configData.viewsRemaining);
        setPercentUsed(configData.percentUsed);
        setFormData({ isEnabled: configData.config.isEnabled, dailyLimit: configData.config.dailyLimit, monthlyViewLimit: configData.config.monthlyViewLimit, searchUrl: configData.config.searchUrl });
      }
      const historyRes = await fetch("/api/daily-scraping/history?limit=30");
      const historyData = await historyRes.json();
      setHistory(historyData.history || []);
    } catch (error) { console.error("Error:", error); } finally { setLoading(false); }
  };

  const handleSave = async () => {
    try {
      setSaving(true);
      const res = await fetch("/api/daily-scraping/config", { method: "PUT", headers: { "Content-Type": "application/json" }, body: JSON.stringify(formData) });
      if (!res.ok) throw new Error("Failed");
      await loadData();
      alert("Configuration saved!");
    } catch (error) { alert("Failed to save"); } finally { setSaving(false); }
  };

  const handleRunNow = async () => {
    if (!confirm("Run scraping job now? This will scrape up to your daily limit and may take several minutes to complete.")) return;
    try {
      setRunning(true);
      const res = await fetch("/api/daily-scraping/run-now", { method: "POST" });
      const data = await res.json();
      if (res.ok && data.success) { 
        alert(data.message); 
        // Reload data after a short delay to show the job started
        setTimeout(() => loadData(), 1000);
      } else { 
        alert(data.error || data.message || "Failed to start scraping job"); 
      }
    } catch (error) { 
      console.error("Error:", error);
      alert("Failed to start scraping job. Check the console for details."); 
    } finally { 
      setRunning(false); 
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-teal-50 via-emerald-50 to-cyan-50 flex items-center justify-center">
        <div className="text-center">
          <div className="w-16 h-16 border-4 border-teal-500 border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
          <p className="text-gray-600 font-semibold">Loading configuration...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-teal-50 via-emerald-50 to-cyan-50">
      {/* Header */}
      <header className="bg-white/90 backdrop-blur-sm shadow-lg border-b-2 border-teal-200 sticky top-0 z-10">
        <div className="max-w-6xl mx-auto px-6 py-4">
          <div className="flex items-center gap-4">
            <Link to="/admin" className="w-12 h-12 rounded-xl bg-gradient-to-br from-teal-100 to-emerald-100 hover:from-teal-200 hover:to-emerald-200 flex items-center justify-center transition-all border-2 border-teal-300 shadow-md hover:scale-105">
              <ArrowLeft className="w-5 h-5 text-teal-600" />
            </Link>
            <div className="flex items-center gap-3">
              <div className="w-12 h-12 bg-gradient-to-br from-teal-500 to-emerald-600 rounded-xl flex items-center justify-center text-white shadow-lg">
                <Settings className="w-6 h-6" />
              </div>
              <div>
                <h1 className="text-2xl font-bold text-gray-900">Daily Scraping</h1>
                <p className="text-sm text-teal-600 font-semibold">MyCNAJobs Resume Marketplace (350 views/month)</p>
              </div>
            </div>
          </div>
        </div>
      </header>

      <main className="max-w-6xl mx-auto px-6 py-8 space-y-6">
        {/* Stats */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          {[
            { label: 'Daily Limit', value: config?.dailyLimit || 0, icon: Calendar, color: 'from-blue-500 to-indigo-600', bg: 'from-blue-50 to-indigo-50', border: 'border-blue-200' },
            { label: 'Monthly Views', value: `${monthlyViews}/${config?.monthlyViewLimit || 0}`, icon: Users, color: 'from-emerald-500 to-teal-600', bg: 'from-emerald-50 to-teal-50', border: 'border-emerald-200' },
            { label: 'Remaining', value: viewsRemaining, icon: TrendingUp, color: 'from-purple-500 to-violet-600', bg: 'from-purple-50 to-violet-50', border: 'border-purple-200' },
            { label: 'Usage', value: `${percentUsed}%`, icon: Clock, color: 'from-amber-500 to-orange-600', bg: 'from-amber-50 to-orange-50', border: 'border-amber-200' },
          ].map((stat, idx) => (
            <div key={idx} className={`bg-gradient-to-br ${stat.bg} rounded-2xl p-5 shadow-lg border-2 ${stat.border}`}>
              <div className="flex items-center justify-between mb-3">
                <span className="text-sm text-gray-600 font-semibold">{stat.label}</span>
                <div className={`w-10 h-10 bg-gradient-to-br ${stat.color} rounded-xl flex items-center justify-center text-white shadow-lg`}>
                  <stat.icon className="w-5 h-5" />
                </div>
              </div>
              <div className="text-3xl font-black text-gray-900">{stat.value}</div>
            </div>
          ))}
        </div>

        {/* Configuration */}
        <div className="bg-white rounded-2xl shadow-xl border-2 border-teal-200 p-6">
          <h2 className="text-xl font-bold text-gray-900 mb-6 flex items-center gap-3">
            <div className="w-10 h-10 bg-gradient-to-br from-teal-500 to-emerald-600 rounded-xl flex items-center justify-center text-white shadow-lg">
              <Settings className="w-5 h-5" />
            </div>
            Configuration
          </h2>

          <div className="space-y-6">
            <div className="flex items-center justify-between p-4 bg-gradient-to-r from-teal-50 to-emerald-50 rounded-xl border-2 border-teal-200">
              <div>
                <p className="font-bold text-gray-900">Enable Daily Scraping</p>
                <p className="text-sm text-gray-600">Runs automatically at midnight UTC</p>
              </div>
              <button onClick={() => setFormData({ ...formData, isEnabled: !formData.isEnabled })} className={`w-14 h-8 rounded-full transition-all ${formData.isEnabled ? 'bg-gradient-to-r from-teal-500 to-emerald-600' : 'bg-gray-300'}`}>
                <div className={`w-6 h-6 bg-white rounded-full shadow-md transition-all ${formData.isEnabled ? 'ml-7' : 'ml-1'}`}></div>
              </button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-bold text-gray-700 mb-2">Daily Limit</label>
                <input type="number" min="1" max="50" value={formData.dailyLimit} onChange={(e) => setFormData({ ...formData, dailyLimit: parseInt(e.target.value) })} className="w-full px-4 py-3 bg-gradient-to-r from-gray-50 to-slate-50 border-2 border-gray-200 rounded-xl focus:ring-4 focus:ring-teal-100 focus:border-teal-400 font-medium" />
                <p className="text-xs text-gray-500 mt-1">Candidates per day (1-50)</p>
              </div>
              <div>
                <label className="block text-sm font-bold text-gray-700 mb-2">Monthly View Limit</label>
                <input type="number" min="1" value={formData.monthlyViewLimit} onChange={(e) => setFormData({ ...formData, monthlyViewLimit: parseInt(e.target.value) })} className="w-full px-4 py-3 bg-gradient-to-r from-gray-50 to-slate-50 border-2 border-gray-200 rounded-xl focus:ring-4 focus:ring-teal-100 focus:border-teal-400 font-medium" />
                <p className="text-xs text-gray-500 mt-1">MyCNAJobs provides 350/month</p>
              </div>
            </div>

            <div>
              <label className="block text-sm font-bold text-gray-700 mb-2">Search URL</label>
              <input type="url" value={formData.searchUrl} onChange={(e) => setFormData({ ...formData, searchUrl: e.target.value })} className="w-full px-4 py-3 bg-gradient-to-r from-gray-50 to-slate-50 border-2 border-gray-200 rounded-xl focus:ring-4 focus:ring-teal-100 focus:border-teal-400 font-medium" placeholder="https://mycnajobs.com/search-results-resumes?..." />
            </div>

            <div className="flex gap-3">
              <button onClick={handleSave} disabled={saving} className="px-6 py-3 bg-gradient-to-r from-teal-500 to-emerald-600 text-white rounded-xl font-bold hover:shadow-lg hover:scale-105 transition-all shadow-md disabled:opacity-50">
                {saving ? "Saving..." : "Save Configuration"}
              </button>
              <button onClick={handleRunNow} disabled={running || !formData.isEnabled} className="flex items-center gap-2 px-6 py-3 bg-gradient-to-r from-blue-500 to-indigo-600 text-white rounded-xl font-bold hover:shadow-lg hover:scale-105 transition-all shadow-md disabled:opacity-50">
                <Play className="w-4 h-4" />{running ? "Running..." : "Run Now"}
              </button>
            </div>
          </div>
        </div>

        {/* History */}
        <div className="bg-white rounded-2xl shadow-xl border-2 border-teal-200 p-6">
          <h2 className="text-xl font-bold text-gray-900 mb-6 flex items-center gap-3">
            <div className="w-10 h-10 bg-gradient-to-br from-purple-500 to-violet-600 rounded-xl flex items-center justify-center text-white shadow-lg">
              <Clock className="w-5 h-5" />
            </div>
            Scraping History (Last 30 Days)
          </h2>

          {history.length === 0 ? (
            <div className="text-center py-12 bg-gradient-to-r from-gray-50 to-slate-50 rounded-xl">
              <p className="text-gray-600 font-medium">No scraping history yet</p>
            </div>
          ) : (
            <div className="space-y-3">
              {history.map((record) => (
                <div key={record.id} className={`flex items-center justify-between p-4 rounded-xl border-2 ${record.errorMessage ? 'bg-gradient-to-r from-red-50 to-rose-50 border-red-200' : 'bg-gradient-to-r from-emerald-50 to-teal-50 border-emerald-200'}`}>
                  <div className="flex items-center gap-4">
                    {record.errorMessage ? (
                      <div className="w-10 h-10 bg-gradient-to-br from-red-500 to-rose-600 rounded-xl flex items-center justify-center text-white shadow-lg"><XCircle className="w-5 h-5" /></div>
                    ) : (
                      <div className="w-10 h-10 bg-gradient-to-br from-emerald-500 to-teal-600 rounded-xl flex items-center justify-center text-white shadow-lg"><CheckCircle className="w-5 h-5" /></div>
                    )}
                    <div>
                      <p className="font-bold text-gray-900">{new Date(record.runDate).toLocaleDateString()}</p>
                      <p className="text-sm text-gray-600">{record.errorMessage || `Scraped ${record.candidatesScraped} candidates`}</p>
                    </div>
                  </div>
                  <div className="text-right">
                    <p className="font-bold text-emerald-600">+{record.candidatesCreated} new</p>
                    <p className="text-sm text-gray-500">{record.viewsUsed} views used</p>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Info */}
        <div className="bg-gradient-to-r from-blue-50 to-indigo-50 rounded-2xl border-2 border-blue-200 p-6">
          <div className="flex gap-4">
            <div className="w-10 h-10 bg-gradient-to-br from-blue-500 to-indigo-600 rounded-xl flex items-center justify-center text-white shadow-lg flex-shrink-0">
              <AlertCircle className="w-5 h-5" />
            </div>
            <div>
              <p className="font-bold text-gray-900 mb-2">How it works:</p>
              <ul className="list-disc list-inside space-y-1 text-sm text-gray-600">
                <li>Scraper runs daily at midnight UTC when enabled</li>
                <li>Scrapes up to your daily limit (default: 12 candidates)</li>
                <li>Automatically skips candidates already in your system</li>
                <li>Stops when monthly view limit is reached (350 views/month)</li>
                <li>All scraped candidates are stored in the Candidates table</li>
              </ul>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}
