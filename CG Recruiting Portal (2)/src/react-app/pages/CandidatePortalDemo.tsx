import { useState } from "react";
import {
  Calendar, FileText, Upload, Download, Video, Phone,
  CheckCircle, ArrowRight, Mail, Award,
  BookOpen, Users, Home, Briefcase, GraduationCap,
  Send, ExternalLink
} from "lucide-react";

interface StaffMember {
  name: string;
  title: string;
  email: string;
  phone: string;
}

const HIRING_STAGES = [
  { id: "application", label: "Application Submitted", icon: Send },
  { id: "screening", label: "Initial Review", icon: FileText },
  { id: "interview", label: "Interview Process", icon: Video },
  { id: "background", label: "Background Check", icon: CheckCircle },
  { id: "offer", label: "Job Offer", icon: Briefcase },
  { id: "onboarding", label: "Onboarding", icon: GraduationCap }
];

// Sample data for demo
const SAMPLE_APPLICATION_DATA = {
  firstName: "Sarah",
  lastName: "Johnson",
  email: "sarah.johnson@example.com",
  cellPhone: "(864) 555-0199",
  dateOfBirth: "01/15/1990",
  city: "Greenville",
  state: "SC",
  cert1Type: "CNA (Certified Nursing Assistant)",
  cert1State: "SC",
  cert1Active: "yes",
  cert2Type: "CPR Certification",
  cert2State: "SC",
  cert2Active: "yes",
  skills: {
    bathing: "4",
    feeding: "5",
    transferring: "4",
    dementiaCare: "3"
  }
};

const SAMPLE_INTERVIEWS = [
  {
    id: 1,
    interview_type: "Phone Screening",
    scheduled_at: "2024-01-20T10:00:00",
    status: "completed",
    interviewer_notes: "Great candidate, very personable"
  },
  {
    id: 2,
    interview_type: "In-Person Interview",
    scheduled_at: "2024-01-25T14:00:00",
    status: "scheduled",
    interviewer_notes: ""
  }
];

const SAMPLE_DOCUMENTS = [
  {
    id: 1,
    document_type: "Resume",
    document_name: "Sarah_Johnson_Resume.pdf",
    file_url: "#",
    uploaded_at: "2024-01-15T09:30:00"
  },
  {
    id: 2,
    document_type: "Driver's License",
    document_name: "Drivers_License.jpg",
    file_url: "#",
    uploaded_at: "2024-01-15T09:32:00"
  }
];

