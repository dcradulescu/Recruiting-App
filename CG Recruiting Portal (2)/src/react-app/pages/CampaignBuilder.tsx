import { useState, useEffect } from 'react';
import { useNavigate, useParams, Link } from 'react-router';
import {
  ArrowLeft, Send, Save, Users, Mail, MessageSquare,
  Settings, Eye, FileText, Sparkles
} from 'lucide-react';

interface EmailTemplate {
  id: number;
  name: string;
  template_key: string;
  subject_line: string;
  category: string;
}

interface SMSTemplate {
  id: number;
  name: string;
  template_key: string;
  message_content: string;
  category: string;
}

export default function CampaignBuilder() {
  const navigate = useNavigate();
  const { id } = useParams();
  const isEdit = !!id;

  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [activeStep, setActiveStep] = useState(1);
  const [emailTemplates, setEmailTemplates] = useState<EmailTemplate[]>([]);
  const [smsTemplates, setSMSTemplates] = useState<SMSTemplate[]>([]);

  const [formData, setFormData] = useState({
    name: '',
    description: '',
    campaignType: 'email' as 'email' | 'sms' | 'both',
    channel: 'email' as 'email' | 'sms',
    subjectLine: '',
    fromName: 'Valley Angels Recruiting',
    fromEmail: 'recruiting@valleyangels.com',
    replyTo: 'recruiting@valleyangels.com',
    templateId: 0,
    listType: 'filtered' as 'all' | 'filtered' | 'manual',
    listFilterConfig: '',
    scheduledAt: '',
    recipientIds: [] as number[],
  });

  const [filters, setFilters] = useState({
    status: '',
    location: '',
    certification: '',
    experienceYears: '',
    tags: [] as string[],
  });

  useEffect(() => {
    if (isEdit) fetchCampaign();
    fetchTemplates();
  }, [id]);

  const fetchCampaign = async () => {
    setLoading(true);
    try {
      const response = await fetch(`/api/campaigns/${id}`);
      const data = await response.json();
      if (data.campaign) {
        setFormData({
          name: data.campaign.name,
          description: data.campaign.description || '',
          campaignType: data.campaign.campaign_type,
          channel: data.campaign.channel,
          subjectLine: data.campaign.subject_line || '',
          fromName: data.campaign.from_name || 'Valley Angels Recruiting',
          fromEmail: data.campaign.from_email || 'recruiting@valleyangels.com',
          replyTo: data.campaign.reply_to || 'recruiting@valleyangels.com',
          templateId: data.campaign.template_id || 0,
          listType: data.campaign.list_type,
          listFilterConfig: data.campaign.list_filter_config || '',
          scheduledAt: data.campaign.scheduled_at || '',
          recipientIds: [],
        });
        if (data.campaign.list_filter_config) {
          try { setFilters(JSON.parse(data.campaign.list_filter_config)); } catch (e) {}
        }
      }
    } catch (error) { console.error('Error:', error); } finally { setLoading(false); }
  };

  const fetchTemplates = async () => {
    try {
      const [emailRes, smsRes] = await Promise.all([fetch('/api/email-templates'), fetch('/api/sms-templates')]);
      const [emailData, smsData] = await Promise.all([emailRes.json(), smsRes.json()]);
      setEmailTemplates(emailData.templates || []);
      setSMSTemplates(smsData.templates || []);
    } catch (error) { console.error('Error:', error); }
  };

  const handleSave = async () => {
    setSaving(true);
    try {
      const filterConfig = formData.listType === 'filtered' ? JSON.stringify(filters) : null;
      const endpoint = isEdit ? `/api/campaigns/${id}` : '/api/campaigns';
      const method = isEdit ? 'PUT' : 'POST';
      const response = await fetch(endpoint, {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ...formData, listFilterConfig: filterConfig }),
      });
      const data = await response.json();
      if (data.success || data.campaignId) navigate('/admin/campaigns');
    } catch (error) { console.error('Error:', error); } finally { setSaving(false); }
  };

  const handleSendNow = async () => {
    if (!confirm('Send this campaign now?')) return;
    setSaving(true);
    try {
      await handleSave();
      if (isEdit) await fetch(`/api/campaigns/${id}/send`, { method: 'POST' });
      navigate('/admin/campaigns');
    } catch (error) { console.error('Error:', error); } finally { setSaving(false); }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-cyan-50 via-sky-50 to-blue-50 flex items-center justify-center">
        <div className="text-center">
          <div className="w-16 h-16 border-4 border-cyan-500 border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
          <p className="text-gray-600 font-semibold">Loading campaign...</p>
        </div>
      </div>
    );
  }

  const stepColors = [
    { active: 'from-blue-500 to-indigo-600', bg: 'from-blue-50 to-indigo-50', border: 'border-blue-200' },
    { active: 'from-purple-500 to-violet-600', bg: 'from-purple-50 to-violet-50', border: 'border-purple-200' },
    { active: 'from-emerald-500 to-teal-600', bg: 'from-emerald-50 to-teal-50', border: 'border-emerald-200' },
    { active: 'from-amber-500 to-orange-600', bg: 'from-amber-50 to-orange-50', border: 'border-amber-200' },
  ];

  return (
    <div className="min-h-screen bg-gradient-to-br from-cyan-50 via-sky-50 to-blue-50">
      {/* Header */}
      <header className="bg-white/90 backdrop-blur-sm shadow-lg border-b-2 border-cyan-200 sticky top-0 z-10">
        <div className="max-w-6xl mx-auto px-6 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-4">
              <Link to="/admin/campaigns" className="w-12 h-12 rounded-xl bg-gradient-to-br from-cyan-100 to-sky-100 hover:from-cyan-200 hover:to-sky-200 flex items-center justify-center transition-all border-2 border-cyan-300 shadow-md hover:scale-105">
                <ArrowLeft className="w-5 h-5 text-cyan-600" />
              </Link>
              <div className="flex items-center gap-3">
                <div className="w-12 h-12 bg-gradient-to-br from-cyan-500 to-sky-600 rounded-xl flex items-center justify-center text-white shadow-lg">
                  <Send className="w-6 h-6" />
                </div>
                <div>
                  <h1 className="text-2xl font-bold text-gray-900">{isEdit ? 'Edit Campaign' : 'Create Campaign'}</h1>
                  <p className="text-sm text-cyan-600 font-semibold">{formData.channel === 'email' ? 'Email' : 'SMS'} campaign builder</p>
                </div>
              </div>
            </div>

            <div className="flex items-center gap-3">
              <button onClick={handleSave} disabled={saving} className="flex items-center gap-2 px-5 py-2.5 bg-gradient-to-r from-gray-100 to-slate-100 text-gray-700 rounded-xl font-bold hover:from-gray-200 hover:to-slate-200 transition-all border-2 border-gray-200 disabled:opacity-50">
                <Save className="w-4 h-4" />Save Draft
              </button>
              <button onClick={handleSendNow} disabled={saving || !formData.name || !formData.templateId} className="flex items-center gap-2 px-6 py-2.5 bg-gradient-to-r from-cyan-500 to-sky-600 text-white rounded-xl font-bold hover:shadow-lg hover:scale-105 transition-all shadow-md disabled:opacity-50">
                <Send className="w-4 h-4" />Send Now
              </button>
            </div>
          </div>

          {/* Progress Steps */}
          <div className="flex items-center gap-3 mt-6">
            {[
              { num: 1, label: 'Details', icon: Settings },
              { num: 2, label: 'Content', icon: FileText },
              { num: 3, label: 'Audience', icon: Users },
              { num: 4, label: 'Review', icon: Eye },
            ].map((step, idx) => {
              const colors = stepColors[idx];
              return (
                <button key={step.num} onClick={() => setActiveStep(step.num)} className={`flex-1 flex items-center gap-2 px-4 py-3 rounded-xl font-bold transition-all ${activeStep === step.num ? `bg-gradient-to-r ${colors.active} text-white shadow-lg` : `bg-gradient-to-r ${colors.bg} text-gray-700 border-2 ${colors.border} hover:shadow-md`}`}>
                  <step.icon className="w-4 h-4" />
                  <span className="text-sm">{step.label}</span>
                </button>
              );
            })}
          </div>
        </div>
      </header>

      <main className="max-w-4xl mx-auto px-6 py-8">
        <div className="bg-white rounded-2xl shadow-xl border-2 border-cyan-200 p-8">
          {/* Step 1: Details */}
          {activeStep === 1 && (
            <div className="space-y-6">
              <h2 className="text-xl font-bold text-gray-900 mb-6 flex items-center gap-3">
                <div className="w-10 h-10 bg-gradient-to-br from-blue-500 to-indigo-600 rounded-xl flex items-center justify-center text-white shadow-lg"><Settings className="w-5 h-5" /></div>
                Campaign Details
              </h2>

              <div>
                <label className="block text-sm font-bold text-gray-700 mb-2">Campaign Name *</label>
                <input type="text" value={formData.name} onChange={(e) => setFormData({ ...formData, name: e.target.value })} className="w-full px-4 py-3 bg-gradient-to-r from-gray-50 to-slate-50 border-2 border-gray-200 rounded-xl focus:ring-4 focus:ring-cyan-100 focus:border-cyan-400 font-medium" placeholder="e.g., Welcome New Applicants" />
              </div>

              <div>
                <label className="block text-sm font-bold text-gray-700 mb-2">Description</label>
                <textarea value={formData.description} onChange={(e) => setFormData({ ...formData, description: e.target.value })} className="w-full px-4 py-3 bg-gradient-to-r from-gray-50 to-slate-50 border-2 border-gray-200 rounded-xl focus:ring-4 focus:ring-cyan-100 focus:border-cyan-400 font-medium" rows={3} placeholder="Brief description..." />
              </div>

              <div>
                <label className="block text-sm font-bold text-gray-700 mb-2">Channel *</label>
                <div className="grid grid-cols-2 gap-4">
                  <button onClick={() => setFormData({ ...formData, channel: 'email', campaignType: 'email' })} className={`flex items-center gap-3 p-5 rounded-xl transition-all ${formData.channel === 'email' ? 'bg-gradient-to-r from-blue-50 to-indigo-50 border-2 border-blue-400 shadow-lg' : 'bg-gradient-to-r from-gray-50 to-slate-50 border-2 border-gray-200 hover:border-blue-300'}`}>
                    <div className={`w-12 h-12 rounded-xl flex items-center justify-center ${formData.channel === 'email' ? 'bg-gradient-to-r from-blue-500 to-indigo-600 text-white shadow-lg' : 'bg-blue-100 text-blue-600'}`}><Mail className="w-6 h-6" /></div>
                    <div className="text-left">
                      <div className="font-bold text-gray-900">Email</div>
                      <div className="text-sm text-gray-600">Send email campaign</div>
                    </div>
                  </button>
                  <button onClick={() => setFormData({ ...formData, channel: 'sms', campaignType: 'sms' })} className={`flex items-center gap-3 p-5 rounded-xl transition-all ${formData.channel === 'sms' ? 'bg-gradient-to-r from-emerald-50 to-teal-50 border-2 border-emerald-400 shadow-lg' : 'bg-gradient-to-r from-gray-50 to-slate-50 border-2 border-gray-200 hover:border-emerald-300'}`}>
                    <div className={`w-12 h-12 rounded-xl flex items-center justify-center ${formData.channel === 'sms' ? 'bg-gradient-to-r from-emerald-500 to-teal-600 text-white shadow-lg' : 'bg-emerald-100 text-emerald-600'}`}><MessageSquare className="w-6 h-6" /></div>
                    <div className="text-left">
                      <div className="font-bold text-gray-900">SMS</div>
                      <div className="text-sm text-gray-600">Send text message</div>
                    </div>
                  </button>
                </div>
              </div>

              <button onClick={() => setActiveStep(2)} className="w-full py-3 bg-gradient-to-r from-cyan-500 to-sky-600 text-white rounded-xl font-bold hover:shadow-lg hover:scale-[1.02] transition-all shadow-md">
                Continue to Content
              </button>
            </div>
          )}

          {/* Step 2: Content */}
          {activeStep === 2 && (
            <div className="space-y-6">
              <h2 className="text-xl font-bold text-gray-900 mb-6 flex items-center gap-3">
                <div className="w-10 h-10 bg-gradient-to-br from-purple-500 to-violet-600 rounded-xl flex items-center justify-center text-white shadow-lg"><FileText className="w-5 h-5" /></div>
                Campaign Content
              </h2>

              {formData.channel === 'email' ? (
                <>
                  <div>
                    <label className="block text-sm font-bold text-gray-700 mb-2">Subject Line *</label>
                    <input type="text" value={formData.subjectLine} onChange={(e) => setFormData({ ...formData, subjectLine: e.target.value })} className="w-full px-4 py-3 bg-gradient-to-r from-gray-50 to-slate-50 border-2 border-gray-200 rounded-xl focus:ring-4 focus:ring-purple-100 focus:border-purple-400 font-medium" placeholder="Your compelling subject line..." />
                  </div>

                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <label className="block text-sm font-bold text-gray-700 mb-2">From Name</label>
                      <input type="text" value={formData.fromName} onChange={(e) => setFormData({ ...formData, fromName: e.target.value })} className="w-full px-4 py-3 bg-gradient-to-r from-gray-50 to-slate-50 border-2 border-gray-200 rounded-xl focus:ring-4 focus:ring-purple-100 focus:border-purple-400 font-medium" />
                    </div>
                    <div>
                      <label className="block text-sm font-bold text-gray-700 mb-2">From Email</label>
                      <input type="email" value={formData.fromEmail} onChange={(e) => setFormData({ ...formData, fromEmail: e.target.value })} className="w-full px-4 py-3 bg-gradient-to-r from-gray-50 to-slate-50 border-2 border-gray-200 rounded-xl focus:ring-4 focus:ring-purple-100 focus:border-purple-400 font-medium" />
                    </div>
                  </div>

                  <div>
                    <label className="block text-sm font-bold text-gray-700 mb-2">Email Template *</label>
                    <select value={formData.templateId} onChange={(e) => setFormData({ ...formData, templateId: Number(e.target.value) })} className="w-full px-4 py-3 bg-gradient-to-r from-gray-50 to-slate-50 border-2 border-gray-200 rounded-xl focus:ring-4 focus:ring-purple-100 focus:border-purple-400 font-medium">
                      <option value={0}>Select a template...</option>
                      {emailTemplates.map((t) => (<option key={t.id} value={t.id}>{t.name} - {t.category}</option>))}
                    </select>
                    <button onClick={() => navigate('/admin/email-templates')} className="mt-2 text-sm text-purple-600 hover:text-purple-700 font-bold">Create new template</button>
                  </div>
                </>
              ) : (
                <div>
                  <label className="block text-sm font-bold text-gray-700 mb-2">SMS Template *</label>
                  <select value={formData.templateId} onChange={(e) => setFormData({ ...formData, templateId: Number(e.target.value) })} className="w-full px-4 py-3 bg-gradient-to-r from-gray-50 to-slate-50 border-2 border-gray-200 rounded-xl focus:ring-4 focus:ring-purple-100 focus:border-purple-400 font-medium">
                    <option value={0}>Select a template...</option>
                    {smsTemplates.map((t) => (<option key={t.id} value={t.id}>{t.name} - {t.category}</option>))}
                  </select>
                </div>
              )}

              <div className="flex gap-3">
                <button onClick={() => setActiveStep(1)} className="flex-1 py-3 bg-gradient-to-r from-gray-100 to-slate-100 text-gray-700 rounded-xl font-bold hover:from-gray-200 hover:to-slate-200 transition-all border-2 border-gray-200">Back</button>
                <button onClick={() => setActiveStep(3)} className="flex-1 py-3 bg-gradient-to-r from-purple-500 to-violet-600 text-white rounded-xl font-bold hover:shadow-lg hover:scale-[1.02] transition-all shadow-md">Continue to Audience</button>
              </div>
            </div>
          )}

          {/* Step 3: Audience */}
          {activeStep === 3 && (
            <div className="space-y-6">
              <h2 className="text-xl font-bold text-gray-900 mb-6 flex items-center gap-3">
                <div className="w-10 h-10 bg-gradient-to-br from-emerald-500 to-teal-600 rounded-xl flex items-center justify-center text-white shadow-lg"><Users className="w-5 h-5" /></div>
                Select Audience
              </h2>

              <div className="space-y-3">
                <label className={`flex items-center gap-4 p-5 rounded-xl cursor-pointer transition-all ${formData.listType === 'all' ? 'bg-gradient-to-r from-emerald-50 to-teal-50 border-2 border-emerald-400 shadow-lg' : 'bg-gradient-to-r from-gray-50 to-slate-50 border-2 border-gray-200 hover:border-emerald-300'}`}>
                  <input type="radio" checked={formData.listType === 'all'} onChange={() => setFormData({ ...formData, listType: 'all' })} className="w-5 h-5 text-emerald-600" />
                  <div>
                    <div className="font-bold text-gray-900">All Candidates</div>
                    <div className="text-sm text-gray-600">Send to everyone in database</div>
                  </div>
                </label>

                <label className={`flex items-center gap-4 p-5 rounded-xl cursor-pointer transition-all ${formData.listType === 'filtered' ? 'bg-gradient-to-r from-emerald-50 to-teal-50 border-2 border-emerald-400 shadow-lg' : 'bg-gradient-to-r from-gray-50 to-slate-50 border-2 border-gray-200 hover:border-emerald-300'}`}>
                  <input type="radio" checked={formData.listType === 'filtered'} onChange={() => setFormData({ ...formData, listType: 'filtered' })} className="w-5 h-5 text-emerald-600" />
                  <div>
                    <div className="font-bold text-gray-900">Filtered List</div>
                    <div className="text-sm text-gray-600">Apply filters to target specific candidates</div>
                  </div>
                </label>
              </div>

              {formData.listType === 'filtered' && (
                <div className="p-6 bg-gradient-to-r from-emerald-50 to-teal-50 rounded-xl border-2 border-emerald-200 space-y-4">
                  <h3 className="font-bold text-gray-900">Filter Criteria</h3>
                  <div>
                    <label className="block text-sm font-bold text-gray-700 mb-2">Candidate Status</label>
                    <select value={filters.status} onChange={(e) => setFilters({ ...filters, status: e.target.value })} className="w-full px-4 py-2.5 bg-white border-2 border-emerald-200 rounded-xl font-medium focus:ring-4 focus:ring-emerald-100 focus:border-emerald-400">
                      <option value="">All Statuses</option>
                      <option value="CG-candidate">CG-candidate</option>
                      <option value="CG-applicant">CG-applicant</option>
                      <option value="CG-interview1">CG-interview1</option>
                      <option value="CG-interview2">CG-interview2</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-sm font-bold text-gray-700 mb-2">Location (State)</label>
                    <input type="text" value={filters.location} onChange={(e) => setFilters({ ...filters, location: e.target.value })} className="w-full px-4 py-2.5 bg-white border-2 border-emerald-200 rounded-xl font-medium focus:ring-4 focus:ring-emerald-100 focus:border-emerald-400" placeholder="e.g., NY, CA" />
                  </div>
                </div>
              )}

              <div className="flex gap-3">
                <button onClick={() => setActiveStep(2)} className="flex-1 py-3 bg-gradient-to-r from-gray-100 to-slate-100 text-gray-700 rounded-xl font-bold hover:from-gray-200 hover:to-slate-200 transition-all border-2 border-gray-200">Back</button>
                <button onClick={() => setActiveStep(4)} className="flex-1 py-3 bg-gradient-to-r from-emerald-500 to-teal-600 text-white rounded-xl font-bold hover:shadow-lg hover:scale-[1.02] transition-all shadow-md">Review Campaign</button>
              </div>
            </div>
          )}

          {/* Step 4: Review */}
          {activeStep === 4 && (
            <div className="space-y-6">
              <h2 className="text-xl font-bold text-gray-900 mb-6 flex items-center gap-3">
                <div className="w-10 h-10 bg-gradient-to-br from-amber-500 to-orange-600 rounded-xl flex items-center justify-center text-white shadow-lg"><Eye className="w-5 h-5" /></div>
                Review & Send
              </h2>

              <div className="space-y-4">
                {[
                  { label: 'Campaign Name', value: formData.name, bg: 'from-blue-50 to-indigo-50', border: 'border-blue-200' },
                  { label: 'Channel', value: formData.channel.charAt(0).toUpperCase() + formData.channel.slice(1), bg: 'from-purple-50 to-violet-50', border: 'border-purple-200' },
                  ...(formData.channel === 'email' && formData.subjectLine ? [{ label: 'Subject Line', value: formData.subjectLine, bg: 'from-emerald-50 to-teal-50', border: 'border-emerald-200' }] : []),
                  { label: 'Audience', value: formData.listType === 'all' ? 'All Candidates' : 'Filtered List', bg: 'from-amber-50 to-orange-50', border: 'border-amber-200' },
                ].map((item, idx) => (
                  <div key={idx} className={`p-4 bg-gradient-to-r ${item.bg} rounded-xl border-2 ${item.border}`}>
                    <div className="text-sm text-gray-600 font-semibold mb-1">{item.label}</div>
                    <div className="font-bold text-gray-900">{item.value}</div>
                  </div>
                ))}

                <div className="p-6 bg-gradient-to-r from-cyan-50 to-sky-50 border-2 border-cyan-200 rounded-xl">
                  <div className="flex items-start gap-3">
                    <div className="w-10 h-10 bg-gradient-to-br from-cyan-500 to-sky-600 rounded-xl flex items-center justify-center text-white shadow-lg flex-shrink-0">
                      <Sparkles className="w-5 h-5" />
                    </div>
                    <div>
                      <div className="font-bold text-gray-900 mb-1">Ready to send!</div>
                      <div className="text-sm text-gray-600">Your campaign is configured. Click "Send Now" to deliver immediately.</div>
                    </div>
                  </div>
                </div>
              </div>

              <div className="flex gap-3">
                <button onClick={() => setActiveStep(3)} className="flex-1 py-3 bg-gradient-to-r from-gray-100 to-slate-100 text-gray-700 rounded-xl font-bold hover:from-gray-200 hover:to-slate-200 transition-all border-2 border-gray-200">Back</button>
                <button onClick={handleSave} disabled={saving} className="flex-1 py-3 bg-gradient-to-r from-gray-500 to-slate-600 text-white rounded-xl font-bold hover:shadow-lg transition-all shadow-md disabled:opacity-50">Save as Draft</button>
                <button onClick={handleSendNow} disabled={saving} className="flex-1 py-3 bg-gradient-to-r from-cyan-500 to-sky-600 text-white rounded-xl font-bold hover:shadow-lg hover:scale-[1.02] transition-all shadow-md disabled:opacity-50">Send Now</button>
              </div>
            </div>
          )}
        </div>
      </main>
    </div>
  );
}
