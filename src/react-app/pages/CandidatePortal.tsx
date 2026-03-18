import { useState, useEffect, useRef } from "react";
import { useNavigate } from "react-router";
import { useAuth } from "@getmocha/users-service/react";
import {
  User, Mail, Phone, MapPin, Briefcase, Calendar, Clock, MessageSquare,
  LogOut, CheckCircle, AlertCircle, Award, Loader2, Link as LinkIcon,
  Send, UserCheck, Briefcase as BriefcaseIcon
} from "lucide-react";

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
}

interface TimelineStep {
  id: string;
  status: 'New' | 'Contacted' | 'Interviewing' | 'Hired' | 'Rejected';
  title: string;
  description: string;
  icon: React.ReactNode;
  completedMessage: string;
  activeMessage: string;
  futureMessage: string;
}

const TIMELINE_STEPS: TimelineStep[] = [
  {
    id: 'application',
    status: 'New',
    title: 'Application Submitted',
    description: 'Your application is under review',
    icon: <Send className="w-6 h-6" />,
    completedMessage: 'Application received and reviewed',
    activeMessage: 'We are reviewing your application',
    futureMessage: 'Submit your application to begin'
  },
  {
    id: 'contacted',
    status: 'Contacted',
    title: 'Initial Contact',
    description: 'Our team will reach out to you',
    icon: <Phone className="w-6 h-6" />,
    completedMessage: 'Initial contact completed',
    activeMessage: 'Check your email and phone for our message',
    futureMessage: 'We will contact you soon'
  },
  {
    id: 'interview',
    status: 'Interviewing',
    title: 'Interview Process',
    description: 'Meet with our hiring team',
    icon: <UserCheck className="w-6 h-6" />,
    completedMessage: 'Interview completed successfully',
    activeMessage: 'Prepare for your interview',
    futureMessage: 'Interview will be scheduled'
  },
  {
    id: 'hired',
    status: 'Hired',
    title: 'Hired!',
    description: 'Welcome to the team',
    icon: <BriefcaseIcon className="w-6 h-6" />,
    completedMessage: 'Congratulations! You are part of our team',
    activeMessage: 'Completing final hiring steps',
    futureMessage: 'Job offer pending'
  }
];

