import { useState, useEffect } from "react";
import { useNavigate } from "react-router";
import { useAuth } from "@getmocha/users-service/react";
import {
  Phone, Calendar, Clock, MessageSquare,
  LogOut, CheckCircle, AlertCircle, Award, Loader2, Link as LinkIcon,
  Send, UserCheck, Briefcase, FileText, BookOpen, HelpCircle,
  Heart, Star, Building, Users, Upload,
  Video, Bell, Home, Info
} from "lucide-react";
import Tooltip from "@/react-app/components/Tooltip";
import VideoPlayer from "@/react-app/components/VideoPlayer";
import DocumentViewer from "@/react-app/components/DocumentViewer";
import KnowledgeBaseCard from "@/react-app/components/KnowledgeBaseCard";
import SupportWidget from "@/react-app/components/SupportWidget";

interface Candidate {
  id: number;
  candidate_id: string;
  first_name: string;
  last_name: string;
  full_name: string;
  email: string;
  phone_mobile: string;
  city: string;
  state: string;
  ats_status: string;
  years_experience: number;
  is_cna: boolean;
  cpr_certified: boolean;
  bls_certified: boolean;
  specializations: string;
  profile_url: string;
  created_at: string;
}

interface Communication {
  id: number;
  channel: string;
  subject: string;
  message: string;
  sent_at: string;
  status: string;
}

interface Interview {
  id: number;
  interview_type: string;
  scheduled_at: string;
  status: string;
  interviewer_notes: string;
  location: string;
}

const TIMELINE_STEPS = [
  { id: "application", status: "New", title: "Application Submitted", icon: Send, completedMessage: "Application received and reviewed", activeMessage: "We are reviewing your application", futureMessage: "Submit your application to begin" },
  { id: "contacted", status: "Contacted", title: "Initial Contact", icon: Phone, completedMessage: "Initial contact completed", activeMessage: "Check your email and phone for our message", futureMessage: "We will contact you soon" },
  { id: "interview", status: "Interviewing", title: "Interview Process", icon: UserCheck, completedMessage: "Interview completed successfully", activeMessage: "Prepare for your upcoming interview", futureMessage: "Interview will be scheduled" },
  { id: "hired", status: "Hired", title: "Welcome to the Team!", icon: Briefcase, completedMessage: "Congratulations! You are part of our team", activeMessage: "Completing final hiring steps", futureMessage: "Job offer pending" },
];

const candidateKnowledgeBase = [
  { id: "1", title: "What to Expect in Your Phone Interview", content: "Your phone interview is an opportunity...", category: "Interviews", tags: ["phone", "interview"], readTime: "3 min", helpful: 156 },
  { id: "2", title: "Required Documents for Employment", content: "To complete your onboarding...", category: "Documents", tags: ["documents", "requirements"], readTime: "4 min", helpful: 203 },
  { id: "3", title: "Understanding Your Benefits Package", content: "Visiting Angels offers competitive benefits...", category: "Benefits", tags: ["benefits", "pay"], readTime: "4 min", helpful: 178 },
  { id: "4", title: "Day in the Life of a Caregiver", content: "Wondering what it's like to work...", category: "Job Info", tags: ["daily", "tasks"], readTime: "5 min", helpful: 145 },
  { id: "5", title: "Background Check Process", content: "All Visiting Angels caregivers undergo...", category: "Process", tags: ["background", "check"], readTime: "3 min", helpful: 134 },
];

const candidateDocuments = [
  { id: "1", title: "New Hire Orientation Guide", description: "Everything you need to know about starting", category: "Onboarding", fileType: "pdf" as const, fileSize: "1.2 MB", lastUpdated: "Dec 2024" },
  { id: "2", title: "Caregiver Handbook", description: "Policies, procedures, and expectations", category: "Policies", fileType: "pdf" as const, fileSize: "2.8 MB", lastUpdated: "Nov 2024" },
  { id: "3", title: "Benefits Summary", description: "Overview of health, dental, and other benefits", category: "Benefits", fileType: "pdf" as const, fileSize: "680 KB", lastUpdated: "Dec 2024" },
];

const candidateVideos = [
  { title: "Welcome to Visiting Angels", description: "Meet our team and learn about our mission", duration: "3:45", thumbnailUrl: "https://images.unsplash.com/photo-1576765608535-5f04d1e3f289?w=800&h=450&fit=crop" },
  { title: "Your Hiring Journey Explained", description: "What to expect throughout the application process", duration: "5:20", thumbnailUrl: "https://images.unsplash.com/photo-1521737711867-e3b97375f902?w=800&h=450&fit=crop" },
  { title: "Interview Tips & Preparation", description: "How to ace your caregiver interview", duration: "4:15", thumbnailUrl: "https://images.unsplash.com/photo-1573497019940-1c28c88b4f3e?w=800&h=450&fit=crop" },
];

