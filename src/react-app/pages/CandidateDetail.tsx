import { useState, useEffect } from "react";
import { Link, useParams } from "react-router";
import { 
  ArrowLeft, Mail, Phone, MapPin, Calendar, Clock, Star, 
  MessageSquare, FileText, Send, Edit, Save, X, CheckCircle,
  Building, DollarSign, Award, AlertCircle, Briefcase, Users
} from "lucide-react";

interface Candidate {
  id: number;
  candidate_id: string;
  source_platform: string;
  first_name: string;
  last_name: string;
  full_name: string;
  email: string;
  phone_mobile: string;
  city: string;
  state: string;
  zip_code: string;
  ats_status: string;
  years_experience: number;
  last_employer: string;
  desired_hourly_rate: number;
  employment_type_preference: string;
  available_shifts: string;
  available_days: string;
  primary_language: string;
  is_cna: boolean;
  cna_license_number: string;
  cna_state: string;
  cpr_certified: boolean;
  bls_certified: boolean;
  first_aid_certified: boolean;
  tb_test_completed: boolean;
  can_lift_25_plus_lbs: boolean;
  willing_to_drive_client: boolean;
  open_to_live_in: boolean;
  specializations: string;
  internal_notes: string;
  next_action: string;
  last_contacted_at: string;
  profile_url: string;
  created_at: string;
  quality_score?: number;
  quality_rating?: string;
  quality_details?: any;
}

interface Activity {
  id: number;
  type: string;
  title: string;
  description: string;
  timestamp: string;
  status?: string;
}

