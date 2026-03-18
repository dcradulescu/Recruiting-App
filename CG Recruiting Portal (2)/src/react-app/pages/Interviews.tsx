import { useState, useEffect } from "react";
import { Link } from "react-router";
import { ArrowLeft, Plus, Calendar, Phone, Video, MapPin, Clock, User, CheckCircle, XCircle, AlertCircle, X, Search } from "lucide-react";

interface Interview {
  id: number;
  applicationId: number;
  candidateName: string;
  candidateEmail: string;
  candidatePhone: string;
  interviewType: string;
  scheduledAt: string;
  duration: number;
  interviewerName: string;
  location: string;
  meetingLink: string;
  status: string;
  notes: string;
}

interface Candidate {
  id: number;
  candidate_id: string;
  full_name: string;
  first_name: string;
  last_name: string;
  email: string;
  phone_mobile: string;
  ats_status: string;
}

export default function Interviews() {
  const [interviews, setInterviews] = useState<Interview[]>([]);
  const [filter, setFilter] = useState<string>("scheduled");
  const [loading, setLoading] = useState(true);
  const [showScheduleModal, setShowScheduleModal] = useState(false);
  const [candidates, setCandidates] = useState<Candidate[]>([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [formData, setFormData] = useState({
    candidateId: 0,
    interviewType: 'phone',
    scheduledDate: '',
    scheduledTime: '',
    duration: 30,
    interviewerName: '',
    location: '',
    meetingLink: '',
    notes: ''
  });

  useEffect(() => {
    loadInterviews();
  }, [filter]);

  useEffect(() => {
    if (showScheduleModal) {
      loadCandidates();
    }
  }, [showScheduleModal]);

  const loadInterviews = async () => {
    try {
      const url = filter === "all" ? "/api/interviews" : `/api/interviews?status=${filter}`;
      const response = await fetch(url);
      const data = await response.json();
      setInterviews(data.interviews || []);
    } catch (error) {
      console.error("Error loading interviews:", error);
    } finally {
      setLoading(false);
    }
  };

  const loadCandidates = async () => {
    try {
      const response = await fetch('/api/candidates?status=screening,phone_interview,in_person_interview');
      const data = await response.json();
      setCandidates(data.candidates || []);
    } catch (error) {
      console.error("Error loading candidates:", error);
    }
  };

  const handleScheduleInterview = async (e: React.FormEvent) => {
    e.preventDefault();
    
    const scheduledAt = `${formData.scheduledDate}T${formData.scheduledTime}:00`;
    
    try {
      const response = await fetch('/api/interviews', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          candidateId: formData.candidateId,
          interviewType: formData.interviewType,
          scheduledAt,
          duration: formData.duration,
          interviewerName: formData.interviewerName,
          location: formData.location,
          meetingLink: formData.meetingLink,
          notes: formData.notes
        })
      });

      if (response.ok) {
        const data = await response.json();
        setShowScheduleModal(false);
        setFormData({
          candidateId: 0,
          interviewType: 'phone',
          scheduledDate: '',
          scheduledTime: '',
          duration: 30,
          interviewerName: '',
          location: '',
          meetingLink: '',
          notes: ''
        });
        await loadInterviews();
        
        if (formData.interviewType === 'phone') {
          window.location.href = `/admin/interviews/phone/${formData.candidateId}/${data.interviewId}`;
        }
      }
    } catch (error) {
      console.error("Error scheduling interview:", error);
    }
  };

  const handleUpdateStatus = async (interviewId: number, status: string) => {
    try {
      await fetch(`/api/interviews/${interviewId}/status`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status })
      });
      await loadInterviews();
    } catch (error) {
      console.error("Error updating status:", error);
    }
  };

  const getFilteredCandidates = () => {
    if (!searchTerm) return candidates;
    const term = searchTerm.toLowerCase();
    return candidates.filter(c => 
      c.full_name?.toLowerCase().includes(term) ||
      c.first_name?.toLowerCase().includes(term) ||
      c.last_name?.toLowerCase().includes(term) ||
      c.email?.toLowerCase().includes(term)
    );
  };

  const getTypeIcon = (type: string) => {
    switch (type) {
      case 'phone': return <Phone className="w-4 h-4" />;
      case 'video': return <Video className="w-4 h-4" />;
      case 'in_person': return <MapPin className="w-4 h-4" />;
      default: return <Calendar className="w-4 h-4" />;
    }
  };

  const getStatusStyle = (status: string) => {
    switch (status) {
      case 'scheduled': return { bg: 'from-blue-100 to-indigo-100', text: 'text-blue-700', border: 'border-blue-300' };
      case 'completed': return { bg: 'from-emerald-100 to-green-100', text: 'text-emerald-700', border: 'border-emerald-300' };
      case 'cancelled': return { bg: 'from-red-100 to-rose-100', text: 'text-red-700', border: 'border-red-300' };
      case 'no_show': return { bg: 'from-amber-100 to-orange-100', text: 'text-amber-700', border: 'border-amber-300' };
      default: return { bg: 'from-gray-100 to-slate-100', text: 'text-gray-700', border: 'border-gray-300' };
    }
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'completed': return <CheckCircle className="w-4 h-4" />;
      case 'cancelled': return <XCircle className="w-4 h-4" />;
      case 'no_show': return <AlertCircle className="w-4 h-4" />;
      default: return <Clock className="w-4 h-4" />;
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-rose-50 via-pink-50 to-purple-50 flex items-center justify-center">
        <div className="text-center">
          <div className="w-16 h-16 border-4 border-pink-500 border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
          <p className="text-gray-600 font-semibold">Loading interviews...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-rose-50 via-pink-50 to-purple-50">
      {/* Header */}
      <header className="bg-white/90 backdrop-blur-sm shadow-lg border-b-2 border-pink-200 sticky top-0 z-10">
        <div className="max-w-7xl mx-auto px-6 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-4">
              <Link 
                to="/admin" 
                className="w-12 h-12 rounded-xl bg-gradient-to-br from-pink-100 to-rose-100 hover:from-pink-200 hover:to-rose-200 flex items-center justify-center transition-all border-2 border-pink-300 shadow-md hover:scale-105"
              >
                <ArrowLeft className="w-5 h-5 text-pink-600" />
              </Link>
              <div>
                <h1 className="text-2xl font-bold text-gray-900">Interviews</h1>
                <p className="text-sm text-pink-600 font-semibold">{interviews.length} total interviews</p>
              </div>
            </div>
            <button 
              onClick={() => setShowScheduleModal(true)}
              className="px-5 py-2.5 bg-gradient-to-r from-pink-500 to-rose-600 text-white rounded-xl font-bold hover:shadow-xl hover:scale-105 transition-all flex items-center gap-2 shadow-lg"
            >
              <Plus className="w-5 h-5" />
              Schedule Interview
            </button>
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-6 py-8">
        {/* Filters */}
        <div className="bg-white rounded-2xl p-4 shadow-xl border-2 border-pink-200 mb-6">
          <div className="flex gap-2 overflow-x-auto">
            {['scheduled', 'completed', 'cancelled', 'no_show', 'all'].map((status) => (
              <button
                key={status}
                onClick={() => setFilter(status)}
                className={`px-5 py-2.5 rounded-xl font-bold text-sm whitespace-nowrap transition-all ${
                  filter === status
                    ? 'bg-gradient-to-r from-pink-500 to-rose-600 text-white shadow-lg'
                    : 'bg-gradient-to-r from-gray-100 to-slate-100 text-gray-600 hover:from-pink-100 hover:to-rose-100 border-2 border-gray-200'
                }`}
              >
                {status.replace('_', ' ').charAt(0).toUpperCase() + status.slice(1).replace('_', ' ')}
              </button>
            ))}
          </div>
        </div>

        {/* Interviews Grid */}
        {interviews.length === 0 ? (
          <div className="bg-white rounded-2xl p-12 text-center shadow-xl border-2 border-pink-200">
            <div className="w-20 h-20 bg-gradient-to-br from-pink-100 to-rose-100 rounded-2xl flex items-center justify-center mx-auto mb-4 shadow-lg">
              <Calendar className="w-10 h-10 text-pink-500" />
            </div>
            <h2 className="text-xl font-bold text-gray-900 mb-2">No {filter} interviews</h2>
            <p className="text-gray-600 font-medium">Schedule interviews to see them here</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {interviews.map((interview) => {
              const statusStyle = getStatusStyle(interview.status);
              return (
                <div
                  key={interview.id}
                  className="bg-white rounded-2xl p-6 shadow-lg border-2 border-pink-200 hover:border-pink-400 hover:shadow-2xl transition-all"
                >
                  <div className="flex items-start justify-between mb-4">
                    <div className="flex items-center gap-3">
                      <div className="w-14 h-14 bg-gradient-to-br from-purple-500 to-pink-600 rounded-xl flex items-center justify-center text-white font-bold shadow-lg text-lg">
                        {interview.candidateName.split(' ').map(n => n[0]).join('')}
                      </div>
                      <div>
                        <h3 className="font-bold text-gray-900">{interview.candidateName}</h3>
                        <p className="text-xs text-gray-500 font-medium">{interview.candidateEmail}</p>
                      </div>
                    </div>
                    <span className={`px-3 py-1.5 rounded-xl text-xs font-bold flex items-center gap-1 bg-gradient-to-r ${statusStyle.bg} ${statusStyle.text} border ${statusStyle.border}`}>
                      {getStatusIcon(interview.status)}
                      {interview.status.replace('_', ' ')}
                    </span>
                  </div>

                  <div className="space-y-3 mb-4">
                    <div className="flex items-center gap-2 text-sm text-gray-700">
                      {getTypeIcon(interview.interviewType)}
                      <span className="font-bold capitalize">{interview.interviewType.replace('_', ' ')} Interview</span>
                    </div>
                    
                    <div className="flex items-center gap-2 text-sm text-gray-700">
                      <Calendar className="w-4 h-4 text-pink-500" />
                      <span className="font-medium">
                        {new Date(interview.scheduledAt).toLocaleDateString()} at {new Date(interview.scheduledAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                      </span>
                    </div>

                    <div className="flex items-center gap-2 text-sm text-gray-700">
                      <Clock className="w-4 h-4 text-pink-500" />
                      <span className="font-medium">{interview.duration} minutes</span>
                    </div>

                    {interview.interviewerName && (
                      <div className="flex items-center gap-2 text-sm text-gray-700">
                        <User className="w-4 h-4 text-pink-500" />
                        <span className="font-medium">{interview.interviewerName}</span>
                      </div>
                    )}

                    {interview.location && interview.interviewType === 'in_person' && (
                      <div className="flex items-center gap-2 text-sm text-gray-700">
                        <MapPin className="w-4 h-4 text-pink-500" />
                        <span className="font-medium">{interview.location}</span>
                      </div>
                    )}

                    {interview.meetingLink && interview.interviewType === 'video' && (
                      <a 
                        href={interview.meetingLink}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="flex items-center gap-2 text-sm text-pink-600 hover:text-pink-700 font-bold"
                      >
                        <Video className="w-4 h-4" />
                        Join Meeting
                      </a>
                    )}
                  </div>

                  {interview.notes && (
                    <div className="mt-4 p-3 bg-gradient-to-r from-pink-50 to-rose-50 rounded-xl border border-pink-200">
                      <p className="text-xs font-medium text-gray-700">{interview.notes}</p>
                    </div>
                  )}

                  <div className="mt-4 pt-4 border-t-2 border-pink-100 flex gap-2">
                    {interview.status === 'scheduled' && (
                      <>
                        <button 
                          onClick={() => handleUpdateStatus(interview.id, 'completed')}
                          className="flex-1 px-4 py-2.5 bg-gradient-to-r from-emerald-100 to-green-100 hover:from-emerald-200 hover:to-green-200 text-emerald-700 font-bold rounded-xl transition-colors text-sm border-2 border-emerald-300"
                        >
                          Complete
                        </button>
                        <button 
                          onClick={() => handleUpdateStatus(interview.id, 'no_show')}
                          className="flex-1 px-4 py-2.5 bg-gradient-to-r from-amber-100 to-orange-100 hover:from-amber-200 hover:to-orange-200 text-amber-700 font-bold rounded-xl transition-colors text-sm border-2 border-amber-300"
                        >
                          No Show
                        </button>
                        <button 
                          onClick={() => handleUpdateStatus(interview.id, 'cancelled')}
                          className="flex-1 px-4 py-2.5 bg-gradient-to-r from-red-100 to-rose-100 hover:from-red-200 hover:to-rose-200 text-red-700 font-bold rounded-xl transition-colors text-sm border-2 border-red-300"
                        >
                          Cancel
                        </button>
                      </>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </main>

      {/* Schedule Interview Modal */}
      {showScheduleModal && (
        <div 
          className="fixed inset-0 bg-black/40 backdrop-blur-sm flex items-center justify-center p-6 z-50"
          onClick={() => setShowScheduleModal(false)}
        >
          <div 
            className="bg-white border-2 border-pink-200 rounded-2xl p-6 max-w-2xl w-full max-h-[90vh] overflow-y-auto shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-2xl font-bold text-gray-900">Schedule Interview</h2>
              <button
                onClick={() => setShowScheduleModal(false)}
                className="w-10 h-10 bg-gradient-to-r from-gray-100 to-slate-100 hover:from-pink-100 hover:to-rose-100 rounded-xl flex items-center justify-center transition-colors border-2 border-gray-200"
              >
                <X className="w-5 h-5 text-gray-600" />
              </button>
            </div>

            <form onSubmit={handleScheduleInterview} className="space-y-4">
              {/* Candidate Selection */}
              <div>
                <label className="block text-sm font-bold text-gray-700 mb-2">Candidate</label>
                <div className="relative mb-2">
                  <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-pink-500" />
                  <input
                    type="text"
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    placeholder="Search candidates..."
                    className="w-full pl-10 pr-4 py-3 bg-gradient-to-r from-pink-50 to-rose-50 border-2 border-pink-200 rounded-xl text-gray-900 placeholder-gray-400 focus:outline-none focus:ring-4 focus:ring-pink-100 focus:border-pink-400 font-medium"
                  />
                </div>
                <select
                  value={formData.candidateId}
                  onChange={(e) => setFormData({ ...formData, candidateId: parseInt(e.target.value) })}
                  required
                  className="w-full bg-white border-2 border-pink-200 rounded-xl px-4 py-3 text-gray-900 focus:outline-none focus:ring-4 focus:ring-pink-100 focus:border-pink-400 font-medium"
                >
                  <option value="">Select a candidate...</option>
                  {getFilteredCandidates().map(c => (
                    <option key={c.id} value={c.id}>
                      {c.full_name || `${c.first_name} ${c.last_name}`} - {c.email}
                    </option>
                  ))}
                </select>
              </div>

              {/* Interview Type */}
              <div>
                <label className="block text-sm font-bold text-gray-700 mb-2">Interview Type</label>
                <select
                  value={formData.interviewType}
                  onChange={(e) => setFormData({ ...formData, interviewType: e.target.value })}
                  className="w-full bg-white border-2 border-pink-200 rounded-xl px-4 py-3 text-gray-900 focus:outline-none focus:ring-4 focus:ring-pink-100 focus:border-pink-400 font-medium"
                >
                  <option value="phone">Phone Interview</option>
                  <option value="video">Video Interview</option>
                  <option value="in_person">In-Person Interview</option>
                </select>
              </div>

              {/* Date and Time */}
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-bold text-gray-700 mb-2">Date</label>
                  <input
                    type="date"
                    value={formData.scheduledDate}
                    onChange={(e) => setFormData({ ...formData, scheduledDate: e.target.value })}
                    required
                    className="w-full bg-white border-2 border-pink-200 rounded-xl px-4 py-3 text-gray-900 focus:outline-none focus:ring-4 focus:ring-pink-100 focus:border-pink-400 font-medium"
                  />
                </div>
                <div>
                  <label className="block text-sm font-bold text-gray-700 mb-2">Time</label>
                  <input
                    type="time"
                    value={formData.scheduledTime}
                    onChange={(e) => setFormData({ ...formData, scheduledTime: e.target.value })}
                    required
                    className="w-full bg-white border-2 border-pink-200 rounded-xl px-4 py-3 text-gray-900 focus:outline-none focus:ring-4 focus:ring-pink-100 focus:border-pink-400 font-medium"
                  />
                </div>
              </div>

              {/* Duration */}
              <div>
                <label className="block text-sm font-bold text-gray-700 mb-2">Duration (minutes)</label>
                <select
                  value={formData.duration}
                  onChange={(e) => setFormData({ ...formData, duration: parseInt(e.target.value) })}
                  className="w-full bg-white border-2 border-pink-200 rounded-xl px-4 py-3 text-gray-900 focus:outline-none focus:ring-4 focus:ring-pink-100 focus:border-pink-400 font-medium"
                >
                  <option value="15">15 minutes</option>
                  <option value="30">30 minutes</option>
                  <option value="45">45 minutes</option>
                  <option value="60">1 hour</option>
                  <option value="90">1.5 hours</option>
                </select>
              </div>

              {/* Interviewer */}
              <div>
                <label className="block text-sm font-bold text-gray-700 mb-2">Interviewer Name</label>
                <input
                  type="text"
                  value={formData.interviewerName}
                  onChange={(e) => setFormData({ ...formData, interviewerName: e.target.value })}
                  placeholder="Enter interviewer name"
                  className="w-full bg-white border-2 border-pink-200 rounded-xl px-4 py-3 text-gray-900 placeholder-gray-400 focus:outline-none focus:ring-4 focus:ring-pink-100 focus:border-pink-400 font-medium"
                />
              </div>

              {/* Location (for in-person) */}
              {formData.interviewType === 'in_person' && (
                <div>
                  <label className="block text-sm font-bold text-gray-700 mb-2">Location</label>
                  <input
                    type="text"
                    value={formData.location}
                    onChange={(e) => setFormData({ ...formData, location: e.target.value })}
                    placeholder="Office address or location"
                    className="w-full bg-white border-2 border-pink-200 rounded-xl px-4 py-3 text-gray-900 placeholder-gray-400 focus:outline-none focus:ring-4 focus:ring-pink-100 focus:border-pink-400 font-medium"
                  />
                </div>
              )}

              {/* Meeting Link (for video) */}
              {formData.interviewType === 'video' && (
                <div>
                  <label className="block text-sm font-bold text-gray-700 mb-2">Meeting Link</label>
                  <input
                    type="url"
                    value={formData.meetingLink}
                    onChange={(e) => setFormData({ ...formData, meetingLink: e.target.value })}
                    placeholder="Zoom/Teams/Meet link"
                    className="w-full bg-white border-2 border-pink-200 rounded-xl px-4 py-3 text-gray-900 placeholder-gray-400 focus:outline-none focus:ring-4 focus:ring-pink-100 focus:border-pink-400 font-medium"
                  />
                </div>
              )}

              {/* Notes */}
              <div>
                <label className="block text-sm font-bold text-gray-700 mb-2">Notes</label>
                <textarea
                  value={formData.notes}
                  onChange={(e) => setFormData({ ...formData, notes: e.target.value })}
                  placeholder="Any additional notes or instructions"
                  rows={3}
                  className="w-full bg-gradient-to-r from-pink-50 to-rose-50 border-2 border-pink-200 rounded-xl px-4 py-3 text-gray-900 placeholder-gray-400 focus:outline-none focus:ring-4 focus:ring-pink-100 focus:border-pink-400 resize-none font-medium"
                />
              </div>

              <div className="flex gap-3 pt-4">
                <button
                  type="submit"
                  className="flex-1 px-6 py-3 bg-gradient-to-r from-pink-500 to-rose-600 hover:from-pink-600 hover:to-rose-700 text-white rounded-xl font-bold transition-all shadow-lg hover:shadow-xl"
                >
                  Schedule Interview
                </button>
                <button
                  type="button"
                  onClick={() => setShowScheduleModal(false)}
                  className="px-6 py-3 bg-gradient-to-r from-gray-100 to-slate-100 hover:from-gray-200 hover:to-slate-200 text-gray-700 rounded-xl font-bold transition-all border-2 border-gray-200"
                >
                  Cancel
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
