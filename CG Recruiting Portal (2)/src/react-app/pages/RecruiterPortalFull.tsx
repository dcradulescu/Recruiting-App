import { useState, useEffect } from "react";
import { Link, useNavigate } from "react-router";
import {
  Users, Calendar, Mail, TrendingUp,
  Star, AlertCircle, ArrowRight, Search, Send,
  LayoutDashboard, FolderOpen, BookOpen, HelpCircle, Video, Bell,
  UserPlus, Target, Award, PhoneCall
} from "lucide-react";

import VideoPlayer from "@/react-app/components/VideoPlayer";
import DocumentViewer from "@/react-app/components/DocumentViewer";
import KnowledgeBaseCard from "@/react-app/components/KnowledgeBaseCard";
import SupportWidget from "@/react-app/components/SupportWidget";

interface RecruiterStats {
  activeCandidates: number;
  interviewsScheduled: number;
  interviewsCompleted: number;
  hiredThisMonth: number;
  avgResponseTime: string;
  conversionRate: number;
  openJobs: number;
  tasksToday: number;
}

interface Candidate {
  id: number;
  first_name: string;
  last_name: string;
  email: string;
  phone_mobile: string;
  ats_status: string;
  quality_score: number;
  last_contacted_at: string;
  next_action: string;
  job_title: string;
  source: string;
  created_at: string;
}

interface Interview {
  id: number;
  candidate_id: number;
  candidate_name: string;
  interview_type: string;
  scheduled_at: string;
  status: string;
  job_title: string;
}

const recruiterKnowledgeBase = [
  { id: "1", title: "How to Screen Candidates Effectively", content: "Effective candidate screening saves time...", category: "Screening", tags: ["screening", "candidates"], readTime: "5 min", helpful: 78 },
  { id: "2", title: "Phone Interview Best Practices", content: "Phone interviews are crucial for initial assessment...", category: "Interviews", tags: ["phone", "interview"], readTime: "6 min", helpful: 92 },
  { id: "3", title: "Managing Your Candidate Pipeline", content: "Keep your pipeline organized...", category: "Pipeline", tags: ["pipeline", "workflow"], readTime: "4 min", helpful: 65 },
  { id: "4", title: "Effective Candidate Communication", content: "Clear, timely communication improves candidate experience...", category: "Communication", tags: ["email", "templates"], readTime: "4 min", helpful: 84 },
  { id: "5", title: "Using the Funnel Analytics", content: "Track your recruiting performance...", category: "Analytics", tags: ["funnel", "metrics"], readTime: "5 min", helpful: 71 },
];

const recruiterDocuments = [
  { id: "1", title: "Phone Interview Script", description: "Standard questions and scoring guide", category: "Interview", fileType: "pdf" as const, fileSize: "320 KB", lastUpdated: "Dec 12, 2024" },
  { id: "2", title: "Candidate Evaluation Form", description: "Standardized form for assessing candidates", category: "Interview", fileType: "doc" as const, fileSize: "180 KB", lastUpdated: "Dec 10, 2024" },
  { id: "3", title: "CNA Job Requirements Checklist", description: "Required certifications and qualifications", category: "Requirements", fileType: "pdf" as const, fileSize: "240 KB", lastUpdated: "Nov 28, 2024" },
];

const recruiterVideos = [
  { title: "Getting Started: Recruiter Dashboard", description: "Overview of your daily workflow", duration: "4:30", thumbnailUrl: "https://images.unsplash.com/photo-1553877522-43269d4ea984?w=800&h=450&fit=crop" },
  { title: "Conducting Effective Phone Interviews", description: "Tips for successful phone screenings", duration: "9:45", thumbnailUrl: "https://images.unsplash.com/photo-1573497019940-1c28c88b4f3e?w=800&h=450&fit=crop" },
  { title: "Managing Your Candidate Pipeline", description: "Keep candidates moving through the process", duration: "7:20", thumbnailUrl: "https://images.unsplash.com/photo-1552664730-d307ca884978?w=800&h=450&fit=crop" },
];

