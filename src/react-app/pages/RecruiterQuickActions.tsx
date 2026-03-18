import { useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowLeft, Zap, Phone, Mail, Calendar, FileText,
  CheckCircle, Clock, MessageSquare, Send, Search
} from 'lucide-react';

interface QuickAction {
  id: string;
  label: string;
  icon: React.ReactNode;
  color: { bg: string; icon: string; border: string };
  description: string;
}

const quickActions: QuickAction[] = [
  { id: 'call', label: 'Log Call', icon: <Phone className="w-5 h-5" />, color: { bg: 'from-emerald-50 to-teal-50', icon: 'from-emerald-500 to-teal-600', border: 'border-emerald-200' }, description: 'Record a phone call with a candidate' },
  { id: 'email', label: 'Send Email', icon: <Mail className="w-5 h-5" />, color: { bg: 'from-blue-50 to-indigo-50', icon: 'from-blue-500 to-indigo-600', border: 'border-blue-200' }, description: 'Send a quick email to a candidate' },
  { id: 'sms', label: 'Send SMS', icon: <MessageSquare className="w-5 h-5" />, color: { bg: 'from-purple-50 to-violet-50', icon: 'from-purple-500 to-violet-600', border: 'border-purple-200' }, description: 'Send a text message to a candidate' },
  { id: 'schedule', label: 'Schedule Interview', icon: <Calendar className="w-5 h-5" />, color: { bg: 'from-amber-50 to-orange-50', icon: 'from-amber-500 to-orange-600', border: 'border-amber-200' }, description: 'Set up an interview appointment' },
  { id: 'note', label: 'Add Note', icon: <FileText className="w-5 h-5" />, color: { bg: 'from-cyan-50 to-sky-50', icon: 'from-cyan-500 to-sky-600', border: 'border-cyan-200' }, description: 'Add a note to a candidate profile' },
  { id: 'status', label: 'Update Status', icon: <CheckCircle className="w-5 h-5" />, color: { bg: 'from-rose-50 to-pink-50', icon: 'from-rose-500 to-pink-600', border: 'border-rose-200' }, description: 'Change candidate pipeline stage' },
];

interface RecentCandidate {
  id: number;
  name: string;
  stage: string;
  lastContact: string;
}