export default function CandidatePortal() {
  const { user, logout, isPending } = useAuth();
  const navigate = useNavigate();
  const [candidate, setCandidate] = useState<Candidate | null>(null);
  const [communications, setCommunications] = useState<Communication[]>([]);
  const [interviews, setInterviews] = useState<Interview[]>([]);
  const [loading, setLoading] = useState(true);
  const [linkEmail, setLinkEmail] = useState("");
  const [linking, setLinking] = useState(false);
  const [linkError, setLinkError] = useState("");
  const activeStepRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!isPending && !user) {
      navigate("/");
    } else if (user) {
      loadCandidateData();
    }
  }, [user, isPending]);

  useEffect(() => {
    // Scroll to active step after data loads
    if (candidate && activeStepRef.current) {
      setTimeout(() => {
        activeStepRef.current?.scrollIntoView({ 
          behavior: 'smooth', 
          block: 'center' 
        });
      }, 500);
    }
  }, [candidate]);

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
      const commResponse = await fetch(`/api/communications?candidate_id=${candidateId}`);
      const commData = await commResponse.json();
      setCommunications(commData.communications || []);

      const intResponse = await fetch(`/api/interviews?candidate_id=${candidateId}`);
      const intData = await intResponse.json();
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
      const response = await fetch("/api/link-candidate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: linkEmail })
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || "Failed to link account");
      }

      await loadCandidateData();
    } catch (error: any) {
      setLinkError(error.message);
    } finally {
      setLinking(false);
    }
  };

  const handleLogout = async () => {
    await logout();
    navigate("/");
  };

  const getCurrentStepIndex = (status: string): number => {
    const index = TIMELINE_STEPS.findIndex(step => step.status === status);
    return index === -1 ? 0 : index;
  };

  const getStepState = (stepIndex: number, currentStepIndex: number): 'completed' | 'active' | 'future' => {
    if (candidate?.ats_status === 'Rejected') {
      return stepIndex <= currentStepIndex ? 'completed' : 'future';
    }
    if (stepIndex < currentStepIndex) return 'completed';
    if (stepIndex === currentStepIndex) return 'active';
    return 'future';
  };

  if (isPending || loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-950 via-blue-950 to-slate-950 flex items-center justify-center">
        <div className="text-center">
          <Loader2 className="w-16 h-16 text-blue-400 mx-auto mb-4 animate-spin" />
          <p className="text-slate-400 font-medium">Loading your portal...</p>
        </div>
      </div>
    );
  }

  if (!user) {
    return null;
  }

  // Show account linking screen if no candidate linked
  if (!candidate) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-950 via-blue-950 to-slate-950">
        <header className="bg-white/5 backdrop-blur-xl border-b border-white/10">
          <div className="max-w-4xl mx-auto px-6 py-4 flex items-center justify-between">
            <h1 className="text-xl font-bold text-white">Candidate Portal</h1>
            <button
              onClick={handleLogout}
              className="px-4 py-2 bg-red-500/20 text-red-400 rounded-lg hover:bg-red-500/30 transition-colors flex items-center gap-2"
            >
              <LogOut className="w-4 h-4" />
              Sign Out
            </button>
          </div>
        </header>

        <div className="max-w-md mx-auto px-6 py-16">
          <div className="bg-white/5 backdrop-blur-xl border border-white/10 rounded-2xl p-8">
            <div className="text-center mb-8">
              <div className="w-16 h-16 bg-blue-500/20 rounded-full flex items-center justify-center mx-auto mb-4">
                <LinkIcon className="w-8 h-8 text-blue-400" />
              </div>
              <h2 className="text-2xl font-bold text-white mb-2">Link Your Application</h2>
              <p className="text-slate-400">
                Signed in as <span className="text-white font-medium">{user.email}</span>
              </p>
            </div>

            <form onSubmit={handleLinkAccount} className="space-y-6">
              <div>
                <label className="block text-sm font-medium text-slate-300 mb-2">
                  Application Email Address
                </label>
                <p className="text-xs text-slate-500 mb-3">
                  Enter the email you used when applying to link your application
                </p>
                <input
                  type="email"
                  value={linkEmail}
                  onChange={(e) => setLinkEmail(e.target.value)}
                  placeholder="your.email@example.com"
                  required
                  className="w-full bg-white/5 border border-white/10 rounded-lg px-4 py-3 text-white placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>

              {linkError && (
                <div className="bg-red-500/10 border border-red-500/30 rounded-lg p-4 flex items-start gap-3">
                  <AlertCircle className="w-5 h-5 text-red-400 flex-shrink-0 mt-0.5" />
                  <p className="text-sm text-red-400">{linkError}</p>
                </div>
              )}

              <button
                type="submit"
                disabled={linking}
                className="w-full px-6 py-3 bg-blue-500 hover:bg-blue-600 disabled:bg-slate-700 disabled:text-slate-500 text-white rounded-lg font-semibold transition-colors flex items-center justify-center gap-2"
              >
                {linking ? (
                  <>
                    <Loader2 className="w-5 h-5 animate-spin" />
                    Linking...
                  </>
                ) : (
                  <>
                    <LinkIcon className="w-5 h-5" />
                    Link Application
                  </>
                )}
              </button>
            </form>
          </div>
        </div>
      </div>
    );
  }

  const currentStepIndex = getCurrentStepIndex(candidate.ats_status || 'New');
  const isRejected = candidate.ats_status === 'Rejected';

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-950 via-blue-950 to-slate-950">
      {/* Header */}
      <header className="bg-white/5 backdrop-blur-xl border-b border-white/10 sticky top-0 z-10">
        <div className="max-w-6xl mx-auto px-6 py-4">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-2xl font-bold text-white">
                Welcome, {candidate.first_name}!
              </h1>
              <p className="text-sm text-slate-400">Application ID: {candidate.candidate_id}</p>
            </div>
            <button
              onClick={handleLogout}
              className="px-4 py-2 bg-red-500/20 text-red-400 rounded-lg hover:bg-red-500/30 transition-colors flex items-center gap-2"
            >
              <LogOut className="w-4 h-4" />
              Sign Out
            </button>
          </div>
        </div>
      </header>

      <div className="max-w-6xl mx-auto px-6 py-8">
        {/* Rejection Banner */}
        {isRejected && (
          <div className="mb-8 bg-red-500/10 border border-red-500/30 rounded-2xl p-6">
            <div className="flex items-start gap-4">
              <AlertCircle className="w-6 h-6 text-red-400 flex-shrink-0 mt-1" />
              <div>
                <h3 className="text-lg font-bold text-red-400 mb-2">Application Status Update</h3>
                <p className="text-slate-300">
                  Thank you for your interest in joining our team. While we have decided not to move forward with your application at this time, we appreciate the time you took to apply. We will keep your information on file for future opportunities.
                </p>
              </div>
            </div>
          </div>
        )}

        {/* Timeline Section */}
        <div className="bg-white/5 backdrop-blur-xl border border-white/10 rounded-2xl p-8 mb-8">
          <h2 className="text-2xl font-bold text-white mb-8 text-center">Your Hiring Journey</h2>
          
          <div className="relative">
            {/* Timeline connector line */}
            <div className="absolute left-0 right-0 top-20 h-0.5 bg-gradient-to-r from-transparent via-white/20 to-transparent hidden lg:block" />
            
            <div className="grid grid-cols-1 lg:grid-cols-4 gap-6 lg:gap-4">
              {TIMELINE_STEPS.map((step, index) => {
                const state = getStepState(index, currentStepIndex);
                const isActive = state === 'active';
                const isCompleted = state === 'completed';
                
                return (
                  <div 
                    key={step.id}
                    ref={isActive ? activeStepRef : null}
                    className="relative"
                  >
                    {/* Step Card */}
                    <div className={`
                      relative rounded-2xl p-6 transition-all duration-500
                      ${isActive ? 'bg-gradient-to-br from-blue-500/20 to-purple-500/20 border-2 border-blue-500 scale-105 shadow-2xl shadow-blue-500/50' : ''}
                      ${isCompleted && !isRejected ? 'bg-green-500/10 border border-green-500/30' : ''}
                      ${state === 'future' ? 'bg-white/5 border border-white/10 opacity-60' : ''}
                      ${isRejected && isCompleted ? 'bg-red-500/10 border border-red-500/30' : ''}
                    `}>
                      
                      {/* Step Number/Icon Circle */}
                      <div className="flex justify-center mb-4">
                        <div className={`
                          w-16 h-16 rounded-full flex items-center justify-center transition-all duration-500
                          ${isActive ? 'bg-gradient-to-br from-blue-500 to-purple-500 shadow-lg shadow-blue-500/50 scale-110' : ''}
                          ${isCompleted && !isRejected ? 'bg-green-500' : ''}
                          ${state === 'future' ? 'bg-white/10' : ''}
                          ${isRejected && isCompleted ? 'bg-red-500/50' : ''}
                        `}>
                          {isCompleted && !isRejected ? (
                            <CheckCircle className="w-8 h-8 text-white" />
                          ) : (
                            <div className={`${isActive ? 'text-white' : isCompleted ? 'text-white' : 'text-slate-500'}`}>
                              {step.icon}
                            </div>
                          )}
                        </div>
                      </div>

                      {/* Step Title */}
                      <h3 className={`
                        text-center font-bold text-lg mb-2
                        ${isActive ? 'text-white' : ''}
                        ${isCompleted ? 'text-green-400' : ''}
                        ${state === 'future' ? 'text-slate-500' : ''}
                      `}>
                        {step.title}
                      </h3>

                      {/* Step Message */}
                      <p className={`
                        text-center text-sm leading-relaxed
                        ${isActive ? 'text-blue-200 font-medium' : ''}
                        ${isCompleted ? 'text-slate-400' : ''}
                        ${state === 'future' ? 'text-slate-600' : ''}
                      `}>
                        {isCompleted ? step.completedMessage : isActive ? step.activeMessage : step.futureMessage}
                      </p>

                      {/* Active indicator pulse */}
                      {isActive && (
                        <div className="absolute -top-1 -right-1">
                          <div className="relative">
                            <div className="w-4 h-4 bg-blue-500 rounded-full animate-ping absolute" />
                            <div className="w-4 h-4 bg-blue-500 rounded-full" />
                          </div>
                        </div>
                      )}
                    </div>

                    {/* Connector line for mobile */}
                    {index < TIMELINE_STEPS.length - 1 && (
                      <div className="lg:hidden flex justify-center py-4">
                        <div className={`w-0.5 h-12 ${
                          index < currentStepIndex ? 'bg-green-500' : 'bg-white/20'
                        }`} />
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Main Content */}
          <div className="lg:col-span-2 space-y-6">
            {/* Upcoming Interviews */}
            {interviews.length > 0 && (
              <div className="bg-white/5 backdrop-blur-xl border border-white/10 rounded-2xl p-6">
                <h2 className="text-xl font-bold text-white mb-4 flex items-center gap-2">
                  <Calendar className="w-6 h-6 text-purple-400" />
                  Scheduled Interviews
                </h2>
                <div className="space-y-4">
                  {interviews.map((interview) => (
                    <div key={interview.id} className="bg-white/5 rounded-xl p-4 border border-white/10">
                      <div className="flex items-start justify-between mb-3">
                        <div>
                          <h3 className="font-bold text-white">{interview.interview_type} Interview</h3>
                          <div className="flex items-center gap-2 text-sm text-slate-400 mt-1">
                            <Clock className="w-4 h-4" />
                            <span>{new Date(interview.scheduled_at).toLocaleString()}</span>
                          </div>
                        </div>
                        <span className={`px-3 py-1 rounded-full text-xs font-bold ${
                          interview.status === 'scheduled' ? 'bg-purple-500/20 text-purple-400' : 'bg-green-500/20 text-green-400'
                        }`}>
                          {interview.status}
                        </span>
                      </div>
                      {interview.interviewer_notes && (
                        <p className="text-sm text-slate-300">{interview.interviewer_notes}</p>
                      )}
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Communications */}
            <div className="bg-white/5 backdrop-blur-xl border border-white/10 rounded-2xl p-6">
              <h2 className="text-xl font-bold text-white mb-4 flex items-center gap-2">
                <MessageSquare className="w-6 h-6 text-green-400" />
                Messages from Our Team
              </h2>

              {communications.length === 0 ? (
                <div className="text-center py-8">
                  <MessageSquare className="w-12 h-12 text-slate-600 mx-auto mb-3" />
                  <p className="text-slate-400">No messages yet</p>
                </div>
              ) : (
                <div className="space-y-4">
                  {communications.slice(0, 5).map((comm) => (
                    <div key={comm.id} className="bg-white/5 rounded-xl p-4 border border-white/10">
                      <div className="flex items-start justify-between mb-2">
                        <div className="flex items-center gap-2">
                          <span className={`px-2 py-1 rounded-lg text-xs font-bold ${
                            comm.channel === 'email' ? 'bg-blue-500/20 text-blue-400' : 'bg-green-500/20 text-green-400'
                          }`}>
                            {comm.channel === 'email' ? <Mail className="w-3 h-3 inline mr-1" /> : <Phone className="w-3 h-3 inline mr-1" />}
                            {comm.channel.toUpperCase()}
                          </span>
                          <span className="text-xs text-slate-500">
                            {new Date(comm.sent_at).toLocaleString()}
                          </span>
                        </div>
                      </div>
                      {comm.subject && (
                        <h4 className="font-semibold text-white mb-2">{comm.subject}</h4>
                      )}
                      <p className="text-sm text-slate-300 whitespace-pre-wrap line-clamp-3">{comm.message}</p>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>

          {/* Sidebar */}
          <div className="space-y-6">
            {/* Profile Summary */}
            <div className="bg-white/5 backdrop-blur-xl border border-white/10 rounded-2xl p-6">
              <h2 className="text-lg font-bold text-white mb-4 flex items-center gap-2">
                <User className="w-5 h-5 text-blue-400" />
                Your Profile
              </h2>

              <div className="space-y-4">
                <div>
                  <p className="text-xs text-slate-500 mb-1">Name</p>
                  <p className="text-white font-medium">{candidate.full_name || `${candidate.first_name} ${candidate.last_name}`}</p>
                </div>

                {candidate.email && (
                  <div>
                    <p className="text-xs text-slate-500 mb-1">Email</p>
                    <p className="text-white font-medium flex items-center gap-2 text-sm break-all">
                      <Mail className="w-4 h-4 text-slate-400 flex-shrink-0" />
                      {candidate.email}
                    </p>
                  </div>
                )}

                {candidate.phone_mobile && (
                  <div>
                    <p className="text-xs text-slate-500 mb-1">Phone</p>
                    <p className="text-white font-medium flex items-center gap-2">
                      <Phone className="w-4 h-4 text-slate-400" />
                      {candidate.phone_mobile}
                    </p>
                  </div>
                )}

                {(candidate.city || candidate.state) && (
                  <div>
                    <p className="text-xs text-slate-500 mb-1">Location</p>
                    <p className="text-white font-medium flex items-center gap-2">
                      <MapPin className="w-4 h-4 text-slate-400" />
                      {candidate.city}, {candidate.state}
                    </p>
                  </div>
                )}

                {candidate.years_experience > 0 && (
                  <div>
                    <p className="text-xs text-slate-500 mb-1">Experience</p>
                    <p className="text-white font-medium flex items-center gap-2">
                      <Briefcase className="w-4 h-4 text-slate-400" />
                      {candidate.years_experience} years
                    </p>
                  </div>
                )}
              </div>
            </div>

            {/* Certifications */}
            <div className="bg-white/5 backdrop-blur-xl border border-white/10 rounded-2xl p-6">
              <h2 className="text-lg font-bold text-white mb-4 flex items-center gap-2">
                <Award className="w-5 h-5 text-yellow-400" />
                Certifications
              </h2>

              <div className="space-y-2">
                {candidate.is_cna && (
                  <div className="flex items-center gap-2 text-sm text-green-400">
                    <CheckCircle className="w-4 h-4" />
                    <span>CNA Certified</span>
                  </div>
                )}
                {candidate.cpr_certified && (
                  <div className="flex items-center gap-2 text-sm text-green-400">
                    <CheckCircle className="w-4 h-4" />
                    <span>CPR Certified</span>
                  </div>
                )}
                {candidate.bls_certified && (
                  <div className="flex items-center gap-2 text-sm text-green-400">
                    <CheckCircle className="w-4 h-4" />
                    <span>BLS Certified</span>
                  </div>
                )}
                {!candidate.is_cna && !candidate.cpr_certified && !candidate.bls_certified && (
                  <p className="text-sm text-slate-500">No certifications on file</p>
                )}
              </div>
            </div>

            {/* Help & Support */}
            <div className="bg-white/5 backdrop-blur-xl border border-white/10 rounded-2xl p-6">
              <h2 className="text-lg font-bold text-white mb-4">Need Help?</h2>
              <p className="text-sm text-slate-300 mb-4">
                If you have questions about your application or need to update your information, please contact us:
              </p>
              <div className="space-y-2 text-sm">
                <p className="text-slate-400">
                  <strong className="text-white">Email:</strong> hr@visitingangels.com
                </p>
                <p className="text-slate-400">
                  <strong className="text-white">Phone:</strong> (555) 123-4567
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
