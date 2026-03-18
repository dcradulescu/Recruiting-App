import { useState, useEffect } from "react";
import { Link } from "react-router";
import {
  LayoutDashboard, Users, Settings, Activity,
  BookOpen, HelpCircle, Bell, Shield,
  Mail, Webhook, Calendar, CheckCircle, AlertTriangle,
  Briefcase, FolderOpen, RefreshCw,
  Zap, Server, ChevronRight, Video
} from "lucide-react";
import Tooltip from "@/react-app/components/Tooltip";
import VideoPlayer from "@/react-app/components/VideoPlayer";
import DocumentViewer from "@/react-app/components/DocumentViewer";
import KnowledgeBaseCard from "@/react-app/components/KnowledgeBaseCard";
import SupportWidget from "@/react-app/components/SupportWidget";

interface SystemStats {
  totalCandidates: number;
  activeJobs: number;
  interviewsToday: number;
  pendingActions: number;
  systemHealth: "healthy" | "warning" | "critical";
  lastBackup: string;
  apiCalls24h: number;
  storageUsed: string;
}

interface ActivityLog {
  id: string;
  action: string;
  user: string;
  timestamp: string;
  details: string;
  type: "info" | "success" | "warning" | "error";
}

const adminKnowledgeBase = [
  { id: "1", title: "How to Configure Email Templates", content: "Email templates allow you to create reusable message formats...", category: "Communications", tags: ["email", "templates"], readTime: "3 min", helpful: 45 },
  { id: "2", title: "Setting Up Webhooks", content: "Webhooks allow your recruiting system to communicate with external applications...", category: "Integrations", tags: ["webhooks", "api"], readTime: "5 min", helpful: 38 },
  { id: "3", title: "Managing User Roles", content: "Control what different team members can see and do...", category: "User Management", tags: ["users", "permissions"], readTime: "4 min", helpful: 52 },
  { id: "4", title: "Understanding Hiring Funnel Analytics", content: "The hiring funnel shows how candidates progress...", category: "Analytics", tags: ["funnel", "metrics"], readTime: "4 min", helpful: 67 },
  { id: "5", title: "Configuring Automated Workflows", content: "Automate repetitive tasks with workflow rules...", category: "Automation", tags: ["workflows", "automation"], readTime: "6 min", helpful: 89 },
];

const adminDocuments = [
  { id: "1", title: "System Administration Guide", description: "Complete guide to configuring the platform", category: "Guides", fileType: "pdf" as const, fileSize: "2.4 MB", lastUpdated: "Dec 15, 2024" },
  { id: "2", title: "API Documentation", description: "Technical documentation for integrations", category: "Technical", fileType: "pdf" as const, fileSize: "1.8 MB", lastUpdated: "Dec 10, 2024" },
  { id: "3", title: "Compliance Checklist", description: "EEOC and hiring compliance requirements", category: "Compliance", fileType: "doc" as const, fileSize: "450 KB", lastUpdated: "Nov 28, 2024" },
];

const adminVideos = [
  { title: "Getting Started: Admin Dashboard", description: "Learn the basics of the admin dashboard", duration: "5:30", thumbnailUrl: "https://images.unsplash.com/photo-1460925895917-afdab827c52f?w=800&h=450&fit=crop" },
  { title: "Configuring Email Templates", description: "Step-by-step guide to email templates", duration: "8:15", thumbnailUrl: "https://images.unsplash.com/photo-1563986768609-322da13575f3?w=800&h=450&fit=crop" },
  { title: "Setting Up Workflows", description: "Automate your recruiting process", duration: "12:00", thumbnailUrl: "https://images.unsplash.com/photo-1551288049-bebda4e38f71?w=800&h=450&fit=crop" },
];

