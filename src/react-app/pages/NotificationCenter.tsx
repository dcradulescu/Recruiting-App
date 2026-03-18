import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowLeft, Bell, Mail, MessageSquare, Smartphone, Settings,
  CheckCircle, Clock, AlertTriangle, User,
  Search, Trash2, Archive, RefreshCw
} from 'lucide-react';

interface Notification {
  id: number;
  type: 'email' | 'sms' | 'push' | 'system';
  category: 'interview' | 'document' | 'status' | 'reminder' | 'alert';
  title: string;
  message: string;
  recipient: string;
  recipientType: 'candidate' | 'recruiter' | 'admin';
  status: 'sent' | 'delivered' | 'failed' | 'pending' | 'read';
  createdAt: string;
  sentAt?: string;
}

interface NotificationTemplate {
  id: number;
  name: string;
  type: 'email' | 'sms';
  category: string;
  subject?: string;
  body: string;
  variables: string[];
}

export default function NotificationCenter() {
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState<'inbox' | 'sent' | 'templates' | 'settings'>('inbox');
  const [notifications, setNotifications] = useState<Notification[]>([]);
  const [templates, setTemplates] = useState<NotificationTemplate[]>([]);
  const [filter, setFilter] = useState({ type: 'all', status: 'all' });
  const [selectedNotifications, setSelectedNotifications] = useState<number[]>([]);

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    setLoading(true);
    await new Promise(resolve => setTimeout(resolve, 500));

    setNotifications([
      { id: 1, type: 'email', category: 'interview', title: 'Interview Scheduled', message: 'Your interview has been scheduled for January 23rd at 2:00 PM', recipient: 'maria.garcia@email.com', recipientType: 'candidate', status: 'delivered', createdAt: '2025-01-21 14:30:00', sentAt: '2025-01-21 14:30:05' },
      { id: 2, type: 'sms', category: 'reminder', title: 'Interview Reminder', message: 'Reminder: You have an interview tomorrow at 2:00 PM', recipient: '+1 (555) 123-4567', recipientType: 'candidate', status: 'sent', createdAt: '2025-01-21 14:00:00', sentAt: '2025-01-21 14:00:02' },
      { id: 3, type: 'email', category: 'document', title: 'Documents Required', message: 'Please upload your CNA certification to complete your application', recipient: 'john.smith@email.com', recipientType: 'candidate', status: 'read', createdAt: '2025-01-21 10:00:00', sentAt: '2025-01-21 10:00:08' },
      { id: 4, type: 'push', category: 'status', title: 'New Application', message: 'New candidate application received: Emily Davis', recipient: 'Sarah Johnson', recipientType: 'recruiter', status: 'delivered', createdAt: '2025-01-21 09:15:00', sentAt: '2025-01-21 09:15:01' },
      { id: 5, type: 'email', category: 'alert', title: 'Background Check Complete', message: 'Background check for candidate #1234 has been completed', recipient: 'recruiter@company.com', recipientType: 'recruiter', status: 'delivered', createdAt: '2025-01-21 08:30:00', sentAt: '2025-01-21 08:30:12' },
      { id: 6, type: 'sms', category: 'reminder', title: 'Follow-up Needed', message: 'Candidate Maria Garcia has not responded in 3 days', recipient: '+1 (555) 987-6543', recipientType: 'recruiter', status: 'failed', createdAt: '2025-01-21 08:00:00' },
      { id: 7, type: 'system', category: 'alert', title: 'System Maintenance', message: 'Scheduled maintenance tonight from 2:00 AM - 4:00 AM EST', recipient: 'All Users', recipientType: 'admin', status: 'pending', createdAt: '2025-01-21 07:00:00' },
    ]);

    setTemplates([
      { id: 1, name: 'Interview Confirmation', type: 'email', category: 'interview', subject: 'Interview Scheduled - {{company_name}}', body: 'Dear {{candidate_name}},\n\nYour interview has been scheduled for {{interview_date}} at {{interview_time}}.\n\nPlease arrive 10 minutes early.\n\nBest regards,\n{{recruiter_name}}', variables: ['candidate_name', 'interview_date', 'interview_time', 'company_name', 'recruiter_name'] },
      { id: 2, name: 'Interview Reminder (SMS)', type: 'sms', category: 'reminder', body: 'Reminder: Your interview is tomorrow at {{interview_time}}. Reply Y to confirm or call us to reschedule.', variables: ['interview_time'] },
      { id: 3, name: 'Document Request', type: 'email', category: 'document', subject: 'Action Required: Document Upload', body: 'Hi {{candidate_name}},\n\nTo proceed with your application, please upload the following documents:\n{{document_list}}\n\nYou can upload them through your candidate portal.', variables: ['candidate_name', 'document_list'] },
      { id: 4, name: 'Offer Letter', type: 'email', category: 'status', subject: 'Job Offer - {{position}}', body: 'Dear {{candidate_name}},\n\nWe are pleased to offer you the position of {{position}} at {{company_name}}.\n\nStart Date: {{start_date}}\nSalary: {{salary}}\n\nPlease review the attached offer letter.', variables: ['candidate_name', 'position', 'company_name', 'start_date', 'salary'] },
      { id: 5, name: 'Application Received', type: 'email', category: 'status', subject: 'Application Received', body: 'Thank you for applying, {{candidate_name}}! We have received your application and will be in touch within 24-48 hours.', variables: ['candidate_name'] },
    ]);

    setLoading(false);
  };

  const getTypeIcon = (type: string) => {
    switch (type) {
      case 'email': return <Mail className="w-4 h-4" />;
      case 'sms': return <MessageSquare className="w-4 h-4" />;
      case 'push': return <Smartphone className="w-4 h-4" />;
      case 'system': return <Bell className="w-4 h-4" />;
      default: return <Bell className="w-4 h-4" />;
    }
  };

  const getStatusBadge = (status: Notification['status']) => {
    switch (status) {
      case 'delivered':
      case 'read':
        return <span className="flex items-center gap-1 px-2 py-0.5 bg-green-500/20 text-green-400 rounded text-xs"><CheckCircle className="w-3 h-3" /> {status}</span>;
      case 'sent':
        return <span className="flex items-center gap-1 px-2 py-0.5 bg-blue-500/20 text-blue-400 rounded text-xs"><CheckCircle className="w-3 h-3" /> Sent</span>;
      case 'pending':
        return <span className="flex items-center gap-1 px-2 py-0.5 bg-yellow-500/20 text-yellow-400 rounded text-xs"><Clock className="w-3 h-3" /> Pending</span>;
      case 'failed':
        return <span className="flex items-center gap-1 px-2 py-0.5 bg-red-500/20 text-red-400 rounded text-xs"><AlertTriangle className="w-3 h-3" /> Failed</span>;
    }
  };

  const filteredNotifications = notifications.filter(n => {
    if (filter.type !== 'all' && n.type !== filter.type) return false;
    if (filter.status !== 'all' && n.status !== filter.status) return false;
    return true;
  });

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900 flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-2 border-purple-500 border-t-transparent"></div>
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
                  <Bell className="w-6 h-6 text-purple-400" />
                  Notification Center
                </h1>
                <p className="text-slate-400 text-sm">Manage all system notifications</p>
              </div>
            </div>
            <button className="flex items-center gap-2 px-4 py-2 bg-purple-600 text-white rounded-lg hover:bg-purple-700 transition-colors">
              <Mail className="w-4 h-4" />
              Send Notification
            </button>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
        {/* Stats */}
        <div className="grid grid-cols-2 md:grid-cols-5 gap-4 mb-6">
          <div className="bg-slate-800/50 rounded-xl border border-slate-700/50 p-4">
            <p className="text-slate-400 text-sm">Total Sent</p>
            <p className="text-2xl font-bold text-white">{notifications.filter(n => n.status !== 'pending').length}</p>
          </div>
          <div className="bg-slate-800/50 rounded-xl border border-slate-700/50 p-4">
            <p className="text-slate-400 text-sm">Delivered</p>
            <p className="text-2xl font-bold text-green-400">{notifications.filter(n => n.status === 'delivered' || n.status === 'read').length}</p>
          </div>
          <div className="bg-slate-800/50 rounded-xl border border-slate-700/50 p-4">
            <p className="text-slate-400 text-sm">Pending</p>
            <p className="text-2xl font-bold text-yellow-400">{notifications.filter(n => n.status === 'pending').length}</p>
          </div>
          <div className="bg-slate-800/50 rounded-xl border border-slate-700/50 p-4">
            <p className="text-slate-400 text-sm">Failed</p>
            <p className="text-2xl font-bold text-red-400">{notifications.filter(n => n.status === 'failed').length}</p>
          </div>
          <div className="bg-slate-800/50 rounded-xl border border-slate-700/50 p-4">
            <p className="text-slate-400 text-sm">Templates</p>
            <p className="text-2xl font-bold text-purple-400">{templates.length}</p>
          </div>
        </div>

        {/* Tabs */}
        <div className="flex gap-2 mb-6">
          {(['inbox', 'sent', 'templates', 'settings'] as const).map(tab => (
            <button
              key={tab}
              onClick={() => setActiveTab(tab)}
              className={`px-4 py-2 rounded-lg font-medium capitalize transition-colors ${
                activeTab === tab
                  ? 'bg-purple-600 text-white'
                  : 'bg-slate-700/50 text-slate-300 hover:bg-slate-600/50'
              }`}
            >
              {tab}
            </button>
          ))}
        </div>

        {(activeTab === 'inbox' || activeTab === 'sent') && (
          <>
            {/* Filters */}
            <div className="flex items-center gap-4 mb-4">
              <div className="relative flex-1 max-w-md">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                <input
                  type="text"
                  placeholder="Search notifications..."
                  className="w-full pl-10 pr-4 py-2 bg-slate-700/50 border border-slate-600/50 rounded-lg text-white placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-purple-500/50"
                />
              </div>
              <select
                value={filter.type}
                onChange={(e) => setFilter({ ...filter, type: e.target.value })}
                className="px-3 py-2 bg-slate-700/50 border border-slate-600/50 rounded-lg text-white focus:outline-none"
              >
                <option value="all">All Types</option>
                <option value="email">Email</option>
                <option value="sms">SMS</option>
                <option value="push">Push</option>
                <option value="system">System</option>
              </select>
              <select
                value={filter.status}
                onChange={(e) => setFilter({ ...filter, status: e.target.value })}
                className="px-3 py-2 bg-slate-700/50 border border-slate-600/50 rounded-lg text-white focus:outline-none"
              >
                <option value="all">All Status</option>
                <option value="delivered">Delivered</option>
                <option value="sent">Sent</option>
                <option value="pending">Pending</option>
                <option value="failed">Failed</option>
              </select>
            </div>

            {/* Notifications List */}
            <div className="bg-slate-800/50 rounded-xl border border-slate-700/50 overflow-hidden">
              {filteredNotifications.map(notification => (
                <div key={notification.id} className="flex items-center gap-4 p-4 border-b border-slate-700/30 hover:bg-slate-700/20 transition-colors">
                  <input
                    type="checkbox"
                    checked={selectedNotifications.includes(notification.id)}
                    onChange={(e) => {
                      if (e.target.checked) {
                        setSelectedNotifications([...selectedNotifications, notification.id]);
                      } else {
                        setSelectedNotifications(selectedNotifications.filter(id => id !== notification.id));
                      }
                    }}
                    className="w-4 h-4 rounded border-slate-600 bg-slate-700"
                  />
                  <div className={`p-2 rounded-lg ${
                    notification.type === 'email' ? 'bg-blue-500/20 text-blue-400' :
                    notification.type === 'sms' ? 'bg-green-500/20 text-green-400' :
                    notification.type === 'push' ? 'bg-purple-500/20 text-purple-400' :
                    'bg-slate-500/20 text-slate-400'
                  }`}>
                    {getTypeIcon(notification.type)}
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2">
                      <h4 className="text-white font-medium truncate">{notification.title}</h4>
                      {getStatusBadge(notification.status)}
                    </div>
                    <p className="text-sm text-slate-400 truncate">{notification.message}</p>
                    <div className="flex items-center gap-3 mt-1 text-xs text-slate-500">
                      <span className="flex items-center gap-1">
                        <User className="w-3 h-3" />
                        {notification.recipient}
                      </span>
                      <span className="flex items-center gap-1">
                        <Clock className="w-3 h-3" />
                        {notification.createdAt}
                      </span>
                    </div>
                  </div>
                  <div className="flex items-center gap-1">
                    {notification.status === 'failed' && (
                      <button className="p-2 text-slate-400 hover:text-white transition-colors" title="Retry">
                        <RefreshCw className="w-4 h-4" />
                      </button>
                    )}
                    <button className="p-2 text-slate-400 hover:text-white transition-colors" title="Archive">
                      <Archive className="w-4 h-4" />
                    </button>
                    <button className="p-2 text-slate-400 hover:text-red-400 transition-colors" title="Delete">
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </>
        )}

        {activeTab === 'templates' && (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {templates.map(template => (
              <div key={template.id} className="bg-slate-800/50 rounded-xl border border-slate-700/50 p-5">
                <div className="flex items-start justify-between mb-3">
                  <div>
                    <div className="flex items-center gap-2 mb-1">
                      <h3 className="text-white font-semibold">{template.name}</h3>
                      <span className={`px-2 py-0.5 rounded text-xs ${
                        template.type === 'email' ? 'bg-blue-500/20 text-blue-400' : 'bg-green-500/20 text-green-400'
                      }`}>
                        {template.type.toUpperCase()}
                      </span>
                    </div>
                    {template.subject && (
                      <p className="text-sm text-slate-400">Subject: {template.subject}</p>
                    )}
                  </div>
                  <button className="p-2 text-slate-400 hover:text-white transition-colors">
                    <Settings className="w-4 h-4" />
                  </button>
                </div>
                <div className="p-3 bg-slate-700/30 rounded-lg mb-3">
                  <p className="text-sm text-slate-300 whitespace-pre-wrap line-clamp-3">{template.body}</p>
                </div>
                <div className="flex flex-wrap gap-1">
                  {template.variables.map(v => (
                    <span key={v} className="px-2 py-0.5 bg-purple-500/20 text-purple-400 rounded text-xs">
                      {`{{${v}}}`}
                    </span>
                  ))}
                </div>
              </div>
            ))}
          </div>
        )}

        {activeTab === 'settings' && (
          <div className="space-y-6">
            <div className="bg-slate-800/50 rounded-xl border border-slate-700/50 p-6">
              <h3 className="text-lg font-semibold text-white mb-4">Email Settings</h3>
              <div className="space-y-4">
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm text-slate-400 mb-1">From Name</label>
                    <input type="text" defaultValue="Visiting Angels SC" className="w-full px-3 py-2 bg-slate-700/50 border border-slate-600/50 rounded-lg text-white" />
                  </div>
                  <div>
                    <label className="block text-sm text-slate-400 mb-1">Reply-To Email</label>
                    <input type="email" defaultValue="noreply@scvisitingangels.com" className="w-full px-3 py-2 bg-slate-700/50 border border-slate-600/50 rounded-lg text-white" />
                  </div>
                </div>
              </div>
            </div>

            <div className="bg-slate-800/50 rounded-xl border border-slate-700/50 p-6">
              <h3 className="text-lg font-semibold text-white mb-4">SMS Settings</h3>
              <div className="space-y-4">
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm text-slate-400 mb-1">From Number</label>
                    <input type="text" defaultValue="+1 (555) 000-0000" className="w-full px-3 py-2 bg-slate-700/50 border border-slate-600/50 rounded-lg text-white" />
                  </div>
                  <div>
                    <label className="block text-sm text-slate-400 mb-1">Provider</label>
                    <select className="w-full px-3 py-2 bg-slate-700/50 border border-slate-600/50 rounded-lg text-white">
                      <option>Twilio</option>
                      <option>MessageBird</option>
                      <option>Vonage</option>
                    </select>
                  </div>
                </div>
              </div>
            </div>

            <div className="bg-slate-800/50 rounded-xl border border-slate-700/50 p-6">
              <h3 className="text-lg font-semibold text-white mb-4">Notification Preferences</h3>
              <div className="space-y-3">
                {[
                  { label: 'Send interview reminders', enabled: true },
                  { label: 'Send document upload reminders', enabled: true },
                  { label: 'Send status change notifications', enabled: true },
                  { label: 'Send weekly pipeline reports', enabled: false },
                ].map((pref, idx) => (
                  <label key={idx} className="flex items-center justify-between p-3 bg-slate-700/30 rounded-lg cursor-pointer">
                    <span className="text-slate-300">{pref.label}</span>
                    <div className={`w-10 h-6 rounded-full transition-colors ${pref.enabled ? 'bg-purple-600' : 'bg-slate-600'}`}>
                      <div className={`w-5 h-5 rounded-full bg-white shadow transform transition-transform mt-0.5 ${pref.enabled ? 'translate-x-4.5 ml-0.5' : 'translate-x-0.5'}`} />
                    </div>
                  </label>
                ))}
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
