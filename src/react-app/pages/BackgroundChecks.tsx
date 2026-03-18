import { useState, useEffect } from "react";
import { Link } from "react-router";
import { ArrowLeft, Shield, CheckCircle, XCircle, Clock, AlertCircle, FileSearch } from "lucide-react";

interface BackgroundCheck {
  id: number;
  applicationId: number;
  candidateName: string;
  candidateEmail: string;
  provider: string;
  checkType: string;
  status: string;
  requestedAt: string;
  completedAt: string;
  result: string;
  reportUrl: string;
}

export default function BackgroundChecks() {
  const [checks, setChecks] = useState<BackgroundCheck[]>([]);
  const [filter, setFilter] = useState<string>("pending");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadChecks();
  }, [filter]);

  const loadChecks = async () => {
    try {
      const url = filter === "all" ? "/api/background-checks" : `/api/background-checks?status=${filter}`;
      const response = await fetch(url);
      const data = await response.json();
      setChecks(data.checks || []);
    } catch (error) {
      console.error("Error loading background checks:", error);
    } finally {
      setLoading(false);
    }
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'completed': return <CheckCircle className="w-4 h-4" />;
      case 'failed': return <XCircle className="w-4 h-4" />;
      case 'in_progress': return <Clock className="w-4 h-4" />;
      default: return <AlertCircle className="w-4 h-4" />;
    }
  };

  const getStatusStyles = (status: string) => {
    switch (status) {
      case 'completed': return { bg: 'from-emerald-100 to-teal-100', text: 'text-emerald-700', border: 'border-emerald-300' };
      case 'failed': return { bg: 'from-red-100 to-rose-100', text: 'text-red-700', border: 'border-red-300' };
      case 'in_progress': return { bg: 'from-blue-100 to-indigo-100', text: 'text-blue-700', border: 'border-blue-300' };
      default: return { bg: 'from-amber-100 to-yellow-100', text: 'text-amber-700', border: 'border-amber-300' };
    }
  };

  const getResultStyles = (result: string) => {
    switch (result) {
      case 'clear': return 'bg-gradient-to-r from-emerald-500 to-teal-600 text-white';
      case 'flag': return 'bg-gradient-to-r from-red-500 to-rose-600 text-white';
      default: return 'bg-gradient-to-r from-gray-400 to-slate-500 text-white';
    }
  };

  const getCardStyles = (index: number) => {
    const styles = [
      { bg: 'from-blue-50 to-indigo-50', border: 'border-blue-200', icon: 'from-blue-500 to-indigo-600' },
      { bg: 'from-purple-50 to-violet-50', border: 'border-purple-200', icon: 'from-purple-500 to-violet-600' },
      { bg: 'from-emerald-50 to-teal-50', border: 'border-emerald-200', icon: 'from-emerald-500 to-teal-600' },
      { bg: 'from-amber-50 to-orange-50', border: 'border-amber-200', icon: 'from-amber-500 to-orange-600' },
    ];
    return styles[index % styles.length];
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-indigo-50 via-purple-50 to-violet-50 flex items-center justify-center">
        <div className="text-center">
          <div className="w-16 h-16 border-4 border-indigo-500 border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
          <p className="text-gray-600 font-semibold">Loading background checks...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-indigo-50 via-purple-50 to-violet-50">
      <header className="bg-white/90 backdrop-blur-sm shadow-lg border-b-2 border-indigo-200 sticky top-0 z-10">
        <div className="max-w-7xl mx-auto px-6 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-4">
              <Link 
                to="/admin" 
                className="w-12 h-12 rounded-xl bg-gradient-to-br from-indigo-100 to-purple-100 hover:from-indigo-200 hover:to-purple-200 flex items-center justify-center transition-all border-2 border-indigo-300 shadow-md hover:scale-105"
              >
                <ArrowLeft className="w-5 h-5 text-indigo-600" />
              </Link>
              <div>
                <h1 className="text-2xl font-bold text-gray-900">Background Checks</h1>
                <p className="text-sm text-indigo-600 font-semibold">{checks.length} total checks</p>
              </div>
            </div>
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-6 py-8">
        <div className="bg-white rounded-2xl p-5 shadow-xl border-2 border-indigo-200 mb-6">
          <div className="flex gap-2 overflow-x-auto pb-2">
            {[
              { key: 'pending', label: 'Pending', color: 'from-amber-500 to-orange-600' },
              { key: 'in_progress', label: 'In Progress', color: 'from-blue-500 to-indigo-600' },
              { key: 'completed', label: 'Completed', color: 'from-emerald-500 to-teal-600' },
              { key: 'failed', label: 'Failed', color: 'from-red-500 to-rose-600' },
              { key: 'all', label: 'All', color: 'from-purple-500 to-violet-600' },
            ].map(({ key, label, color }) => (
              <button
                key={key}
                onClick={() => setFilter(key)}
                className={`px-5 py-2.5 rounded-xl font-bold text-sm whitespace-nowrap transition-all ${
                  filter === key
                    ? `bg-gradient-to-r ${color} text-white shadow-lg scale-105`
                    : 'bg-gradient-to-r from-gray-100 to-slate-100 text-gray-700 hover:from-gray-200 hover:to-slate-200 border-2 border-gray-200'
                }`}
              >
                {label}
              </button>
            ))}
          </div>
        </div>

        {checks.length === 0 ? (
          <div className="bg-white rounded-2xl p-12 text-center shadow-xl border-2 border-indigo-200">
            <div className="w-20 h-20 bg-gradient-to-br from-indigo-100 to-purple-100 rounded-2xl flex items-center justify-center mx-auto mb-4 shadow-lg">
              <FileSearch className="w-10 h-10 text-indigo-500" />
            </div>
            <h2 className="text-xl font-bold text-gray-900 mb-2">No {filter} background checks</h2>
            <p className="text-gray-600 font-medium">Background checks will appear here</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-4">
            {checks.map((check, index) => {
              const statusStyles = getStatusStyles(check.status);
              const cardStyles = getCardStyles(index);
              
              return (
                <div
                  key={check.id}
                  className={`bg-gradient-to-r ${cardStyles.bg} rounded-2xl p-6 shadow-lg border-2 ${cardStyles.border} hover:shadow-2xl hover:scale-[1.01] transition-all`}
                >
                  <div className="flex items-start justify-between mb-4">
                    <div className="flex items-center gap-4">
                      <div className={`w-14 h-14 bg-gradient-to-br ${cardStyles.icon} rounded-xl flex items-center justify-center text-white shadow-lg`}>
                        <Shield className="w-7 h-7" />
                      </div>
                      <div>
                        <Link
                          to={`/admin/applications/${check.applicationId}`}
                          className="font-bold text-gray-900 hover:text-indigo-600 transition-colors text-lg"
                        >
                          {check.candidateName}
                        </Link>
                        <p className="text-sm text-gray-600 font-medium">{check.candidateEmail}</p>
                      </div>
                    </div>
                    <span className={`px-4 py-2 bg-gradient-to-r ${statusStyles.bg} rounded-xl text-xs font-bold flex items-center gap-2 border-2 ${statusStyles.border} ${statusStyles.text}`}>
                      {getStatusIcon(check.status)}
                      {check.status.replace('_', ' ')}
                    </span>
                  </div>

                  <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-4">
                    <div className="bg-white/60 rounded-xl p-3 border border-white/50">
                      <p className="text-xs text-gray-500 font-medium mb-1">Check Type</p>
                      <p className="text-sm font-bold text-gray-900">{check.checkType}</p>
                    </div>
                    <div className="bg-white/60 rounded-xl p-3 border border-white/50">
                      <p className="text-xs text-gray-500 font-medium mb-1">Provider</p>
                      <p className="text-sm font-bold text-gray-900">{check.provider || 'Manual'}</p>
                    </div>
                    <div className="bg-white/60 rounded-xl p-3 border border-white/50">
                      <p className="text-xs text-gray-500 font-medium mb-1">Requested</p>
                      <p className="text-sm font-bold text-gray-900">
                        {new Date(check.requestedAt).toLocaleDateString()}
                      </p>
                    </div>
                    {check.completedAt && (
                      <div className="bg-white/60 rounded-xl p-3 border border-white/50">
                        <p className="text-xs text-gray-500 font-medium mb-1">Completed</p>
                        <p className="text-sm font-bold text-gray-900">
                          {new Date(check.completedAt).toLocaleDateString()}
                        </p>
                      </div>
                    )}
                  </div>

                  <div className="flex items-center justify-between">
                    {check.result && (
                      <span className={`px-4 py-2 rounded-xl text-xs font-bold shadow-lg ${getResultStyles(check.result)}`}>
                        Result: {check.result.toUpperCase()}
                      </span>
                    )}
                    {check.reportUrl && (
                      <a
                        href={check.reportUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="px-4 py-2 bg-gradient-to-r from-indigo-500 to-purple-600 text-white font-bold rounded-xl text-sm shadow-lg hover:shadow-xl hover:scale-105 transition-all"
                      >
                        View Report →
                      </a>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </main>
    </div>
  );
}
