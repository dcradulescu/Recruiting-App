import { useState, useEffect } from "react";
import { Link } from "react-router";
import { ArrowLeft, BookOpen, CheckCircle, Clock, XCircle, AlertTriangle, GraduationCap, Award } from "lucide-react";

interface TrainingRecord {
  id: number;
  applicationId: number;
  candidateName: string;
  candidateEmail: string;
  trainingName: string;
  trainingType: string;
  provider: string;
  status: string;
  startedAt: string;
  completedAt: string;
  expirationDate: string;
  certificateUrl: string;
}

export default function Training() {
  const [records, setRecords] = useState<TrainingRecord[]>([]);
  const [filter, setFilter] = useState<string>("in_progress");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadRecords();
  }, [filter]);

  const loadRecords = async () => {
    try {
      const url = filter === "all" ? "/api/training/records" : `/api/training/records?status=${filter}`;
      const response = await fetch(url);
      const data = await response.json();
      setRecords(data.records || []);
    } catch (error) {
      console.error("Error loading training records:", error);
    } finally {
      setLoading(false);
    }
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'completed': return <CheckCircle className="w-4 h-4" />;
      case 'in_progress': return <Clock className="w-4 h-4" />;
      case 'expired': return <AlertTriangle className="w-4 h-4" />;
      default: return <XCircle className="w-4 h-4" />;
    }
  };

  const getStatusStyles = (status: string) => {
    switch (status) {
      case 'completed': return { bg: 'from-emerald-100 to-teal-100', text: 'text-emerald-700', border: 'border-emerald-300' };
      case 'in_progress': return { bg: 'from-blue-100 to-indigo-100', text: 'text-blue-700', border: 'border-blue-300' };
      case 'expired': return { bg: 'from-red-100 to-rose-100', text: 'text-red-700', border: 'border-red-300' };
      default: return { bg: 'from-gray-100 to-slate-100', text: 'text-gray-700', border: 'border-gray-300' };
    }
  };

  const getCardStyles = (index: number) => {
    const styles = [
      { bg: 'from-violet-50 to-purple-50', border: 'border-violet-200', icon: 'from-violet-500 to-purple-600' },
      { bg: 'from-blue-50 to-indigo-50', border: 'border-blue-200', icon: 'from-blue-500 to-indigo-600' },
      { bg: 'from-emerald-50 to-teal-50', border: 'border-emerald-200', icon: 'from-emerald-500 to-teal-600' },
      { bg: 'from-amber-50 to-orange-50', border: 'border-amber-200', icon: 'from-amber-500 to-orange-600' },
    ];
    return styles[index % styles.length];
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-violet-50 via-purple-50 to-fuchsia-50 flex items-center justify-center">
        <div className="text-center">
          <div className="w-16 h-16 border-4 border-violet-500 border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
          <p className="text-gray-600 font-semibold">Loading training records...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-violet-50 via-purple-50 to-fuchsia-50">
      <header className="bg-white/90 backdrop-blur-sm shadow-lg border-b-2 border-violet-200 sticky top-0 z-10">
        <div className="max-w-7xl mx-auto px-6 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-4">
              <Link 
                to="/admin" 
                className="w-12 h-12 rounded-xl bg-gradient-to-br from-violet-100 to-purple-100 hover:from-violet-200 hover:to-purple-200 flex items-center justify-center transition-all border-2 border-violet-300 shadow-md hover:scale-105"
              >
                <ArrowLeft className="w-5 h-5 text-violet-600" />
              </Link>
              <div>
                <h1 className="text-2xl font-bold text-gray-900">Training</h1>
                <p className="text-sm text-violet-600 font-semibold">{records.length} training records</p>
              </div>
            </div>
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-6 py-8">
        <div className="bg-white rounded-2xl p-5 shadow-xl border-2 border-violet-200 mb-6">
          <div className="flex gap-2 overflow-x-auto pb-2">
            {[
              { key: 'in_progress', label: 'In Progress', color: 'from-blue-500 to-indigo-600' },
              { key: 'completed', label: 'Completed', color: 'from-emerald-500 to-teal-600' },
              { key: 'not_started', label: 'Not Started', color: 'from-gray-500 to-slate-600' },
              { key: 'expired', label: 'Expired', color: 'from-red-500 to-rose-600' },
              { key: 'all', label: 'All', color: 'from-violet-500 to-purple-600' },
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

        {records.length === 0 ? (
          <div className="bg-white rounded-2xl p-12 text-center shadow-xl border-2 border-violet-200">
            <div className="w-20 h-20 bg-gradient-to-br from-violet-100 to-purple-100 rounded-2xl flex items-center justify-center mx-auto mb-4 shadow-lg">
              <GraduationCap className="w-10 h-10 text-violet-500" />
            </div>
            <h2 className="text-xl font-bold text-gray-900 mb-2">No {filter.replace('_', ' ')} training</h2>
            <p className="text-gray-600 font-medium">Training records will appear here</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {records.map((record, index) => {
              const statusStyles = getStatusStyles(record.status);
              const cardStyles = getCardStyles(index);
              
              return (
                <div
                  key={record.id}
                  className={`bg-gradient-to-br ${cardStyles.bg} rounded-2xl p-6 shadow-lg border-2 ${cardStyles.border} hover:shadow-2xl hover:scale-[1.02] transition-all`}
                >
                  <div className="flex items-start justify-between mb-4">
                    <div className="flex items-center gap-3">
                      <div className={`w-14 h-14 bg-gradient-to-br ${cardStyles.icon} rounded-xl flex items-center justify-center text-white shadow-lg`}>
                        <BookOpen className="w-7 h-7" />
                      </div>
                      <div>
                        <Link
                          to={`/admin/applications/${record.applicationId}`}
                          className="font-bold text-gray-900 hover:text-violet-600 transition-colors text-lg"
                        >
                          {record.candidateName}
                        </Link>
                        <p className="text-sm text-gray-600 font-medium">{record.candidateEmail}</p>
                      </div>
                    </div>
                    <span className={`px-4 py-2 bg-gradient-to-r ${statusStyles.bg} rounded-xl text-xs font-bold flex items-center gap-2 border-2 ${statusStyles.border} ${statusStyles.text}`}>
                      {getStatusIcon(record.status)}
                      {record.status.replace('_', ' ')}
                    </span>
                  </div>

                  <div className="space-y-3">
                    <div className="bg-white/60 rounded-xl p-3 border border-white/50">
                      <p className="text-xs text-gray-500 font-medium mb-1">Training</p>
                      <p className="text-sm font-bold text-gray-900">{record.trainingName}</p>
                    </div>

                    <div className="grid grid-cols-2 gap-3">
                      {record.trainingType && (
                        <div className="bg-white/60 rounded-xl p-3 border border-white/50">
                          <p className="text-xs text-gray-500 font-medium mb-1">Type</p>
                          <p className="text-sm font-bold text-gray-700">{record.trainingType}</p>
                        </div>
                      )}
                      {record.provider && (
                        <div className="bg-white/60 rounded-xl p-3 border border-white/50">
                          <p className="text-xs text-gray-500 font-medium mb-1">Provider</p>
                          <p className="text-sm font-bold text-gray-700">{record.provider}</p>
                        </div>
                      )}
                    </div>

                    {record.completedAt && (
                      <div className="bg-gradient-to-r from-emerald-100 to-teal-100 rounded-xl p-3 border-2 border-emerald-300">
                        <p className="text-xs text-emerald-600 font-medium mb-1">Completed</p>
                        <p className="text-sm font-bold text-emerald-700">
                          {new Date(record.completedAt).toLocaleDateString()}
                        </p>
                      </div>
                    )}

                    {record.expirationDate && (
                      <div className="bg-gradient-to-r from-amber-100 to-orange-100 rounded-xl p-3 border-2 border-amber-300">
                        <p className="text-xs text-amber-600 font-medium mb-1">Expires</p>
                        <p className="text-sm font-bold text-amber-700">
                          {new Date(record.expirationDate).toLocaleDateString()}
                        </p>
                      </div>
                    )}

                    {record.certificateUrl && (
                      <a
                        href={record.certificateUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-2 px-4 py-2 bg-gradient-to-r from-violet-500 to-purple-600 text-white font-bold rounded-xl text-sm shadow-lg hover:shadow-xl hover:scale-105 transition-all"
                      >
                        <Award className="w-4 h-4" />
                        View Certificate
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