export default function AdminPortal() {
  const [activeTab, setActiveTab] = useState<"dashboard" | "documents" | "knowledge" | "support" | "videos">("dashboard");
  const [stats, setStats] = useState<SystemStats>({ totalCandidates: 0, activeJobs: 0, interviewsToday: 0, pendingActions: 0, systemHealth: "healthy", lastBackup: new Date().toISOString(), apiCalls24h: 0, storageUsed: "0 GB" });
  const [activities, setActivities] = useState<ActivityLog[]>([]);

  useEffect(() => { loadDashboardData(); }, []);

  const loadDashboardData = async () => {
    try {
      const [candidatesRes, jobsRes, interviewsRes] = await Promise.all([
        fetch("/api/candidates?limit=1"), fetch("/api/jobs?status=active"), fetch("/api/interviews?date=today"),
      ]);
      const [candidatesData, jobsData, interviewsData] = await Promise.all([candidatesRes.json(), jobsRes.json(), interviewsRes.json()]);
      setStats({ totalCandidates: candidatesData.total || 0, activeJobs: jobsData.jobs?.length || 0, interviewsToday: interviewsData.interviews?.length || 0, pendingActions: 5, systemHealth: "healthy", lastBackup: new Date().toISOString(), apiCalls24h: 1247, storageUsed: "2.4 GB" });
      setActivities([
        { id: "1", action: "New candidate applied", user: "System", timestamp: new Date().toISOString(), details: "John Smith applied for CNA position", type: "info" },
        { id: "2", action: "Interview scheduled", user: "Sarah M.", timestamp: new Date(Date.now() - 3600000).toISOString(), details: "Phone interview with Jane Doe", type: "success" },
        { id: "3", action: "Webhook triggered", user: "System", timestamp: new Date(Date.now() - 7200000).toISOString(), details: "Candidate data sent to Zapier", type: "info" },
        { id: "4", action: "Email sent", user: "Mike R.", timestamp: new Date(Date.now() - 10800000).toISOString(), details: "Interview reminder to 5 candidates", type: "success" },
        { id: "5", action: "Job posting expired", user: "System", timestamp: new Date(Date.now() - 14400000).toISOString(), details: "CNA - Night Shift posting expired", type: "warning" },
      ]);
    } catch (error) { console.error("Error loading dashboard data:", error); }
  };

  const getActivityIcon = (type: string) => {
    switch (type) {
      case "success": return <CheckCircle className="w-5 h-5 text-emerald-500" />;
      case "warning": return <AlertTriangle className="w-5 h-5 text-amber-500" />;
      case "error": return <AlertTriangle className="w-5 h-5 text-rose-500" />;
      default: return <Activity className="w-5 h-5 text-blue-500" />;
    }
  };

  const formatTime = (timestamp: string) => {
    const date = new Date(timestamp);
    const now = new Date();
    const diffMs = now.getTime() - date.getTime();
    const diffMins = Math.floor(diffMs / 60000);
    if (diffMins < 60) return `${diffMins}m ago`;
    const diffHours = Math.floor(diffMins / 60);
    if (diffHours < 24) return `${diffHours}h ago`;
    return date.toLocaleDateString();
  };

  const tabColors = [
    { id: 'dashboard', color: 'from-indigo-500 to-purple-600', bg: 'from-indigo-50 to-purple-50', border: 'border-indigo-200' },
    { id: 'documents', color: 'from-emerald-500 to-teal-600', bg: 'from-emerald-50 to-teal-50', border: 'border-emerald-200' },
    { id: 'knowledge', color: 'from-amber-500 to-orange-600', bg: 'from-amber-50 to-orange-50', border: 'border-amber-200' },
    { id: 'videos', color: 'from-cyan-500 to-sky-600', bg: 'from-cyan-50 to-sky-50', border: 'border-cyan-200' },
    { id: 'support', color: 'from-rose-500 to-pink-600', bg: 'from-rose-50 to-pink-50', border: 'border-rose-200' },
  ];

  return (
    <div className="min-h-screen bg-gradient-to-br from-indigo-50 via-purple-50 to-violet-50">
      {/* Header */}
      <header className="bg-white/90 backdrop-blur-sm shadow-lg border-b-2 border-indigo-200 sticky top-0 z-10">
        <div className="max-w-7xl mx-auto px-6 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-4">
              <div className="w-14 h-14 bg-gradient-to-br from-indigo-500 to-purple-600 rounded-2xl flex items-center justify-center shadow-lg">
                <Shield className="w-7 h-7 text-white" />
              </div>
              <div>
                <h1 className="text-2xl font-bold text-gray-900">Admin Portal</h1>
                <p className="text-sm text-indigo-600 font-semibold">System Management & Configuration</p>
              </div>
            </div>
            <div className="flex items-center gap-4">
              <button className="w-12 h-12 bg-gradient-to-br from-indigo-100 to-purple-100 rounded-xl flex items-center justify-center border-2 border-indigo-200 hover:shadow-lg transition-all relative">
                <Bell className="w-5 h-5 text-indigo-600" />
                {stats.pendingActions > 0 && <span className="absolute -top-1 -right-1 w-5 h-5 bg-gradient-to-r from-rose-500 to-pink-600 text-white text-xs rounded-full flex items-center justify-center font-bold shadow-md">{stats.pendingActions}</span>}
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
              { id: "videos", label: "Video Tutorials", icon: Video },
              { id: "support", label: "Support", icon: HelpCircle },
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
            {/* System Health Banner */}
            <div className={`mb-6 p-5 rounded-2xl flex items-center justify-between shadow-xl border-2 ${stats.systemHealth === "healthy" ? "bg-gradient-to-r from-emerald-50 to-teal-50 border-emerald-200" : stats.systemHealth === "warning" ? "bg-gradient-to-r from-amber-50 to-orange-50 border-amber-200" : "bg-gradient-to-r from-rose-50 to-pink-50 border-rose-200"}`}>
              <div className="flex items-center gap-4">
                <div className={`w-14 h-14 rounded-xl flex items-center justify-center shadow-lg ${stats.systemHealth === "healthy" ? "bg-gradient-to-br from-emerald-500 to-teal-600" : stats.systemHealth === "warning" ? "bg-gradient-to-br from-amber-500 to-orange-600" : "bg-gradient-to-br from-rose-500 to-pink-600"}`}>
                  <Server className="w-7 h-7 text-white" />
                </div>
                <div>
                  <p className="font-bold text-gray-900 text-lg">System Status: {stats.systemHealth.charAt(0).toUpperCase() + stats.systemHealth.slice(1)}</p>
                  <p className="text-sm text-gray-600 font-medium">Last backup: {formatTime(stats.lastBackup)} • API calls (24h): {stats.apiCalls24h.toLocaleString()} • Storage: {stats.storageUsed}</p>
                </div>
              </div>
              <Tooltip title="System Health" content="This shows the overall health of your recruiting system." />
            </div>

            {/* Stats Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
              {[
                { icon: Users, label: "Total Candidates", value: stats.totalCandidates.toString(), color: 'from-blue-500 to-indigo-600', bg: 'from-blue-50 to-indigo-50', border: 'border-blue-200', trend: "+12%" },
                { icon: Briefcase, label: "Active Jobs", value: stats.activeJobs.toString(), color: 'from-emerald-500 to-teal-600', bg: 'from-emerald-50 to-teal-50', border: 'border-emerald-200' },
                { icon: Calendar, label: "Interviews Today", value: stats.interviewsToday.toString(), color: 'from-purple-500 to-violet-600', bg: 'from-purple-50 to-violet-50', border: 'border-purple-200' },
                { icon: AlertTriangle, label: "Pending Actions", value: stats.pendingActions.toString(), color: 'from-amber-500 to-orange-600', bg: 'from-amber-50 to-orange-50', border: 'border-amber-200' },
              ].map((stat) => (
                <div key={stat.label} className={`bg-gradient-to-br ${stat.bg} rounded-2xl p-6 border-2 ${stat.border} shadow-xl hover:shadow-2xl transition-all hover:scale-[1.02]`}>
                  <div className="flex items-start justify-between">
                    <div className={`w-14 h-14 bg-gradient-to-br ${stat.color} rounded-xl flex items-center justify-center shadow-lg`}>
                      <stat.icon className="w-7 h-7 text-white" />
                    </div>
                  </div>
                  <div className="mt-4">
                    <p className="text-sm text-gray-600 font-semibold">{stat.label}</p>
                    <div className="flex items-baseline gap-2">
                      <p className="text-3xl font-black text-gray-900">{stat.value}</p>
                      {stat.trend && <span className="text-sm font-bold text-emerald-600">{stat.trend}</span>}
                    </div>
                  </div>
                </div>
              ))}
            </div>

            {/* Quick Actions & Activity */}
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-8">
              <div className="lg:col-span-2 bg-white rounded-2xl border-2 border-indigo-200 p-6 shadow-xl">
                <h2 className="text-xl font-bold text-gray-900 mb-6 flex items-center gap-3">
                  <div className="w-10 h-10 bg-gradient-to-br from-indigo-500 to-purple-600 rounded-xl flex items-center justify-center text-white shadow-lg">
                    <Zap className="w-5 h-5" />
                  </div>
                  Quick Actions
                </h2>
                <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
                  {[
                    { label: "Manage Users", icon: Users, path: "/admin/users", color: 'from-blue-500 to-indigo-600', bg: 'from-blue-50 to-indigo-50' },
                    { label: "Email Templates", icon: Mail, path: "/admin/email-templates", color: 'from-emerald-500 to-teal-600', bg: 'from-emerald-50 to-teal-50' },
                    { label: "Webhooks", icon: Webhook, path: "/admin/webhooks", color: 'from-purple-500 to-violet-600', bg: 'from-purple-50 to-violet-50' },
                    { label: "Workflows", icon: Zap, path: "/admin/workflows", color: 'from-amber-500 to-orange-600', bg: 'from-amber-50 to-orange-50' },
                    { label: "Background Checks", icon: Shield, path: "/admin/background-check-settings", color: 'from-rose-500 to-pink-600', bg: 'from-rose-50 to-pink-50' },
                    { label: "Settings", icon: Settings, path: "/admin/settings", color: 'from-cyan-500 to-sky-600', bg: 'from-cyan-50 to-sky-50' },
                  ].map((action) => (
                    <Link key={action.path} to={action.path} className={`flex items-center gap-3 p-4 bg-gradient-to-br ${action.bg} rounded-xl hover:shadow-lg transition-all group border-2 border-transparent hover:border-gray-200`}>
                      <div className={`p-2.5 rounded-xl bg-gradient-to-br ${action.color} text-white shadow-md`}>
                        <action.icon className="w-5 h-5" />
                      </div>
                      <span className="font-bold text-gray-700 group-hover:text-gray-900">{action.label}</span>
                      <ChevronRight className="w-4 h-4 text-gray-400 ml-auto opacity-0 group-hover:opacity-100 transition-opacity" />
                    </Link>
                  ))}
                </div>
              </div>

              <div className="bg-white rounded-2xl border-2 border-purple-200 p-6 shadow-xl">
                <div className="flex items-center justify-between mb-4">
                  <h2 className="text-lg font-bold text-gray-900 flex items-center gap-2">
                    <div className="w-8 h-8 bg-gradient-to-br from-purple-500 to-violet-600 rounded-lg flex items-center justify-center text-white shadow-md">
                      <Activity className="w-4 h-4" />
                    </div>
                    Recent Activity
                  </h2>
                  <button onClick={loadDashboardData} className="p-2 text-purple-500 hover:bg-purple-50 rounded-lg">
                    <RefreshCw className="w-4 h-4" />
                  </button>
                </div>
                <div className="space-y-3">
                  {activities.map((activity, idx) => {
                    const colors = ['from-blue-50 to-indigo-50', 'from-emerald-50 to-teal-50', 'from-purple-50 to-violet-50', 'from-amber-50 to-orange-50', 'from-rose-50 to-pink-50'];
                    return (
                      <div key={activity.id} className={`flex items-start gap-3 p-3 bg-gradient-to-br ${colors[idx % 5]} rounded-xl border border-gray-100`}>
                        {getActivityIcon(activity.type)}
                        <div className="flex-1 min-w-0">
                          <p className="text-sm font-bold text-gray-900">{activity.action}</p>
                          <p className="text-xs text-gray-600 truncate font-medium">{activity.details}</p>
                          <p className="text-xs text-gray-400 mt-1 font-semibold">{formatTime(activity.timestamp)}</p>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>

            {/* Integration Status */}
            <div className="bg-white rounded-2xl border-2 border-cyan-200 p-6 shadow-xl">
              <h2 className="text-xl font-bold text-gray-900 mb-6 flex items-center gap-3">
                <div className="w-10 h-10 bg-gradient-to-br from-cyan-500 to-sky-600 rounded-xl flex items-center justify-center text-white shadow-lg">
                  <Webhook className="w-5 h-5" />
                </div>
                Integration Status
              </h2>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                {[
                  { name: "Webhooks", status: "active", count: 3, color: 'from-emerald-50 to-teal-50 border-emerald-200' },
                  { name: "Email Service", status: "active", count: null, color: 'from-blue-50 to-indigo-50 border-blue-200' },
                  { name: "SMS Gateway", status: "inactive", count: null, color: 'from-gray-50 to-slate-50 border-gray-200' },
                  { name: "Job Boards", status: "active", count: 5, color: 'from-purple-50 to-violet-50 border-purple-200' },
                ].map((integration) => (
                  <div key={integration.name} className={`p-4 bg-gradient-to-br ${integration.color} rounded-xl border-2`}>
                    <div className="flex items-center justify-between mb-2">
                      <span className="font-bold text-gray-700">{integration.name}</span>
                      <div className={`w-3 h-3 rounded-full ${integration.status === "active" ? "bg-emerald-500 shadow-sm shadow-emerald-200" : "bg-gray-300"}`} />
                    </div>
                    <div className="flex items-center justify-between">
                      <span className="text-sm text-gray-600 font-medium">
                        {integration.status === "active" ? "Connected" : "Not configured"}
                        {integration.count && ` (${integration.count})`}
                      </span>
                      <button className="text-xs text-indigo-600 hover:underline font-bold">Configure</button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </>
        )}

        {activeTab === "documents" && <DocumentViewer documents={adminDocuments} title="Admin Documents" showCategories={true} />}
        {activeTab === "knowledge" && <KnowledgeBaseCard articles={adminKnowledgeBase} title="Admin Knowledge Base" description="Guides and tutorials for system administration" showSearch={true} />}
        {activeTab === "videos" && (
          <div>
            <h2 className="text-2xl font-bold text-gray-900 mb-6 flex items-center gap-3">
              <div className="w-10 h-10 bg-gradient-to-br from-cyan-500 to-sky-600 rounded-xl flex items-center justify-center text-white shadow-lg">
                <Video className="w-5 h-5" />
              </div>
              Video Tutorials
            </h2>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {adminVideos.map((video, index) => <VideoPlayer key={index} title={video.title} description={video.description} duration={video.duration} thumbnailUrl={video.thumbnailUrl} />)}
            </div>
          </div>
        )}
        {activeTab === "support" && <div className="max-w-2xl mx-auto"><SupportWidget userType="admin" /></div>}
      </main>
    </div>
  );
}