export default function RecruiterQuickActions() {
  const [selectedAction, setSelectedAction] = useState<string | null>(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedCandidate, setSelectedCandidate] = useState<RecentCandidate | null>(null);
  const [actionNote, setActionNote] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [recentCandidates] = useState<RecentCandidate[]>([
    { id: 1, name: 'Maria Garcia', stage: 'Interview', lastContact: '2 hours ago' },
    { id: 2, name: 'John Smith', stage: 'Screening', lastContact: '1 day ago' },
    { id: 3, name: 'Sarah Johnson', stage: 'Applied', lastContact: '2 days ago' },
    { id: 4, name: 'Michael Brown', stage: 'Offer', lastContact: '3 days ago' },
    { id: 5, name: 'Jennifer Davis', stage: 'Background Check', lastContact: '4 days ago' },
  ]);

  const filteredCandidates = recentCandidates.filter(c => 
    c.name.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const handleSubmitAction = async () => {
    if (!selectedAction || !selectedCandidate) return;
    
    setSubmitting(true);
    await new Promise(resolve => setTimeout(resolve, 1000));
    
    alert(`Action "${selectedAction}" logged for ${selectedCandidate.name}`);
    setSelectedAction(null);
    setSelectedCandidate(null);
    setActionNote('');
    setSubmitting(false);
  };

  const getStageStyles = (stage: string) => {
    const styles: Record<string, { bg: string; text: string; border: string }> = {
      'Interview': { bg: 'from-purple-100 to-violet-100', text: 'text-purple-700', border: 'border-purple-300' },
      'Screening': { bg: 'from-blue-100 to-indigo-100', text: 'text-blue-700', border: 'border-blue-300' },
      'Applied': { bg: 'from-cyan-100 to-sky-100', text: 'text-cyan-700', border: 'border-cyan-300' },
      'Offer': { bg: 'from-emerald-100 to-teal-100', text: 'text-emerald-700', border: 'border-emerald-300' },
      'Background Check': { bg: 'from-amber-100 to-orange-100', text: 'text-amber-700', border: 'border-amber-300' },
    };
    return styles[stage] || { bg: 'from-gray-100 to-slate-100', text: 'text-gray-700', border: 'border-gray-300' };
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-amber-50 via-orange-50 to-rose-50">
      {/* Header */}
      <header className="bg-white/90 backdrop-blur-sm shadow-lg border-b-2 border-amber-200 sticky top-0 z-10">
        <div className="max-w-5xl mx-auto px-6 py-4">
          <div className="flex items-center gap-4">
            <Link 
              to="/portal/recruiter" 
              className="w-12 h-12 rounded-xl bg-gradient-to-br from-amber-100 to-orange-100 hover:from-amber-200 hover:to-orange-200 flex items-center justify-center transition-all border-2 border-amber-300 shadow-md hover:scale-105"
            >
              <ArrowLeft className="w-5 h-5 text-amber-600" />
            </Link>
            <div className="w-14 h-14 bg-gradient-to-br from-amber-500 to-orange-600 rounded-xl flex items-center justify-center text-white shadow-lg">
              <Zap className="w-7 h-7" />
            </div>
            <div>
              <h1 className="text-2xl font-bold text-gray-900">Quick Actions</h1>
              <p className="text-sm text-amber-600 font-semibold">Perform common tasks with one click</p>
            </div>
          </div>
        </div>
      </header>

      <main className="max-w-5xl mx-auto px-6 py-8">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Action Selection */}
          <div className="space-y-6">
            <div className="bg-white rounded-2xl shadow-xl border-2 border-amber-200 p-6">
              <h2 className="text-lg font-bold text-gray-900 mb-4 flex items-center gap-3">
                <div className="w-10 h-10 bg-gradient-to-br from-amber-500 to-orange-600 rounded-xl flex items-center justify-center text-white shadow-lg">
                  <Zap className="w-5 h-5" />
                </div>
                Select Action
              </h2>
              <div className="grid grid-cols-2 gap-3">
                {quickActions.map((action) => (
                  <button
                    key={action.id}
                    onClick={() => setSelectedAction(action.id)}
                    className={`p-4 rounded-xl border-2 text-left transition-all hover:scale-[1.02] ${
                      selectedAction === action.id
                        ? `bg-gradient-to-br ${action.color.bg} ${action.color.border} shadow-lg`
                        : 'bg-white border-gray-200 hover:border-amber-300 hover:shadow-md'
                    }`}
                  >
                    <div className="flex items-center gap-3">
                      <div className={`w-10 h-10 bg-gradient-to-br ${action.color.icon} rounded-lg flex items-center justify-center text-white shadow-md`}>
                        {action.icon}
                      </div>
                      <div>
                        <p className="font-bold text-gray-900">{action.label}</p>
                        <p className="text-xs text-gray-500">{action.description}</p>
                      </div>
                    </div>
                  </button>
                ))}
              </div>
            </div>

            {/* Candidate Selection */}
            <div className="bg-white rounded-2xl shadow-xl border-2 border-purple-200 p-6">
              <h2 className="text-lg font-bold text-gray-900 mb-4 flex items-center gap-3">
                <div className="w-10 h-10 bg-gradient-to-br from-purple-500 to-violet-600 rounded-xl flex items-center justify-center text-white shadow-lg">
                  <Search className="w-5 h-5" />
                </div>
                Select Candidate
              </h2>
              <div className="relative mb-4">
                <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
                <input
                  type="text"
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  placeholder="Search candidates..."
                  className="w-full pl-12 pr-4 py-3 bg-gradient-to-r from-purple-50 to-violet-50 border-2 border-purple-200 rounded-xl text-gray-900 placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-purple-500/50 focus:border-purple-300 font-medium"
                />
              </div>
              <div className="space-y-2 max-h-64 overflow-y-auto">
                {filteredCandidates.map((candidate) => {
                  const stageStyles = getStageStyles(candidate.stage);
                  return (
                    <button
                      key={candidate.id}
                      onClick={() => setSelectedCandidate(candidate)}
                      className={`w-full p-4 rounded-xl border-2 text-left transition-all hover:scale-[1.01] ${
                        selectedCandidate?.id === candidate.id
                          ? 'bg-gradient-to-r from-purple-50 to-violet-50 border-purple-300 shadow-lg'
                          : 'bg-white border-gray-200 hover:border-purple-200 hover:shadow-md'
                      }`}
                    >
                      <div className="flex items-center justify-between">
                        <div>
                          <p className="text-gray-900 font-bold">{candidate.name}</p>
                          <span className={`inline-block mt-1 px-3 py-1 text-xs font-bold rounded-lg bg-gradient-to-r ${stageStyles.bg} ${stageStyles.text} border ${stageStyles.border}`}>
                            {candidate.stage}
                          </span>
                        </div>
                        <div className="flex items-center gap-1.5 text-xs text-gray-500 bg-gray-100 px-3 py-1.5 rounded-lg">
                          <Clock className="w-3 h-3" />
                          {candidate.lastContact}
                        </div>
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>
          </div>

          {/* Action Form */}
          <div className="bg-white rounded-2xl shadow-xl border-2 border-emerald-200 p-6">
            <h2 className="text-lg font-bold text-gray-900 mb-4 flex items-center gap-3">
              <div className="w-10 h-10 bg-gradient-to-br from-emerald-500 to-teal-600 rounded-xl flex items-center justify-center text-white shadow-lg">
                <Send className="w-5 h-5" />
              </div>
              Action Details
            </h2>
            
            {selectedAction && selectedCandidate ? (
              <div className="space-y-4">
                <div className="p-4 bg-gradient-to-r from-amber-50 to-orange-50 rounded-xl border-2 border-amber-200">
                  <p className="text-sm text-amber-600 font-semibold mb-1">Selected Action</p>
                  <p className="text-gray-900 font-bold capitalize">{selectedAction.replace('-', ' ')}</p>
                </div>
                
                <div className="p-4 bg-gradient-to-r from-purple-50 to-violet-50 rounded-xl border-2 border-purple-200">
                  <p className="text-sm text-purple-600 font-semibold mb-1">Selected Candidate</p>
                  <p className="text-gray-900 font-bold">{selectedCandidate.name}</p>
                </div>

                <div>
                  <label className="block text-sm text-gray-600 font-semibold mb-2">Notes / Details</label>
                  <textarea
                    value={actionNote}
                    onChange={(e) => setActionNote(e.target.value)}
                    rows={4}
                    placeholder="Add any relevant notes..."
                    className="w-full px-4 py-3 bg-gradient-to-r from-gray-50 to-slate-50 border-2 border-gray-200 rounded-xl text-gray-900 placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-emerald-500/50 focus:border-emerald-300 font-medium"
                  />
                </div>

                <button
                  onClick={handleSubmitAction}
                  disabled={submitting}
                  className="w-full flex items-center justify-center gap-3 px-6 py-4 bg-gradient-to-r from-emerald-500 to-teal-600 text-white font-bold rounded-xl shadow-lg hover:shadow-xl hover:scale-[1.02] transition-all disabled:opacity-50"
                >
                  {submitting ? (
                    <>
                      <div className="animate-spin rounded-full h-5 w-5 border-2 border-white border-t-transparent"></div>
                      Processing...
                    </>
                  ) : (
                    <>
                      <Send className="w-5 h-5" />
                      Submit Action
                    </>
                  )}
                </button>
              </div>
            ) : (
              <div className="text-center py-12">
                <div className="w-20 h-20 bg-gradient-to-br from-emerald-100 to-teal-100 rounded-2xl flex items-center justify-center mx-auto mb-4 shadow-lg">
                  <Zap className="w-10 h-10 text-emerald-500" />
                </div>
                <p className="text-gray-600 font-medium">Select an action and a candidate to continue</p>
              </div>
            )}
          </div>
        </div>
      </main>
    </div>
  );
}
