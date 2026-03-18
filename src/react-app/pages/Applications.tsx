import { useState, useEffect } from "react";
import { Link } from "react-router";
import { ArrowLeft, FileText, Search, Filter, Eye, Video, MessageSquare, FileCheck, Mail, Phone } from "lucide-react";

interface Application {
  id: number;
  name: string;
  firstName: string;
  lastName: string;
  email: string;
  phone: string;
  applicationMode: string;
  submittedAt: string;
}

interface Stats {
  total: number;
  byMode: {
    videoInterview: number;
    avatarAssist: number;
    traditional: number;
  };
  byTimePeriod: {
    today: number;
    lastWeek: number;
    lastMonth: number;
  };
}

export default function Applications() {
  const [applications, setApplications] = useState<Application[]>([]);
  const [stats, setStats] = useState<Stats | null>(null);
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState("all");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadApplications();
    loadStats();
  }, []);

  const loadApplications = async () => {
    try {
      const response = await fetch("/api/applications");
      const data = await response.json();
      setApplications(data.applications || []);
    } catch (error) {
      console.error("Error loading applications:", error);
    } finally {
      setLoading(false);
    }
  };

  const loadStats = async () => {
    try {
      const response = await fetch("/api/applications/stats/overview");
      const data = await response.json();
      setStats(data.stats);
    } catch (error) {
      console.error("Error loading stats:", error);
    }
  };

  const filteredApplications = applications.filter(app => {
    const matchesSearch = 
      app.name.toLowerCase().includes(search.toLowerCase()) ||
      app.email.toLowerCase().includes(search.toLowerCase()) ||
      app.phone.includes(search);
    
    const matchesFilter = filter === "all" || app.applicationMode === filter;

    return matchesSearch && matchesFilter;
  });

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-blue-50 via-purple-50 to-pink-50 flex items-center justify-center">
        <div className="text-center">
          <div className="w-16 h-16 border-4 border-purple-400 border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
          <p className="text-gray-600 font-semibold">Loading applications...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-purple-50 to-pink-50">
      {/* Header */}
      <header className="bg-white/90 backdrop-blur-sm shadow-lg border-b-2 border-purple-200 sticky top-0 z-10">
        <div className="max-w-7xl mx-auto px-6 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-4">
              <Link 
                to="/admin" 
                className="w-12 h-12 rounded-xl bg-gradient-to-br from-purple-100 to-indigo-100 hover:from-purple-200 hover:to-indigo-200 flex items-center justify-center transition-all border-2 border-purple-200 shadow-md hover:scale-105"
              >
                <ArrowLeft className="w-5 h-5 text-purple-600" />
              </Link>
              <div>
                <h1 className="text-2xl font-bold text-gray-900">Applications</h1>
                <p className="text-sm text-purple-600 font-semibold">{applications.length} total applications</p>
              </div>
            </div>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-7xl mx-auto px-6 py-8">
        {/* Stats Cards */}
        {stats && (
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-6">
            <StatCard
              icon={<FileText className="w-6 h-6" />}
              label="Total Applications"
              value={stats.total.toString()}
              gradient="from-blue-50 to-cyan-100"
              border="border-blue-300"
              iconBg="from-blue-500 to-cyan-600"
            />
            <StatCard
              icon={<Video className="w-6 h-6" />}
              label="Video Interview"
              value={stats.byMode.videoInterview.toString()}
              gradient="from-purple-50 to-pink-100"
              border="border-purple-300"
              iconBg="from-purple-500 to-pink-600"
            />
            <StatCard
              icon={<MessageSquare className="w-6 h-6" />}
              label="Avatar Assist"
              value={stats.byMode.avatarAssist.toString()}
              gradient="from-emerald-50 to-teal-100"
              border="border-emerald-300"
              iconBg="from-emerald-500 to-teal-600"
            />
            <StatCard
              icon={<FileCheck className="w-6 h-6" />}
              label="Traditional Form"
              value={stats.byMode.traditional.toString()}
              gradient="from-amber-50 to-orange-100"
              border="border-amber-300"
              iconBg="from-amber-500 to-orange-600"
            />
          </div>
        )}

        {/* Filters */}
        <div className="bg-white rounded-2xl p-6 shadow-xl border-2 border-indigo-200 mb-6 hover:shadow-2xl transition-all">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="relative">
              <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-purple-400" />
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search applications..."
                className="w-full pl-12 pr-4 py-3 rounded-xl border-2 border-purple-200 focus:border-purple-400 focus:ring-4 focus:ring-purple-100 transition-all font-medium"
              />
            </div>
            <div className="relative">
              <Filter className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-purple-400" />
              <select
                value={filter}
                onChange={(e) => setFilter(e.target.value)}
                className="w-full pl-12 pr-4 py-3 rounded-xl border-2 border-purple-200 focus:border-purple-400 focus:ring-4 focus:ring-purple-100 transition-all appearance-none font-medium"
              >
                <option value="all">All Application Modes</option>
                <option value="video_interview">Video Interview</option>
                <option value="avatar_assist">Avatar Assist</option>
                <option value="traditional">Traditional Form</option>
              </select>
            </div>
          </div>
        </div>

        {/* Applications List */}
        {filteredApplications.length === 0 && applications.length > 0 && (
          <div className="bg-white rounded-2xl p-12 text-center shadow-xl border-2 border-purple-200">
            <div className="w-20 h-20 bg-gradient-to-br from-purple-100 to-pink-100 rounded-2xl flex items-center justify-center mx-auto mb-4 shadow-lg">
              <Search className="w-10 h-10 text-purple-500" />
            </div>
            <h2 className="text-xl font-bold text-gray-900 mb-2">No matching applications</h2>
            <p className="text-gray-600 font-medium">Try adjusting your search or filter</p>
          </div>
        )}
        
        {applications.length === 0 ? (
          <div className="bg-white rounded-2xl p-12 text-center shadow-xl border-2 border-purple-200">
            <div className="w-24 h-24 bg-gradient-to-br from-blue-100 to-purple-100 rounded-2xl flex items-center justify-center mx-auto mb-6 shadow-lg">
              <FileText className="w-12 h-12 text-purple-500" />
            </div>
            <h2 className="text-2xl font-bold text-gray-900 mb-3">No applications yet</h2>
            <p className="text-gray-600 mb-6 max-w-md mx-auto font-medium">
              Applications will appear here once candidates start submitting them
            </p>
          </div>
        ) : filteredApplications.length > 0 ? (
          <div className="space-y-4">
            {filteredApplications.map((app) => (
              <ApplicationCard key={app.id} application={app} />
            ))}
          </div>
        ) : null}
      </main>
    </div>
  );
}