export default function CandidatePortalDemo() {
  const [activeTab, setActiveTab] = useState<"overview" | "application" | "documents" | "schedule" | "education">("overview");
  const currentStage = 2; // Interview stage

  const staffMembers: StaffMember[] = [
    {
      name: "Sarah Johnson",
      title: "Recruiting Manager",
      email: "jobs@scvisitingangels.com",
      phone: "(864) 555-0123"
    },
    {
      name: "Michael Chen",
      title: "HR Coordinator",
      email: "hr@scvisitingangels.com",
      phone: "(864) 555-0124"
    }
  ];

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-teal-50 to-purple-50">
      {/* Header */}
      <header className="bg-white/90 backdrop-blur-sm border-b border-purple-200 sticky top-0 z-10 shadow-lg">
        <div className="max-w-7xl mx-auto px-6 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="w-12 h-12 bg-gradient-to-br from-blue-400 to-blue-500 rounded-xl flex items-center justify-center shadow-md">
                <Home className="w-6 h-6 text-white" />
              </div>
              <div>
                <h1 className="text-h2 font-semibold text-gray-900">
                  Candidate Portal
                </h1>
                <p className="text-small text-purple-600">
                  Welcome back, {SAMPLE_APPLICATION_DATA.firstName}
                </p>
              </div>
            </div>
            <div className="px-4 py-2 bg-gradient-to-r from-emerald-400 to-teal-400 rounded-xl text-small font-semibold text-white shadow-md">
              Demo Version
            </div>
          </div>

          {/* Navigation Tabs */}
          <div className="flex gap-2 mt-4 border-b border-purple-200">
            {[
              { id: "overview", label: "Overview", icon: Home, color: "blue" },
              { id: "application", label: "My Application", icon: FileText, color: "purple" },
              { id: "documents", label: "Documents", icon: Upload, color: "teal" },
              { id: "schedule", label: "Schedule", icon: Calendar, color: "pink" },
              { id: "education", label: "Resources", icon: BookOpen, color: "emerald" }
            ].map((tab) => (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id as any)}
                className={`flex items-center gap-2 px-4 py-3 text-body font-semibold transition-all border-b-3 rounded-t-lg ${
                  activeTab === tab.id
                    ? `border-${tab.color}-500 bg-gradient-to-t from-${tab.color}-100/50 to-transparent text-${tab.color}-700 shadow-sm`
                    : "border-transparent text-gray-500 hover:text-gray-700 hover:bg-gray-100/50"
                }`}
              >
                <tab.icon className="w-4 h-4" />
                {tab.label}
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
            <div className="bg-white rounded-2xl border-2 border-purple-200 p-8 shadow-xl">
              <h2 className="text-h2 font-bold text-gray-900 mb-6 flex items-center gap-2">
                <div className="w-8 h-8 bg-gradient-to-br from-purple-400 to-pink-400 rounded-lg flex items-center justify-center">
                  <ArrowRight className="w-5 h-5 text-white" />
                </div>
                Your Hiring Journey
              </h2>
              
              <div className="relative">
                {/* Progress Line */}
                <div className="absolute top-6 left-6 right-6 h-1 bg-gradient-to-r from-gray-200 via-gray-200 to-gray-200 rounded-full" />
                <div 
                  className="absolute top-6 left-6 h-1 bg-gradient-to-r from-blue-500 via-purple-500 to-pink-500 rounded-full transition-all duration-500 shadow-lg"
                  style={{ width: `${(currentStage / (HIRING_STAGES.length - 1)) * 100}%` }}
                />

                {/* Stages */}
                <div className="relative flex justify-between">
                  {HIRING_STAGES.map((stage, index) => {
                    const Icon = stage.icon;
                    const isCompleted = index < currentStage;
                    const isCurrent = index === currentStage;
                    
                    return (
                      <div key={stage.id} className="flex flex-col items-center" style={{ flex: 1 }}>
                        <div className={`w-14 h-14 rounded-full flex items-center justify-center mb-3 transition-all shadow-lg ${
                          isCompleted 
                            ? "bg-gradient-to-br from-emerald-400 to-teal-500 border-3 border-emerald-200" 
                            : isCurrent
                            ? "bg-gradient-to-br from-blue-400 to-purple-500 border-3 border-purple-300 ring-4 ring-purple-200"
                            : "bg-white border-3 border-gray-300"
                        }`}>
                          {isCompleted ? (
                            <CheckCircle className="w-7 h-7 text-white" />
                          ) : (
                            <Icon className={`w-6 h-6 ${isCurrent ? "text-white" : "text-gray-400"}`} />
                          )}
                        </div>
                        <p className={`text-small font-semibold text-center max-w-24 ${
                          isCurrent ? "text-purple-700" : isCompleted ? "text-teal-600" : "text-gray-500"
                        }`}>
                          {stage.label}
                        </p>
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>

            {/* Quick Stats */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              <div className="bg-gradient-to-br from-blue-50 to-blue-100 rounded-2xl border-2 border-blue-200 p-6 shadow-xl hover:shadow-2xl hover:scale-105 transition-all cursor-pointer">
                <div className="flex items-center gap-3 mb-3">
                  <div className="w-12 h-12 bg-gradient-to-br from-blue-500 to-blue-600 rounded-xl flex items-center justify-center shadow-lg">
                    <FileText className="w-6 h-6 text-white" />
                  </div>
                  <h3 className="text-body font-bold text-blue-900">Application</h3>
                </div>
                <p className="text-small text-blue-700 mb-3">
                  Submitted January 15, 2024
                </p>
                <button
                  onClick={() => setActiveTab("application")}
                  className="text-small font-semibold text-blue-600 hover:text-blue-700 flex items-center gap-1 transition-colors"
                >
                  View Details <ArrowRight className="w-4 h-4" />
                </button>
              </div>

              <div className="bg-gradient-to-br from-purple-50 to-pink-100 rounded-2xl border-2 border-purple-200 p-6 shadow-xl hover:shadow-2xl hover:scale-105 transition-all cursor-pointer">
                <div className="flex items-center gap-3 mb-3">
                  <div className="w-12 h-12 bg-gradient-to-br from-purple-500 to-pink-500 rounded-xl flex items-center justify-center shadow-lg">
                    <Calendar className="w-6 h-6 text-white" />
                  </div>
                  <h3 className="text-body font-bold text-purple-900">Interviews</h3>
                </div>
                <p className="text-small text-purple-700 mb-3">
                  {SAMPLE_INTERVIEWS.length} interviews scheduled
                </p>
                <button
                  onClick={() => setActiveTab("schedule")}
                  className="text-small font-semibold text-purple-600 hover:text-purple-700 flex items-center gap-1 transition-colors"
                >
                  Manage Schedule <ArrowRight className="w-4 h-4" />
                </button>
              </div>

              <div className="bg-gradient-to-br from-emerald-50 to-teal-100 rounded-2xl border-2 border-emerald-200 p-6 shadow-xl hover:shadow-2xl hover:scale-105 transition-all cursor-pointer">
                <div className="flex items-center gap-3 mb-3">
                  <div className="w-12 h-12 bg-gradient-to-br from-emerald-500 to-teal-500 rounded-xl flex items-center justify-center shadow-lg">
                    <Upload className="w-6 h-6 text-white" />
                  </div>
                  <h3 className="text-body font-bold text-emerald-900">Documents</h3>
                </div>
                <p className="text-small text-emerald-700 mb-3">
                  {SAMPLE_DOCUMENTS.length} documents uploaded
                </p>
                <button
                  onClick={() => setActiveTab("documents")}
                  className="text-small font-semibold text-emerald-600 hover:text-emerald-700 flex items-center gap-1 transition-colors"
                >
                  View All <ArrowRight className="w-4 h-4" />
                </button>
              </div>
            </div>

            {/* Contact Your Recruiter */}
            <div className="bg-white rounded-2xl border-2 border-indigo-200 p-8 shadow-xl">
              <h2 className="text-h3 font-bold text-gray-900 mb-6 flex items-center gap-2">
                <div className="w-8 h-8 bg-gradient-to-br from-indigo-400 to-purple-400 rounded-lg flex items-center justify-center">
                  <Users className="w-5 h-5 text-white" />
                </div>
                Your Recruiting Team
              </h2>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {staffMembers.map((staff, index) => (
                  <div key={index} className={`rounded-xl border-2 p-5 shadow-lg hover:shadow-xl transition-all ${
                    index === 0 
                      ? "bg-gradient-to-br from-rose-50 to-pink-100 border-rose-200" 
                      : "bg-gradient-to-br from-sky-50 to-blue-100 border-sky-200"
                  }`}>
                    <div className="flex items-start gap-3">
                      <div className={`w-12 h-12 rounded-xl flex items-center justify-center flex-shrink-0 shadow-md ${
                        index === 0
                          ? "bg-gradient-to-br from-rose-400 to-pink-500"
                          : "bg-gradient-to-br from-sky-400 to-blue-500"
                      }`}>
                        <Users className="w-6 h-6 text-white" />
                      </div>
                      <div className="flex-1">
                        <h3 className="text-body font-bold text-gray-900">{staff.name}</h3>
                        <p className="text-small text-gray-600 mb-3 font-medium">{staff.title}</p>
                        <div className="space-y-2">
                          <a href={`mailto:${staff.email}`} className={`flex items-center gap-2 text-small font-medium transition-colors ${
                            index === 0 ? "text-rose-600 hover:text-rose-700" : "text-sky-600 hover:text-sky-700"
                          }`}>
                            <Mail className="w-4 h-4" />
                            {staff.email}
                          </a>
                          <a href={`tel:${staff.phone}`} className={`flex items-center gap-2 text-small font-medium transition-colors ${
                            index === 0 ? "text-rose-600 hover:text-rose-700" : "text-sky-600 hover:text-sky-700"
                          }`}>
                            <Phone className="w-4 h-4" />
                            {staff.phone}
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
              <h2 className="text-h2 font-bold text-gray-900 mb-6 flex items-center gap-2">
                <div className="w-8 h-8 bg-gradient-to-br from-violet-400 to-purple-500 rounded-lg flex items-center justify-center">
                  <FileText className="w-5 h-5 text-white" />
                </div>
                Your Application Details
              </h2>
              
              <div className="space-y-6">
                {/* Personal Information */}
                <div>
                  <h3 className="text-h3 font-bold text-gray-900 mb-4 pb-3 border-b-2 border-violet-200">
                    Personal Information
                  </h3>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div className="bg-gradient-to-br from-blue-50 to-blue-100 rounded-xl p-4 border border-blue-200">
                      <p className="text-small font-semibold text-blue-600 mb-1">Full Name</p>
                      <p className="text-body font-bold text-gray-900">
                        {SAMPLE_APPLICATION_DATA.firstName} {SAMPLE_APPLICATION_DATA.lastName}
                      </p>
                    </div>
                    <div className="bg-gradient-to-br from-purple-50 to-purple-100 rounded-xl p-4 border border-purple-200">
                      <p className="text-small font-semibold text-purple-600 mb-1">Date of Birth</p>
                      <p className="text-body font-bold text-gray-900">{SAMPLE_APPLICATION_DATA.dateOfBirth}</p>
                    </div>
                    <div className="bg-gradient-to-br from-teal-50 to-teal-100 rounded-xl p-4 border border-teal-200">
                      <p className="text-small font-semibold text-teal-600 mb-1">Email</p>
                      <p className="text-body font-bold text-gray-900">{SAMPLE_APPLICATION_DATA.email}</p>
                    </div>
                    <div className="bg-gradient-to-br from-pink-50 to-pink-100 rounded-xl p-4 border border-pink-200">
                      <p className="text-small font-semibold text-pink-600 mb-1">Phone</p>
                      <p className="text-body font-bold text-gray-900">{SAMPLE_APPLICATION_DATA.cellPhone}</p>
                    </div>
                    <div className="bg-gradient-to-br from-indigo-50 to-indigo-100 rounded-xl p-4 border border-indigo-200">
                      <p className="text-small font-semibold text-indigo-600 mb-1">Location</p>
                      <p className="text-body font-bold text-gray-900">
                        {SAMPLE_APPLICATION_DATA.city}, {SAMPLE_APPLICATION_DATA.state}
                      </p>
                    </div>
                  </div>
                </div>

                {/* Certifications */}
                <div>
                  <h3 className="text-h3 font-bold text-gray-900 mb-4 pb-3 border-b-2 border-violet-200">
                    Certifications
                  </h3>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div className="bg-gradient-to-br from-amber-50 to-orange-100 rounded-xl p-5 border-2 border-amber-200 shadow-lg">
                      <div className="flex items-start gap-2">
                        <div className="w-10 h-10 bg-gradient-to-br from-amber-400 to-orange-500 rounded-lg flex items-center justify-center shadow-md flex-shrink-0 mt-0.5">
                          <Award className="w-6 h-6 text-white" />
                        </div>
                        <div>
                          <p className="text-body font-bold text-gray-900">{SAMPLE_APPLICATION_DATA.cert1Type}</p>
                          <p className="text-small font-semibold text-amber-700">State: {SAMPLE_APPLICATION_DATA.cert1State}</p>
                          <p className="text-small font-semibold text-emerald-600">Status: Active ✓</p>
                        </div>
                      </div>
                    </div>
                    <div className="bg-gradient-to-br from-rose-50 to-pink-100 rounded-xl p-5 border-2 border-rose-200 shadow-lg">
                      <div className="flex items-start gap-2">
                        <div className="w-10 h-10 bg-gradient-to-br from-rose-400 to-pink-500 rounded-lg flex items-center justify-center shadow-md flex-shrink-0 mt-0.5">
                          <Award className="w-6 h-6 text-white" />
                        </div>
                        <div>
                          <p className="text-body font-bold text-gray-900">{SAMPLE_APPLICATION_DATA.cert2Type}</p>
                          <p className="text-small font-semibold text-rose-700">State: {SAMPLE_APPLICATION_DATA.cert2State}</p>
                          <p className="text-small font-semibold text-emerald-600">Status: Active ✓</p>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Skills Assessment */}
                <div>
                  <h3 className="text-h3 font-bold text-gray-900 mb-4 pb-3 border-b-2 border-violet-200">
                    Skills Assessment
                  </h3>
                  <div className="space-y-3">
                    {Object.entries(SAMPLE_APPLICATION_DATA.skills).map(([skill, level], index) => {
                      const colors = [
                        { bg: "from-blue-50 to-cyan-100", border: "border-blue-200", bar: "from-blue-500 to-cyan-500" },
                        { bg: "from-purple-50 to-violet-100", border: "border-purple-200", bar: "from-purple-500 to-violet-500" },
                        { bg: "from-pink-50 to-rose-100", border: "border-pink-200", bar: "from-pink-500 to-rose-500" },
                        { bg: "from-emerald-50 to-teal-100", border: "border-emerald-200", bar: "from-emerald-500 to-teal-500" }
                      ];
                      const color = colors[index % colors.length];
                      
                      return (
                        <div key={skill} className={`bg-gradient-to-br ${color.bg} rounded-xl p-4 border-2 ${color.border} shadow-md`}>
                          <div className="flex items-center justify-between mb-2">
                            <p className="text-body font-bold text-gray-900 capitalize">
                              {skill.replace(/([A-Z])/g, ' $1').trim()}
                            </p>
                            <span className="text-small font-bold text-gray-700 bg-white px-3 py-1 rounded-full shadow-sm">
                              {level}/5
                            </span>
                          </div>
                          <div className="w-full bg-white/60 rounded-full h-3 shadow-inner">
                            <div 
                              className={`bg-gradient-to-r ${color.bar} h-3 rounded-full transition-all shadow-md`}
                              style={{ width: `${(parseInt(level) / 5) * 100}%` }}
                            />
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}

        {activeTab === "documents" && (
          <div className="space-y-6">
            <div className="bg-white rounded-2xl border-2 border-cyan-200 p-8 shadow-xl">
              <h2 className="text-h2 font-bold text-gray-900 mb-6 flex items-center gap-2">
                <div className="w-8 h-8 bg-gradient-to-br from-cyan-400 to-teal-500 rounded-lg flex items-center justify-center">
                  <Upload className="w-5 h-5 text-white" />
                </div>
                Your Documents
              </h2>
              
              <div className="space-y-3">
                {SAMPLE_DOCUMENTS.map((doc, index) => {
                  const gradients = [
                    "from-sky-50 to-blue-100 border-sky-300",
                    "from-violet-50 to-purple-100 border-violet-300"
                  ];
                  
                  return (
                    <div key={doc.id} className={`bg-gradient-to-br ${gradients[index]} rounded-xl border-2 p-5 shadow-lg hover:shadow-xl hover:scale-[1.02] transition-all`}>
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-4">
                          <div className={`w-12 h-12 rounded-xl flex items-center justify-center shadow-md ${
                            index === 0 
                              ? "bg-gradient-to-br from-sky-500 to-blue-600" 
                              : "bg-gradient-to-br from-violet-500 to-purple-600"
                          }`}>
                            <FileText className="w-6 h-6 text-white" />
                          </div>
                          <div>
                            <p className="text-body font-bold text-gray-900">{doc.document_name}</p>
                            <p className="text-small font-semibold text-gray-600">
                              {doc.document_type} • Uploaded {new Date(doc.uploaded_at).toLocaleDateString()}
                            </p>
                          </div>
                        </div>
                        <button className="px-5 py-2.5 bg-gradient-to-r from-emerald-500 to-teal-500 hover:shadow-lg rounded-xl text-white text-small font-bold transition-all flex items-center gap-2 shadow-md">
                          <Download className="w-4 h-4" />
                          Download
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>

              <div className="mt-6 pt-6 border-t-2 border-cyan-200">
                <button className="w-full px-6 py-5 bg-gradient-to-r from-cyan-500 to-teal-500 hover:shadow-xl rounded-xl text-white font-bold transition-all flex items-center justify-center gap-2 shadow-lg hover:scale-[1.02]">
                  <Upload className="w-5 h-5" />
                  Upload Additional Documents
                </button>
              </div>
            </div>
          </div>
        )}

        {activeTab === "schedule" && (
          <div className="space-y-6">
            <div className="bg-white rounded-2xl border-2 border-fuchsia-200 p-8 shadow-xl">
              <h2 className="text-h2 font-bold text-gray-900 mb-6 flex items-center gap-2">
                <div className="w-8 h-8 bg-gradient-to-br from-fuchsia-400 to-pink-500 rounded-lg flex items-center justify-center">
                  <Calendar className="w-5 h-5 text-white" />
                </div>
                Interview Schedule
              </h2>
              
              <div className="space-y-4">
                {SAMPLE_INTERVIEWS.map((interview, index) => {
                  const gradients = [
                    { bg: "from-emerald-50 to-teal-100", border: "border-emerald-300", icon: "from-emerald-500 to-teal-600" },
                    { bg: "from-violet-50 to-purple-100", border: "border-violet-300", icon: "from-violet-500 to-purple-600" }
                  ];
                  const gradient = gradients[index % gradients.length];
                  
                  return (
                    <div key={interview.id} className={`bg-gradient-to-br ${gradient.bg} rounded-xl border-2 ${gradient.border} p-6 shadow-lg hover:shadow-xl transition-all`}>
                      <div className="flex items-start justify-between">
                        <div className="flex items-start gap-4">
                          <div className={`w-14 h-14 rounded-xl flex items-center justify-center shadow-md ${
                            interview.status === 'completed' 
                              ? 'bg-gradient-to-br from-emerald-500 to-teal-600' 
                              : `bg-gradient-to-br ${gradient.icon}`
                          }`}>
                            {interview.status === 'completed' ? (
                              <CheckCircle className="w-7 h-7 text-white" />
                            ) : (
                              <Video className="w-7 h-7 text-white" />
                            )}
                          </div>
                          <div>
                            <h3 className="text-body font-bold text-gray-900 mb-2">
                              {interview.interview_type}
                            </h3>
                            <div className="space-y-1.5">
                              <p className="text-small font-semibold text-gray-700 flex items-center gap-2">
                                <Calendar className="w-4 h-4" />
                                {new Date(interview.scheduled_at).toLocaleDateString('en-US', { 
                                  weekday: 'long', 
                                  year: 'numeric', 
                                  month: 'long', 
                                  day: 'numeric' 
                                })}
                              </p>
                              <p className="text-small font-semibold text-gray-700">
                                Time: {new Date(interview.scheduled_at).toLocaleTimeString('en-US', { 
                                  hour: 'numeric', 
                                  minute: '2-digit',
                                  hour12: true 
                                })}
                              </p>
                            </div>
                            {interview.interviewer_notes && (
                              <p className="text-small font-medium text-gray-600 mt-3 italic bg-white/50 px-3 py-2 rounded-lg">
                                "{interview.interviewer_notes}"
                              </p>
                            )}
                          </div>
                        </div>
                        <span className={`px-4 py-2 rounded-xl text-small font-bold shadow-md ${
                          interview.status === 'completed' 
                            ? 'bg-gradient-to-r from-emerald-400 to-teal-400 text-white' 
                            : 'bg-gradient-to-r from-amber-400 to-orange-400 text-white'
                        }`}>
                          {interview.status === 'completed' ? 'Completed ✓' : 'Scheduled'}
                        </span>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        )}

        {activeTab === "education" && (
          <div className="space-y-6">
            <div className="bg-white rounded-2xl border-2 border-lime-200 p-8 shadow-xl">
              <h2 className="text-h2 font-bold text-gray-900 mb-6 flex items-center gap-2">
                <div className="w-8 h-8 bg-gradient-to-br from-lime-400 to-green-500 rounded-lg flex items-center justify-center">
                  <BookOpen className="w-5 h-5 text-white" />
                </div>
                Educational Resources
              </h2>
              
              <div className="space-y-4">
                <div className="bg-gradient-to-br from-blue-50 to-indigo-100 rounded-xl p-6 border-2 border-blue-200 shadow-lg hover:shadow-xl hover:scale-[1.02] transition-all">
                  <div className="flex items-start gap-3">
                    <div className="w-12 h-12 bg-gradient-to-br from-blue-500 to-indigo-600 rounded-xl flex items-center justify-center shadow-md flex-shrink-0">
                      <BookOpen className="w-6 h-6 text-white" />
                    </div>
                    <div className="flex-1">
                      <h3 className="text-body font-bold text-gray-900 mb-2">
                        Caregiver Training Guide
                      </h3>
                      <p className="text-small font-medium text-gray-700 mb-3">
                        Essential training materials and best practices for caregiving
                      </p>
                      <a href="#" className="text-small font-bold text-blue-600 hover:text-blue-700 flex items-center gap-1 transition-colors">
                        View Resource <ExternalLink className="w-4 h-4" />
                      </a>
                    </div>
                  </div>
                </div>

                <div className="bg-gradient-to-br from-fuchsia-50 to-pink-100 rounded-xl p-6 border-2 border-fuchsia-200 shadow-lg hover:shadow-xl hover:scale-[1.02] transition-all">
                  <div className="flex items-start gap-3">
                    <div className="w-12 h-12 bg-gradient-to-br from-fuchsia-500 to-pink-600 rounded-xl flex items-center justify-center shadow-md flex-shrink-0">
                      <Video className="w-6 h-6 text-white" />
                    </div>
                    <div className="flex-1">
                      <h3 className="text-body font-bold text-gray-900 mb-2">
                        Interview Preparation Videos
                      </h3>
                      <p className="text-small font-medium text-gray-700 mb-3">
                        Tips and guidance for your upcoming interviews
                      </p>
                      <a href="#" className="text-small font-bold text-fuchsia-600 hover:text-fuchsia-700 flex items-center gap-1 transition-colors">
                        Watch Videos <ExternalLink className="w-4 h-4" />
                      </a>
                    </div>
                  </div>
                </div>

                <div className="bg-gradient-to-br from-amber-50 to-orange-100 rounded-xl p-6 border-2 border-amber-200 shadow-lg hover:shadow-xl hover:scale-[1.02] transition-all">
                  <div className="flex items-start gap-3">
                    <div className="w-12 h-12 bg-gradient-to-br from-amber-500 to-orange-600 rounded-xl flex items-center justify-center shadow-md flex-shrink-0">
                      <Award className="w-6 h-6 text-white" />
                    </div>
                    <div className="flex-1">
                      <h3 className="text-body font-bold text-gray-900 mb-2">
                        Certification Requirements
                      </h3>
                      <p className="text-small font-medium text-gray-700 mb-3">
                        Information about required certifications and how to obtain them
                      </p>
                      <a href="#" className="text-small font-bold text-amber-600 hover:text-amber-700 flex items-center gap-1 transition-colors">
                        Learn More <ExternalLink className="w-4 h-4" />
                      </a>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            <div className="bg-white rounded-2xl border-2 border-purple-200 p-8 shadow-xl">
              <h3 className="text-h3 font-bold text-gray-900 mb-6 flex items-center gap-2">
                <div className="w-7 h-7 bg-gradient-to-br from-purple-400 to-violet-500 rounded-lg flex items-center justify-center">
                  <span className="text-white font-bold text-sm">?</span>
                </div>
                Frequently Asked Questions
              </h3>
              <div className="space-y-4">
                <div className="bg-gradient-to-br from-cyan-50 to-blue-100 rounded-xl p-5 border-2 border-cyan-200 shadow-md">
                  <p className="text-body font-bold text-gray-900 mb-2">
                    What should I bring to my interview?
                  </p>
                  <p className="text-small font-medium text-gray-700">
                    Please bring a valid photo ID, copies of your certifications, and any additional documentation mentioned in your interview confirmation email.
                  </p>
                </div>
                <div className="bg-gradient-to-br from-violet-50 to-purple-100 rounded-xl p-5 border-2 border-violet-200 shadow-md">
                  <p className="text-body font-bold text-gray-900 mb-2">
                    How long does the hiring process take?
                  </p>
                  <p className="text-small font-medium text-gray-700">
                    The entire hiring process typically takes 2-4 weeks from initial application to job offer, depending on background check processing times.
                  </p>
                </div>
              </div>
            </div>
          </div>
        )}
      </main>
    </div>
  );
}