export default function CandidateDetail() {
  const { id } = useParams();
  const [candidate, setCandidate] = useState<Candidate | null>(null);
  const [activities, setActivities] = useState<Activity[]>([]);
  const [loading, setLoading] = useState(true);
  const [editingNotes, setEditingNotes] = useState(false);
  const [notes, setNotes] = useState("");
  const [editingAction, setEditingAction] = useState(false);
  const [nextAction, setNextAction] = useState("");
  const [newMessage, setNewMessage] = useState("");
  const [messageChannel, setMessageChannel] = useState<"email" | "sms">("email");

  useEffect(() => { loadCandidate(); loadActivities(); }, [id]);

  const loadCandidate = async () => {
    try {
      const response = await fetch(`/api/candidates/${id}`);
      const data = await response.json();
      if (data.candidate) {
        const candidateData = data.candidate;
        const qualityScore = calculateQualityScore(candidateData);
        candidateData.quality_score = qualityScore.overall;
        candidateData.quality_rating = getQualityRating(qualityScore.overall);
        candidateData.quality_details = qualityScore;
        setCandidate(candidateData);
        setNotes(candidateData.internal_notes || "");
        setNextAction(candidateData.next_action || "");
      }
    } catch (error) { console.error("Error:", error); } finally { setLoading(false); }
  };

  const loadActivities = async () => {
    try {
      const commResponse = await fetch(`/api/communications?candidate_id=${id}`);
      const commData = await commResponse.json();
      const activityList: Activity[] = [];
      if (commData.communications) {
        commData.communications.forEach((comm: any) => {
          activityList.push({ id: comm.id, type: "communication", title: comm.channel === "email" ? "Email Sent" : "SMS Sent", description: comm.subject || comm.message.substring(0, 100), timestamp: comm.sent_at || comm.created_at, status: comm.status });
        });
      }
      activityList.sort((a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime());
      setActivities(activityList);
    } catch (error) { console.error("Error:", error); }
  };

  const calculateQualityScore = (candidate: any) => {
    let completeness = 0, recency = 0, engagement = 0;
    const details: any = {};
    if (candidate.first_name && candidate.last_name) { completeness += 5; details.hasName = true; }
    if (candidate.email) { completeness += 10; details.hasEmail = true; }
    if (candidate.phone_mobile) { completeness += 10; details.hasPhone = true; }
    if (candidate.city && candidate.state) { completeness += 5; details.hasLocation = true; }
    if (candidate.is_cna || candidate.cpr_certified || candidate.bls_certified) { completeness += 5; details.hasCertifications = true; }
    if (candidate.years_experience > 0) { completeness += 5; details.hasExperience = true; }
    const createdDate = new Date(candidate.created_at);
    const daysOld = Math.floor((Date.now() - createdDate.getTime()) / (1000 * 60 * 60 * 24));
    details.daysOld = daysOld;
    if (daysOld <= 7) recency = 30; else if (daysOld <= 30) recency = 20; else if (daysOld <= 90) recency = 10;
    if (candidate.last_contacted_at) { engagement += 15; details.hasBeenContacted = true; }
    if (candidate.ats_status && candidate.ats_status !== 'New') { engagement += 15; details.hasProgressed = true; }
    return { overall: completeness + recency + engagement, completeness, recency, engagement, details };
  };

  const getQualityRating = (score: number) => score >= 80 ? "excellent" : score >= 60 ? "good" : score >= 40 ? "fair" : "poor";

  const handleSaveNotes = async () => {
    try { await fetch(`/api/candidates/${id}`, { method: "PUT", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ internal_notes: notes }) }); setEditingNotes(false); await loadCandidate(); } catch (error) { console.error("Error:", error); }
  };

  const handleSaveNextAction = async () => {
    try { await fetch(`/api/candidates/${id}`, { method: "PUT", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ next_action: nextAction }) }); setEditingAction(false); await loadCandidate(); } catch (error) { console.error("Error:", error); }
  };

  const handleSendMessage = async () => {
    if (!newMessage.trim()) return;
    try {
      await fetch("/api/communications", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ application_id: id, channel: messageChannel, subject: messageChannel === "email" ? "Message from Visiting Angels" : undefined, message: newMessage }) });
      setNewMessage(""); await loadActivities(); alert(`${messageChannel === "email" ? "Email" : "SMS"} sent successfully!`);
    } catch (error) { console.error("Error:", error); alert("Failed to send message"); }
  };

  const handleStatusChange = async (newStatus: string) => {
    try { await fetch(`/api/candidates/${id}`, { method: "PUT", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ ats_status: newStatus }) }); await loadCandidate(); await loadActivities(); } catch (error) { console.error("Error:", error); }
  };

  const getStatusBadge = (status: string) => {
    const styles: Record<string, { bg: string; border: string }> = {
      'New': { bg: 'from-blue-500 to-indigo-600', border: 'border-blue-300' },
      'Contacted': { bg: 'from-amber-500 to-orange-600', border: 'border-amber-300' },
      'Interviewing': { bg: 'from-purple-500 to-violet-600', border: 'border-purple-300' },
      'Hired': { bg: 'from-emerald-500 to-teal-600', border: 'border-emerald-300' },
      'Rejected': { bg: 'from-red-500 to-rose-600', border: 'border-red-300' }
    };
    return styles[status] || styles['New'];
  };

  const getQualityColor = (rating: string) => {
    const colors: Record<string, string> = { 'excellent': 'from-emerald-500 to-teal-600', 'good': 'from-green-500 to-emerald-600', 'fair': 'from-amber-500 to-orange-600', 'poor': 'from-red-500 to-rose-600' };
    return colors[rating] || 'from-gray-500 to-slate-600';
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-indigo-50 via-purple-50 to-pink-50 flex items-center justify-center">
        <div className="text-center">
          <div className="w-16 h-16 border-4 border-indigo-500 border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
          <p className="text-gray-600 font-semibold">Loading candidate...</p>
        </div>
      </div>
    );
  }

  if (!candidate) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-indigo-50 via-purple-50 to-pink-50 flex items-center justify-center">
        <div className="text-center">
          <div className="w-20 h-20 bg-gradient-to-br from-red-100 to-rose-100 rounded-2xl flex items-center justify-center mx-auto mb-4 shadow-lg">
            <AlertCircle className="w-10 h-10 text-red-500" />
          </div>
          <h2 className="text-2xl font-bold text-gray-900 mb-2">Candidate Not Found</h2>
          <Link to="/admin/candidates" className="text-indigo-600 hover:text-indigo-700 font-bold">Back to Candidates</Link>
        </div>
      </div>
    );
  }

  const statusStyle = getStatusBadge(candidate.ats_status || 'New');

  return (
    <div className="min-h-screen bg-gradient-to-br from-indigo-50 via-purple-50 to-pink-50">
      {/* Header */}
      <header className="bg-white/90 backdrop-blur-sm shadow-lg border-b-2 border-indigo-200 sticky top-0 z-10">
        <div className="max-w-7xl mx-auto px-6 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-4">
              <Link to="/admin/candidates" className="w-12 h-12 rounded-xl bg-gradient-to-br from-indigo-100 to-purple-100 hover:from-indigo-200 hover:to-purple-200 flex items-center justify-center transition-all border-2 border-indigo-300 shadow-md hover:scale-105">
                <ArrowLeft className="w-5 h-5 text-indigo-600" />
              </Link>
              <div>
                <h1 className="text-2xl font-bold text-gray-900">{candidate.full_name || `${candidate.first_name} ${candidate.last_name}`}</h1>
                <p className="text-sm text-indigo-600 font-semibold">ID: {candidate.candidate_id}</p>
              </div>
            </div>
            <div className="flex items-center gap-3">
              <span className={`px-4 py-2 rounded-xl text-sm font-bold text-white bg-gradient-to-r ${statusStyle.bg} shadow-md`}>{candidate.ats_status || 'New'}</span>
              {candidate.quality_rating && (
                <div className={`flex items-center gap-2 px-4 py-2 bg-gradient-to-r ${getQualityColor(candidate.quality_rating)} text-white rounded-xl shadow-md`}>
                  <Star className="w-5 h-5 fill-current" />
                  <span className="font-bold">{candidate.quality_score}</span>
                </div>
              )}
            </div>
          </div>
        </div>
      </header>

      <div className="max-w-7xl mx-auto px-6 py-8">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Main Content */}
          <div className="lg:col-span-2 space-y-6">
            {/* Contact Information */}
            <div className="bg-white rounded-2xl shadow-xl border-2 border-blue-200 p-6">
              <h2 className="text-xl font-bold text-gray-900 mb-4 flex items-center gap-3">
                <div className="w-10 h-10 bg-gradient-to-br from-blue-500 to-indigo-600 rounded-xl flex items-center justify-center text-white shadow-lg"><Users className="w-5 h-5" /></div>
                Contact Information
              </h2>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {[
                  { icon: Mail, label: 'Email', value: candidate.email, color: 'from-blue-50 to-indigo-50', border: 'border-blue-200', iconColor: 'from-blue-500 to-indigo-600' },
                  { icon: Phone, label: 'Phone', value: candidate.phone_mobile, color: 'from-emerald-50 to-teal-50', border: 'border-emerald-200', iconColor: 'from-emerald-500 to-teal-600' },
                  { icon: MapPin, label: 'Location', value: candidate.city && candidate.state ? `${candidate.city}, ${candidate.state} ${candidate.zip_code}` : null, color: 'from-purple-50 to-violet-50', border: 'border-purple-200', iconColor: 'from-purple-500 to-violet-600' },
                  { icon: Users, label: 'Source', value: candidate.source_platform, color: 'from-amber-50 to-orange-50', border: 'border-amber-200', iconColor: 'from-amber-500 to-orange-600' },
                ].filter(item => item.value).map((item, idx) => (
                  <div key={idx} className={`flex items-center gap-3 p-4 bg-gradient-to-r ${item.color} rounded-xl border-2 ${item.border}`}>
                    <div className={`w-10 h-10 bg-gradient-to-br ${item.iconColor} rounded-xl flex items-center justify-center text-white shadow-md`}><item.icon className="w-5 h-5" /></div>
                    <div>
                      <p className="text-xs text-gray-500 font-semibold">{item.label}</p>
                      <p className="font-bold text-gray-900">{item.value}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Professional Details */}
            <div className="bg-white rounded-2xl shadow-xl border-2 border-emerald-200 p-6">
              <h2 className="text-xl font-bold text-gray-900 mb-4 flex items-center gap-3">
                <div className="w-10 h-10 bg-gradient-to-br from-emerald-500 to-teal-600 rounded-xl flex items-center justify-center text-white shadow-lg"><Briefcase className="w-5 h-5" /></div>
                Professional Details
              </h2>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-6">
                {[
                  { icon: Briefcase, label: 'Experience', value: candidate.years_experience > 0 ? `${candidate.years_experience} years` : null, color: 'from-blue-50 to-indigo-50', border: 'border-blue-200', iconColor: 'from-blue-500 to-indigo-600' },
                  { icon: Building, label: 'Last Employer', value: candidate.last_employer, color: 'from-purple-50 to-violet-50', border: 'border-purple-200', iconColor: 'from-purple-500 to-violet-600' },
                  { icon: DollarSign, label: 'Desired Rate', value: candidate.desired_hourly_rate ? `$${candidate.desired_hourly_rate}/hour` : null, color: 'from-emerald-50 to-teal-50', border: 'border-emerald-200', iconColor: 'from-emerald-500 to-teal-600' },
                  { icon: Calendar, label: 'Employment Type', value: candidate.employment_type_preference, color: 'from-amber-50 to-orange-50', border: 'border-amber-200', iconColor: 'from-amber-500 to-orange-600' },
                ].filter(item => item.value).map((item, idx) => (
                  <div key={idx} className={`flex items-center gap-3 p-4 bg-gradient-to-r ${item.color} rounded-xl border-2 ${item.border}`}>
                    <div className={`w-10 h-10 bg-gradient-to-br ${item.iconColor} rounded-xl flex items-center justify-center text-white shadow-md`}><item.icon className="w-5 h-5" /></div>
                    <div>
                      <p className="text-xs text-gray-500 font-semibold">{item.label}</p>
                      <p className="font-bold text-gray-900">{item.value}</p>
                    </div>
                  </div>
                ))}
              </div>

              {/* Certifications */}
              <div className="mb-6">
                <h3 className="text-sm font-bold text-gray-700 mb-3">Certifications & Qualifications</h3>
                <div className="flex flex-wrap gap-2">
                  {candidate.is_cna && <span className="px-3 py-1.5 bg-gradient-to-r from-emerald-500 to-teal-600 text-white text-sm rounded-xl font-bold shadow-sm flex items-center gap-1"><Award className="w-4 h-4" />CNA {candidate.cna_license_number && `(${candidate.cna_license_number})`}</span>}
                  {candidate.cpr_certified && <span className="px-3 py-1.5 bg-gradient-to-r from-blue-500 to-indigo-600 text-white text-sm rounded-xl font-bold shadow-sm">CPR</span>}
                  {candidate.bls_certified && <span className="px-3 py-1.5 bg-gradient-to-r from-blue-500 to-indigo-600 text-white text-sm rounded-xl font-bold shadow-sm">BLS</span>}
                  {candidate.first_aid_certified && <span className="px-3 py-1.5 bg-gradient-to-r from-blue-500 to-indigo-600 text-white text-sm rounded-xl font-bold shadow-sm">First Aid</span>}
                  {candidate.tb_test_completed && <span className="px-3 py-1.5 bg-gradient-to-r from-purple-500 to-violet-600 text-white text-sm rounded-xl font-bold shadow-sm">TB Test</span>}
                </div>
              </div>

              {candidate.specializations && (
                <div className="mb-6">
                  <h3 className="text-sm font-bold text-gray-700 mb-3">Specializations</h3>
                  <div className="flex flex-wrap gap-2">
                    {candidate.specializations.split(';').map((spec, i) => (
                      <span key={i} className="px-3 py-1.5 bg-gradient-to-r from-purple-100 to-violet-100 text-purple-700 text-sm rounded-xl font-bold border-2 border-purple-200">{spec.trim()}</span>
                    ))}
                  </div>
                </div>
              )}

              {(candidate.available_shifts || candidate.available_days) && (
                <div>
                  <h3 className="text-sm font-bold text-gray-700 mb-3">Availability</h3>
                  <div className="flex flex-wrap gap-2">
                    {candidate.available_shifts && <span className="px-3 py-1.5 bg-gradient-to-r from-amber-100 to-orange-100 text-amber-700 text-sm rounded-xl font-bold border-2 border-amber-200">{candidate.available_shifts}</span>}
                    {candidate.available_days && <span className="px-3 py-1.5 bg-gradient-to-r from-amber-100 to-orange-100 text-amber-700 text-sm rounded-xl font-bold border-2 border-amber-200">{candidate.available_days}</span>}
                  </div>
                </div>
              )}
            </div>

            {/* Activity Timeline */}
            <div className="bg-white rounded-2xl shadow-xl border-2 border-purple-200 p-6">
              <h2 className="text-xl font-bold text-gray-900 mb-4 flex items-center gap-3">
                <div className="w-10 h-10 bg-gradient-to-br from-purple-500 to-violet-600 rounded-xl flex items-center justify-center text-white shadow-lg"><Clock className="w-5 h-5" /></div>
                Activity Timeline
              </h2>
              {activities.length === 0 ? (
                <div className="text-center py-8 bg-gradient-to-r from-gray-50 to-slate-50 rounded-xl">
                  <Clock className="w-12 h-12 text-gray-400 mx-auto mb-3" />
                  <p className="text-gray-600 font-medium">No activity yet</p>
                </div>
              ) : (
                <div className="space-y-4">
                  {activities.map((activity) => (
                    <div key={activity.id} className="flex gap-4 pb-4 border-b border-purple-100 last:border-0">
                      <div className={`w-10 h-10 rounded-xl flex items-center justify-center flex-shrink-0 shadow-md ${activity.type === "communication" ? 'bg-gradient-to-br from-blue-500 to-indigo-600' : 'bg-gradient-to-br from-emerald-500 to-teal-600'} text-white`}>
                        {activity.type === "communication" ? <MessageSquare className="w-5 h-5" /> : <FileText className="w-5 h-5" />}
                      </div>
                      <div className="flex-1">
                        <div className="flex items-start justify-between">
                          <div>
                            <h4 className="font-bold text-gray-900">{activity.title}</h4>
                            <p className="text-sm text-gray-600 mt-1">{activity.description}</p>
                          </div>
                          {activity.status && (
                            <span className={`px-2 py-1 text-xs rounded-lg font-bold text-white ${activity.status === 'sent' ? 'bg-gradient-to-r from-emerald-500 to-teal-600' : 'bg-gradient-to-r from-amber-500 to-orange-600'}`}>{activity.status}</span>
                          )}
                        </div>
                        <p className="text-xs text-gray-500 mt-2 font-medium">{new Date(activity.timestamp).toLocaleString()}</p>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* Internal Notes */}
            <div className="bg-white rounded-2xl shadow-xl border-2 border-amber-200 p-6">
              <div className="flex items-center justify-between mb-4">
                <h2 className="text-xl font-bold text-gray-900 flex items-center gap-3">
                  <div className="w-10 h-10 bg-gradient-to-br from-amber-500 to-orange-600 rounded-xl flex items-center justify-center text-white shadow-lg"><FileText className="w-5 h-5" /></div>
                  Internal Notes
                </h2>
                {!editingNotes ? (
                  <button onClick={() => setEditingNotes(true)} className="px-4 py-2 bg-gradient-to-r from-amber-500 to-orange-600 text-white rounded-xl hover:shadow-lg transition-all text-sm font-bold flex items-center gap-2 shadow-md"><Edit className="w-4 h-4" />Edit</button>
                ) : (
                  <div className="flex gap-2">
                    <button onClick={handleSaveNotes} className="px-4 py-2 bg-gradient-to-r from-emerald-500 to-teal-600 text-white rounded-xl hover:shadow-lg transition-all text-sm font-bold flex items-center gap-2 shadow-md"><Save className="w-4 h-4" />Save</button>
                    <button onClick={() => { setEditingNotes(false); setNotes(candidate.internal_notes || ""); }} className="px-4 py-2 bg-gradient-to-r from-gray-400 to-slate-500 text-white rounded-xl hover:shadow-lg transition-all text-sm font-bold flex items-center gap-2 shadow-md"><X className="w-4 h-4" />Cancel</button>
                  </div>
                )}
              </div>
              {editingNotes ? (
                <textarea value={notes} onChange={(e) => setNotes(e.target.value)} rows={6} className="w-full px-4 py-3 bg-gradient-to-r from-gray-50 to-slate-50 border-2 border-gray-200 rounded-xl focus:ring-4 focus:ring-amber-100 focus:border-amber-400 font-medium" placeholder="Add internal notes..." />
              ) : (
                <p className="text-gray-700 whitespace-pre-wrap p-4 bg-gradient-to-r from-amber-50 to-orange-50 rounded-xl border-2 border-amber-100">{candidate.internal_notes || "No notes yet"}</p>
              )}
            </div>
          </div>

          {/* Sidebar */}
          <div className="space-y-6">
            {/* Quick Actions */}
            <div className="bg-white rounded-2xl shadow-xl border-2 border-indigo-200 p-6">
              <h2 className="text-lg font-bold text-gray-900 mb-4 flex items-center gap-2">
                <div className="w-8 h-8 bg-gradient-to-br from-indigo-500 to-purple-600 rounded-lg flex items-center justify-center text-white shadow-md"><Send className="w-4 h-4" /></div>
                Quick Actions
              </h2>
              
              <div className="mb-6">
                <label className="block text-sm font-bold text-gray-700 mb-2">Change Status</label>
                <select value={candidate.ats_status || 'New'} onChange={(e) => handleStatusChange(e.target.value)} className="w-full px-4 py-3 bg-gradient-to-r from-gray-50 to-slate-50 border-2 border-gray-200 rounded-xl focus:ring-4 focus:ring-indigo-100 focus:border-indigo-400 font-medium">
                  <option value="New">New</option>
                  <option value="Contacted">Contacted</option>
                  <option value="Interviewing">Interviewing</option>
                  <option value="Hired">Hired</option>
                  <option value="Rejected">Rejected</option>
                </select>
              </div>

              <div className="mb-6">
                <label className="block text-sm font-bold text-gray-700 mb-2">Send Message</label>
                <div className="flex gap-2 mb-3">
                  <button onClick={() => setMessageChannel("email")} className={`flex-1 px-3 py-2.5 rounded-xl text-sm font-bold transition-all ${messageChannel === "email" ? "bg-gradient-to-r from-blue-500 to-indigo-600 text-white shadow-md" : "bg-gradient-to-r from-gray-100 to-slate-100 text-gray-700 border-2 border-gray-200"}`}>
                    <Mail className="w-4 h-4 inline mr-1" />Email
                  </button>
                  <button onClick={() => setMessageChannel("sms")} className={`flex-1 px-3 py-2.5 rounded-xl text-sm font-bold transition-all ${messageChannel === "sms" ? "bg-gradient-to-r from-emerald-500 to-teal-600 text-white shadow-md" : "bg-gradient-to-r from-gray-100 to-slate-100 text-gray-700 border-2 border-gray-200"}`}>
                    <MessageSquare className="w-4 h-4 inline mr-1" />SMS
                  </button>
                </div>
                <textarea value={newMessage} onChange={(e) => setNewMessage(e.target.value)} rows={4} className="w-full px-4 py-3 bg-gradient-to-r from-gray-50 to-slate-50 border-2 border-gray-200 rounded-xl focus:ring-4 focus:ring-indigo-100 focus:border-indigo-400 font-medium mb-3" placeholder={`Type your ${messageChannel} message...`} />
                <button onClick={handleSendMessage} disabled={!newMessage.trim()} className="w-full px-4 py-3 bg-gradient-to-r from-indigo-500 to-purple-600 text-white rounded-xl font-bold hover:shadow-lg transition-all disabled:opacity-50 flex items-center justify-center gap-2 shadow-md">
                  <Send className="w-4 h-4" />Send {messageChannel === "email" ? "Email" : "SMS"}
                </button>
              </div>

              {candidate.profile_url && (
                <a href={candidate.profile_url} target="_blank" rel="noopener noreferrer" className="w-full px-4 py-3 bg-gradient-to-r from-purple-500 to-violet-600 text-white rounded-xl font-bold hover:shadow-lg transition-all flex items-center justify-center gap-2 shadow-md">View Source Profile</a>
              )}
            </div>

            {/* Next Action */}
            <div className="bg-white rounded-2xl shadow-xl border-2 border-rose-200 p-6">
              <div className="flex items-center justify-between mb-4">
                <h2 className="text-lg font-bold text-gray-900 flex items-center gap-2">
                  <div className="w-8 h-8 bg-gradient-to-br from-rose-500 to-pink-600 rounded-lg flex items-center justify-center text-white shadow-md"><CheckCircle className="w-4 h-4" /></div>
                  Next Action
                </h2>
                {!editingAction ? (
                  <button onClick={() => setEditingAction(true)} className="p-2 bg-gradient-to-r from-rose-500 to-pink-600 text-white rounded-lg hover:shadow-lg transition-all shadow-md"><Edit className="w-4 h-4" /></button>
                ) : (
                  <div className="flex gap-2">
                    <button onClick={handleSaveNextAction} className="p-2 bg-gradient-to-r from-emerald-500 to-teal-600 text-white rounded-lg hover:shadow-lg transition-all shadow-md"><CheckCircle className="w-4 h-4" /></button>
                    <button onClick={() => { setEditingAction(false); setNextAction(candidate.next_action || ""); }} className="p-2 bg-gradient-to-r from-gray-400 to-slate-500 text-white rounded-lg hover:shadow-lg transition-all shadow-md"><X className="w-4 h-4" /></button>
                  </div>
                )}
              </div>
              {editingAction ? (
                <textarea value={nextAction} onChange={(e) => setNextAction(e.target.value)} rows={3} className="w-full px-4 py-3 bg-gradient-to-r from-gray-50 to-slate-50 border-2 border-gray-200 rounded-xl focus:ring-4 focus:ring-rose-100 focus:border-rose-400 font-medium" placeholder="What's next for this candidate?" />
              ) : (
                <p className="text-gray-700 text-sm p-3 bg-gradient-to-r from-rose-50 to-pink-50 rounded-xl border-2 border-rose-100">{candidate.next_action || "No action set"}</p>
              )}
            </div>

            {/* Key Dates */}
            <div className="bg-white rounded-2xl shadow-xl border-2 border-cyan-200 p-6">
              <h2 className="text-lg font-bold text-gray-900 mb-4 flex items-center gap-2">
                <div className="w-8 h-8 bg-gradient-to-br from-cyan-500 to-sky-600 rounded-lg flex items-center justify-center text-white shadow-md"><Calendar className="w-4 h-4" /></div>
                Key Dates
              </h2>
              <div className="space-y-3">
                <div className="p-3 bg-gradient-to-r from-cyan-50 to-sky-50 rounded-xl border-2 border-cyan-100">
                  <p className="text-xs text-gray-500 font-semibold">Added</p>
                  <p className="text-gray-900 font-bold">{new Date(candidate.created_at).toLocaleDateString()}</p>
                </div>
                {candidate.last_contacted_at && (
                  <div className="p-3 bg-gradient-to-r from-cyan-50 to-sky-50 rounded-xl border-2 border-cyan-100">
                    <p className="text-xs text-gray-500 font-semibold">Last Contacted</p>
                    <p className="text-gray-900 font-bold">{new Date(candidate.last_contacted_at).toLocaleDateString()}</p>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