function ApplicationCard({ application }: { application: Application }) {
  const getModeIcon = (mode: string) => {
    switch (mode) {
      case 'video_interview':
        return <Video className="w-4 h-4" />;
      case 'avatar_assist':
        return <MessageSquare className="w-4 h-4" />;
      case 'traditional':
        return <FileCheck className="w-4 h-4" />;
      default:
        return <FileText className="w-4 h-4" />;
    }
  };

  const getModeStyle = (mode: string) => {
    switch (mode) {
      case 'video_interview':
        return { bg: 'from-purple-50 to-pink-100', border: 'border-purple-200', avatar: 'from-purple-500 to-pink-600' };
      case 'avatar_assist':
        return { bg: 'from-emerald-50 to-teal-100', border: 'border-emerald-200', avatar: 'from-emerald-500 to-teal-600' };
      case 'traditional':
        return { bg: 'from-blue-50 to-cyan-100', border: 'border-blue-200', avatar: 'from-blue-500 to-cyan-600' };
      default:
        return { bg: 'from-gray-50 to-gray-100', border: 'border-gray-200', avatar: 'from-gray-500 to-gray-600' };
    }
  };

  const getModeLabel = (mode: string) => {
    return mode.split('_').map(word => word.charAt(0).toUpperCase() + word.slice(1)).join(' ');
  };

  const style = getModeStyle(application.applicationMode);

  return (
    <Link
      to={`/admin/applications/${application.id}`}
      className={`bg-gradient-to-br ${style.bg} rounded-2xl p-6 shadow-lg border-2 ${style.border} hover:shadow-2xl hover:scale-[1.02] transition-all block group`}
    >
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-4">
          <div className={`w-16 h-16 bg-gradient-to-br ${style.avatar} rounded-xl flex items-center justify-center text-white font-bold text-xl shadow-lg group-hover:scale-110 transition-transform`}>
            {application.firstName[0]}{application.lastName[0]}
          </div>
          <div>
            <h3 className="text-lg font-bold text-gray-900 mb-1 group-hover:text-purple-700 transition-colors">{application.name}</h3>
            <div className="flex items-center gap-3 text-sm text-gray-700 font-medium">
              <span className="flex items-center gap-1.5">
                <Mail className="w-4 h-4 text-purple-500" />
                {application.email}
              </span>
              <span className="flex items-center gap-1.5">
                <Phone className="w-4 h-4 text-purple-500" />
                {application.phone}
              </span>
            </div>
            <p className="text-xs text-gray-500 mt-1 font-medium">
              Submitted {new Date(application.submittedAt).toLocaleDateString()} at {new Date(application.submittedAt).toLocaleTimeString()}
            </p>
          </div>
        </div>
        <div className="flex items-center gap-3">
          <span className="px-4 py-2 rounded-xl text-xs font-bold bg-white/80 text-gray-700 flex items-center gap-2 shadow-md border border-gray-200">
            {getModeIcon(application.applicationMode)}
            {getModeLabel(application.applicationMode)}
          </span>
          <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-indigo-500 to-purple-600 text-white flex items-center justify-center group-hover:scale-110 transition-transform shadow-lg">
            <Eye className="w-5 h-5" />
          </div>
        </div>
      </div>
    </Link>
  );
}

function StatCard({ 
  icon, 
  label, 
  value, 
  gradient,
  border,
  iconBg
}: { 
  icon: React.ReactNode; 
  label: string; 
  value: string;
  gradient: string;
  border: string;
  iconBg: string;
}) {
  return (
    <div className={`bg-gradient-to-br ${gradient} rounded-2xl p-5 shadow-lg border-2 ${border} hover:shadow-xl hover:scale-105 transition-all`}>
      <div className="flex items-center gap-3">
        <div className={`w-14 h-14 bg-gradient-to-br ${iconBg} rounded-xl flex items-center justify-center text-white shadow-md`}>
          {icon}
        </div>
        <div>
          <p className="text-xs font-bold text-gray-600 uppercase tracking-wide">{label}</p>
          <p className="text-3xl font-black text-gray-900">{value}</p>
        </div>
      </div>
    </div>
  );
}