export default function CandidatePortalFull() {
  const { user, logout, isPending } = useAuth();
  const navigate = useNavigate();
  const [activeTab, setActiveTab] = useState<"journey" | "about" | "documents" | "knowledge" | "videos" | "support">("journey");
  const [candidate, setCandidate] = useState<Candidate | null>(null);
  const [communications, setCommunications] = useState<Communication[]>([]);
  const [interviews, setInterviews] = useState<Interview[]>([]);
  const [loading, setLoading] = useState(true);
  const [linkEmail, setLinkEmail] = useState("");
  const [linking, setLinking] = useState(false);
  const [linkError, setLinkError] = useState("");

  useEffect(() => {
    if (!isPending && !user) navigate("/");
    else if (user) loadCandidateData();
  }, [user, isPending]);

  const loadCandidateData = async () => {
    try {
      const response = await fetch("/api/users/me");
      const data = await response.json();
      if (data.candidate) {
        setCandidate(data.candidate);
        await loadCandidateDetails(data.candidate.id);
      }
    } catch (error) {
      console.error("Error loading candidate data:", error);
    } finally {
      setLoading(false);
    }
  };

  const loadCandidateDetails = async (candidateId: number) => {
    try {
      const [commResponse, intResponse] = await Promise.all([
        fetch(`/api/communications?candidate_id=${candidateId}`),
        fetch(`/api/interviews?candidate_id=${candidateId}`),
      ]);
      const [commData, intData] = await Promise.all([commResponse.json(), intResponse.json()]);
      setCommunications(commData.communications || []);
      setInterviews(intData.interviews || []);
    } catch (error) {
      console.error("Error loading candidate details:", error);
    }
  };

  const handleLinkAccount = async (e: React.FormEvent) => {
    e.preventDefault();
    setLinking(true);
    setLinkError("");
    try {
      const response = await fetch("/api/link-candidate", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ email: linkEmail }) });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || "Failed to link account");
      await loadCandidateData();
    } catch (error: any) {
      setLinkError(error.message);
    } finally {
      setLinking(false);
    }
  };

  const handleLogout = async () => { await logout(); navigate("/"); };

  const getCurrentStepIndex = (status: string): number => {
    const statusMap: Record<string, number> = { New: 0, Contacted: 1, Screening: 1, Interviewing: 2, Interview: 2, Offer: 3, Hired: 3 };
    return statusMap[status] ?? 0;
  };

  const getStepState = (stepIndex: number, currentStepIndex: number): "completed" | "active" | "future" => {
    if (candidate?.ats_status === "Rejected") return stepIndex <= currentStepIndex ? "completed" : "future";
    if (stepIndex < currentStepIndex) return "completed";
    if (stepIndex === currentStepIndex) return "active";
    return "future";
  };

  if (isPending || loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-violet-50 via-purple-50 to-fuchsia-50 flex items-center justify-center">
        <div className="text-center">
          <Loader2 className="w-16 h-16 text-violet-600 mx-auto mb-4 animate-spin" />
          <p className="text-gray-600 font-semibold">Loading your portal...</p>
        </div>
      </div>
    );
  }

  if (!user) return null;

  if (!candidate) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-violet-50 via-purple-50 to-fuchsia-50">
        <header className="bg-white/90 backdrop-blur-sm shadow-lg border-b-2 border-violet-200">
          <div className="max-w-4xl mx-auto px-6 py-4 flex items-center justify-between">
            <h1 className="text-xl font-bold text-gray-900">Candidate Portal</h1>
            <button onClick={handleLogout} className="px-4 py-2 bg-gradient-to-r from-rose-100 to-pink-100 text-rose-600 rounded-xl hover:shadow-lg transition-all flex items-center gap-2 font-bold border-2 border-rose-200">
              <LogOut className="w-4 h-4" /> Sign Out
            </button>
          </div>
        </header>
        <div className="max-w-md mx-auto px-6 py-16">
          <div className="bg-white rounded-2xl border-2 border-violet-200 p-8 shadow-xl">
            <div className="text-center mb-8">
              <div className="w-20 h-20 bg-gradient-to-br from-violet-500 to-purple-600 rounded-2xl flex items-center justify-center mx-auto mb-4 shadow-lg">
                <LinkIcon className="w-10 h-10 text-white" />
              </div>
              <h2 className="text-2xl font-bold text-gray-900 mb-2">Link Your Application</h2>
              <p className="text-gray-600">Signed in as <span className="text-violet-600 font-bold">{user.email}</span></p>
            </div>
            <form onSubmit={handleLinkAccount} className="space-y-6">
              <div>
                <label className="block text-sm font-bold text-gray-700 mb-2">Application Email Address</label>
                <input type="email" value={linkEmail} onChange={(e) => setLinkEmail(e.target.value)} placeholder="your.email@example.com" required className="w-full border-2 border-violet-200 rounded-xl px-4 py-3 focus:ring-2 focus:ring-violet-500/50 focus:border-violet-300 font-medium" />
              </div>
              {linkError && (
                <div className="bg-gradient-to-r from-rose-50 to-pink-50 border-2 border-rose-200 rounded-xl p-4 flex items-start gap-3">
                  <AlertCircle className="w-5 h-5 text-rose-600 flex-shrink-0 mt-0.5" />
                  <p className="text-sm text-rose-600 font-bold">{linkError}</p>
                </div>
              )}
              <button type="submit" disabled={linking} className="w-full px-6 py-3.5 bg-gradient-to-r from-violet-500 to-purple-600 hover:shadow-xl hover:scale-[1.02] disabled:opacity-50 text-white rounded-xl font-bold transition-all flex items-center justify-center gap-2 shadow-lg">
                {linking ? (<><Loader2 className="w-5 h-5 animate-spin" /> Linking...</>) : (<><LinkIcon className="w-5 h-5" /> Link Application</>)}
              </button>
            </form>
          </div>
        </div>
      </div>
    );
  }

  const currentStepIndex = getCurrentStepIndex(candidate.ats_status || "New");
  const isRejected = candidate.ats_status === "Rejected";

  const tabColors = [
    { id: 'journey', color: 'from-violet-500 to-purple-600', bg: 'from-violet-50 to-purple-50', border: 'border-violet-300' },
    { id: 'about', color: 'from-rose-500 to-pink-600', bg: 'from-rose-50 to-pink-50', border: 'border-rose-300' },
    { id: 'documents', color: 'from-emerald-500 to-teal-600', bg: 'from-emerald-50 to-teal-50', border: 'border-emerald-300' },
    { id: 'knowledge', color: 'from-amber-500 to-orange-600', bg: 'from-amber-50 to-orange-50', border: 'border-amber-300' },
    { id: 'videos', color: 'from-cyan-500 to-sky-600', bg: 'from-cyan-50 to-sky-50', border: 'border-cyan-300' },
    { id: 'support', color: 'from-indigo-500 to-blue-600', bg: 'from-indigo-50 to-blue-50', border: 'border-indigo-300' },
  ];

  return (
    <div className="min-h-screen bg-gradient-to-br from-violet-50 via-purple-50 to-fuchsia-50">
      {/* Header */}
      <header className="bg-white/90 backdrop-blur-sm shadow-lg border-b-2 border-violet-200 sticky top-0 z-10">
        <div className="max-w-6xl mx-auto px-6 py-4">
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center gap-4">
              <div className="w-14 h-14 bg-gradient-to-br from-violet-500 to-purple-600 rounded-2xl flex items-center justify-center shadow-lg">
                <Heart className="w-7 h-7 text-white" />
              </div>
              <div>
                <h1 className="text-xl font-bold text-gray-900">Welcome, {candidate.first_name}!</h1>
                <p className="text-sm text-violet-600 font-semibold">Visiting Angels Candidate Portal</p>
              </div>
            </div>
            <div className="flex items-center gap-3">
              <button className="w-12 h-12 bg-gradient-to-br from-violet-100 to-purple-100 rounded-xl flex items-center justify-center border-2 border-violet-200 hover:shadow-lg transition-all relative">
                <Bell className="w-5 h-5 text-violet-600" />
                {communications.length > 0 && <span className="absolute -top-1 -right-1 w-5 h-5 bg-gradient-to-r from-rose-500 to-pink-600 text-white text-xs rounded-full flex items-center justify-center font-bold shadow-md">{communications.length}</span>}
              </button>
              <button onClick={handleLogout} className="px-4 py-2.5 bg-gradient-to-r from-rose-100 to-pink-100 text-rose-600 rounded-xl hover:shadow-lg transition-all flex items-center gap-2 font-bold border-2 border-rose-200">
                <LogOut className="w-4 h-4" /> Sign Out
              </button>
            </div>
          </div>

          {/* Tab Navigation */}
          <div className="flex gap-2 -mb-px overflow-x-auto pb-1">
            {[
              { id: "journey", label: "My Journey", icon: Home },
              { id: "about", label: "About Us", icon: Info },
              { id: "documents", label: "Documents", icon: FileText },
              { id: "knowledge", label: "Help Center", icon: BookOpen },
              { id: "videos", label: "Videos", icon: Video },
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
      <main className="max-w-6xl mx-auto px-6 py-8">
        {activeTab === "journey" && (
          <>
            {isRejected && (
              <div className="mb-8 bg-gradient-to-r from-rose-50 to-pink-50 border-2 border-rose-200 rounded-2xl p-6 shadow-xl">
                <div className="flex items-start gap-4">
                  <div className="w-12 h-12 bg-gradient-to-br from-rose-500 to-pink-600 rounded-xl flex items-center justify-center text-white shadow-lg">
                    <AlertCircle className="w-6 h-6" />
                  </div>
                  <div>
                    <h3 className="text-lg font-bold text-rose-700 mb-2">Application Status Update</h3>
                    <p className="text-gray-700">Thank you for your interest in joining our team. We appreciate your application and will keep your information on file.</p>
                  </div>
                </div>
              </div>
            )}

            {/* Timeline */}
            <div className="bg-white rounded-2xl border-2 border-violet-200 p-8 mb-8 shadow-xl">
              <div className="flex items-center justify-between mb-8">
                <h2 className="text-2xl font-bold text-gray-900 flex items-center gap-3">
                  <div className="w-10 h-10 bg-gradient-to-br from-violet-500 to-purple-600 rounded-xl flex items-center justify-center text-white shadow-lg">
                    <Send className="w-5 h-5" />
                  </div>
                  Your Hiring Journey
                </h2>
                <Tooltip title="Application Timeline" content="This shows your progress through our hiring process." />
              </div>
              
              <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
                {TIMELINE_STEPS.map((step, index) => {
                  const state = getStepState(index, currentStepIndex);
                  const isActive = state === "active";
                  const isCompleted = state === "completed";
                  const stepColors = ['from-violet-500 to-purple-600', 'from-cyan-500 to-sky-600', 'from-emerald-500 to-teal-600', 'from-amber-500 to-orange-600'];
                  const bgColors = ['from-violet-50 to-purple-50', 'from-cyan-50 to-sky-50', 'from-emerald-50 to-teal-50', 'from-amber-50 to-orange-50'];
                  
                  return (
                    <div key={step.id} className="relative">
                      <div className={`relative rounded-2xl p-6 transition-all duration-500 border-2 ${isActive ? `bg-gradient-to-br ${bgColors[index]} border-violet-300 scale-105 shadow-xl` : isCompleted && !isRejected ? `bg-gradient-to-br from-emerald-50 to-teal-50 border-emerald-200 shadow-lg` : 'bg-gray-50 border-gray-200 opacity-60'}`}>
                        <div className="flex justify-center mb-4">
                          <div className={`w-16 h-16 rounded-2xl flex items-center justify-center transition-all duration-500 shadow-lg ${isActive ? `bg-gradient-to-br ${stepColors[index]}` : isCompleted && !isRejected ? 'bg-gradient-to-br from-emerald-500 to-teal-600' : 'bg-gray-300'}`}>
                            {isCompleted && !isRejected ? <CheckCircle className="w-8 h-8 text-white" /> : <step.icon className="w-8 h-8 text-white" />}
                          </div>
                        </div>
                        <h3 className={`text-center font-bold text-lg mb-2 ${isActive || isCompleted ? 'text-gray-900' : 'text-gray-400'}`}>{step.title}</h3>
                        <p className={`text-center text-sm ${isActive || isCompleted ? 'text-gray-600' : 'text-gray-400'}`}>
                          {isCompleted ? step.completedMessage : isActive ? step.activeMessage : step.futureMessage}
                        </p>
                        {isActive && <div className="absolute -top-2 -right-2"><div className="w-5 h-5 bg-violet-500 rounded-full animate-ping absolute" /><div className="w-5 h-5 bg-violet-500 rounded-full shadow-lg" /></div>}
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Interviews & Messages Grid */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              <div className="bg-white rounded-2xl border-2 border-purple-200 p-6 shadow-xl">
                <h2 className="text-xl font-bold text-gray-900 mb-4 flex items-center gap-3">
                  <div className="w-10 h-10 bg-gradient-to-br from-purple-500 to-violet-600 rounded-xl flex items-center justify-center text-white shadow-lg">
                    <Calendar className="w-5 h-5" />
                  </div>
                  Scheduled Interviews
                </h2>
                {interviews.length === 0 ? (
                  <div className="text-center py-8 bg-gradient-to-br from-purple-50 to-violet-50 rounded-xl border-2 border-purple-200">
                    <Calendar className="w-12 h-12 text-purple-400 mx-auto mb-3" />
                    <p className="text-gray-600 font-medium">No interviews scheduled yet</p>
                  </div>
                ) : (
                  <div className="space-y-4">
                    {interviews.map((interview) => (
                      <div key={interview.id} className="bg-gradient-to-br from-purple-50 to-violet-50 rounded-xl p-4 border-2 border-purple-200">
                        <h3 className="font-bold text-gray-900">{interview.interview_type} Interview</h3>
                        <div className="flex items-center gap-2 text-sm text-gray-600 mt-1">
                          <Clock className="w-4 h-4" />
                          <span>{new Date(interview.scheduled_at).toLocaleString()}</span>
                        </div>
                        <span className={`inline-block mt-2 px-3 py-1 rounded-lg text-xs font-bold ${interview.status === "scheduled" ? "bg-purple-100 text-purple-700" : "bg-emerald-100 text-emerald-700"}`}>{interview.status}</span>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              <div className="bg-white rounded-2xl border-2 border-emerald-200 p-6 shadow-xl">
                <h2 className="text-xl font-bold text-gray-900 mb-4 flex items-center gap-3">
                  <div className="w-10 h-10 bg-gradient-to-br from-emerald-500 to-teal-600 rounded-xl flex items-center justify-center text-white shadow-lg">
                    <MessageSquare className="w-5 h-5" />
                  </div>
                  Messages
                </h2>
                {communications.length === 0 ? (
                  <div className="text-center py-8 bg-gradient-to-br from-emerald-50 to-teal-50 rounded-xl border-2 border-emerald-200">
                    <MessageSquare className="w-12 h-12 text-emerald-400 mx-auto mb-3" />
                    <p className="text-gray-600 font-medium">No messages yet</p>
                  </div>
                ) : (
                  <div className="space-y-4 max-h-64 overflow-y-auto">
                    {communications.slice(0, 5).map((comm) => (
                      <div key={comm.id} className="bg-gradient-to-br from-emerald-50 to-teal-50 rounded-xl p-4 border-2 border-emerald-200">
                        <span className={`inline-block px-2 py-0.5 text-xs rounded-lg font-bold ${comm.channel === "email" ? "bg-blue-100 text-blue-700" : "bg-emerald-100 text-emerald-700"}`}>{comm.channel}</span>
                        {comm.subject && <h4 className="font-bold text-gray-900 mt-2">{comm.subject}</h4>}
                        <p className="text-sm text-gray-600 mt-1 line-clamp-2">{comm.message}</p>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          </>
        )}

        {activeTab === "about" && (
          <div className="space-y-8">
            <div className="bg-gradient-to-br from-rose-100 via-pink-50 to-fuchsia-50 rounded-2xl p-8 border-2 border-rose-200 shadow-xl">
              <div className="flex items-center gap-4 mb-6">
                <div className="w-16 h-16 bg-gradient-to-br from-rose-500 to-pink-600 rounded-2xl flex items-center justify-center text-white shadow-lg">
                  <Heart className="w-8 h-8" />
                </div>
                <div>
                  <h1 className="text-3xl font-bold text-gray-900">About Visiting Angels</h1>
                  <p className="text-rose-600 font-semibold">America's Choice in Home Care</p>
                </div>
              </div>
              <p className="text-gray-700 leading-relaxed mb-6">Visiting Angels is a nationally respected network of non-medical, private duty home care agencies with over 600 locations across America.</p>
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                {[
                  { label: "Years of Service", value: "25+", icon: Award, color: 'from-amber-500 to-orange-600' },
                  { label: "Locations", value: "600+", icon: Building, color: 'from-blue-500 to-indigo-600' },
                  { label: "Caregivers", value: "100,000+", icon: Users, color: 'from-emerald-500 to-teal-600' },
                  { label: "Families Served", value: "Millions", icon: Heart, color: 'from-rose-500 to-pink-600' },
                ].map((stat) => (
                  <div key={stat.label} className="bg-white rounded-xl p-4 text-center border-2 border-gray-200 shadow-lg">
                    <div className={`w-12 h-12 bg-gradient-to-br ${stat.color} rounded-xl flex items-center justify-center mx-auto mb-2 shadow-md`}>
                      <stat.icon className="w-6 h-6 text-white" />
                    </div>
                    <p className="text-2xl font-black text-gray-900">{stat.value}</p>
                    <p className="text-xs text-gray-600 font-semibold">{stat.label}</p>
                  </div>
                ))}
              </div>
            </div>

            <div className="bg-white rounded-2xl border-2 border-purple-200 p-8 shadow-xl">
              <h2 className="text-2xl font-bold text-gray-900 mb-6">Our Core Values</h2>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                {[
                  { title: "Compassion", description: "We treat everyone with kindness and empathy.", icon: Heart, color: 'from-rose-500 to-pink-600', bg: 'from-rose-50 to-pink-50' },
                  { title: "Integrity", description: "We operate with honesty and transparency.", icon: Star, color: 'from-amber-500 to-orange-600', bg: 'from-amber-50 to-orange-50' },
                  { title: "Excellence", description: "We strive to exceed expectations.", icon: Award, color: 'from-emerald-500 to-teal-600', bg: 'from-emerald-50 to-teal-50' },
                ].map((value) => (
                  <div key={value.title} className={`bg-gradient-to-br ${value.bg} rounded-xl p-6 border-2 border-gray-200 shadow-lg`}>
                    <div className={`w-12 h-12 bg-gradient-to-br ${value.color} rounded-xl flex items-center justify-center mb-4 shadow-md`}>
                      <value.icon className="w-6 h-6 text-white" />
                    </div>
                    <h3 className="text-lg font-bold text-gray-900 mb-2">{value.title}</h3>
                    <p className="text-gray-600 text-sm">{value.description}</p>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {activeTab === "documents" && (
          <div className="space-y-6">
            <div className="bg-white rounded-2xl border-2 border-emerald-200 p-6 shadow-xl">
              <h2 className="text-xl font-bold text-gray-900 mb-4 flex items-center gap-3">
                <div className="w-10 h-10 bg-gradient-to-br from-emerald-500 to-teal-600 rounded-xl flex items-center justify-center text-white shadow-lg">
                  <Upload className="w-5 h-5" />
                </div>
                Upload Your Documents
              </h2>
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                {["Photo ID", "Certifications", "References", "Other"].map((docType, idx) => {
                  const colors = ['from-blue-50 to-indigo-50 border-blue-200', 'from-emerald-50 to-teal-50 border-emerald-200', 'from-purple-50 to-violet-50 border-purple-200', 'from-amber-50 to-orange-50 border-amber-200'];
                  return (
                    <button key={docType} className={`p-5 bg-gradient-to-br ${colors[idx]} border-2 border-dashed rounded-xl hover:shadow-lg hover:scale-105 transition-all text-center`}>
                      <Upload className="w-8 h-8 text-gray-500 mx-auto mb-2" />
                      <p className="text-sm font-bold text-gray-900">{docType}</p>
                      <p className="text-xs text-gray-500 mt-1">Click to upload</p>
                    </button>
                  );
                })}
              </div>
            </div>
            <DocumentViewer documents={candidateDocuments} title="Downloadable Forms & Guides" showCategories={true} />
          </div>
        )}

        {activeTab === "knowledge" && <KnowledgeBaseCard articles={candidateKnowledgeBase} title="Candidate Help Center" description="Find answers to common questions" showSearch={true} />}

        {activeTab === "videos" && (
          <div>
            <h2 className="text-2xl font-bold text-gray-900 mb-6 flex items-center gap-3">
              <div className="w-10 h-10 bg-gradient-to-br from-cyan-500 to-sky-600 rounded-xl flex items-center justify-center text-white shadow-lg">
                <Video className="w-5 h-5" />
              </div>
              Welcome Videos
            </h2>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {candidateVideos.map((video, index) => <VideoPlayer key={index} title={video.title} description={video.description} duration={video.duration} thumbnailUrl={video.thumbnailUrl} />)}
            </div>
          </div>
        )}

        {activeTab === "support" && <div className="max-w-2xl mx-auto"><SupportWidget userType="candidate" userEmail={candidate.email} userName={`${candidate.first_name} ${candidate.last_name}`} /></div>}
      </main>
    </div>
  );
}
