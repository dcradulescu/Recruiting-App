import { useState, useEffect } from "react";
import { useNavigate } from "react-router";
import { useAuth } from "@getmocha/users-service/react";
import {
  Calendar, FileText, Upload, Download, Video, Phone,
  CheckCircle, ArrowRight, Mail, Award,
  BookOpen, Users, LogOut, Home, Briefcase, GraduationCap,
  Send, AlertCircle, Loader2, Link as LinkIcon, ExternalLink
} from "lucide-react";

interface Application {
  id: number;
  application_data: string;
  submitted_at: string;
  pdf_url?: string;
  recording_url?: string;
  transcript_url?: string;
  dropbox_pdf_url?: string;
  status?: string;
}

interface Interview {
  id: number;
  interview_type: string;
  scheduled_at?: string;
  completed_date?: string;
  status: string;
  interviewer_notes?: string;
}

interface Document {
  id: number;
  document_type: string;
  document_name: string;
  file_url: string;
  uploaded_at: string;
}

interface StaffMember {
  name: string;
  title: string;
  email: string;
  phone: string;
}

const HIRING_STAGES = [
  { id: "application", label: "Application Submitted", icon: Send, color: 'from-violet-500 to-purple-600' },
  { id: "screening", label: "Initial Review", icon: FileText, color: 'from-cyan-500 to-sky-600' },
  { id: "interview", label: "Interview Process", icon: Video, color: 'from-emerald-500 to-teal-600' },
  { id: "background", label: "Background Check", icon: CheckCircle, color: 'from-amber-500 to-orange-600' },
  { id: "offer", label: "Job Offer", icon: Briefcase, color: 'from-rose-500 to-pink-600' },
  { id: "onboarding", label: "Onboarding", icon: GraduationCap, color: 'from-indigo-500 to-blue-600' }
];

