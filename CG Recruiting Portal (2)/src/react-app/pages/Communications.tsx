import { useState, useEffect } from "react";
import { Link } from "react-router";
import { ArrowLeft, Send, Mail, MessageSquare, Users, Search, X, Plus, Save, Trash2, Eye } from "lucide-react";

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

interface Communication {
  id: number;
  applicationId: number;
  candidateName: string;
  candidateEmail: string;
  channel: string;
  subject: string;
  message: string;
  status: string;
  sentAt: string;
}

interface Template {
  id: number;
  name: string;
  channel: string;
  subject: string;
  content: string;
}

export default function Communications() {
  const [view, setView] = useState<'compose' | 'history' | 'templates'>('compose');
  const [candidates, setCandidates] = useState<Candidate[]>([]);
  const [selectedCandidates, setSelectedCandidates] = useState<number[]>([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [filterStatus, setFilterStatus] = useState<string>('all');
  const [channel, setChannel] = useState<'email' | 'sms' | 'both'>('email');
  const [subject, setSubject] = useState('');
  const [message, setMessage] = useState('');
  const [communications, setCommunications] = useState<Communication[]>([]);
  const [templates, setTemplates] = useState<Template[]>([]);
  const [showTemplateModal, setShowTemplateModal] = useState(false);
  const [templateName, setTemplateName] = useState('');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadCandidates();
    loadCommunications();
    loadTemplates();
  }, []);

  const loadCandidates = async () => {
    try {
      const response = await fetch('/api/candidates');
      const data = await response.json();
      setCandidates(data.candidates || []);
    } catch (error) {
      console.error("Error loading candidates:", error);
    } finally {
      setLoading(false);
    }
  };

  const loadCommunications = async () => {
    try {
      const response = await fetch('/api/communications');
      const data = await response.json();
      setCommunications(data.communications || []);
    } catch (error) {
      console.error("Error loading communications:", error);
    }
  };

  const loadTemplates = async () => {
    try {
      const response = await fetch('/api/communications/templates');
      const data = await response.json();
      setTemplates(data.templates || []);
    } catch (error) {
      console.error("Error loading templates:", error);
    }
  };

  const handleSendMessage = async () => {
    if (selectedCandidates.length === 0 || !message) {
      alert('Please select candidates and enter a message');
      return;
    }

    try {
      const response = await fetch('/api/communications/bulk', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          candidateIds: selectedCandidates,
          channel,
          subject: channel !== 'sms' ? subject : undefined,
          message
        })
      });

      if (response.ok) {
        alert('Messages sent successfully!');
        setSelectedCandidates([]);
        setSubject('');
        setMessage('');
        await loadCommunications();
      }
    } catch (error) {
      console.error("Error sending message:", error);
      alert('Failed to send messages');
    }
  };

  const handleSaveTemplate = async () => {
    if (!templateName || !message) {
      alert('Please enter a template name and content');
      return;
    }

    try {
      const response = await fetch('/api/communications/templates', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: templateName,
          channel,
          subject: channel !== 'sms' ? subject : undefined,
          content: message
        })
      });

      if (response.ok) {
        setShowTemplateModal(false);
        setTemplateName('');
        await loadTemplates();
        alert('Template saved successfully!');
      }
    } catch (error) {
      console.error("Error saving template:", error);
      alert('Failed to save template');
    }
  };

  const handleLoadTemplate = (template: Template) => {
    setChannel(template.channel as 'email' | 'sms' | 'both');
    setSubject(template.subject || '');
    setMessage(template.content);
    setView('compose');
  };

  const handleDeleteTemplate = async (id: number) => {
    if (!confirm('Delete this template?')) return;

    try {
      await fetch(`/api/communications/templates/${id}`, { method: 'DELETE' });
      await loadTemplates();
    } catch (error) {
      console.error("Error deleting template:", error);
    }
  };

  const toggleCandidate = (id: number) => {
    setSelectedCandidates(prev => 
      prev.includes(id) ? prev.filter(cid => cid !== id) : [...prev, id]
    );
  };

  const toggleAllCandidates = () => {
    const filtered = getFilteredCandidates();
    if (selectedCandidates.length === filtered.length) {
      setSelectedCandidates([]);
    } else {
      setSelectedCandidates(filtered.map(c => c.id));
    }
  };

  const getFilteredCandidates = () => {
    let filtered = candidates;

    if (filterStatus !== 'all') {
      filtered = filtered.filter(c => c.ats_status === filterStatus);
    }

    if (searchTerm) {
      const term = searchTerm.toLowerCase();
      filtered = filtered.filter(c =>
        c.full_name?.toLowerCase().includes(term) ||
        c.first_name?.toLowerCase().includes(term) ||
        c.last_name?.toLowerCase().includes(term) ||
        c.email?.toLowerCase().includes(term)
      );
    }

    return filtered;
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-cyan-50 via-blue-50 to-indigo-50 flex items-center justify-center">
        <div className="text-center">
          <div className="w-16 h-16 border-4 border-cyan-500 border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
          <p className="text-gray-600 font-semibold">Loading communications...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-cyan-50 via-blue-50 to-indigo-50">
      {/* Header */}
      <header className="bg-white/90 backdrop-blur-sm shadow-lg border-b-2 border-cyan-200 sticky top-0 z-10">
        <div className="max-w-7xl mx-auto px-6 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-4">
              <Link 
                to="/admin" 
                className="w-12 h-12 rounded-xl bg-gradient-to-br from-cyan-100 to-blue-100 hover:from-cyan-200 hover:to-blue-200 flex items-center justify-center transition-all border-2 border-cyan-300 shadow-md hover:scale-105"
              >
                <ArrowLeft className="w-5 h-5 text-cyan-600" />
              </Link>
              <div>
                <h1 className="text-2xl font-bold text-gray-900">Communications</h1>
                <p className="text-sm text-cyan-600 font-semibold">Send bulk messages to candidates</p>
              </div>
            </div>
            <div className="flex gap-2">
              {[
                { key: 'compose', label: 'Compose', icon: Send, color: 'from-cyan-500 to-blue-600' },
                { key: 'history', label: 'History', icon: Eye, color: 'from-purple-500 to-violet-600' },
                { key: 'templates', label: 'Templates', icon: Save, color: 'from-emerald-500 to-teal-600' },
              ].map(({ key, label, icon: Icon, color }) => (
                <button
                  key={key}
                  onClick={() => setView(key as typeof view)}
                  className={`px-4 py-2.5 rounded-xl font-bold text-sm transition-all flex items-center gap-2 ${
                    view === key
                      ? `bg-gradient-to-r ${color} text-white shadow-lg`
                      : 'bg-white text-gray-700 hover:bg-gray-100 border-2 border-gray-200'
                  }`}
                >
                  <Icon className="w-4 h-4" />
                  {label}
                </button>
              ))}
            </div>
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-6 py-8">
        {/* Compose View */}
        {view === 'compose' && (
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            {/* Recipients */}
            <div className="lg:col-span-1 bg-white rounded-2xl p-6 shadow-xl border-2 border-cyan-200">
              <div className="flex items-center justify-between mb-4">
                <h2 className="text-lg font-bold text-gray-900 flex items-center gap-2">
                  <div className="w-10 h-10 bg-gradient-to-br from-cyan-500 to-blue-600 rounded-xl flex items-center justify-center text-white shadow-lg">
                    <Users className="w-5 h-5" />
                  </div>
                  Recipients ({selectedCandidates.length})
                </h2>
                <button
                  onClick={toggleAllCandidates}
                  className="text-sm text-cyan-600 hover:text-cyan-700 font-bold"
                >
                  {selectedCandidates.length === getFilteredCandidates().length ? 'Deselect All' : 'Select All'}
                </button>
              </div>

              <div className="space-y-3 mb-4">
                <div className="relative">
                  <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                  <input
                    type="text"
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    placeholder="Search candidates..."
                    className="w-full pl-10 pr-4 py-3 bg-gradient-to-r from-gray-50 to-slate-50 border-2 border-gray-200 rounded-xl text-gray-900 placeholder-gray-400 focus:outline-none focus:ring-4 focus:ring-cyan-100 focus:border-cyan-400 font-medium"
                  />
                </div>

                <select
                  value={filterStatus}
                  onChange={(e) => setFilterStatus(e.target.value)}
                  className="w-full bg-gradient-to-r from-gray-50 to-slate-50 border-2 border-gray-200 rounded-xl px-4 py-3 text-gray-900 focus:outline-none focus:ring-4 focus:ring-cyan-100 focus:border-cyan-400 font-medium"
                >
                  <option value="all">All Statuses</option>
                  <option value="new">New</option>
                  <option value="screening">Screening</option>
                  <option value="phone_interview">Phone Interview</option>
                  <option value="in_person_interview">In-Person Interview</option>
                  <option value="background_check">Background Check</option>
                  <option value="offer">Offer</option>
                </select>
              </div>

              <div className="space-y-2 max-h-96 overflow-y-auto">
                {getFilteredCandidates().map(candidate => (
                  <label
                    key={candidate.id}
                    className={`flex items-center gap-3 p-3 rounded-xl cursor-pointer transition-all border-2 ${
                      selectedCandidates.includes(candidate.id)
                        ? 'bg-gradient-to-r from-cyan-50 to-blue-50 border-cyan-300'
                        : 'bg-gradient-to-r from-gray-50 to-slate-50 border-gray-200 hover:border-cyan-300'
                    }`}
                  >
                    <input
                      type="checkbox"
                      checked={selectedCandidates.includes(candidate.id)}
                      onChange={() => toggleCandidate(candidate.id)}
                      className="w-5 h-5 rounded border-gray-300 text-cyan-600 focus:ring-2 focus:ring-cyan-500"
                    />
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-bold text-gray-900 truncate">
                        {candidate.full_name || `${candidate.first_name} ${candidate.last_name}`}
                      </p>
                      <p className="text-xs text-gray-500 truncate font-medium">{candidate.email}</p>
                    </div>
                  </label>
                ))}
              </div>
            </div>

            {/* Message Composer */}
            <div className="lg:col-span-2 bg-white rounded-2xl p-6 shadow-xl border-2 border-cyan-200">
              <h2 className="text-lg font-bold text-gray-900 mb-4 flex items-center gap-2">
                <div className="w-10 h-10 bg-gradient-to-br from-blue-500 to-indigo-600 rounded-xl flex items-center justify-center text-white shadow-lg">
                  <Send className="w-5 h-5" />
                </div>
                Compose Message
              </h2>

              <div className="space-y-4">
                {/* Channel Selection */}
                <div>
                  <label className="block text-sm font-bold text-gray-700 mb-2">Channel</label>
                  <div className="flex gap-2">
                    {([
                      { key: 'email', label: 'Email', icon: Mail, color: 'from-blue-500 to-indigo-600' },
                      { key: 'sms', label: 'SMS', icon: MessageSquare, color: 'from-emerald-500 to-teal-600' },
                      { key: 'both', label: 'Both', icon: Send, color: 'from-purple-500 to-violet-600' },
                    ] as const).map(({ key, label, icon: Icon, color }) => (
                      <button
                        key={key}
                        onClick={() => setChannel(key)}
                        className={`flex-1 px-4 py-3 rounded-xl font-bold text-sm transition-all flex items-center justify-center gap-2 ${
                          channel === key
                            ? `bg-gradient-to-r ${color} text-white shadow-lg`
                            : 'bg-gradient-to-r from-gray-100 to-slate-100 text-gray-700 hover:from-gray-200 hover:to-slate-200 border-2 border-gray-200'
                        }`}
                      >
                        <Icon className="w-4 h-4" />
                        {label}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Subject (for email) */}
                {(channel === 'email' || channel === 'both') && (
                  <div>
                    <label className="block text-sm font-bold text-gray-700 mb-2">Subject</label>
                    <input
                      type="text"
                      value={subject}
                      onChange={(e) => setSubject(e.target.value)}
                      placeholder="Enter email subject..."
                      className="w-full bg-gradient-to-r from-gray-50 to-slate-50 border-2 border-gray-200 rounded-xl px-4 py-3 text-gray-900 placeholder-gray-400 focus:outline-none focus:ring-4 focus:ring-cyan-100 focus:border-cyan-400 font-medium"
                    />
                  </div>
                )}

                {/* Message */}
                <div>
                  <label className="block text-sm font-bold text-gray-700 mb-2">Message</label>
                  <textarea
                    value={message}
                    onChange={(e) => setMessage(e.target.value)}
                    placeholder="Enter your message..."
                    rows={10}
                    className="w-full bg-gradient-to-r from-gray-50 to-slate-50 border-2 border-gray-200 rounded-xl px-4 py-3 text-gray-900 placeholder-gray-400 focus:outline-none focus:ring-4 focus:ring-cyan-100 focus:border-cyan-400 resize-none font-medium"
                  />
                  <p className="text-xs text-gray-500 mt-2 font-medium">
                    {message.length} characters {channel === 'sms' && `(~${Math.ceil(message.length / 160)} SMS segments)`}
                  </p>
                </div>

                {/* Actions */}
                <div className="flex gap-3 pt-4">
                  <button
                    onClick={handleSendMessage}
                    disabled={selectedCandidates.length === 0 || !message}
                    className="flex-1 px-6 py-3 bg-gradient-to-r from-cyan-500 to-blue-600 hover:from-cyan-600 hover:to-blue-700 disabled:from-gray-300 disabled:to-gray-400 text-white rounded-xl font-bold transition-all flex items-center justify-center gap-2 shadow-lg hover:shadow-xl disabled:shadow-none"
                  >
                    <Send className="w-5 h-5" />
                    Send to {selectedCandidates.length} {selectedCandidates.length === 1 ? 'Candidate' : 'Candidates'}
                  </button>
                  <button
                    onClick={() => setShowTemplateModal(true)}
                    className="px-6 py-3 bg-gradient-to-r from-emerald-500 to-teal-600 hover:from-emerald-600 hover:to-teal-700 text-white rounded-xl font-bold transition-all flex items-center gap-2 shadow-lg hover:shadow-xl"
                  >
                    <Save className="w-5 h-5" />
                    Save Template
                  </button>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* History View */}
        {view === 'history' && (
          <div className="bg-white rounded-2xl p-6 shadow-xl border-2 border-purple-200">
            <h2 className="text-lg font-bold text-gray-900 mb-4 flex items-center gap-2">
              <div className="w-10 h-10 bg-gradient-to-br from-purple-500 to-violet-600 rounded-xl flex items-center justify-center text-white shadow-lg">
                <Eye className="w-5 h-5" />
              </div>
              Communication History
            </h2>
            <div className="space-y-3">
              {communications.length === 0 ? (
                <div className="text-center py-12">
                  <div className="w-20 h-20 bg-gradient-to-br from-purple-100 to-violet-100 rounded-2xl flex items-center justify-center mx-auto mb-4 shadow-lg">
                    <MessageSquare className="w-10 h-10 text-purple-500" />
                  </div>
                  <p className="text-gray-600 font-medium">No messages sent yet</p>
                </div>
              ) : (
                communications.map((comm, index) => {
                  const colors = [
                    { bg: 'from-blue-50 to-indigo-50', border: 'border-blue-200' },
                    { bg: 'from-purple-50 to-violet-50', border: 'border-purple-200' },
                    { bg: 'from-emerald-50 to-teal-50', border: 'border-emerald-200' },
                    { bg: 'from-amber-50 to-orange-50', border: 'border-amber-200' },
                  ];
                  const color = colors[index % colors.length];
                  
                  return (
                    <div key={comm.id} className={`bg-gradient-to-r ${color.bg} rounded-xl p-4 border-2 ${color.border}`}>
                      <div className="flex items-start justify-between mb-2">
                        <div>
                          <h3 className="font-bold text-gray-900">{comm.candidateName}</h3>
                          <p className="text-xs text-gray-500 font-medium">{comm.candidateEmail}</p>
                        </div>
                        <div className="flex items-center gap-2">
                          <span className={`px-3 py-1.5 rounded-xl text-xs font-bold ${
                            comm.channel === 'email' 
                              ? 'bg-gradient-to-r from-blue-500 to-indigo-600 text-white' 
                              : 'bg-gradient-to-r from-emerald-500 to-teal-600 text-white'
                          }`}>
                            {comm.channel === 'email' ? <Mail className="w-3 h-3 inline mr-1" /> : <MessageSquare className="w-3 h-3 inline mr-1" />}
                            {comm.channel.toUpperCase()}
                          </span>
                          <span className="text-xs text-gray-500 font-medium bg-white/60 px-2 py-1 rounded-lg">
                            {new Date(comm.sentAt).toLocaleDateString()}
                          </span>
                        </div>
                      </div>
                      {comm.subject && <p className="text-sm font-bold text-gray-700 mb-1">{comm.subject}</p>}
                      <p className="text-sm text-gray-600">{comm.message}</p>
                    </div>
                  );
                })
              )}
            </div>
          </div>
        )}

        {/* Templates View */}
        {view === 'templates' && (
          <div className="bg-white rounded-2xl p-6 shadow-xl border-2 border-emerald-200">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-lg font-bold text-gray-900 flex items-center gap-2">
                <div className="w-10 h-10 bg-gradient-to-br from-emerald-500 to-teal-600 rounded-xl flex items-center justify-center text-white shadow-lg">
                  <Save className="w-5 h-5" />
                </div>
                Message Templates
              </h2>
              <button
                onClick={() => setShowTemplateModal(true)}
                className="px-4 py-2.5 bg-gradient-to-r from-emerald-500 to-teal-600 hover:from-emerald-600 hover:to-teal-700 text-white rounded-xl font-bold text-sm flex items-center gap-2 shadow-lg hover:shadow-xl transition-all"
              >
                <Plus className="w-4 h-4" />
                New Template
              </button>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {templates.length === 0 ? (
                <div className="col-span-2 text-center py-12">
                  <div className="w-20 h-20 bg-gradient-to-br from-emerald-100 to-teal-100 rounded-2xl flex items-center justify-center mx-auto mb-4 shadow-lg">
                    <Save className="w-10 h-10 text-emerald-500" />
                  </div>
                  <p className="text-gray-600 font-medium">No templates saved yet</p>
                </div>
              ) : (
                templates.map((template, index) => {
                  const colors = [
                    { bg: 'from-emerald-50 to-teal-50', border: 'border-emerald-200' },
                    { bg: 'from-blue-50 to-indigo-50', border: 'border-blue-200' },
                    { bg: 'from-purple-50 to-violet-50', border: 'border-purple-200' },
                    { bg: 'from-amber-50 to-orange-50', border: 'border-amber-200' },
                  ];
                  const color = colors[index % colors.length];
                  
                  return (
                    <div key={template.id} className={`bg-gradient-to-r ${color.bg} rounded-xl p-4 border-2 ${color.border} hover:shadow-lg transition-all`}>
                      <div className="flex items-start justify-between mb-2">
                        <h3 className="font-bold text-gray-900">{template.name}</h3>
                        <div className="flex gap-2">
                          <button
                            onClick={() => handleLoadTemplate(template)}
                            className="px-3 py-1.5 bg-gradient-to-r from-cyan-500 to-blue-600 text-white text-xs font-bold rounded-lg hover:shadow-md transition-all"
                          >
                            Use
                          </button>
                          <button
                            onClick={() => handleDeleteTemplate(template.id)}
                            className="p-1.5 bg-gradient-to-r from-red-500 to-rose-600 text-white rounded-lg hover:shadow-md transition-all"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      </div>
                      <span className={`inline-block px-3 py-1 rounded-lg text-xs font-bold mb-2 ${
                        template.channel === 'email' 
                          ? 'bg-gradient-to-r from-blue-500 to-indigo-600 text-white' 
                          : 'bg-gradient-to-r from-emerald-500 to-teal-600 text-white'
                      }`}>
                        {template.channel.toUpperCase()}
                      </span>
                      {template.subject && <p className="text-sm font-bold text-gray-700 mb-1">{template.subject}</p>}
                      <p className="text-sm text-gray-600 line-clamp-2">{template.content}</p>
                    </div>
                  );
                })
              )}
            </div>
          </div>
        )}
      </main>

      {/* Save Template Modal */}
      {showTemplateModal && (
        <div 
          className="fixed inset-0 bg-black/40 backdrop-blur-sm flex items-center justify-center p-6 z-50"
          onClick={() => setShowTemplateModal(false)}
        >
          <div 
            className="bg-white border-2 border-emerald-200 rounded-2xl p-6 max-w-md w-full shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-xl font-bold text-gray-900 flex items-center gap-2">
                <div className="w-10 h-10 bg-gradient-to-br from-emerald-500 to-teal-600 rounded-xl flex items-center justify-center text-white shadow-lg">
                  <Save className="w-5 h-5" />
                </div>
                Save Template
              </h2>
              <button
                onClick={() => setShowTemplateModal(false)}
                className="w-10 h-10 bg-gradient-to-br from-gray-100 to-slate-100 hover:from-gray-200 hover:to-slate-200 rounded-xl flex items-center justify-center transition-all border-2 border-gray-200"
              >
                <X className="w-5 h-5 text-gray-600" />
              </button>
            </div>

            <div className="space-y-4">
              <div>
                <label className="block text-sm font-bold text-gray-700 mb-2">Template Name</label>
                <input
                  type="text"
                  value={templateName}
                  onChange={(e) => setTemplateName(e.target.value)}
                  placeholder="e.g., Interview Confirmation"
                  className="w-full bg-gradient-to-r from-gray-50 to-slate-50 border-2 border-gray-200 rounded-xl px-4 py-3 text-gray-900 placeholder-gray-400 focus:outline-none focus:ring-4 focus:ring-emerald-100 focus:border-emerald-400 font-medium"
                />
              </div>

              <div className="flex gap-3">
                <button
                  onClick={handleSaveTemplate}
                  className="flex-1 px-6 py-3 bg-gradient-to-r from-emerald-500 to-teal-600 hover:from-emerald-600 hover:to-teal-700 text-white rounded-xl font-bold transition-all shadow-lg hover:shadow-xl"
                >
                  Save Template
                </button>
                <button
                  onClick={() => setShowTemplateModal(false)}
                  className="px-6 py-3 bg-gradient-to-r from-gray-100 to-slate-100 hover:from-gray-200 hover:to-slate-200 text-gray-700 rounded-xl font-bold transition-all border-2 border-gray-200"
                >
                  Cancel
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
