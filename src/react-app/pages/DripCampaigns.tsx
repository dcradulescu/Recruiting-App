import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowLeft, Droplets, Play, Pause, Plus, Settings,
  Mail, MessageSquare, Clock, Users, CheckCircle, XCircle,
  ChevronRight, ArrowDown, BarChart3, Zap
} from 'lucide-react';

interface DripCampaign {
  id: number;
  name: string;
  description: string;
  trigger: string;
  status: 'active' | 'paused' | 'draft';
  enrolledCount: number;
  completedCount: number;
  steps: DripStep[];
  createdAt: string;
}

interface DripStep {
  id: number;
  type: 'email' | 'sms' | 'wait' | 'condition';
  name: string;
  config: {
    template?: string;
    delay?: string;
    condition?: string;
  };
  stats?: {
    sent?: number;
    opened?: number;
    clicked?: number;
  };
}

interface EnrolledContact {
  id: number;
  name: string;
  email: string;
  currentStep: number;
  enrolledAt: string;
  status: 'active' | 'completed' | 'paused' | 'exited';
}

export default function DripCampaigns() {
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState<'campaigns' | 'enrolled' | 'analytics'>('campaigns');
  const [campaigns, setCampaigns] = useState<DripCampaign[]>([]);
  const [enrolledContacts, setEnrolledContacts] = useState<EnrolledContact[]>([]);
  const [selectedCampaign, setSelectedCampaign] = useState<DripCampaign | null>(null);
  const [, setShowBuilder] = useState(false);

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    setLoading(true);
    await new Promise(resolve => setTimeout(resolve, 500));

    setCampaigns([
      {
        id: 1,
        name: 'New Applicant Nurture',
        description: 'Welcome sequence for new job applicants',
        trigger: 'Application submitted',
        status: 'active',
        enrolledCount: 156,
        completedCount: 89,
        createdAt: '2025-01-01',
        steps: [
          { id: 1, type: 'email', name: 'Welcome Email', config: { template: 'welcome_email' }, stats: { sent: 156, opened: 134, clicked: 98 } },
          { id: 2, type: 'wait', name: 'Wait 1 Day', config: { delay: '1 day' } },
          { id: 3, type: 'email', name: 'Application Tips', config: { template: 'application_tips' }, stats: { sent: 145, opened: 112, clicked: 67 } },
          { id: 4, type: 'wait', name: 'Wait 2 Days', config: { delay: '2 days' } },
          { id: 5, type: 'condition', name: 'Check Documents', config: { condition: 'documents_uploaded' } },
          { id: 6, type: 'sms', name: 'Document Reminder', config: { template: 'doc_reminder_sms' }, stats: { sent: 67 } },
        ],
      },
      {
        id: 2,
        name: 'Interview Follow-up',
        description: 'Post-interview communication sequence',
        trigger: 'Interview completed',
        status: 'active',
        enrolledCount: 45,
        completedCount: 32,
        createdAt: '2025-01-05',
        steps: [
          { id: 1, type: 'email', name: 'Thank You Email', config: { template: 'interview_thanks' }, stats: { sent: 45, opened: 42, clicked: 35 } },
          { id: 2, type: 'wait', name: 'Wait 3 Days', config: { delay: '3 days' } },
          { id: 3, type: 'condition', name: 'Check Decision', config: { condition: 'decision_made' } },
          { id: 4, type: 'email', name: 'Status Update', config: { template: 'status_pending' }, stats: { sent: 28, opened: 25 } },
        ],
      },
      {
        id: 3,
        name: 'Re-engagement Campaign',
        description: 'Win back inactive candidates',
        trigger: 'No activity for 14 days',
        status: 'paused',
        enrolledCount: 78,
        completedCount: 23,
        createdAt: '2025-01-10',
        steps: [
          { id: 1, type: 'email', name: 'We Miss You', config: { template: 'reengagement_1' }, stats: { sent: 78, opened: 45, clicked: 12 } },
          { id: 2, type: 'wait', name: 'Wait 5 Days', config: { delay: '5 days' } },
          { id: 3, type: 'sms', name: 'Quick Check-in', config: { template: 'checkin_sms' }, stats: { sent: 56 } },
          { id: 4, type: 'wait', name: 'Wait 7 Days', config: { delay: '7 days' } },
          { id: 5, type: 'email', name: 'Final Notice', config: { template: 'final_notice' }, stats: { sent: 34, opened: 18 } },
        ],
      },
      {
        id: 4,
        name: 'Onboarding Sequence',
        description: 'Guide new hires through onboarding',
        trigger: 'Hired status',
        status: 'active',
        enrolledCount: 28,
        completedCount: 15,
        createdAt: '2025-01-08',
        steps: [
          { id: 1, type: 'email', name: 'Welcome Aboard!', config: { template: 'hire_welcome' }, stats: { sent: 28, opened: 28, clicked: 26 } },
          { id: 2, type: 'wait', name: 'Wait 1 Day', config: { delay: '1 day' } },
          { id: 3, type: 'email', name: 'Paperwork Checklist', config: { template: 'paperwork_list' }, stats: { sent: 28, opened: 27, clicked: 24 } },
          { id: 4, type: 'wait', name: 'Wait 3 Days', config: { delay: '3 days' } },
          { id: 5, type: 'email', name: 'Training Resources', config: { template: 'training_intro' }, stats: { sent: 25, opened: 23 } },
        ],
      },
    ]);

    setEnrolledContacts([
      { id: 1, name: 'Maria Garcia', email: 'maria.garcia@email.com', currentStep: 3, enrolledAt: '2025-01-18', status: 'active' },
      { id: 2, name: 'John Smith', email: 'john.smith@email.com', currentStep: 5, enrolledAt: '2025-01-15', status: 'active' },
      { id: 3, name: 'Emily Davis', email: 'emily.davis@email.com', currentStep: 6, enrolledAt: '2025-01-12', status: 'completed' },
      { id: 4, name: 'James Wilson', email: 'james.wilson@email.com', currentStep: 2, enrolledAt: '2025-01-20', status: 'active' },
      { id: 5, name: 'Sarah Thompson', email: 'sarah.t@email.com', currentStep: 4, enrolledAt: '2025-01-14', status: 'paused' },
    ]);

    setLoading(false);
  };

  const toggleCampaignStatus = (campaignId: number) => {
    setCampaigns(campaigns.map(c => {
      if (c.id === campaignId) {
        return { ...c, status: c.status === 'active' ? 'paused' : 'active' };
      }
      return c;
    }));
  };

  const getStepIcon = (type: DripStep['type']) => {
    switch (type) {
      case 'email': return <Mail className="w-4 h-4 text-blue-400" />;
      case 'sms': return <MessageSquare className="w-4 h-4 text-green-400" />;
      case 'wait': return <Clock className="w-4 h-4 text-yellow-400" />;
      case 'condition': return <Zap className="w-4 h-4 text-purple-400" />;
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900 flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-2 border-cyan-500 border-t-transparent"></div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900">
      {/* Header */}
      <div className="bg-slate-800/50 border-b border-slate-700/50 backdrop-blur-sm sticky top-0 z-10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-4">
              <Link to="/admin" className="p-2 hover:bg-slate-700/50 rounded-lg transition-colors">
                <ArrowLeft className="w-5 h-5 text-slate-400" />
              </Link>
              <div>
                <h1 className="text-2xl font-bold text-white flex items-center gap-2">
                  <Droplets className="w-6 h-6 text-cyan-400" />
                  Drip Campaigns
                </h1>
                <p className="text-slate-400 text-sm">Automated email & SMS sequences</p>
              </div>
            </div>
            <button
              onClick={() => setShowBuilder(true)}
              className="flex items-center gap-2 px-4 py-2 bg-cyan-600 text-white rounded-lg hover:bg-cyan-700 transition-colors"
            >
              <Plus className="w-4 h-4" />
              New Campaign
            </button>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
        {/* Stats */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
          <div className="bg-slate-800/50 rounded-xl border border-slate-700/50 p-4">
            <p className="text-slate-400 text-sm">Active Campaigns</p>
            <p className="text-2xl font-bold text-white">{campaigns.filter(c => c.status === 'active').length}</p>
          </div>
          <div className="bg-slate-800/50 rounded-xl border border-slate-700/50 p-4">
            <p className="text-slate-400 text-sm">Total Enrolled</p>
            <p className="text-2xl font-bold text-cyan-400">{campaigns.reduce((sum, c) => sum + c.enrolledCount, 0)}</p>
          </div>
          <div className="bg-slate-800/50 rounded-xl border border-slate-700/50 p-4">
            <p className="text-slate-400 text-sm">Completed</p>
            <p className="text-2xl font-bold text-green-400">{campaigns.reduce((sum, c) => sum + c.completedCount, 0)}</p>
          </div>
          <div className="bg-slate-800/50 rounded-xl border border-slate-700/50 p-4">
            <p className="text-slate-400 text-sm">Avg Completion</p>
            <p className="text-2xl font-bold text-purple-400">
              {Math.round(campaigns.reduce((sum, c) => sum + (c.completedCount / c.enrolledCount * 100), 0) / campaigns.length)}%
            </p>
          </div>
        </div>

        {/* Tabs */}
        <div className="flex gap-2 mb-6">
          {(['campaigns', 'enrolled', 'analytics'] as const).map(tab => (
            <button
              key={tab}
              onClick={() => setActiveTab(tab)}
              className={`px-4 py-2 rounded-lg font-medium capitalize transition-colors ${
                activeTab === tab
                  ? 'bg-cyan-600 text-white'
                  : 'bg-slate-700/50 text-slate-300 hover:bg-slate-600/50'
              }`}
            >
              {tab}
            </button>
          ))}
        </div>

        {activeTab === 'campaigns' && (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* Campaign List */}
            <div className="space-y-4">
              {campaigns.map(campaign => (
                <button
                  key={campaign.id}
                  onClick={() => setSelectedCampaign(campaign)}
                  className={`w-full text-left p-5 rounded-xl border transition-all ${
                    selectedCampaign?.id === campaign.id
                      ? 'bg-cyan-500/20 border-cyan-500/50'
                      : 'bg-slate-800/50 border-slate-700/50 hover:bg-slate-700/50'
                  }`}
                >
                  <div className="flex items-start justify-between mb-3">
                    <div>
                      <div className="flex items-center gap-2 mb-1">
                        <h3 className="text-white font-semibold">{campaign.name}</h3>
                        <span className={`px-2 py-0.5 rounded text-xs ${
                          campaign.status === 'active' ? 'bg-green-500/20 text-green-400' :
                          campaign.status === 'paused' ? 'bg-yellow-500/20 text-yellow-400' :
                          'bg-slate-500/20 text-slate-400'
                        }`}>
                          {campaign.status}
                        </span>
                      </div>
                      <p className="text-sm text-slate-400">{campaign.description}</p>
                    </div>
                    <ChevronRight className="w-5 h-5 text-slate-400" />
                  </div>
                  <div className="flex items-center gap-4 text-sm">
                    <span className="text-slate-400">
                      <Users className="w-4 h-4 inline mr-1" />
                      {campaign.enrolledCount} enrolled
                    </span>
                    <span className="text-slate-400">
                      <CheckCircle className="w-4 h-4 inline mr-1" />
                      {campaign.completedCount} completed
                    </span>
                    <span className="text-slate-400">
                      {campaign.steps.length} steps
                    </span>
                  </div>
                </button>
              ))}
            </div>

            {/* Campaign Detail / Flow */}
            <div className="bg-slate-800/50 rounded-xl border border-slate-700/50 p-6">
              {selectedCampaign ? (
                <>
                  <div className="flex items-center justify-between mb-6">
                    <div>
                      <h2 className="text-lg font-semibold text-white">{selectedCampaign.name}</h2>
                      <p className="text-sm text-slate-400">Trigger: {selectedCampaign.trigger}</p>
                    </div>
                    <div className="flex items-center gap-2">
                      <button
                        onClick={() => toggleCampaignStatus(selectedCampaign.id)}
                        className={`flex items-center gap-1 px-3 py-1.5 rounded-lg text-sm transition-colors ${
                          selectedCampaign.status === 'active'
                            ? 'bg-yellow-500/20 text-yellow-400 hover:bg-yellow-500/30'
                            : 'bg-green-500/20 text-green-400 hover:bg-green-500/30'
                        }`}
                      >
                        {selectedCampaign.status === 'active' ? <Pause className="w-4 h-4" /> : <Play className="w-4 h-4" />}
                        {selectedCampaign.status === 'active' ? 'Pause' : 'Resume'}
                      </button>
                      <button className="p-2 text-slate-400 hover:text-white transition-colors">
                        <Settings className="w-4 h-4" />
                      </button>
                    </div>
                  </div>

                  {/* Flow Visualization */}
                  <div className="space-y-2">
                    {selectedCampaign.steps.map((step, idx) => (
                      <div key={step.id}>
                        <div className="flex items-center gap-3 p-3 bg-slate-700/30 rounded-lg">
                          <div className={`p-2 rounded-lg ${
                            step.type === 'email' ? 'bg-blue-500/20' :
                            step.type === 'sms' ? 'bg-green-500/20' :
                            step.type === 'wait' ? 'bg-yellow-500/20' :
                            'bg-purple-500/20'
                          }`}>
                            {getStepIcon(step.type)}
                          </div>
                          <div className="flex-1">
                            <p className="text-white text-sm font-medium">{step.name}</p>
                            <p className="text-xs text-slate-400">
                              {step.config.delay || step.config.template || step.config.condition}
                            </p>
                          </div>
                          {step.stats && (
                            <div className="text-right text-xs text-slate-400">
                              {step.stats.sent && <span>Sent: {step.stats.sent}</span>}
                              {step.stats.opened && <span className="ml-2">Opened: {step.stats.opened}</span>}
                            </div>
                          )}
                        </div>
                        {idx < selectedCampaign.steps.length - 1 && (
                          <div className="flex justify-center py-1">
                            <ArrowDown className="w-4 h-4 text-slate-600" />
                          </div>
                        )}
                      </div>
                    ))}
                  </div>
                </>
              ) : (
                <div className="text-center py-12 text-slate-400">
                  <Droplets className="w-12 h-12 mx-auto mb-3 opacity-50" />
                  <p>Select a campaign to view details</p>
                </div>
              )}
            </div>
          </div>
        )}

        {activeTab === 'enrolled' && (
          <div className="bg-slate-800/50 rounded-xl border border-slate-700/50 overflow-hidden">
            <div className="p-4 border-b border-slate-700/50">
              <div className="flex items-center gap-4">
                <select className="px-3 py-2 bg-slate-700/50 border border-slate-600/50 rounded-lg text-white text-sm">
                  <option value="">All Campaigns</option>
                  {campaigns.map(c => (
                    <option key={c.id} value={c.id}>{c.name}</option>
                  ))}
                </select>
                <select className="px-3 py-2 bg-slate-700/50 border border-slate-600/50 rounded-lg text-white text-sm">
                  <option value="">All Status</option>
                  <option value="active">Active</option>
                  <option value="completed">Completed</option>
                  <option value="paused">Paused</option>
                </select>
              </div>
            </div>
            <table className="w-full">
              <thead>
                <tr className="border-b border-slate-700/50">
                  <th className="text-left py-3 px-4 text-slate-400 font-medium text-sm">Contact</th>
                  <th className="text-left py-3 px-4 text-slate-400 font-medium text-sm">Campaign</th>
                  <th className="text-center py-3 px-4 text-slate-400 font-medium text-sm">Current Step</th>
                  <th className="text-left py-3 px-4 text-slate-400 font-medium text-sm">Enrolled</th>
                  <th className="text-left py-3 px-4 text-slate-400 font-medium text-sm">Status</th>
                  <th className="text-center py-3 px-4 text-slate-400 font-medium text-sm">Actions</th>
                </tr>
              </thead>
              <tbody>
                {enrolledContacts.map(contact => (
                  <tr key={contact.id} className="border-b border-slate-700/30 hover:bg-slate-700/20">
                    <td className="py-3 px-4">
                      <p className="text-white font-medium">{contact.name}</p>
                      <p className="text-xs text-slate-400">{contact.email}</p>
                    </td>
                    <td className="py-3 px-4 text-slate-300">New Applicant Nurture</td>
                    <td className="py-3 px-4 text-center">
                      <span className="px-2 py-1 bg-cyan-500/20 text-cyan-400 rounded text-sm">
                        Step {contact.currentStep}
                      </span>
                    </td>
                    <td className="py-3 px-4 text-slate-300 text-sm">{contact.enrolledAt}</td>
                    <td className="py-3 px-4">
                      <span className={`px-2 py-0.5 rounded text-xs ${
                        contact.status === 'active' ? 'bg-green-500/20 text-green-400' :
                        contact.status === 'completed' ? 'bg-blue-500/20 text-blue-400' :
                        contact.status === 'paused' ? 'bg-yellow-500/20 text-yellow-400' :
                        'bg-red-500/20 text-red-400'
                      }`}>
                        {contact.status}
                      </span>
                    </td>
                    <td className="py-3 px-4 text-center">
                      <div className="flex items-center justify-center gap-1">
                        {contact.status === 'active' ? (
                          <button className="p-1.5 text-slate-400 hover:text-yellow-400 transition-colors" title="Pause">
                            <Pause className="w-4 h-4" />
                          </button>
                        ) : contact.status === 'paused' ? (
                          <button className="p-1.5 text-slate-400 hover:text-green-400 transition-colors" title="Resume">
                            <Play className="w-4 h-4" />
                          </button>
                        ) : null}
                        <button className="p-1.5 text-slate-400 hover:text-red-400 transition-colors" title="Remove">
                          <XCircle className="w-4 h-4" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {activeTab === 'analytics' && (
          <div className="space-y-6">
            {/* Campaign Performance */}
            <div className="bg-slate-800/50 rounded-xl border border-slate-700/50 p-6">
              <h3 className="text-lg font-semibold text-white mb-4 flex items-center gap-2">
                <BarChart3 className="w-5 h-5 text-cyan-400" />
                Campaign Performance
              </h3>
              <div className="space-y-4">
                {campaigns.map(campaign => (
                  <div key={campaign.id} className="p-4 bg-slate-700/30 rounded-lg">
                    <div className="flex items-center justify-between mb-2">
                      <h4 className="text-white font-medium">{campaign.name}</h4>
                      <span className="text-sm text-slate-400">
                        {Math.round((campaign.completedCount / campaign.enrolledCount) * 100)}% completion
                      </span>
                    </div>
                    <div className="h-3 bg-slate-700 rounded-full overflow-hidden">
                      <div 
                        className="h-full bg-gradient-to-r from-cyan-500 to-cyan-400"
                        style={{ width: `${(campaign.completedCount / campaign.enrolledCount) * 100}%` }}
                      />
                    </div>
                    <div className="flex items-center justify-between mt-2 text-xs text-slate-400">
                      <span>{campaign.enrolledCount} enrolled</span>
                      <span>{campaign.completedCount} completed</span>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Step-by-Step Metrics */}
            <div className="bg-slate-800/50 rounded-xl border border-slate-700/50 p-6">
              <h3 className="text-lg font-semibold text-white mb-4">Step Performance (New Applicant Nurture)</h3>
              <div className="overflow-x-auto">
                <table className="w-full">
                  <thead>
                    <tr className="border-b border-slate-700/50">
                      <th className="text-left py-3 px-4 text-slate-400 font-medium text-sm">Step</th>
                      <th className="text-center py-3 px-4 text-slate-400 font-medium text-sm">Type</th>
                      <th className="text-center py-3 px-4 text-slate-400 font-medium text-sm">Sent</th>
                      <th className="text-center py-3 px-4 text-slate-400 font-medium text-sm">Opened</th>
                      <th className="text-center py-3 px-4 text-slate-400 font-medium text-sm">Clicked</th>
                      <th className="text-center py-3 px-4 text-slate-400 font-medium text-sm">Open Rate</th>
                      <th className="text-center py-3 px-4 text-slate-400 font-medium text-sm">Click Rate</th>
                    </tr>
                  </thead>
                  <tbody>
                    {campaigns[0].steps.filter(s => s.stats).map(step => (
                      <tr key={step.id} className="border-b border-slate-700/30">
                        <td className="py-3 px-4 text-white">{step.name}</td>
                        <td className="py-3 px-4 text-center">{getStepIcon(step.type)}</td>
                        <td className="py-3 px-4 text-center text-slate-300">{step.stats?.sent || '-'}</td>
                        <td className="py-3 px-4 text-center text-slate-300">{step.stats?.opened || '-'}</td>
                        <td className="py-3 px-4 text-center text-slate-300">{step.stats?.clicked || '-'}</td>
                        <td className="py-3 px-4 text-center">
                          {step.stats?.sent && step.stats?.opened ? (
                            <span className="text-green-400">
                              {Math.round((step.stats.opened / step.stats.sent) * 100)}%
                            </span>
                          ) : '-'}
                        </td>
                        <td className="py-3 px-4 text-center">
                          {step.stats?.opened && step.stats?.clicked ? (
                            <span className="text-cyan-400">
                              {Math.round((step.stats.clicked / step.stats.opened) * 100)}%
                            </span>
                          ) : '-'}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