export default function CandidatePortalNew() {
  const { user, logout, isPending } = useAuth();
  const navigate = useNavigate();
  const [activeTab, setActiveTab] = useState<"overview" | "application" | "documents" | "schedule" | "education">("overview");
  const [application, setApplication] = useState<Application | null>(null);
  const [interviews, setInterviews] = useState<Interview[]>([]);
  const [documents, setDocuments] = useState<Document[]>([]);
  const [loading, setLoading] = useState(true);
  const [linkEmail, setLinkEmail] = useState("");
  const [linking, setLinking] = useState(false);
  const [linkError, setLinkError] = useState("");
  const [currentStage, setCurrentStage] = useState(0);
  const [applicationData, setApplicationData] = useState<any>(null);

  const staffMembers: StaffMember[] = [
    { name: "Sarah Johnson", title: "Recruiting Manager", email: "jobs@scvisitingangels.com", phone: "(864) 555-0123" },
    { name: "Michael Chen", title: "HR Coordinator", email: "hr@scvisitingangels.com", phone: "(864) 555-0124" }
  ];

  useEffect(() => {
    if (!isPending && !user) navigate("/");
    else if (user) loadApplicationData();
  }, [user, isPending]);

  const loadApplicationData = async () => {
    try {
      const email = user?.email || linkEmail;
      const [appResponse, intResponse, docResponse] = await Promise.all([
        fetch(`/api/candidate-portal/application?email=${encodeURIComponent(email)}`),
        fetch(`/api/candidate-portal/interviews?email=${encodeURIComponent(email)}`),
        fetch(`/api/candidate-portal/documents?email=${encodeURIComponent(email)}`)
      ]);

      if (appResponse.ok) {
        const appData = await appResponse.json();
        if (appData.found && appData.application) {
          const app = appData.application;
          setApplication(app);
          if (app.application_data) {
            try { setApplicationData(JSON.parse(app.application_data)); } catch (e) { console.error("Failed to parse application data:", e); }
          }
          determineStage(app.status || "application");
        } else if (appData.found && appData.candidate) {
          const candidate = appData.candidate;
          setApplicationData({ firstName: candidate.first_name, lastName: candidate.last_name, email: candidate.email, cellPhone: candidate.phone_mobile, city: candidate.city, state: candidate.state });
          determineStage(candidate.ats_status || "screening");
        }
      }
      if (intResponse.ok) { const intData = await intResponse.json(); setInterviews(intData.interviews || []); }
      if (docResponse.ok) { const docData = await docResponse.json(); setDocuments(docData.documents || []); }
    } catch (error) {
      console.error("Error loading application data:", error);
    } finally {
      setLoading(false);
    }
  };

  const determineStage = (status: string) => {
    const stageMap: Record<string, number> = { "application": 0, "screening": 1, "interview": 2, "interviewing": 2, "background": 3, "offer": 4, "hired": 5, "onboarding": 5 };
    setCurrentStage(stageMap[status.toLowerCase()] || 0);
  };

  const handleLinkAccount = async (e: React.FormEvent) => {
    e.preventDefault();
    setLinking(true);
    setLinkError("");
    try {
      await loadApplicationData();
      if (!application) setLinkError("No application found with this email address");
    } catch (error: any) {
      setLinkError(error.message || "Failed to find application");
    } finally {
      setLinking(false);
    }
  };

  const handleLogout = async () => { await logout(); navigate("/"); };

  if (isPending || loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-cyan-50 via-sky-50 to-blue-50 flex items-center justify-center">
        <div className="text-center">
          <Loader2 className="w-16 h-16 text-cyan-600 mx-auto mb-4 animate-spin" />
          <p className="text-gray-600 font-semibold">Loading your portal...</p>
        </div>
      </div>
    );
  }

  if (!user) return null;

  if (!application) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-cyan-50 via-sky-50 to-blue-50">
        <header className="bg-white/90 backdrop-blur-sm shadow-lg border-b-2 border-cyan-200">
          <div className="max-w-4xl mx-auto px-6 py-4 flex items-center justify-between">
            <h1 className="text-xl font-bold text-gray-900">Candidate Portal</h1>
            <button onClick={handleLogout} className="px-4 py-2 bg-gradient-to-r from-rose-100 to-pink-100 text-rose-600 rounded-xl hover:shadow-lg transition-all flex items-center gap-2 font-bold border-2 border-rose-200">
              <LogOut className="w-4 h-4" /> Sign Out
            </button>
          </div>
        </header>
        <div className="max-w-md mx-auto px-6 py-16">
          <div className="bg-white rounded-2xl border-2 border-cyan-200 p-8 shadow-xl">
            <div className="text-center mb-8">
              <div className="w-20 h-20 bg-gradient-to-br from-cyan-500 to-sky-600 rounded-2xl flex items-center justify-center mx-auto mb-4 shadow-lg">
                <LinkIcon className="w-10 h-10 text-white" />
              </div>
              <h2 className="text-2xl font-bold text-gray-900 mb-2">Link Your Application</h2>
              <p className="text-gray-600">Signed in as <span className="text-cyan-600 font-bold">{user.email}</span></p>
            </div>
            <form onSubmit={handleLinkAccount} className="space-y-6">
              <div>
                <label className="block text-sm font-bold text-gray-700 mb-2">Application Email Address</label>
                <p className="text-xs text-gray-500 mb-3 font-medium">Enter the email you used when applying</p>
                <input type="email" value={linkEmail} onChange={(e) => setLinkEmail(e.target.value)} placeholder="your.email@example.com" required className="w-full border-2 border-cyan-200 rounded-xl px-4 py-3 focus:ring-2 focus:ring-cyan-500/50 focus:border-cyan-300 font-medium" />
              </div>
              {linkError && (
                <div className="bg-gradient-to-r from-rose-50 to-pink-50 border-2 border-rose-200 rounded-xl p-4 flex items-start gap-3">
                  <AlertCircle className="w-5 h-5 text-rose-600 flex-shrink-0 mt-0.5" />
                  <p className="text-sm text-rose-600 font-bold">{linkError}</p>
                </div>
              )}
              <button type="submit" disabled={linking} className="w-full px-6 py-3.5 bg-gradient-to-r from-cyan-500 to-sky-600 hover:shadow-xl hover:scale-[1.02] disabled:opacity-50 text-white rounded-xl font-bold transition-all flex items-center justify-center gap-2 shadow-lg">
                {linking ? (<><Loader2 className="w-5 h-5 animate-spin" /> Linking...</>) : (<><LinkIcon className="w-5 h-5" /> Link Application</>)}
              </button>
            </form>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-cyan-50 via-sky-50 to-blue-50">
      {/* Header */}
      <header className="bg-white/90 backdrop-blur-sm shadow-lg border-b-2 border-cyan-200 sticky top-0 z-10">
        <div className="max-w-7xl mx-auto px-6 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-4">
              <div className="w-14 h-14 bg-gradient-to-br from-cyan-500 to-sky-600 rounded-2xl flex items-center justify-center shadow-lg">
                <Home className="w-7 h-7 text-white" />
              </div>
              <div>
                <h1 className="text-xl font-bold text-gray-900">Candidate Portal</h1>
                <p className="text-sm text-cyan-600 font-semibold">Welcome back, {applicationData?.firstName || user.email?.split('@')[0]}</p>
              </div>
            </div>
            <button onClick={handleLogout} className="px-4 py-2.5 bg-gradient-to-r from-rose-100 to-pink-100 text-rose-600 rounded-xl hover:shadow-lg transition-all flex items-center gap-2 font-bold border-2 border-rose-200">
              <LogOut className="w-4 h-4" /> Sign Out
            </button>
          </div>

          {/* Navigation Tabs */}
          <div className="flex gap-2 mt-4 pb-1 overflow-x-auto">
            {[
              { id: "overview", label: "Overview", icon: Home, color: 'from-cyan-500 to-sky-600', bg: 'from-cyan-50 to-sky-50', border: 'border-cyan-200' },
              { id: "application", label: "My Application", icon: FileText, color: 'from-violet-500 to-purple-600', bg: 'from-violet-50 to-purple-50', border: 'border-violet-200' },
              { id: "documents", label: "Documents", icon: Upload, color: 'from-emerald-500 to-teal-600', bg: 'from-emerald-50 to-teal-50', border: 'border-emerald-200' },
              { id: "schedule", label: "Schedule", icon: Calendar, color: 'from-amber-500 to-orange-600', bg: 'from-amber-50 to-orange-50', border: 'border-amber-200' },
              { id: "education", label: "Resources", icon: BookOpen, color: 'from-rose-500 to-pink-600', bg: 'from-rose-50 to-pink-50', border: 'border-rose-200' }
            ].map((tab) => (
              <button key={tab.id} onClick={() => setActiveTab(tab.id as any)} className={`flex items-center gap-2 px-4 py-2.5 text-sm font-bold rounded-xl transition-all whitespace-nowrap ${activeTab === tab.id ? `bg-gradient-to-r ${tab.color} text-white shadow-lg scale-105` : `bg-gradient-to-r ${tab.bg} text-gray-700 border-2 ${tab.border} hover:shadow-md`}`}>
                <tab.icon className="w-4 h-4" /> {tab.label}
              </button>
            ))}
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-7xl mx-auto px-6 py-8">
        {activeTab === "overview" && (
          <div className="space-y-6">
            {/* Progress Timeline */}
            <div className="bg-white rounded-2xl border-2 border-cyan-200 p-8 shadow-xl">
              <h2 className="text-2xl font-bold text-gray-900 mb-6 flex items-center gap-3">
                <div className="w-10 h-10 bg-gradient-to-br from-cyan-500 to-sky-600 rounded-xl flex items-center justify-center text-white shadow-lg">
                  <Send className="w-5 h-5" />
                </div>
                Your Hiring Journey
              </h2>
              
              <div className="relative">
                <div className="absolute top-6 left-6 right-6 h-1 bg-gray-200 rounded-full" />
                <div className="absolute top-6 left-6 h-1 bg-gradient-to-r from-cyan-500 to-emerald-500 rounded-full transition-all duration-500" style={{ width: `${(currentStage / (HIRING_STAGES.length - 1)) * 100}%` }} />

                <div className="relative flex justify-between">
                  {HIRING_STAGES.map((stage, index) => {
                    const Icon = stage.icon;
                    const isCompleted = index < currentStage;
                    const isCurrent = index === currentStage;
                    
                    return (
                      <div key={stage.id} className="flex flex-col items-center" style={{ flex: 1 }}>
                        <div className={`w-12 h-12 rounded-2xl flex items-center justify-center mb-3 transition-all shadow-lg ${isCompleted ? 'bg-gradient-to-br from-emerald-500 to-teal-600' : isCurrent ? `bg-gradient-to-br ${stage.color} scale-110` : 'bg-gray-200'}`}>
                          {isCompleted ? <CheckCircle className="w-6 h-6 text-white" /> : <Icon className={`w-6 h-6 ${isCurrent ? 'text-white' : 'text-gray-400'}`} />}
                        </div>
                        <p className={`text-xs font-bold text-center max-w-20 ${isCurrent ? 'text-cyan-700' : isCompleted ? 'text-emerald-700' : 'text-gray-400'}`}>{stage.label}</p>
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>

            {/* Quick Stats */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {[
                { title: 'Application', icon: FileText, desc: `Submitted ${new Date(application.submitted_at).toLocaleDateString()}`, tab: 'application', color: 'from-violet-500 to-purple-600', bg: 'from-violet-50 to-purple-50', border: 'border-violet-200' },
                { title: 'Interviews', icon: Calendar, desc: `${interviews.length} interview${interviews.length !== 1 ? 's' : ''} scheduled`, tab: 'schedule', color: 'from-amber-500 to-orange-600', bg: 'from-amber-50 to-orange-50', border: 'border-amber-200' },
                { title: 'Documents', icon: Upload, desc: `${documents.length} document${documents.length !== 1 ? 's' : ''} uploaded`, tab: 'documents', color: 'from-emerald-500 to-teal-600', bg: 'from-emerald-50 to-teal-50', border: 'border-emerald-200' },
              ].map((item) => (
                <div key={item.title} className={`bg-gradient-to-br ${item.bg} rounded-2xl border-2 ${item.border} p-6 shadow-xl`}>
                  <div className="flex items-center gap-3 mb-2">
                    <div className={`w-12 h-12 bg-gradient-to-br ${item.color} rounded-xl flex items-center justify-center shadow-lg`}>
                      <item.icon className="w-6 h-6 text-white" />
                    </div>
                    <h3 className="text-lg font-bold text-gray-900">{item.title}</h3>
                  </div>
                  <p className="text-sm text-gray-600 font-medium">{item.desc}</p>
                  <button onClick={() => setActiveTab(item.tab as any)} className="mt-3 text-sm text-gray-700 hover:text-gray-900 flex items-center gap-1 font-bold">
                    View Details <ArrowRight className="w-4 h-4" />
                  </button>
                </div>
              ))}
            </div>

            {/* Contact Your Recruiter */}
            <div className="bg-white rounded-2xl border-2 border-rose-200 p-6 shadow-xl">
              <h2 className="text-xl font-bold text-gray-900 mb-4 flex items-center gap-3">
                <div className="w-10 h-10 bg-gradient-to-br from-rose-500 to-pink-600 rounded-xl flex items-center justify-center text-white shadow-lg">
                  <Users className="w-5 h-5" />
                </div>
                Your Recruiting Team
              </h2>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {staffMembers.map((staff, index) => (
                  <div key={index} className={`bg-gradient-to-br ${index === 0 ? 'from-rose-50 to-pink-50 border-rose-200' : 'from-sky-50 to-blue-50 border-sky-200'} rounded-xl border-2 p-4`}>
                    <div className="flex items-start gap-3">
                      <div className={`w-12 h-12 bg-gradient-to-br ${index === 0 ? 'from-rose-500 to-pink-600' : 'from-sky-500 to-blue-600'} rounded-xl flex items-center justify-center flex-shrink-0 shadow-lg`}>
                        <Users className="w-6 h-6 text-white" />
                      </div>
                      <div className="flex-1">
                        <h3 className="font-bold text-gray-900">{staff.name}</h3>
                        <p className="text-sm text-gray-600 mb-2 font-medium">{staff.title}</p>
                        <div className="space-y-1">
                          <a href={`mailto:${staff.email}`} className="flex items-center gap-2 text-sm text-gray-700 hover:text-gray-900 font-medium">
                            <Mail className="w-4 h-4" /> {staff.email}
                          </a>
                          <a href={`tel:${staff.phone}`} className="flex items-center gap-2 text-sm text-gray-700 hover:text-gray-900 font-medium">
                            <Phone className="w-4 h-4" /> {staff.phone}
                          </a>
                        </div>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {activeTab === "application" && (
          <div className="space-y-6">
            <div className="bg-white rounded-2xl border-2 border-violet-200 p-8 shadow-xl">
              <h2 className="text-2xl font-bold text-gray-900 mb-6 flex items-center gap-3">
                <div className="w-10 h-10 bg-gradient-to-br from-violet-500 to-purple-600 rounded-xl flex items-center justify-center text-white shadow-lg">
                  <FileText className="w-5 h-5" />
                </div>
                Your Application Details
              </h2>
              
              {applicationData ? (
                <div className="space-y-6">
                  {applicationData.firstName && (
                    <div>
                      <h3 className="text-lg font-bold text-gray-900 mb-4 pb-2 border-b-2 border-violet-200">Personal Information</h3>
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        {[
                          { label: 'Full Name', value: `${applicationData.firstName} ${applicationData.middleName || ''} ${applicationData.lastName}` },
                          { label: 'Date of Birth', value: applicationData.dateOfBirth || 'N/A' },
                          { label: 'Email', value: applicationData.email },
                          { label: 'Phone', value: applicationData.cellPhone },
                        ].map((field) => (
                          <div key={field.label} className="bg-gradient-to-br from-violet-50 to-purple-50 rounded-xl p-4 border-2 border-violet-200">
                            <p className="text-xs text-gray-500 mb-1 font-bold uppercase">{field.label}</p>
                            <p className="text-gray-900 font-medium">{field.value}</p>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}

                  {(applicationData.cert1Type || applicationData.cert2Type) && (
                    <div>
                      <h3 className="text-lg font-bold text-gray-900 mb-4 pb-2 border-b-2 border-amber-200">Certifications</h3>
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        {[1, 2, 3, 4].map((num) => {
                          const type = applicationData[`cert${num}Type`];
                          const state = applicationData[`cert${num}State`];
                          const active = applicationData[`cert${num}Active`];
                          if (!type) return null;
                          return (
                            <div key={num} className="bg-gradient-to-br from-amber-50 to-orange-50 rounded-xl p-4 border-2 border-amber-200">
                              <div className="flex items-start gap-2">
                                <div className="w-10 h-10 bg-gradient-to-br from-amber-500 to-orange-600 rounded-xl flex items-center justify-center shadow-md">
                                  <Award className="w-5 h-5 text-white" />
                                </div>
                                <div>
                                  <p className="font-bold text-gray-900">{type}</p>
                                  <p className="text-sm text-gray-600">State: {state || 'N/A'}</p>
                                  <p className="text-sm text-gray-600">Status: {active === 'yes' ? 'Active' : active === 'no' ? 'Expired' : 'N/A'}</p>
                                </div>
                              </div>
                            </div>
                          );
                        })}
                      </div>
                    </div>
                  )}
                </div>
              ) : (
                <div className="text-center py-8 bg-gradient-to-br from-violet-50 to-purple-50 rounded-xl border-2 border-violet-200">
                  <FileText className="w-12 h-12 text-violet-400 mx-auto mb-3" />
                  <p className="text-gray-600 font-medium">Application details not available</p>
                </div>
              )}

              {(application.pdf_url || application.dropbox_pdf_url) && (
                <div className="mt-6 pt-6 border-t-2 border-violet-200">
                  <a href={application.dropbox_pdf_url || application.pdf_url} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-2 px-6 py-3.5 bg-gradient-to-r from-violet-500 to-purple-600 hover:shadow-xl hover:scale-[1.02] text-white rounded-xl font-bold transition-all shadow-lg">
                    <Download className="w-5 h-5" /> Download Complete Application (PDF)
                  </a>
                </div>
              )}
            </div>
          </div>
        )}

        {activeTab === "documents" && (
          <div className="space-y-6">
            <div className="bg-white rounded-2xl border-2 border-emerald-200 p-8 shadow-xl">
              <div className="flex items-center justify-between mb-6">
                <h2 className="text-2xl font-bold text-gray-900 flex items-center gap-3">
                  <div className="w-10 h-10 bg-gradient-to-br from-emerald-500 to-teal-600 rounded-xl flex items-center justify-center text-white shadow-lg">
                    <Upload className="w-5 h-5" />
                  </div>
                  My Documents
                </h2>
                <button className="px-5 py-2.5 bg-gradient-to-r from-emerald-500 to-teal-600 hover:shadow-xl hover:scale-105 text-white rounded-xl font-bold transition-all flex items-center gap-2 shadow-lg">
                  <Upload className="w-4 h-4" /> Upload Document
                </button>
              </div>

              {documents.length > 0 ? (
                <div className="space-y-3">
                  {documents.map((doc, idx) => {
                    const colors = ['from-blue-50 to-indigo-50 border-blue-200', 'from-emerald-50 to-teal-50 border-emerald-200', 'from-purple-50 to-violet-50 border-purple-200'];
                    return (
                      <div key={doc.id} className={`bg-gradient-to-br ${colors[idx % 3]} rounded-xl border-2 p-4 flex items-center justify-between hover:shadow-lg transition-all`}>
                        <div className="flex items-center gap-3">
                          <div className="w-12 h-12 bg-gradient-to-br from-emerald-500 to-teal-600 rounded-xl flex items-center justify-center shadow-lg">
                            <FileText className="w-6 h-6 text-white" />
                          </div>
                          <div>
                            <p className="font-bold text-gray-900">{doc.document_name}</p>
                            <p className="text-sm text-gray-600 font-medium">{doc.document_type} • Uploaded {new Date(doc.uploaded_at).toLocaleDateString()}</p>
                          </div>
                        </div>
                        <a href={doc.file_url} target="_blank" rel="noopener noreferrer" className="px-4 py-2.5 bg-white hover:bg-gray-50 text-gray-700 rounded-xl transition-all flex items-center gap-2 font-bold border-2 border-gray-200 shadow-md">
                          <Download className="w-4 h-4" /> Download
                        </a>
                      </div>
                    );
                  })}
                </div>
              ) : (
                <div className="text-center py-12 bg-gradient-to-br from-emerald-50 to-teal-50 rounded-xl border-2 border-emerald-200">
                  <div className="w-16 h-16 bg-gradient-to-br from-emerald-200 to-teal-200 rounded-2xl flex items-center justify-center mx-auto mb-3 shadow-lg">
                    <Upload className="w-8 h-8 text-emerald-600" />
                  </div>
                  <p className="text-gray-700 font-bold mb-1">No documents uploaded yet</p>
                  <p className="text-sm text-gray-500 font-medium">Upload required documents to complete your application</p>
                </div>
              )}
            </div>
          </div>
        )}

        {activeTab === "schedule" && (
          <div className="space-y-6">
            <div className="bg-white rounded-2xl border-2 border-amber-200 p-8 shadow-xl">
              <h2 className="text-2xl font-bold text-gray-900 mb-6 flex items-center gap-3">
                <div className="w-10 h-10 bg-gradient-to-br from-amber-500 to-orange-600 rounded-xl flex items-center justify-center text-white shadow-lg">
                  <Calendar className="w-5 h-5" />
                </div>
                Schedule & Interviews
              </h2>

              {interviews.length > 0 ? (
                <div className="space-y-4 mb-8">
                  {interviews.map((interview, idx) => {
                    const colors = ['from-amber-50 to-orange-50 border-amber-200', 'from-purple-50 to-violet-50 border-purple-200', 'from-cyan-50 to-sky-50 border-cyan-200'];
                    return (
                      <div key={interview.id} className={`bg-gradient-to-br ${colors[idx % 3]} rounded-xl border-2 p-6`}>
                        <div className="flex items-start gap-4">
                          <div className="w-14 h-14 bg-gradient-to-br from-amber-500 to-orange-600 rounded-xl flex items-center justify-center flex-shrink-0 shadow-lg">
                            {interview.interview_type === 'phone' ? <Phone className="w-7 h-7 text-white" /> : <Video className="w-7 h-7 text-white" />}
                          </div>
                          <div>
                            <h3 className="text-lg font-bold text-gray-900 mb-1">
                              {interview.interview_type === 'phone' ? 'Phone Interview' : interview.interview_type === 'video' ? 'Video Interview' : 'Interview'}
                            </h3>
                            {interview.scheduled_at && (
                              <p className="text-sm text-gray-600 mb-2 font-medium">
                                <Calendar className="w-4 h-4 inline mr-1" />{new Date(interview.scheduled_at).toLocaleString()}
                              </p>
                            )}
                            <span className={`inline-block px-3 py-1 rounded-lg text-sm font-bold ${interview.status === 'completed' ? 'bg-emerald-100 text-emerald-700' : interview.status === 'scheduled' ? 'bg-amber-100 text-amber-700' : 'bg-gray-100 text-gray-600'}`}>
                              {interview.status}
                            </span>
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              ) : (
                <div className="text-center py-8 mb-8 bg-gradient-to-br from-amber-50 to-orange-50 rounded-xl border-2 border-amber-200">
                  <Calendar className="w-12 h-12 text-amber-400 mx-auto mb-3" />
                  <p className="text-gray-600 font-medium">No interviews scheduled yet</p>
                </div>
              )}

              <div className="border-t-2 border-amber-200 pt-6">
                <h3 className="text-lg font-bold text-gray-900 mb-4">Schedule a Call with Our Team</h3>
                <p className="text-gray-600 mb-4">Need to discuss your application or have questions?</p>
                <button className="px-6 py-3.5 bg-gradient-to-r from-amber-500 to-orange-600 hover:shadow-xl hover:scale-[1.02] text-white rounded-xl font-bold transition-all flex items-center gap-2 shadow-lg">
                  <Calendar className="w-5 h-5" /> Schedule a Call
                </button>
              </div>
            </div>
          </div>
        )}

        {activeTab === "education" && (
          <div className="space-y-6">
            <div className="bg-white rounded-2xl border-2 border-rose-200 p-8 shadow-xl">
              <h2 className="text-2xl font-bold text-gray-900 mb-6 flex items-center gap-3">
                <div className="w-10 h-10 bg-gradient-to-br from-rose-500 to-pink-600 rounded-xl flex items-center justify-center text-white shadow-lg">
                  <BookOpen className="w-5 h-5" />
                </div>
                Educational Resources
              </h2>
              
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {[
                  { title: 'New Hire Handbook', desc: 'Everything you need to know', icon: BookOpen, color: 'from-blue-500 to-indigo-600', bg: 'from-blue-50 to-indigo-50', border: 'border-blue-200' },
                  { title: 'Welcome Video', desc: 'Meet our team and mission', icon: Video, color: 'from-emerald-500 to-teal-600', bg: 'from-emerald-50 to-teal-50', border: 'border-emerald-200' },
                  { title: 'Training Materials', desc: 'Orientation resources', icon: GraduationCap, color: 'from-purple-500 to-violet-600', bg: 'from-purple-50 to-violet-50', border: 'border-purple-200' },
                  { title: 'Benefits Guide', desc: 'Compensation and perks', icon: Award, color: 'from-amber-500 to-orange-600', bg: 'from-amber-50 to-orange-50', border: 'border-amber-200' },
                ].map((resource) => (
                  <div key={resource.title} className={`bg-gradient-to-br ${resource.bg} rounded-xl border-2 ${resource.border} p-6`}>
                    <div className={`w-14 h-14 bg-gradient-to-br ${resource.color} rounded-xl flex items-center justify-center mb-4 shadow-lg`}>
                      <resource.icon className="w-7 h-7 text-white" />
                    </div>
                    <h3 className="font-bold text-gray-900 mb-2">{resource.title}</h3>
                    <p className="text-sm text-gray-600 mb-4 font-medium">{resource.desc}</p>
                    <button className="text-sm text-gray-700 hover:text-gray-900 flex items-center gap-1 font-bold">
                      View <ExternalLink className="w-4 h-4" />
                    </button>
                  </div>
                ))}
              </div>
            </div>

            <div className="bg-white rounded-2xl border-2 border-cyan-200 p-8 shadow-xl">
              <h2 className="text-xl font-bold text-gray-900 mb-6">Frequently Asked Questions</h2>
              <div className="space-y-4">
                {[
                  { q: 'How long does the hiring process take?', a: 'The typical hiring process takes 1-2 weeks from application to offer.' },
                  { q: 'What documents do I need to provide?', a: "You'll need a valid ID, Social Security card, certifications, and proof of work authorization." },
                  { q: 'When will I hear back about my application?', a: 'We review applications within 2-3 business days.' },
                ].map((faq, idx) => {
                  const colors = ['from-cyan-50 to-sky-50 border-cyan-200', 'from-violet-50 to-purple-50 border-violet-200', 'from-emerald-50 to-teal-50 border-emerald-200'];
                  return (
                    <div key={idx} className={`bg-gradient-to-br ${colors[idx]} rounded-xl border-2 p-4`}>
                      <h4 className="font-bold text-gray-900 mb-2">{faq.q}</h4>
                      <p className="text-sm text-gray-600 font-medium">{faq.a}</p>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        )}
      </main>
    </div>
  );
}
