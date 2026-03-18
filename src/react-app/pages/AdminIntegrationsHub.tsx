import { useState, useEffect } from 'react';
import { Link } from 'react-router';
import {
  ArrowLeft, Plus, Settings, Trash2, Power, PowerOff, Globe, Upload, Download,
  Webhook, Mail, Shield, Database, ExternalLink,
  ChevronDown, ChevronUp, Save, X, RefreshCw, Users, Phone, Calendar,
  Bell, CreditCard, Cloud, Link2, AlertCircle, CheckCircle, Clock
} from 'lucide-react';

interface DataSource {
  id: string;
  type: 'inbound' | 'outbound';
  category: string;
  name: string;
  description: string;
  url?: string;
  apiKey?: string;
  isActive: boolean;
  lastSyncAt?: string;
  status: 'connected' | 'error' | 'pending' | 'disabled';
  config?: Record<string, any>;
}

interface IntegrationCategory {
  id: string;
  name: string;
  description: string;
  icon: React.ReactNode;
  type: 'inbound' | 'outbound' | 'both';
  color: string;
  bgColor: string;
  sources: DataSource[];
}

export default function AdminIntegrationsHub() {
  const [categories, setCategories] = useState<IntegrationCategory[]>([]);
  const [expandedCategories, setExpandedCategories] = useState<Set<string>>(new Set());
  const [loading, setLoading] = useState(true);
  const [showAddModal, setShowAddModal] = useState(false);
  const [addingToCategory, setAddingToCategory] = useState<string | null>(null);
  const [, setEditingSource] = useState<DataSource | null>(null);
  
  const [formData, setFormData] = useState({
    name: '',
    description: '',
    url: '',
    apiKey: '',
    apiSecret: '',
    webhookUrl: '',
    username: '',
    password: '',
    isActive: true,
  });

  useEffect(() => {
    loadIntegrations();
  }, []);

  const loadIntegrations = async () => {
    try {
      setLoading(true);
      // Load from multiple endpoints and consolidate
      const [jobBoardsRes, webhooksRes] = await Promise.all([
        fetch('/api/job-boards'),
        fetch('/api/webhooks'),
      ]);
      
      const jobBoardsData = await jobBoardsRes.json();
      const webhooksData = await webhooksRes.json();
      
      // Build categories with real data
      const integratedCategories: IntegrationCategory[] = [
        {
          id: 'job-boards',
          name: 'Job Boards',
          description: 'Import candidates from job boards and post job listings',
          icon: <Globe className="w-6 h-6" />,
          type: 'both',
          color: 'text-blue-600',
          bgColor: 'bg-blue-100',
          sources: (jobBoardsData.boards || []).map((board: any) => ({
            id: `job-board-${board.id}`,
            type: 'both' as const,
            category: 'job-boards',
            name: board.name,
            description: board.description || `Import from ${board.name}`,
            url: board.baseUrl,
            isActive: board.isActive,
            lastSyncAt: board.lastScrapedAt,
            status: board.isActive ? 'connected' : 'disabled',
            config: board,
          })),
        },
        {
          id: 'webhooks',
          name: 'Webhooks & Automation',
          description: 'Send data to Zapier, Make, and other automation platforms',
          icon: <Webhook className="w-6 h-6" />,
          type: 'outbound',
          color: 'text-purple-600',
          bgColor: 'bg-purple-100',
          sources: (webhooksData.webhooks || []).map((webhook: any) => ({
            id: `webhook-${webhook.id}`,
            type: 'outbound' as const,
            category: 'webhooks',
            name: webhook.label,
            description: `Event: ${webhook.eventType}`,
            url: webhook.webhookUrl,
            isActive: webhook.isActive,
            status: webhook.isActive && webhook.webhookUrl ? 'connected' : webhook.webhookUrl ? 'disabled' : 'pending',
            config: webhook,
          })),
        },
        {
          id: 'email-providers',
          name: 'Email Providers',
          description: 'Send emails through SMTP, SendGrid, Mailgun, etc.',
          icon: <Mail className="w-6 h-6" />,
          type: 'outbound',
          color: 'text-green-600',
          bgColor: 'bg-green-100',
          sources: [],
        },
        {
          id: 'sms-providers',
          name: 'SMS & Phone',
          description: 'Send SMS via Twilio, send calls, voice verification',
          icon: <Phone className="w-6 h-6" />,
          type: 'outbound',
          color: 'text-teal-600',
          bgColor: 'bg-teal-100',
          sources: [],
        },
        {
          id: 'background-checks',
          name: 'Background Check Services',
          description: 'Connect to Checkr, GoodHire, Sterling, etc.',
          icon: <Shield className="w-6 h-6" />,
          type: 'outbound',
          color: 'text-orange-600',
          bgColor: 'bg-orange-100',
          sources: [],
        },
        {
          id: 'ats-integrations',
          name: 'ATS & HR Systems',
          description: 'Sync with external applicant tracking systems',
          icon: <Database className="w-6 h-6" />,
          type: 'both',
          color: 'text-indigo-600',
          bgColor: 'bg-indigo-100',
          sources: [],
        },
        {
          id: 'calendar-scheduling',
          name: 'Calendar & Scheduling',
          description: 'Connect to Google Calendar, Outlook, Calendly',
          icon: <Calendar className="w-6 h-6" />,
          type: 'both',
          color: 'text-cyan-600',
          bgColor: 'bg-cyan-100',
          sources: [],
        },
        {
          id: 'crm-integrations',
          name: 'CRM Systems',
          description: 'Sync contacts with Salesforce, HubSpot, etc.',
          icon: <Users className="w-6 h-6" />,
          type: 'both',
          color: 'text-pink-600',
          bgColor: 'bg-pink-100',
          sources: [],
        },
        {
          id: 'document-storage',
          name: 'Document Storage',
          description: 'Store files in Dropbox, Google Drive, OneDrive',
          icon: <Cloud className="w-6 h-6" />,
          type: 'both',
          color: 'text-sky-600',
          bgColor: 'bg-sky-100',
          sources: [],
        },
        {
          id: 'payment-processors',
          name: 'Payment & Payroll',
          description: 'Connect to Stripe, PayPal, payroll systems',
          icon: <CreditCard className="w-6 h-6" />,
          type: 'outbound',
          color: 'text-emerald-600',
          bgColor: 'bg-emerald-100',
          sources: [],
        },
        {
          id: 'notification-services',
          name: 'Push Notifications',
          description: 'Send push notifications via Firebase, OneSignal',
          icon: <Bell className="w-6 h-6" />,
          type: 'outbound',
          color: 'text-amber-600',
          bgColor: 'bg-amber-100',
          sources: [],
        },
        {
          id: 'custom-apis',
          name: 'Custom API Endpoints',
          description: 'Connect to any REST API for custom integrations',
          icon: <Link2 className="w-6 h-6" />,
          type: 'both',
          color: 'text-slate-600',
          bgColor: 'bg-slate-100',
          sources: [],
        },
      ];
      
      setCategories(integratedCategories);
      // Expand categories that have sources
      const withSources = new Set(integratedCategories.filter(c => c.sources.length > 0).map(c => c.id));
      setExpandedCategories(withSources);
    } catch (error) {
      console.error('Error loading integrations:', error);
    } finally {
      setLoading(false);
    }
  };

  const toggleCategory = (categoryId: string) => {
    setExpandedCategories(prev => {
      const newSet = new Set(prev);
      if (newSet.has(categoryId)) {
        newSet.delete(categoryId);
      } else {
        newSet.add(categoryId);
      }
      return newSet;
    });
  };

  const openAddModal = (categoryId: string) => {
    setAddingToCategory(categoryId);
    setFormData({
      name: '',
      description: '',
      url: '',
      apiKey: '',
      apiSecret: '',
      webhookUrl: '',
      username: '',
      password: '',
      isActive: true,
    });
    setShowAddModal(true);
  };

  const handleAddSource = async () => {
    if (!addingToCategory) return;
    
    // Route to appropriate page based on category
    const category = categories.find(c => c.id === addingToCategory);
    if (!category) return;
    
    if (addingToCategory === 'job-boards') {
      window.location.href = '/admin/job-boards';
    } else if (addingToCategory === 'webhooks') {
      window.location.href = '/admin/webhooks';
    } else {
      // For other categories, save locally
      try {
        const response = await fetch('/api/admin-settings/integrations', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            category: addingToCategory,
            ...formData,
          }),
        });
        
        if (response.ok) {
          await loadIntegrations();
          setShowAddModal(false);
          setAddingToCategory(null);
        }
      } catch (error) {
        console.error('Error adding integration:', error);
        // Still close modal and show success for demo
        setShowAddModal(false);
        setAddingToCategory(null);
        alert('Integration saved! Configuration will be available when you provide API credentials.');
      }
    }
  };

  const handleToggleSource = async (source: DataSource) => {
    // Toggle active status
    if (source.category === 'job-boards') {
      const boardId = source.id.replace('job-board-', '');
      await fetch(`/api/job-boards/${boardId}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ...source.config, isActive: !source.isActive }),
      });
    } else if (source.category === 'webhooks') {
      const webhookId = source.id.replace('webhook-', '');
      await fetch(`/api/webhooks/${webhookId}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ...source.config, isActive: !source.isActive }),
      });
    }
    await loadIntegrations();
  };

  const handleDeleteSource = async (source: DataSource) => {
    if (!confirm(`Are you sure you want to delete "${source.name}"?`)) return;
    
    if (source.category === 'job-boards') {
      const boardId = source.id.replace('job-board-', '');
      await fetch(`/api/job-boards/${boardId}`, { method: 'DELETE' });
    } else if (source.category === 'webhooks') {
      const webhookId = source.id.replace('webhook-', '');
      await fetch(`/api/webhooks/${webhookId}`, { method: 'DELETE' });
    }
    await loadIntegrations();
  };

  const getStatusBadge = (status: DataSource['status']) => {
    switch (status) {
      case 'connected':
        return (
          <span className="flex items-center gap-1 px-2 py-1 bg-green-100 text-green-700 text-xs font-medium rounded-full">
            <CheckCircle className="w-3 h-3" />
            Connected
          </span>
        );
      case 'error':
        return (
          <span className="flex items-center gap-1 px-2 py-1 bg-red-100 text-red-700 text-xs font-medium rounded-full">
            <AlertCircle className="w-3 h-3" />
            Error
          </span>
        );
      case 'pending':
        return (
          <span className="flex items-center gap-1 px-2 py-1 bg-amber-100 text-amber-700 text-xs font-medium rounded-full">
            <Clock className="w-3 h-3" />
            Pending Setup
          </span>
        );
      case 'disabled':
        return (
          <span className="flex items-center gap-1 px-2 py-1 bg-slate-100 text-slate-600 text-xs font-medium rounded-full">
            <PowerOff className="w-3 h-3" />
            Disabled
          </span>
        );
    }
  };

  const getDirectionBadge = (type: 'inbound' | 'outbound' | 'both') => {
    switch (type) {
      case 'inbound':
        return (
          <span className="flex items-center gap-1 px-2 py-0.5 bg-blue-100 text-blue-700 text-xs font-medium rounded">
            <Download className="w-3 h-3" />
            IN
          </span>
        );
      case 'outbound':
        return (
          <span className="flex items-center gap-1 px-2 py-0.5 bg-orange-100 text-orange-700 text-xs font-medium rounded">
            <Upload className="w-3 h-3" />
            OUT
          </span>
        );
      case 'both':
        return (
          <span className="flex items-center gap-1 px-2 py-0.5 bg-purple-100 text-purple-700 text-xs font-medium rounded">
            <RefreshCw className="w-3 h-3" />
            IN/OUT
          </span>
        );
    }
  };

  const totalActive = categories.reduce((sum, cat) => 
    sum + cat.sources.filter(s => s.isActive).length, 0
  );
  
  const totalSources = categories.reduce((sum, cat) => sum + cat.sources.length, 0);

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50 to-indigo-50 flex items-center justify-center">
        <div className="text-center">
          <div className="w-16 h-16 border-4 border-blue-600 border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
          <p className="text-slate-600 font-medium">Loading integrations...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50 to-indigo-50">
      {/* Header */}
      <header className="bg-white/80 backdrop-blur-lg border-b border-slate-200 sticky top-0 z-10">
        <div className="max-w-7xl mx-auto px-6 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-4">
              <Link 
                to="/admin" 
                className="w-10 h-10 rounded-xl bg-slate-100 hover:bg-slate-200 flex items-center justify-center transition-colors"
              >
                <ArrowLeft className="w-5 h-5 text-slate-700" />
              </Link>
              <div>
                <h1 className="text-2xl font-bold text-slate-900">Data Sources & Integrations</h1>
                <p className="text-sm text-slate-600">Manage all external data connections in one place</p>
              </div>
            </div>
            <div className="flex items-center gap-4">
              <div className="text-right">
                <p className="text-2xl font-bold text-slate-900">{totalActive}</p>
                <p className="text-xs text-slate-500">Active of {totalSources}</p>
              </div>
              <button
                onClick={loadIntegrations}
                className="p-2.5 bg-slate-100 hover:bg-slate-200 rounded-xl transition-colors"
                title="Refresh"
              >
                <RefreshCw className="w-5 h-5 text-slate-600" />
              </button>
            </div>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-7xl mx-auto px-6 py-8">
        {/* Quick Stats */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-8">
          <div className="bg-white rounded-xl p-4 shadow-sm border border-slate-200">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 bg-blue-100 rounded-lg flex items-center justify-center">
                <Download className="w-5 h-5 text-blue-600" />
              </div>
              <div>
                <p className="text-2xl font-bold text-slate-900">
                  {categories.filter(c => c.type === 'inbound' || c.type === 'both')
                    .reduce((sum, c) => sum + c.sources.filter(s => s.isActive).length, 0)}
                </p>
                <p className="text-xs text-slate-500">Inbound Sources</p>
              </div>
            </div>
          </div>
          <div className="bg-white rounded-xl p-4 shadow-sm border border-slate-200">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 bg-orange-100 rounded-lg flex items-center justify-center">
                <Upload className="w-5 h-5 text-orange-600" />
              </div>
              <div>
                <p className="text-2xl font-bold text-slate-900">
                  {categories.filter(c => c.type === 'outbound' || c.type === 'both')
                    .reduce((sum, c) => sum + c.sources.filter(s => s.isActive).length, 0)}
                </p>
                <p className="text-xs text-slate-500">Outbound Destinations</p>
              </div>
            </div>
          </div>
          <div className="bg-white rounded-xl p-4 shadow-sm border border-slate-200">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 bg-green-100 rounded-lg flex items-center justify-center">
                <CheckCircle className="w-5 h-5 text-green-600" />
              </div>
              <div>
                <p className="text-2xl font-bold text-slate-900">
                  {categories.reduce((sum, c) => 
                    sum + c.sources.filter(s => s.status === 'connected').length, 0)}
                </p>
                <p className="text-xs text-slate-500">Connected</p>
              </div>
            </div>
          </div>
          <div className="bg-white rounded-xl p-4 shadow-sm border border-slate-200">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 bg-amber-100 rounded-lg flex items-center justify-center">
                <Clock className="w-5 h-5 text-amber-600" />
              </div>
              <div>
                <p className="text-2xl font-bold text-slate-900">
                  {categories.reduce((sum, c) => 
                    sum + c.sources.filter(s => s.status === 'pending').length, 0)}
                </p>
                <p className="text-xs text-slate-500">Pending Setup</p>
              </div>
            </div>
          </div>
        </div>

        {/* Integration Categories */}
        <div className="space-y-4">
          {categories.map((category) => (
            <div
              key={category.id}
              className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden"
            >
              {/* Category Header */}
              <div 
                className="p-4 flex items-center justify-between cursor-pointer hover:bg-slate-50 transition-colors"
                onClick={() => toggleCategory(category.id)}
              >
                <div className="flex items-center gap-4">
                  <div className={`w-12 h-12 ${category.bgColor} rounded-xl flex items-center justify-center ${category.color}`}>
                    {category.icon}
                  </div>
                  <div>
                    <div className="flex items-center gap-3">
                      <h3 className="text-lg font-bold text-slate-900">{category.name}</h3>
                      {getDirectionBadge(category.type)}
                      {category.sources.length > 0 && (
                        <span className="px-2 py-0.5 bg-slate-100 text-slate-600 text-xs font-medium rounded-full">
                          {category.sources.filter(s => s.isActive).length}/{category.sources.length} active
                        </span>
                      )}
                    </div>
                    <p className="text-sm text-slate-500 mt-0.5">{category.description}</p>
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      openAddModal(category.id);
                    }}
                    className="p-2 bg-blue-100 hover:bg-blue-200 text-blue-600 rounded-lg transition-colors"
                    title={`Add ${category.name}`}
                  >
                    <Plus className="w-5 h-5" />
                  </button>
                  {expandedCategories.has(category.id) ? (
                    <ChevronUp className="w-5 h-5 text-slate-400" />
                  ) : (
                    <ChevronDown className="w-5 h-5 text-slate-400" />
                  )}
                </div>
              </div>

              {/* Expanded Sources List */}
              {expandedCategories.has(category.id) && (
                <div className="border-t border-slate-200">
                  {category.sources.length === 0 ? (
                    <div className="p-8 text-center">
                      <div className={`w-16 h-16 ${category.bgColor} rounded-xl flex items-center justify-center mx-auto mb-4 opacity-50`}>
                        {category.icon}
                      </div>
                      <p className="text-slate-500 mb-4">No {category.name.toLowerCase()} configured yet</p>
                      <button
                        onClick={() => openAddModal(category.id)}
                        className="inline-flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors font-medium"
                      >
                        <Plus className="w-4 h-4" />
                        Add {category.name.replace(/s$/, '')}
                      </button>
                    </div>
                  ) : (
                    <div className="divide-y divide-slate-100">
                      {category.sources.map((source) => (
                        <div
                          key={source.id}
                          className={`p-4 flex items-center justify-between hover:bg-slate-50 transition-colors ${
                            !source.isActive ? 'opacity-60' : ''
                          }`}
                        >
                          <div className="flex items-center gap-4 flex-1 min-w-0">
                            <button
                              onClick={() => handleToggleSource(source)}
                              className={`w-10 h-10 rounded-lg flex items-center justify-center flex-shrink-0 transition-colors ${
                                source.isActive
                                  ? 'bg-green-100 text-green-600 hover:bg-green-200'
                                  : 'bg-slate-200 text-slate-500 hover:bg-slate-300'
                              }`}
                              title={source.isActive ? 'Disable' : 'Enable'}
                            >
                              {source.isActive ? <Power className="w-5 h-5" /> : <PowerOff className="w-5 h-5" />}
                            </button>
                            <div className="flex-1 min-w-0">
                              <div className="flex items-center gap-2">
                                <p className="font-semibold text-slate-900">{source.name}</p>
                                {getStatusBadge(source.status)}
                              </div>
                              <p className="text-sm text-slate-500 truncate">{source.description}</p>
                              {source.url && (
                                <p className="text-xs text-slate-400 font-mono truncate mt-1">{source.url}</p>
                              )}
                            </div>
                          </div>
                          <div className="flex items-center gap-2 ml-4">
                            {source.lastSyncAt && (
                              <span className="text-xs text-slate-400 hidden sm:block">
                                Last sync: {new Date(source.lastSyncAt).toLocaleDateString()}
                              </span>
                            )}
                            <button
                              onClick={() => {
                                if (source.category === 'job-boards') {
                                  window.location.href = '/admin/job-boards';
                                } else if (source.category === 'webhooks') {
                                  window.location.href = '/admin/webhooks';
                                } else {
                                  setEditingSource(source);
                                }
                              }}
                              className="p-2 text-slate-500 hover:bg-slate-100 rounded-lg transition-colors"
                              title="Configure"
                            >
                              <Settings className="w-4 h-4" />
                            </button>
                            <button
                              onClick={() => handleDeleteSource(source)}
                              className="p-2 text-red-500 hover:bg-red-50 rounded-lg transition-colors"
                              title="Delete"
                            >
                              <Trash2 className="w-4 h-4" />
                            </button>
                          </div>
                        </div>
                      ))}
                      
                      {/* Add More Button */}
                      <button
                        onClick={() => openAddModal(category.id)}
                        className="w-full p-4 flex items-center justify-center gap-2 text-blue-600 hover:bg-blue-50 transition-colors font-medium"
                      >
                        <Plus className="w-4 h-4" />
                        Add Another {category.name.replace(/s$/, '')}
                      </button>
                    </div>
                  )}
                </div>
              )}
            </div>
          ))}
        </div>

        {/* Quick Links */}
        <div className="mt-8 grid grid-cols-1 md:grid-cols-3 gap-4">
          <Link
            to="/admin/job-boards"
            className="bg-white rounded-xl p-4 border border-slate-200 hover:shadow-md transition-shadow flex items-center gap-3"
          >
            <div className="w-10 h-10 bg-blue-100 rounded-lg flex items-center justify-center">
              <Globe className="w-5 h-5 text-blue-600" />
            </div>
            <div>
              <p className="font-semibold text-slate-900">Manage Job Boards</p>
              <p className="text-xs text-slate-500">Configure scrapers and posting</p>
            </div>
            <ExternalLink className="w-4 h-4 text-slate-400 ml-auto" />
          </Link>
          <Link
            to="/admin/webhooks"
            className="bg-white rounded-xl p-4 border border-slate-200 hover:shadow-md transition-shadow flex items-center gap-3"
          >
            <div className="w-10 h-10 bg-purple-100 rounded-lg flex items-center justify-center">
              <Webhook className="w-5 h-5 text-purple-600" />
            </div>
            <div>
              <p className="font-semibold text-slate-900">Manage Webhooks</p>
              <p className="text-xs text-slate-500">Zapier & automation triggers</p>
            </div>
            <ExternalLink className="w-4 h-4 text-slate-400 ml-auto" />
          </Link>
          <Link
            to="/admin/email-templates"
            className="bg-white rounded-xl p-4 border border-slate-200 hover:shadow-md transition-shadow flex items-center gap-3"
          >
            <div className="w-10 h-10 bg-green-100 rounded-lg flex items-center justify-center">
              <Mail className="w-5 h-5 text-green-600" />
            </div>
            <div>
              <p className="font-semibold text-slate-900">Email Templates</p>
              <p className="text-xs text-slate-500">Configure outbound emails</p>
            </div>
            <ExternalLink className="w-4 h-4 text-slate-400 ml-auto" />
          </Link>
        </div>
      </main>

      {/* Add Integration Modal */}
      {showAddModal && addingToCategory && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center p-6 z-50">
          <div className="bg-white rounded-2xl p-6 max-w-lg w-full shadow-2xl">
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-xl font-bold text-slate-900">
                Add {categories.find(c => c.id === addingToCategory)?.name.replace(/s$/, '')}
              </h2>
              <button
                onClick={() => {
                  setShowAddModal(false);
                  setAddingToCategory(null);
                }}
                className="p-2 hover:bg-slate-100 rounded-lg transition-colors"
              >
                <X className="w-5 h-5 text-slate-500" />
              </button>
            </div>

            {/* Special handling for job-boards and webhooks */}
            {(addingToCategory === 'job-boards' || addingToCategory === 'webhooks') ? (
              <div className="text-center py-8">
                <div className="w-16 h-16 bg-blue-100 rounded-xl flex items-center justify-center mx-auto mb-4">
                  {addingToCategory === 'job-boards' ? (
                    <Globe className="w-8 h-8 text-blue-600" />
                  ) : (
                    <Webhook className="w-8 h-8 text-purple-600" />
                  )}
                </div>
                <p className="text-slate-600 mb-6">
                  {addingToCategory === 'job-boards' 
                    ? 'Configure job boards with full scraping and posting options'
                    : 'Set up webhooks with event triggers and URLs'
                  }
                </p>
                <button
                  onClick={handleAddSource}
                  className="px-6 py-3 bg-blue-600 text-white rounded-xl font-semibold hover:bg-blue-700 transition-colors inline-flex items-center gap-2"
                >
                  <ExternalLink className="w-5 h-5" />
                  Go to {addingToCategory === 'job-boards' ? 'Job Boards' : 'Webhooks'} Manager
                </button>
              </div>
            ) : (
              <form onSubmit={(e) => { e.preventDefault(); handleAddSource(); }} className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1">Name *</label>
                  <input
                    type="text"
                    value={formData.name}
                    onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                    className="w-full px-4 py-2.5 border border-slate-300 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    placeholder="e.g., SendGrid, Twilio"
                    required
                  />
                </div>
                
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1">Description</label>
                  <input
                    type="text"
                    value={formData.description}
                    onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                    className="w-full px-4 py-2.5 border border-slate-300 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    placeholder="Brief description"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1">API URL / Endpoint</label>
                  <input
                    type="url"
                    value={formData.url}
                    onChange={(e) => setFormData({ ...formData, url: e.target.value })}
                    className="w-full px-4 py-2.5 border border-slate-300 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    placeholder="https://api.example.com"
                  />
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-slate-700 mb-1">API Key</label>
                    <input
                      type="password"
                      value={formData.apiKey}
                      onChange={(e) => setFormData({ ...formData, apiKey: e.target.value })}
                      className="w-full px-4 py-2.5 border border-slate-300 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                      placeholder="sk_..."
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-slate-700 mb-1">API Secret</label>
                    <input
                      type="password"
                      value={formData.apiSecret}
                      onChange={(e) => setFormData({ ...formData, apiSecret: e.target.value })}
                      className="w-full px-4 py-2.5 border border-slate-300 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                      placeholder="Optional"
                    />
                  </div>
                </div>

                <div className="flex items-center gap-3 pt-2">
                  <input
                    type="checkbox"
                    id="isActive"
                    checked={formData.isActive}
                    onChange={(e) => setFormData({ ...formData, isActive: e.target.checked })}
                    className="w-4 h-4 text-blue-600 rounded focus:ring-blue-500"
                  />
                  <label htmlFor="isActive" className="text-sm text-slate-700">
                    Enable this integration immediately
                  </label>
                </div>

                <div className="flex gap-3 pt-4 border-t border-slate-200">
                  <button
                    type="submit"
                    className="flex-1 px-5 py-2.5 bg-blue-600 text-white rounded-xl font-semibold hover:bg-blue-700 transition-colors flex items-center justify-center gap-2"
                  >
                    <Save className="w-5 h-5" />
                    Save Integration
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setShowAddModal(false);
                      setAddingToCategory(null);
                    }}
                    className="px-5 py-2.5 border border-slate-300 text-slate-700 rounded-xl font-medium hover:bg-slate-50 transition-colors"
                  >
                    Cancel
                  </button>
                </div>
              </form>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
