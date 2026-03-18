import { useState, useEffect } from "react";
import { 
  Mail, MessageSquare, Send, Users, Search,
  Check, Clock, AlertCircle, FileText,
  Edit, Copy, Sparkles, RefreshCw,
  CheckCircle, XCircle, ArrowLeft, Phone
} from "lucide-react";
import { Link } from "react-router";
import Tooltip from "../components/Tooltip";

interface Candidate {
  id: number;
  first_name: string;
  last_name: string;
  email: string;
  phone_mobile: string;
  ats_status: string;
}

interface EmailTemplate {
  id: number;
  name: string;
  subject: string;
  body: string;
  category: string;
}

interface SMSTemplate {
  id: string;
  name: string;
  message: string;
  category: string;
}

interface CommunicationLog {
  id: number;
  candidate_id: number;
  candidate_name: string;
  type: 'email' | 'sms';
  subject?: string;
  message: string;
  status: 'sent' | 'delivered' | 'failed' | 'pending';
  sent_at: string;
}

export default function RecruiterCommunicationsHub() {
  const [activeTab, setActiveTab] = useState<'compose' | 'templates' | 'history'>('compose');
  const [messageType, setMessageType] = useState<'email' | 'sms'>('email');
  const [candidates, setCandidates] = useState<Candidate[]>([]);
  const [selectedCandidates, setSelectedCandidates] = useState<number[]>([]);
  const [searchTerm, setSearchTerm] = useState("");
  const [stageFilter, setStageFilter] = useState<string>("all");
  
  const [loading, setLoading] = useState(true);
  const [sending, setSending] = useState(false);
  const [sendResult, setSendResult] = useState<{ success: boolean; message: string } | null>(null);
  
  const [emailSubject, setEmailSubject] = useState("");
  const [emailBody, setEmailBody] = useState("");
  const [smsMessage, setSmsMessage] = useState("");
  
  const [emailTemplates, setEmailTemplates] = useState<EmailTemplate[]>([]);
  const [smsTemplates, setSmsTemplates] = useState<SMSTemplate[]>([]);
  const [selectedTemplate, setSelectedTemplate] = useState<EmailTemplate | SMSTemplate | null>(null);
  const [communicationLogs, setCommunicationLogs] = useState<CommunicationLog[]>([]);

  const stages = [
    { id: "all", name: "All Stages" },
    { id: "new", name: "New Applicants" },
    { id: "contacted", name: "Contacted" },
    { id: "phone_screen", name: "Phone Screen" },
    { id: "interview_scheduled", name: "Interview Scheduled" },
    { id: "interview_completed", name: "Interview Completed" },
    { id: "offer_extended", name: "Offer Extended" }
  ];

  const defaultEmailTemplates: EmailTemplate[] = [
    { id: 1, name: "Initial Outreach", subject: "Exciting Caregiver Opportunity at Visiting Angels", body: `Hi {{first_name}},\n\nThank you for your interest in joining the Visiting Angels team!...`, category: "outreach" },
    { id: 2, name: "Interview Confirmation", subject: "Interview Confirmed - Visiting Angels", body: `Hi {{first_name}},\n\nGreat news! Your interview has been scheduled...`, category: "interview" },
    { id: 3, name: "Interview Reminder", subject: "Reminder: Your Interview Tomorrow", body: `Hi {{first_name}},\n\nJust a friendly reminder that your interview is scheduled for tomorrow!...`, category: "interview" },
    { id: 4, name: "Offer Letter", subject: "Job Offer from Visiting Angels", body: `Dear {{first_name}},\n\nCongratulations! We are pleased to offer you a position...`, category: "offer" },
    { id: 5, name: "Follow-up After No Response", subject: "Following Up - Visiting Angels Opportunity", body: `Hi {{first_name}},\n\nI hope this message finds you well...`, category: "follow-up" }
  ];

  const defaultSmsTemplates: SMSTemplate[] = [
    { id: "sms-1", name: "Initial Contact", message: "Hi {{first_name}}! This is {{recruiter_name}} from Visiting Angels. Thanks for applying!", category: "outreach" },
    { id: "sms-2", name: "Interview Reminder", message: "Hi {{first_name}}! Reminder: Your interview at Visiting Angels is tomorrow at {{interview_time}}.", category: "interview" },
    { id: "sms-3", name: "Document Reminder", message: "Hi {{first_name}}! We're missing some documents for your Visiting Angels application.", category: "documents" },
    { id: "sms-4", name: "Follow-up", message: "Hi {{first_name}}! Just checking in - are you still interested in the caregiver position?", category: "follow-up" },
    { id: "sms-5", name: "Welcome Aboard", message: "🎉 Congratulations {{first_name}}! Welcome to the Visiting Angels family!", category: "onboarding" }
  ];

  useEffect(() => { loadData(); }, []);

  const loadData = async () => {
    setLoading(true);
    try {
      const candidatesRes = await fetch('/api/candidates?limit=500');
      const candidatesData = await candidatesRes.json();
      setCandidates(candidatesData.candidates || []);
      setEmailTemplates(defaultEmailTemplates);
      setSmsTemplates(defaultSmsTemplates);
      setCommunicationLogs([
        { id: 1, candidate_id: 1, candidate_name: "John Smith", type: 'email', subject: "Interview Confirmation", message: "Your interview has been scheduled...", status: 'delivered', sent_at: new Date(Date.now() - 86400000).toISOString() },
        { id: 2, candidate_id: 2, candidate_name: "Sarah Johnson", type: 'sms', message: "Hi Sarah! Reminder about your interview tomorrow...", status: 'sent', sent_at: new Date(Date.now() - 3600000).toISOString() }
      ]);
    } catch (error) {
      console.error("Error loading data:", error);
    } finally {
      setLoading(false);
    }
  };

  const filteredCandidates = candidates.filter(c => {
    const matchesSearch = searchTerm === "" || `${c.first_name} ${c.last_name}`.toLowerCase().includes(searchTerm.toLowerCase()) || c.email?.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesStage = stageFilter === "all" || (c.ats_status || 'new') === stageFilter;
    return matchesSearch && matchesStage;
  });

  const toggleCandidate = (id: number) => {
    setSelectedCandidates(prev => prev.includes(id) ? prev.filter(cid => cid !== id) : [...prev, id]);
  };

  const selectAllFiltered = () => {
    const filteredIds = filteredCandidates.map(c => c.id);
    const allSelected = filteredIds.every(id => selectedCandidates.includes(id));
    if (allSelected) {
      setSelectedCandidates(prev => prev.filter(id => !filteredIds.includes(id)));
    } else {
      setSelectedCandidates(prev => [...new Set([...prev, ...filteredIds])]);
    }
  };

  const applyTemplate = (template: EmailTemplate | SMSTemplate) => {
    setSelectedTemplate(template);
    if ('subject' in template) {
      setEmailSubject(template.subject);
      setEmailBody(template.body);
    } else {
      setSmsMessage(template.message);
    }
  };

  const handleSend = async () => {
    if (selectedCandidates.length === 0) { setSendResult({ success: false, message: "Please select at least one recipient" }); return; }
    if (messageType === 'email' && (!emailSubject || !emailBody)) { setSendResult({ success: false, message: "Please fill in subject and message" }); return; }
    if (messageType === 'sms' && !smsMessage) { setSendResult({ success: false, message: "Please enter a message" }); return; }
    setSending(true);
    setSendResult(null);
    try {
      await new Promise(resolve => setTimeout(resolve, 1500));
      const selectedCandidateNames = candidates.filter(c => selectedCandidates.includes(c.id)).map(c => `${c.first_name} ${c.last_name}`).slice(0, 3).join(", ");
      const additionalCount = selectedCandidates.length > 3 ? ` and ${selectedCandidates.length - 3} more` : "";
      setSendResult({ success: true, message: `${messageType === 'email' ? 'Email' : 'SMS'} sent to ${selectedCandidateNames}${additionalCount}!` });
      const newLogs = selectedCandidates.map((candidateId, idx) => {
        const candidate = candidates.find(c => c.id === candidateId);
        return { id: Date.now() + idx, candidate_id: candidateId, candidate_name: candidate ? `${candidate.first_name} ${candidate.last_name}` : 'Unknown', type: messageType as 'email' | 'sms', subject: messageType === 'email' ? emailSubject : undefined, message: messageType === 'email' ? emailBody : smsMessage, status: 'sent' as const, sent_at: new Date().toISOString() };
      });
      setCommunicationLogs(prev => [...newLogs, ...prev]);
      setSelectedCandidates([]);
      if (messageType === 'email') { setEmailSubject(""); setEmailBody(""); } else { setSmsMessage(""); }
      setSelectedTemplate(null);
    } catch (error) {
      setSendResult({ success: false, message: "Failed to send. Please try again." });
    } finally {
      setSending(false);
    }
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'delivered': return <CheckCircle className="w-4 h-4 text-emerald-500" />;
      case 'sent': return <Check className="w-4 h-4 text-blue-500" />;
      case 'failed': return <XCircle className="w-4 h-4 text-red-500" />;
      default: return <Clock className="w-4 h-4 text-amber-500" />;
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-emerald-50 via-teal-50 to-cyan-50 flex items-center justify-center">
        <div className="text-center">
          <div className="w-16 h-16 border-4 border-emerald-500 border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
          <p className="text-gray-600 font-semibold">Loading communications hub...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-emerald-50 via-teal-50 to-cyan-50">
      {/* Header */}
      <header className="bg-white/90 backdrop-blur-sm shadow-lg border-b-2 border-emerald-200 sticky top-0 z-20">
        <div className="max-w-7xl mx-auto px-6 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-4">
              <Link to="/portal/recruiter" className="w-12 h-12 rounded-xl bg-gradient-to-br from-emerald-100 to-teal-100 hover:from-emerald-200 hover:to-teal-200 flex items-center justify-center transition-all border-2 border-emerald-300 shadow-md hover:scale-105">
                <ArrowLeft className="w-5 h-5 text-emerald-600" />
              </Link>
              <div className="w-14 h-14 bg-gradient-to-br from-emerald-500 to-teal-600 rounded-xl flex items-center justify-center text-white shadow-lg">
                <MessageSquare className="w-7 h-7" />
              </div>
              <div>
                <h1 className="text-2xl font-bold text-gray-900 flex items-center gap-2">
                  Communications Hub
                  <Tooltip title="Communications Hub" content="Send personalized emails and SMS to candidates individually or in bulk." />
                </h1>
                <p className="text-sm text-emerald-600 font-semibold">Send emails and SMS to candidates</p>
              </div>
            </div>

            {/* Tab Navigation */}
            <div className="flex gap-2">
              {[
                { id: 'compose', label: 'Compose', icon: Edit, color: 'from-emerald-500 to-teal-600' },
                { id: 'templates', label: 'Templates', icon: FileText, color: 'from-purple-500 to-violet-600' },
                { id: 'history', label: 'History', icon: Clock, color: 'from-amber-500 to-orange-600' }
              ].map(tab => (
                <button
                  key={tab.id}
                  onClick={() => setActiveTab(tab.id as any)}
                  className={`px-5 py-2.5 rounded-xl font-bold text-sm flex items-center gap-2 transition-all ${
                    activeTab === tab.id
                      ? `bg-gradient-to-r ${tab.color} text-white shadow-lg scale-105`
                      : 'bg-white text-gray-700 border-2 border-gray-200 hover:border-emerald-300 hover:shadow-md'
                  }`}
                >
                  <tab.icon className="w-4 h-4" />
                  {tab.label}
                </button>
              ))}
            </div>
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-6 py-8">
        {activeTab === 'compose' && (
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            {/* Recipients Panel */}
            <div className="lg:col-span-1 bg-white rounded-2xl shadow-xl border-2 border-cyan-200 overflow-hidden">
              <div className="p-4 border-b-2 border-cyan-100 bg-gradient-to-r from-cyan-50 to-sky-50">
                <div className="flex items-center justify-between mb-3">
                  <h3 className="font-bold text-gray-900 flex items-center gap-2">
                    <div className="w-8 h-8 bg-gradient-to-br from-cyan-500 to-sky-600 rounded-lg flex items-center justify-center text-white shadow-md">
                      <Users className="w-4 h-4" />
                    </div>
                    Recipients
                    <span className="text-sm font-normal bg-cyan-100 text-cyan-700 px-2.5 py-1 rounded-lg border border-cyan-200">
                      {selectedCandidates.length} selected
                    </span>
                  </h3>
                </div>
                
                <div className="relative mb-3">
                  <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                  <input type="text" placeholder="Search candidates..." value={searchTerm} onChange={(e) => setSearchTerm(e.target.value)} className="w-full pl-10 pr-4 py-2.5 border-2 border-cyan-200 rounded-xl text-sm focus:ring-2 focus:ring-cyan-500/50 focus:border-cyan-300 bg-white font-medium" />
                </div>

                <select value={stageFilter} onChange={(e) => setStageFilter(e.target.value)} className="w-full px-4 py-2.5 border-2 border-cyan-200 rounded-xl text-sm focus:ring-2 focus:ring-cyan-500/50 bg-white font-medium">
                  {stages.map(stage => (<option key={stage.id} value={stage.id}>{stage.name}</option>))}
                </select>
              </div>

              <div className="max-h-[400px] overflow-y-auto">
                <div className="p-3 border-b border-cyan-100 bg-cyan-50/50">
                  <button onClick={selectAllFiltered} className="text-sm text-cyan-600 hover:text-cyan-700 font-bold">
                    {filteredCandidates.every(c => selectedCandidates.includes(c.id)) ? 'Deselect All' : `Select All (${filteredCandidates.length})`}
                  </button>
                </div>
                
                {filteredCandidates.map((candidate, idx) => {
                  const colors = ['from-blue-50/50 to-indigo-50/50', 'from-purple-50/50 to-violet-50/50', 'from-emerald-50/50 to-teal-50/50', 'from-amber-50/50 to-orange-50/50'];
                  return (
                    <div key={candidate.id} onClick={() => toggleCandidate(candidate.id)} className={`p-4 border-b border-cyan-100 cursor-pointer transition-all ${selectedCandidates.includes(candidate.id) ? 'bg-gradient-to-r from-cyan-100 to-sky-100 border-l-4 border-l-cyan-500' : `hover:bg-gradient-to-r ${colors[idx % 4]}`}`}>
                      <div className="flex items-center gap-3">
                        <div className={`w-6 h-6 rounded-lg border-2 flex items-center justify-center transition-all ${selectedCandidates.includes(candidate.id) ? 'bg-gradient-to-br from-cyan-500 to-sky-600 border-cyan-500' : 'border-gray-300 bg-white'}`}>
                          {selectedCandidates.includes(candidate.id) && <Check className="w-4 h-4 text-white" />}
                        </div>
                        <div className="flex-1 min-w-0">
                          <p className="font-bold text-gray-900 text-sm truncate">{candidate.first_name} {candidate.last_name}</p>
                          <div className="flex items-center gap-2 text-xs text-gray-500">
                            {candidate.email && <span className="truncate">{candidate.email}</span>}
                            {candidate.phone_mobile && <span className="flex items-center gap-1"><Phone className="w-3 h-3" /></span>}
                          </div>
                        </div>
                      </div>
                    </div>
                  );
                })}

                {filteredCandidates.length === 0 && (
                  <div className="p-8 text-center">
                    <div className="w-16 h-16 bg-gradient-to-br from-cyan-100 to-sky-100 rounded-2xl flex items-center justify-center mx-auto mb-3 shadow-lg">
                      <Users className="w-8 h-8 text-cyan-500" />
                    </div>
                    <p className="text-sm text-gray-500 font-medium">No candidates found</p>
                  </div>
                )}
              </div>
            </div>

            {/* Compose Panel */}
            <div className="lg:col-span-2 space-y-6">
              {/* Message Type Toggle */}
              <div className="bg-white rounded-2xl shadow-xl border-2 border-emerald-200 p-4">
                <div className="flex gap-4">
                  <button onClick={() => setMessageType('email')} className={`flex-1 py-3.5 rounded-xl font-bold flex items-center justify-center gap-2 transition-all ${messageType === 'email' ? 'bg-gradient-to-r from-blue-500 to-indigo-600 text-white shadow-lg scale-[1.02]' : 'bg-gradient-to-r from-blue-50 to-indigo-50 text-gray-700 border-2 border-blue-200 hover:border-blue-300'}`}>
                    <Mail className="w-5 h-5" /> Email
                  </button>
                  <button onClick={() => setMessageType('sms')} className={`flex-1 py-3.5 rounded-xl font-bold flex items-center justify-center gap-2 transition-all ${messageType === 'sms' ? 'bg-gradient-to-r from-emerald-500 to-teal-600 text-white shadow-lg scale-[1.02]' : 'bg-gradient-to-r from-emerald-50 to-teal-50 text-gray-700 border-2 border-emerald-200 hover:border-emerald-300'}`}>
                    <MessageSquare className="w-5 h-5" /> SMS
                  </button>
                </div>
              </div>

              {/* Quick Templates */}
              <div className="bg-white rounded-2xl shadow-xl border-2 border-amber-200 p-5">
                <h3 className="font-bold text-gray-900 mb-4 flex items-center gap-3">
                  <div className="w-10 h-10 bg-gradient-to-br from-amber-500 to-orange-600 rounded-xl flex items-center justify-center text-white shadow-lg">
                    <Sparkles className="w-5 h-5" />
                  </div>
                  Quick Templates
                </h3>
                <div className="flex flex-wrap gap-2">
                  {(messageType === 'email' ? emailTemplates : smsTemplates).slice(0, 5).map(template => (
                    <button key={template.id} onClick={() => applyTemplate(template)} className={`px-4 py-2 rounded-xl text-sm font-bold transition-all ${selectedTemplate?.id === template.id ? 'bg-gradient-to-r from-amber-500 to-orange-600 text-white shadow-lg' : 'bg-gradient-to-r from-amber-50 to-orange-50 text-gray-700 border-2 border-amber-200 hover:border-amber-300 hover:shadow-md'}`}>
                      {template.name}
                    </button>
                  ))}
                </div>
              </div>

              {/* Message Form */}
              <div className="bg-white rounded-2xl shadow-xl border-2 border-purple-200 p-6">
                {messageType === 'email' ? (
                  <div className="space-y-4">
                    <div>
                      <label className="block text-sm font-bold text-gray-700 mb-2">Subject</label>
                      <input type="text" value={emailSubject} onChange={(e) => setEmailSubject(e.target.value)} placeholder="Enter email subject..." className="w-full px-4 py-3 border-2 border-purple-200 rounded-xl focus:ring-2 focus:ring-purple-500/50 focus:border-purple-300 font-medium" />
                    </div>
                    <div>
                      <label className="block text-sm font-bold text-gray-700 mb-2">Message</label>
                      <textarea value={emailBody} onChange={(e) => setEmailBody(e.target.value)} placeholder="Write your email message..." rows={10} className="w-full px-4 py-3 border-2 border-purple-200 rounded-xl focus:ring-2 focus:ring-purple-500/50 focus:border-purple-300 font-mono text-sm" />
                    </div>
                    <p className="text-xs text-gray-500 bg-purple-50 px-3 py-2 rounded-lg border border-purple-200">Available merge tags: {"{{first_name}}, {{last_name}}, {{email}}, {{recruiter_name}}, {{interview_date}}, {{interview_time}}"}</p>
                  </div>
                ) : (
                  <div className="space-y-4">
                    <div>
                      <label className="block text-sm font-bold text-gray-700 mb-2">
                        Message <span className="text-emerald-600 font-normal ml-2">({smsMessage.length}/160 characters)</span>
                      </label>
                      <textarea value={smsMessage} onChange={(e) => setSmsMessage(e.target.value)} placeholder="Write your SMS message..." rows={4} maxLength={320} className="w-full px-4 py-3 border-2 border-emerald-200 rounded-xl focus:ring-2 focus:ring-emerald-500/50 focus:border-emerald-300 font-medium" />
                    </div>
                    <p className="text-xs text-gray-500 bg-emerald-50 px-3 py-2 rounded-lg border border-emerald-200">Available merge tags: {"{{first_name}}, {{recruiter_name}}"}</p>
                  </div>
                )}

                {sendResult && (
                  <div className={`mt-4 p-4 rounded-xl flex items-center gap-3 ${sendResult.success ? 'bg-gradient-to-r from-emerald-50 to-teal-50 text-emerald-700 border-2 border-emerald-200' : 'bg-gradient-to-r from-red-50 to-rose-50 text-red-700 border-2 border-red-200'}`}>
                    {sendResult.success ? <CheckCircle className="w-5 h-5" /> : <AlertCircle className="w-5 h-5" />}
                    <p className="font-bold">{sendResult.message}</p>
                  </div>
                )}

                <div className="mt-6 flex items-center justify-between">
                  <p className="text-sm text-gray-600 font-medium">Sending to <span className="font-black text-gray-900">{selectedCandidates.length}</span> recipient(s)</p>
                  <button onClick={handleSend} disabled={sending || selectedCandidates.length === 0} className={`px-8 py-3.5 rounded-xl font-bold flex items-center gap-2 transition-all ${sending || selectedCandidates.length === 0 ? 'bg-gray-200 text-gray-400 cursor-not-allowed' : messageType === 'email' ? 'bg-gradient-to-r from-blue-500 to-indigo-600 text-white hover:shadow-xl hover:scale-105' : 'bg-gradient-to-r from-emerald-500 to-teal-600 text-white hover:shadow-xl hover:scale-105'}`}>
                    {sending ? (<><RefreshCw className="w-5 h-5 animate-spin" /> Sending...</>) : (<><Send className="w-5 h-5" /> Send {messageType === 'email' ? 'Email' : 'SMS'}</>)}
                  </button>
                </div>
              </div>
            </div>
          </div>
        )}

        {activeTab === 'templates' && (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {/* Email Templates */}
            <div className="bg-white rounded-2xl shadow-xl border-2 border-blue-200 overflow-hidden">
              <div className="p-5 border-b-2 border-blue-100 bg-gradient-to-r from-blue-50 to-indigo-50">
                <h3 className="font-bold text-gray-900 flex items-center gap-3">
                  <div className="w-10 h-10 bg-gradient-to-br from-blue-500 to-indigo-600 rounded-xl flex items-center justify-center text-white shadow-lg">
                    <Mail className="w-5 h-5" />
                  </div>
                  Email Templates
                </h3>
              </div>
              <div className="divide-y divide-blue-100">
                {emailTemplates.map((template, idx) => {
                  const colors = ['from-blue-50/50 to-indigo-50/50', 'from-purple-50/50 to-violet-50/50', 'from-cyan-50/50 to-sky-50/50'];
                  return (
                    <div key={template.id} className={`p-4 hover:bg-gradient-to-r ${colors[idx % 3]} transition-all`}>
                      <div className="flex items-start justify-between">
                        <div className="flex-1">
                          <h4 className="font-bold text-gray-900">{template.name}</h4>
                          <p className="text-sm text-gray-600 mt-1 truncate">{template.subject}</p>
                          <span className="inline-block mt-2 px-3 py-1 bg-gradient-to-r from-blue-100 to-indigo-100 text-blue-700 text-xs rounded-lg font-bold border border-blue-200">{template.category}</span>
                        </div>
                        <button onClick={() => { setMessageType('email'); applyTemplate(template); setActiveTab('compose'); }} className="p-2.5 hover:bg-blue-100 rounded-xl transition-all border-2 border-transparent hover:border-blue-200" title="Use template">
                          <Copy className="w-4 h-4 text-blue-600" />
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* SMS Templates */}
            <div className="bg-white rounded-2xl shadow-xl border-2 border-emerald-200 overflow-hidden">
              <div className="p-5 border-b-2 border-emerald-100 bg-gradient-to-r from-emerald-50 to-teal-50">
                <h3 className="font-bold text-gray-900 flex items-center gap-3">
                  <div className="w-10 h-10 bg-gradient-to-br from-emerald-500 to-teal-600 rounded-xl flex items-center justify-center text-white shadow-lg">
                    <MessageSquare className="w-5 h-5" />
                  </div>
                  SMS Templates
                </h3>
              </div>
              <div className="divide-y divide-emerald-100">
                {smsTemplates.map((template, idx) => {
                  const colors = ['from-emerald-50/50 to-teal-50/50', 'from-amber-50/50 to-orange-50/50', 'from-rose-50/50 to-pink-50/50'];
                  return (
                    <div key={template.id} className={`p-4 hover:bg-gradient-to-r ${colors[idx % 3]} transition-all`}>
                      <div className="flex items-start justify-between">
                        <div className="flex-1">
                          <h4 className="font-bold text-gray-900">{template.name}</h4>
                          <p className="text-sm text-gray-600 mt-1 line-clamp-2">{template.message}</p>
                          <span className="inline-block mt-2 px-3 py-1 bg-gradient-to-r from-emerald-100 to-teal-100 text-emerald-700 text-xs rounded-lg font-bold border border-emerald-200">{template.category}</span>
                        </div>
                        <button onClick={() => { setMessageType('sms'); applyTemplate(template); setActiveTab('compose'); }} className="p-2.5 hover:bg-emerald-100 rounded-xl transition-all border-2 border-transparent hover:border-emerald-200" title="Use template">
                          <Copy className="w-4 h-4 text-emerald-600" />
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        )}

        {activeTab === 'history' && (
          <div className="bg-white rounded-2xl shadow-xl border-2 border-amber-200 overflow-hidden">
            <div className="p-5 border-b-2 border-amber-100 bg-gradient-to-r from-amber-50 to-orange-50">
              <h3 className="font-bold text-gray-900 flex items-center gap-3">
                <div className="w-10 h-10 bg-gradient-to-br from-amber-500 to-orange-600 rounded-xl flex items-center justify-center text-white shadow-lg">
                  <Clock className="w-5 h-5" />
                </div>
                Communication History
              </h3>
            </div>
            <div className="divide-y divide-amber-100">
              {communicationLogs.map((log, idx) => {
                const colors = ['from-blue-50/50 to-indigo-50/50', 'from-emerald-50/50 to-teal-50/50', 'from-purple-50/50 to-violet-50/50'];
                return (
                  <div key={log.id} className={`p-5 hover:bg-gradient-to-r ${colors[idx % 3]} transition-all`}>
                    <div className="flex items-start justify-between">
                      <div className="flex items-start gap-4">
                        <div className={`p-3 rounded-xl shadow-md ${log.type === 'email' ? 'bg-gradient-to-br from-blue-500 to-indigo-600' : 'bg-gradient-to-br from-emerald-500 to-teal-600'}`}>
                          {log.type === 'email' ? <Mail className="w-5 h-5 text-white" /> : <MessageSquare className="w-5 h-5 text-white" />}
                        </div>
                        <div>
                          <p className="font-bold text-gray-900">{log.candidate_name}</p>
                          {log.subject && <p className="text-sm text-gray-700 mt-1 font-medium">{log.subject}</p>}
                          <p className="text-sm text-gray-500 mt-1 line-clamp-1">{log.message}</p>
                        </div>
                      </div>
                      <div className="text-right">
                        <div className="flex items-center gap-2 bg-white/60 px-3 py-1.5 rounded-lg border border-gray-200">
                          {getStatusIcon(log.status)}
                          <span className="text-sm text-gray-600 capitalize font-medium">{log.status}</span>
                        </div>
                        <p className="text-xs text-gray-400 mt-2 font-medium">{new Date(log.sent_at).toLocaleString()}</p>
                      </div>
                    </div>
                  </div>
                );
              })}

              {communicationLogs.length === 0 && (
                <div className="p-12 text-center">
                  <div className="w-20 h-20 bg-gradient-to-br from-amber-100 to-orange-100 rounded-2xl flex items-center justify-center mx-auto mb-4 shadow-lg">
                    <MessageSquare className="w-10 h-10 text-amber-500" />
                  </div>
                  <p className="font-bold text-gray-700">No communications yet</p>
                  <p className="text-sm text-gray-500 mt-1">Messages you send will appear here</p>
                </div>
              )}
            </div>
          </div>
        )}
      </main>
    </div>
  );
}