export default function RecruiterPortalFull() {
  const navigate = useNavigate();
  const [activeTab, setActiveTab] = useState<"dashboard" | "documents" | "knowledge" | "support" | "videos">("dashboard");
  const [stats, setStats] = useState<RecruiterStats>({ activeCandidates: 0, interviewsScheduled: 0, interviewsCompleted: 0, hiredThisMonth: 0, avgResponseTime: "0h", conversionRate: 0, openJobs: 0, tasksToday: 0 });
  const [candidates, setCandidates] = useState<Candidate[]>([]);
  const [interviews, setInterviews] = useState<Interview[]>([]);
  const [searchQuery, setSearchQuery] = useState("");

  useEffect(() => { loadDashboardData(); }, []);

  const loadDashboardData = async () => {
    try {
      const [candidatesRes, interviewsRes] = await Promise.all([
        fetch("/api/candidates?limit=10&sort=created_at"),
        fetch("/api/interviews?status=scheduled&limit=10"),
      ]);
      const [candidatesData, interviewsData] = await Promise.all([candidatesRes.json(), interviewsRes.json()]);
      setCandidates(candidatesData.candidates || []);
      setInterviews(interviewsData.interviews || []);
      setStats({
        activeCandidates: candidatesData.total || 0,
        interviewsScheduled: interviewsData.interviews?.filter((i: Interview) => i.status === "scheduled").length || 0,
        interviewsCompleted: 12, hiredThisMonth: 3, avgResponseTime: "4h", conversionRate: 28, openJobs: 5, tasksToday: 8,
      });
    } catch (error) { console.error("Error loading dashboard data:", error); }
  };

  const getStatusColor = (status: string) => {
    const colors: Record<string, string> = {
      new: "bg-gradient-to-r from-blue-100 to-indigo-100 text-blue-700 border border-blue-200",
      contacted: "bg-gradient-to-r from-amber-100 to-yellow-100 text-amber-700 border border-amber-200",
      screening: "bg-gradient-to-r from-purple-100 to-violet-100 text-purple-700 border border-purple-200",
      interview: "bg-gradient-to-r from-indigo-100 to-blue-100 text-indigo-700 border border-indigo-200",
      offer: "bg-gradient-to-r from-emerald-100 to-teal-100 text-emerald-700 border border-emerald-200",
      hired: "bg-gradient-to-r from-teal-100 to-cyan-100 text-teal-700 border border-teal-200",
      rejected: "bg-gradient-to-r from-rose-100 to-pink-100 text-rose-700 border border-rose-200",
    };
    return colors[status?.toLowerCase()] || "bg-gray-100 text-gray-600";
  };

  const formatTime = (timestamp: string) => {
    if (!timestamp) return "Never";
    const date = new Date(timestamp);
    const now = new Date();
    const diffMs = now.getTime() - date.getTime();
    const diffMins = Math.floor(diffMs / 60000);
    if (diffMins < 60) return `${diffMins}m ago`;
    const diffHours = Math.floor(diffMins / 60);
    if (diffHours < 24) return `${diffHours}h ago`;
    return date.toLocaleDateString();
  };

  const filteredCandidates = candidates.filter((c) =>
    searchQuery === "" || `${c.first_name} ${c.last_name}`.toLowerCase().includes(searchQuery.toLowerCase()) || c.email?.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const tabColors = [
    { id: 'dashboard', color: 'from-cyan-500 to-sky-600', bg: 'from-cyan-50 to-sky-50', border: 'border-cyan-200' },
    { id: 'documents', color: 'from-emerald-500 to-teal-600', bg: 'from-emerald-50 to-teal-50', border: 'border-emerald-200' },
    { id: 'knowledge', color: 'from-amber-500 to-orange-600', bg: 'from-amber-50 to-orange-50', border: 'border-amber-200' },
    { id: 'videos', color: 'from-purple-500 to-violet-600', bg: 'from-purple-50 to-violet-50', border: 'border-purple-200' },
    { id: 'support', color: 'from-rose-500 to-pink-600', bg: 'from-rose-50 to-pink-50', border: 'border-rose-200' },
  ];

  return (
    <div className="min-h-screen bg-gradient-to-br from-cyan-50 via-sky-50 to-blue-50">
      {/* Header */}
      <header className="bg-white/90 backdrop-blur-sm shadow-lg border-b-2 border-cyan-200 sticky top-0 z-10">
        <div className="max-w-7xl mx-auto px-6 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-4">
              <div className="w-14 h-14 bg-gradient-to-br from-cyan-500 to-sky-600 rounded-2xl flex items-center justify-center shadow-lg">
                <Users className="w-7 h-7 text-white" />
              </div>
              <div>
                <h1 className="text-2xl font-bold text-gray-900">Recruiter Portal</h1>
                <p className="text-sm text-cyan-600 font-semibold">Manage candidates and interviews</p>
              </div>
            </div>
            <div className="flex items-center gap-4">
              <button className="w-12 h-12 bg-gradient-to-br from-cyan-100 to-sky-100 rounded-xl flex items-center justify-center border-2 border-cyan-200 hover:shadow-lg transition-all relative">
                <Bell className="w-5 h-5 text-cyan-600" />
                {stats.tasksToday > 0 && <span className="absolute -top-1 -right-1 w-5 h-5 bg-gradient-to-r from-rose-500 to-pink-600 text-white text-xs rounded-full flex items-center justify-center font-bold shadow-md">{stats.tasksToday}</span>}
              </button>
              <Link to="/" className="px-4 py-2.5 bg-gradient-to-r from-gray-100 to-slate-100 text-gray-700 rounded-xl font-bold border-2 border-gray-200 hover:shadow-lg transition-all">Back to Home</Link>
            </div>
          </div>

          {/* Tab Navigation */}
          <div className="flex gap-2 mt-4 -mb-px pb-1 overflow-x-auto">
            {[
              { id: "dashboard", label: "Dashboard", icon: LayoutDashboard },
              { id: "documents", label: "Documents", icon: FolderOpen },
              { id: "knowledge", label: "Knowledge Base", icon: BookOpen },
              { id: "videos", label: "Training Videos", icon: Video },
              { id: "support", label: "Help & Support", icon: HelpCircle },
            ].map((tab) => {
              const tabColor = tabColors.find(t => t.id === tab.id);
              return (
                <button key={tab.id} onClick={() => setActiveTab(tab.id as any)} className={`flex items-center gap-2 px-4 py-2.5 text-sm font-bold rounded-xl transition-all whitespace-nowrap ${activeTab === tab.id ? `bg-gradient-to-r ${tabColor?.color} text-white shadow-lg scale-105` : `bg-gradient-to-r ${tabColor?.bg} text-gray-700 border-2 ${tabColor?.border} hover:shadow-md`}`}>
                  <tab.icon className="w-4 h-4" /> {tab.label}
                </button>
              );
            })}
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-7xl mx-auto px-6 py-8">
        {activeTab === "dashboard" && (
          <>
            {/* Stats Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
              {[
                { icon: Users, label: "Active Candidates", value: stats.activeCandidates.toString(), color: 'from-blue-500 to-indigo-600', bg: 'from-blue-50 to-indigo-50', border: 'border-blue-200' },
                { icon: Calendar, label: "Interviews Scheduled", value: stats.interviewsScheduled.toString(), color: 'from-purple-500 to-violet-600', bg: 'from-purple-50 to-violet-50', border: 'border-purple-200' },
                { icon: Target, label: "Conversion Rate", value: `${stats.conversionRate}%`, color: 'from-emerald-500 to-teal-600', bg: 'from-emerald-50 to-teal-50', border: 'border-emerald-200' },
                { icon: Award, label: "Hired This Month", value: stats.hiredThisMonth.toString(), color: 'from-amber-500 to-orange-600', bg: 'from-amber-50 to-orange-50', border: 'border-amber-200' },
              ].map((stat) => (
                <div key={stat.label} className={`bg-gradient-to-br ${stat.bg} rounded-2xl p-6 border-2 ${stat.border} shadow-xl hover:shadow-2xl transition-all hover:scale-[1.02]`}>
                  <div className={`w-14 h-14 bg-gradient-to-br ${stat.color} rounded-xl flex items-center justify-center shadow-lg`}>
                    <stat.icon className="w-7 h-7 text-white" />
                  </div>
                  <div className="mt-4">
                    <p className="text-sm text-gray-600 font-semibold">{stat.label}</p>
                    <p className="text-3xl font-black text-gray-900">{stat.value}</p>
                  </div>
                </div>
              ))}
            </div>

            {/* Quick Actions */}
            <div className="bg-white rounded-2xl border-2 border-cyan-200 p-6 mb-8 shadow-xl">
              <h2 className="text-lg font-bold text-gray-900 mb-4 flex items-center gap-3">
                <div className="w-10 h-10 bg-gradient-to-br from-cyan-500 to-sky-600 rounded-xl flex items-center justify-center text-white shadow-lg">
                  <Send className="w-5 h-5" />
                </div>
                Quick Actions
              </h2>
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                {[
                  { label: "Schedule Interview", icon: Calendar, path: "/admin/interviews", color: 'from-purple-500 to-violet-600', bg: 'from-purple-50 to-violet-50' },
                  { label: "Send Communication", icon: Send, path: "/admin/communications", color: 'from-emerald-500 to-teal-600', bg: 'from-emerald-50 to-teal-50' },
                  { label: "View Pipeline", icon: TrendingUp, path: "/admin/pipeline", color: 'from-blue-500 to-indigo-600', bg: 'from-blue-50 to-indigo-50' },
                  { label: "Add Candidate", icon: UserPlus, path: "/admin/candidates", color: 'from-amber-500 to-orange-600', bg: 'from-amber-50 to-orange-50' },
                ].map((action) => (
                  <Link key={action.path} to={action.path} className={`flex flex-col items-center gap-2 p-4 bg-gradient-to-br ${action.bg} rounded-xl hover:shadow-lg transition-all group border-2 border-transparent hover:border-gray-200`}>
                    <div className={`p-3 rounded-xl bg-gradient-to-br ${action.color} text-white shadow-md`}>
                      <action.icon className="w-6 h-6" />
                    </div>
                    <span className="text-sm font-bold text-gray-700 text-center">{action.label}</span>
                  </Link>
                ))}
              </div>
            </div>

            {/* Main Grid */}
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
              {/* Candidate List */}
              <div className="lg:col-span-2 bg-white rounded-2xl border-2 border-indigo-200 shadow-xl">
                <div className="p-6 border-b-2 border-indigo-100">
                  <div className="flex items-center justify-between mb-4">
                    <h2 className="text-lg font-bold text-gray-900 flex items-center gap-2">
                      <div className="w-8 h-8 bg-gradient-to-br from-indigo-500 to-blue-600 rounded-lg flex items-center justify-center text-white shadow-md">
                        <Users className="w-4 h-4" />
                      </div>
                      My Candidates
                    </h2>
                    <Link to="/admin/candidates" className="text-sm text-indigo-600 hover:underline flex items-center gap-1 font-bold">
                      View All <ArrowRight className="w-4 h-4" />
                    </Link>
                  </div>
                  <div className="relative">
                    <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
                    <input type="text" value={searchQuery} onChange={(e) => setSearchQuery(e.target.value)} placeholder="Search candidates..." className="w-full pl-10 pr-4 py-3 border-2 border-indigo-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-500/50 focus:border-indigo-300 font-medium" />
                  </div>
                </div>
                <div className="divide-y divide-gray-100 max-h-96 overflow-y-auto">
                  {filteredCandidates.slice(0, 8).map((candidate, idx) => {
                    const bgColors = ['from-blue-50/50 to-indigo-50/50', 'from-purple-50/50 to-violet-50/50', 'from-emerald-50/50 to-teal-50/50', 'from-amber-50/50 to-orange-50/50'];
                    return (
                      <div key={candidate.id} onClick={() => navigate(`/admin/candidates/${candidate.id}`)} className={`p-4 hover:bg-gradient-to-r ${bgColors[idx % 4]} cursor-pointer transition-colors`}>
                        <div className="flex items-start justify-between">
                          <div className="flex-1">
                            <div className="flex items-center gap-2">
                              <h3 className="font-bold text-gray-900">{candidate.first_name} {candidate.last_name}</h3>
                              {candidate.quality_score >= 70 && <Star className="w-4 h-4 text-amber-500 fill-amber-500" />}
                              <span className={`px-2.5 py-0.5 text-xs font-bold rounded-lg ${getStatusColor(candidate.ats_status)}`}>{candidate.ats_status || "New"}</span>
                            </div>
                            <div className="flex items-center gap-4 mt-1 text-sm text-gray-600 font-medium">
                              <span className="flex items-center gap-1"><Mail className="w-3 h-3" /> {candidate.email}</span>
                            </div>
                            {candidate.next_action && (
                              <div className="mt-2 flex items-center gap-2 text-sm text-amber-600 font-bold">
                                <AlertCircle className="w-4 h-4" /><span>{candidate.next_action}</span>
                              </div>
                            )}
                          </div>
                          <div className="text-right text-sm">
                            <div className="font-bold text-gray-700">Score: {candidate.quality_score || 0}</div>
                            <div className="text-gray-500 font-medium">{formatTime(candidate.created_at)}</div>
                          </div>
                        </div>
                      </div>
                    );
                  })}
                  {filteredCandidates.length === 0 && (
                    <div className="p-12 text-center">
                      <div className="w-16 h-16 bg-gradient-to-br from-indigo-100 to-blue-100 rounded-2xl flex items-center justify-center mx-auto mb-3">
                        <Users className="w-8 h-8 text-indigo-400" />
                      </div>
                      <p className="text-gray-500 font-medium">No candidates found</p>
                    </div>
                  )}
                </div>
              </div>

              {/* Sidebar */}
              <div className="space-y-6">
                {/* Upcoming Interviews */}
                <div className="bg-white rounded-2xl border-2 border-purple-200 shadow-xl">
                  <div className="p-4 border-b-2 border-purple-100">
                    <h2 className="font-bold text-gray-900 flex items-center gap-2">
                      <div className="w-8 h-8 bg-gradient-to-br from-purple-500 to-violet-600 rounded-lg flex items-center justify-center text-white shadow-md">
                        <Calendar className="w-4 h-4" />
                      </div>
                      Upcoming Interviews
                    </h2>
                  </div>
                  <div className="divide-y divide-gray-100">
                    {interviews.slice(0, 4).map((interview, idx) => {
                      const colors = ['from-purple-50 to-violet-50', 'from-blue-50 to-indigo-50', 'from-emerald-50 to-teal-50', 'from-amber-50 to-orange-50'];
                      return (
                        <div key={interview.id} className={`p-4 hover:bg-gradient-to-r ${colors[idx % 4]} transition-colors`}>
                          <div className="flex items-start justify-between">
                            <div>
                              <h3 className="font-bold text-gray-900">{interview.candidate_name}</h3>
                              <span className="text-xs px-2 py-0.5 bg-gradient-to-r from-purple-100 to-violet-100 text-purple-700 rounded-lg font-bold border border-purple-200">{interview.interview_type}</span>
                              <p className="text-sm text-gray-600 mt-1 font-medium">{new Date(interview.scheduled_at).toLocaleString()}</p>
                            </div>
                            <button className="w-10 h-10 bg-gradient-to-br from-cyan-500 to-sky-600 text-white rounded-xl flex items-center justify-center shadow-md hover:shadow-lg transition-all">
                              <PhoneCall className="w-5 h-5" />
                            </button>
                          </div>
                        </div>
                      );
                    })}
                    {interviews.length === 0 && (
                      <div className="p-8 text-center">
                        <div className="w-14 h-14 bg-gradient-to-br from-purple-100 to-violet-100 rounded-xl flex items-center justify-center mx-auto mb-2">
                          <Calendar className="w-7 h-7 text-purple-400" />
                        </div>
                        <p className="text-sm text-gray-500 font-medium">No upcoming interviews</p>
                      </div>
                    )}
                  </div>
                </div>

                {/* Performance */}
                <div className="bg-white rounded-2xl border-2 border-emerald-200 p-4 shadow-xl">
                  <h2 className="font-bold text-gray-900 mb-4 flex items-center gap-2">
                    <div className="w-8 h-8 bg-gradient-to-br from-emerald-500 to-teal-600 rounded-lg flex items-center justify-center text-white shadow-md">
                      <TrendingUp className="w-4 h-4" />
                    </div>
                    Your Performance
                  </h2>
                  <div className="space-y-4">
                    <div>
                      <div className="flex justify-between text-sm mb-1">
                        <span className="text-gray-600 font-semibold">Monthly Hires</span>
                        <span className="font-bold">{stats.hiredThisMonth} / 15</span>
                      </div>
                      <div className="h-3 bg-gradient-to-r from-emerald-100 to-teal-100 rounded-full overflow-hidden">
                        <div className="h-full bg-gradient-to-r from-emerald-500 to-teal-600 rounded-full shadow-sm" style={{ width: `${(stats.hiredThisMonth / 15) * 100}%` }} />
                      </div>
                    </div>
                    <div>
                      <div className="flex justify-between text-sm mb-1">
                        <span className="text-gray-600 font-semibold">Interviews Completed</span>
                        <span className="font-bold">{stats.interviewsCompleted} / 20</span>
                      </div>
                      <div className="h-3 bg-gradient-to-r from-blue-100 to-indigo-100 rounded-full overflow-hidden">
                        <div className="h-full bg-gradient-to-r from-blue-500 to-indigo-600 rounded-full shadow-sm" style={{ width: `${(stats.interviewsCompleted / 20) * 100}%` }} />
                      </div>
                    </div>
                    <div className="bg-gradient-to-br from-amber-50 to-orange-50 rounded-xl p-3 border-2 border-amber-200">
                      <div className="flex justify-between text-sm mb-1">
                        <span className="text-gray-600 font-semibold">Avg Response Time</span>
                        <span className="font-bold text-emerald-600">{stats.avgResponseTime}</span>
                      </div>
                      <p className="text-xs text-gray-500 font-medium">Target: Under 24 hours</p>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </>
        )}

        {activeTab === "documents" && <DocumentViewer documents={recruiterDocuments} title="Recruiter Resources" showCategories={true} />}
        {activeTab === "knowledge" && <KnowledgeBaseCard articles={recruiterKnowledgeBase} title="Recruiter Knowledge Base" description="Best practices and guides for recruiting success" showSearch={true} />}
        {activeTab === "videos" && (
          <div>
            <h2 className="text-2xl font-bold text-gray-900 mb-6 flex items-center gap-3">
              <div className="w-10 h-10 bg-gradient-to-br from-purple-500 to-violet-600 rounded-xl flex items-center justify-center text-white shadow-lg">
                <Video className="w-5 h-5" />
              </div>
              Training Videos
            </h2>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {recruiterVideos.map((video, index) => <VideoPlayer key={index} title={video.title} description={video.description} duration={video.duration} thumbnailUrl={video.thumbnailUrl} />)}
            </div>
          </div>
        )}
        {activeTab === "support" && <div className="max-w-2xl mx-auto"><SupportWidget userType="recruiter" /></div>}
      </main>
    </div>
  );
}
