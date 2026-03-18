import { useState, useEffect } from "react";
import { Link } from "react-router";
import { Settings, Webhook, Zap, MessageSquare, Users, Building2, Phone, Save, Plus, Trash2, Edit2, ToggleLeft, ToggleRight, ArrowLeft, Key, Globe, Database } from "lucide-react";

interface Setting {
  id: number;
  setting_category: string;
  setting_key: string;
  setting_value: string;
  setting_type: string;
  display_name: string;
  description: string;
  options?: string;
  is_editable: boolean;
}

interface WebhookEndpoint {
  id: number;
  name: string;
  url: string;
  event_type: string;
  is_active: boolean;
  secret_key?: string;
  retry_count: number;
  timeout_seconds: number;
  last_status?: string;
  error_count: number;
}

interface AutomationRule {
  id: number;
  name: string;
  description: string;
  trigger_type: string;
  action_type: string;
  is_active: boolean;
  priority: number;
  execution_count: number;
}

interface InterviewQuestion {
  id: number;
  question_text: string;
  question_category: string;
  interview_type: string;
  weight: number;
  is_required: boolean;
  display_order: number;
}

const TABS = [
  { id: 'company', label: 'Company Info', icon: Building2, gradient: 'from-blue-500 to-indigo-600' },
  { id: 'recruiting', label: 'Recruiting', icon: Users, gradient: 'from-purple-500 to-pink-600' },
  { id: 'communications', label: 'Communications', icon: MessageSquare, gradient: 'from-emerald-500 to-teal-600' },
  { id: 'interviews', label: 'Interviews', icon: Phone, gradient: 'from-amber-500 to-orange-600' },
  { id: 'apis', label: 'API Keys', icon: Key, gradient: 'from-rose-500 to-red-600' },
  { id: 'webhooks', label: 'Zapier Webhooks', icon: Globe, gradient: 'from-cyan-500 to-blue-600' },
  { id: 'automation', label: 'Automation', icon: Zap, gradient: 'from-violet-500 to-purple-600' },
  { id: 'questions', label: 'Questions', icon: Database, gradient: 'from-lime-500 to-green-600' },
];

export default function AdminSettings() {
  const [activeTab, setActiveTab] = useState<string>('company');
  const [settings, setSettings] = useState<Record<string, Setting[]>>({});
  const [webhooks, setWebhooks] = useState<WebhookEndpoint[]>([]);
  const [automationRules, setAutomationRules] = useState<AutomationRule[]>([]);
  const [interviewQuestions, setInterviewQuestions] = useState<InterviewQuestion[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [editingValues, setEditingValues] = useState<Record<string, string>>({});

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    setLoading(true);
    try {
      const [settingsRes, webhooksRes, rulesRes, questionsRes] = await Promise.all([
        fetch('/api/system-settings'),
        fetch('/api/webhooks-management'),
        fetch('/api/automation-rules'),
        fetch('/api/interview-questions-management')
      ]);

      const [settingsData, webhooksData, rulesData, questionsData] = await Promise.all([
        settingsRes.json(),
        webhooksRes.json(),
        rulesRes.json(),
        questionsRes.json()
      ]);

      setSettings(settingsData.settings || {});
      setWebhooks(webhooksData.webhooks || []);
      setAutomationRules(rulesData.rules || []);
      setInterviewQuestions(questionsData.questions || []);

      const initialValues: Record<string, string> = {};
      const allSettings = Object.values(settingsData.settings || {}).flat() as Setting[];
      allSettings.forEach((setting) => {
        initialValues[setting.setting_key] = setting.setting_value;
      });
      setEditingValues(initialValues);
    } catch (error) {
      console.error("Error loading settings:", error);
    } finally {
      setLoading(false);
    }
  };

  const handleSaveSettings = async () => {
    setSaving(true);
    try {
      const updates = Object.entries(editingValues).map(([key, value]) => ({ key, value }));
      
      await fetch('/api/system-settings/bulk-update', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ updates })
      });

      await loadData();
      alert('Settings saved successfully');
    } catch (error) {
      console.error("Error saving settings:", error);
      alert('Error saving settings');
    } finally {
      setSaving(false);
    }
  };

  const handleTestAPI = async (apiType: string) => {
    try {
      const apiKey = editingValues[`${apiType}_api_key`] || editingValues[`${apiType}_account_sid`];
      const response = await fetch(`/api/system-settings/test-api/${apiType}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ apiKey })
      });
      const result = await response.json();
      alert(result.success ? `✓ ${result.message}` : `✗ ${result.message}`);
    } catch (error) {
      alert('Connection test failed: ' + (error as Error).message);
    }
  };

  const handleTestWebhook = async (webhookKey: string) => {
    try {
      const webhookUrl = editingValues[webhookKey];
      if (!webhookUrl) {
        alert('Please enter a webhook URL first');
        return;
      }
      
      const response = await fetch('/api/system-settings/test-webhook', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ webhookUrl })
      });
      const result = await response.json();
      alert(result.success ? `✓ ${result.message}` : `✗ ${result.message}`);
    } catch (error) {
      alert('Webhook test failed: ' + (error as Error).message);
    }
  };

  const handleToggleWebhook = async (id: number) => {
    const webhook = webhooks.find(w => w.id === id);
    if (!webhook) return;

    await fetch(`/api/webhooks-management/${id}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ ...webhook, isActive: !webhook.is_active })
    });

    await loadData();
  };

  const handleToggleRule = async (id: number) => {
    await fetch(`/api/automation-rules/${id}/toggle`, { method: 'POST' });
    await loadData();
  };

  const handleTestWebhookManagement = async (id: number) => {
    try {
      const response = await fetch(`/api/webhooks-management/${id}/test`, { method: 'POST' });
      const result = await response.json();
      alert(result.success ? `Webhook test successful! Status: ${result.status}` : `Webhook test failed: ${result.error || result.statusText}`);
      await loadData();
    } catch (error) {
      alert('Webhook test failed: ' + (error as Error).message);
    }
  };

  const renderSettingInput = (setting: Setting) => {
    const value = editingValues[setting.setting_key] || '';

    if (setting.setting_type === 'boolean') {
      return (
        <label className="flex items-center cursor-pointer">
          <input
            type="checkbox"
            checked={value === '1' || value === 'true'}
            onChange={(e) => setEditingValues({
              ...editingValues,
              [setting.setting_key]: e.target.checked ? '1' : '0'
            })}
            className="mr-3 w-5 h-5 text-indigo-600 rounded focus:ring-indigo-500 border-2 border-indigo-300"
          />
          <span className="text-sm text-gray-700 font-medium">{setting.description}</span>
        </label>
      );
    }

    if (setting.setting_type === 'select' && setting.options) {
      const options = setting.options.split(',');
      return (
        <select
          value={value}
          onChange={(e) => setEditingValues({
            ...editingValues,
            [setting.setting_key]: e.target.value
          })}
          className="w-full px-4 py-3 border-2 border-indigo-200 rounded-xl focus:ring-4 focus:ring-indigo-100 focus:border-indigo-400 font-medium bg-white"
        >
          {options.map(opt => (
            <option key={opt} value={opt}>{opt}</option>
          ))}
        </select>
      );
    }

    return (
      <input
        type={setting.setting_type === 'number' ? 'number' : setting.setting_type === 'email' ? 'email' : 'text'}
        value={value}
        onChange={(e) => setEditingValues({
          ...editingValues,
          [setting.setting_key]: e.target.value
        })}
        className="w-full px-4 py-3 border-2 border-indigo-200 rounded-xl focus:ring-4 focus:ring-indigo-100 focus:border-indigo-400 font-medium bg-gradient-to-r from-white to-indigo-50"
        placeholder={setting.description}
      />
    );
  };

  const renderSettingsSection = (category: string) => {
    const categorySettings = settings[category] || [];
    const colors = [
      { bg: 'from-blue-50 to-indigo-50', border: 'border-blue-200' },
      { bg: 'from-purple-50 to-pink-50', border: 'border-purple-200' },
      { bg: 'from-emerald-50 to-teal-50', border: 'border-emerald-200' },
      { bg: 'from-amber-50 to-orange-50', border: 'border-amber-200' },
    ];

    return (
      <div className="space-y-4">
        {categorySettings.map((setting, index) => {
          const color = colors[index % colors.length];
          return (
            <div key={setting.id} className={`bg-gradient-to-r ${color.bg} p-5 rounded-xl border-2 ${color.border} hover:shadow-lg transition-all`}>
              <label className="block text-sm font-bold text-gray-800 mb-3">
                {setting.display_name}
              </label>
              {renderSettingInput(setting)}
              {setting.setting_type !== 'boolean' && (
                <p className="mt-2 text-xs text-gray-600 font-medium">{setting.description}</p>
              )}
            </div>
          );
        })}
        {categorySettings.length === 0 && (
          <div className="text-center py-12 bg-gradient-to-r from-gray-50 to-slate-50 rounded-xl border-2 border-gray-200">
            <Settings className="w-12 h-12 mx-auto mb-3 text-gray-400" />
            <p className="text-gray-500 font-medium">No settings configured for this category</p>
          </div>
        )}
      </div>
    );
  };

  const renderAPISettings = () => {
    const apiSettings = settings['apis'] || [];
    const scrapingSettings = settings['scraping'] || [];
    
    const apiGroups = [
      { name: 'AI & Communication', apis: ['openai', 'heygen', 'elevenlabs'], color: { bg: 'from-purple-50 to-pink-50', border: 'border-purple-300', icon: 'from-purple-500 to-pink-600' }, settings: apiSettings.filter(s => ['openai_api_key', 'heygen_api_key', 'elevenlabs_api_key'].includes(s.setting_key)) },
      { name: 'Phone & SMS', apis: ['twilio'], color: { bg: 'from-blue-50 to-cyan-50', border: 'border-blue-300', icon: 'from-blue-500 to-cyan-600' }, settings: apiSettings.filter(s => ['twilio_account_sid', 'twilio_auth_token', 'twilio_phone_number'].includes(s.setting_key)) },
      { name: 'Web Scraping', apis: ['firecrawl'], color: { bg: 'from-emerald-50 to-teal-50', border: 'border-emerald-300', icon: 'from-emerald-500 to-teal-600' }, settings: [...apiSettings.filter(s => s.setting_key === 'firecrawl_api_key'), ...scrapingSettings] },
      { name: 'File Storage', apis: ['dropbox'], color: { bg: 'from-amber-50 to-orange-50', border: 'border-amber-300', icon: 'from-amber-500 to-orange-600' }, settings: apiSettings.filter(s => s.setting_key === 'dropbox_access_token') }
    ];

    return (
      <div className="space-y-6">
        {apiGroups.map((group) => (
          <div key={group.name} className={`bg-gradient-to-br ${group.color.bg} p-6 rounded-2xl border-2 ${group.color.border} shadow-lg`}>
            <div className="flex items-center gap-3 mb-5">
              <div className={`w-10 h-10 bg-gradient-to-br ${group.color.icon} rounded-xl flex items-center justify-center shadow-lg`}>
                <Key className="w-5 h-5 text-white" />
              </div>
              <h3 className="text-lg font-bold text-gray-900">{group.name}</h3>
            </div>
            <div className="space-y-4">
              {group.settings.map(setting => (
                <div key={setting.id} className="bg-white/80 p-4 rounded-xl border border-white/50 shadow-sm">
                  <label className="block text-sm font-bold text-gray-700 mb-2">
                    {setting.display_name}
                  </label>
                  <div className="flex gap-3">
                    <div className="flex-1">
                      {renderSettingInput(setting)}
                    </div>
                    {group.apis.length > 0 && setting.setting_key.includes('api_key') && (
                      <button
                        onClick={() => handleTestAPI(group.apis[0])}
                        className="px-4 py-2.5 bg-gradient-to-r from-gray-100 to-slate-100 hover:from-gray-200 hover:to-slate-200 text-gray-700 rounded-xl font-bold text-sm whitespace-nowrap border-2 border-gray-200 transition-all"
                      >
                        Test
                      </button>
                    )}
                    {setting.setting_key === 'twilio_account_sid' && (
                      <button
                        onClick={() => handleTestAPI('twilio')}
                        className="px-4 py-2.5 bg-gradient-to-r from-gray-100 to-slate-100 hover:from-gray-200 hover:to-slate-200 text-gray-700 rounded-xl font-bold text-sm whitespace-nowrap border-2 border-gray-200 transition-all"
                      >
                        Test
                      </button>
                    )}
                    {setting.setting_key === 'dropbox_access_token' && (
                      <button
                        onClick={() => handleTestAPI('dropbox')}
                        className="px-4 py-2.5 bg-gradient-to-r from-gray-100 to-slate-100 hover:from-gray-200 hover:to-slate-200 text-gray-700 rounded-xl font-bold text-sm whitespace-nowrap border-2 border-gray-200 transition-all"
                      >
                        Test
                      </button>
                    )}
                  </div>
                  <p className="text-xs text-gray-600 mt-2 font-medium">{setting.description}</p>
                </div>
              ))}
              {group.settings.length === 0 && (
                <div className="bg-white/60 p-4 rounded-xl text-center">
                  <p className="text-gray-500 text-sm font-medium">No API keys configured</p>
                </div>
              )}
            </div>
          </div>
        ))}
      </div>
    );
  };

  const renderWebhookSettings = () => {
    const webhookSettings = settings['webhooks'] || [];
    
    return (
      <div className="space-y-4">
        <div className="bg-gradient-to-r from-cyan-100 to-blue-100 border-2 border-cyan-300 rounded-xl p-5 mb-6">
          <div className="flex items-center gap-3 mb-2">
            <Globe className="w-5 h-5 text-cyan-600" />
            <span className="font-bold text-cyan-800">Zapier Integration</span>
          </div>
          <p className="text-sm text-cyan-700 font-medium">
            Copy your Zapier webhook URLs here. Each webhook receives different events (applications, interviews, documents, transcripts).
          </p>
        </div>
        
        {webhookSettings.map((setting, index) => {
          const colors = [
            { bg: 'from-blue-50 to-indigo-50', border: 'border-blue-200' },
            { bg: 'from-purple-50 to-pink-50', border: 'border-purple-200' },
            { bg: 'from-emerald-50 to-teal-50', border: 'border-emerald-200' },
          ];
          const color = colors[index % colors.length];
          
          return (
            <div key={setting.id} className={`bg-gradient-to-r ${color.bg} p-5 rounded-xl border-2 ${color.border} hover:shadow-lg transition-all`}>
              <label className="block text-sm font-bold text-gray-800 mb-3">
                {setting.display_name}
              </label>
              <div className="flex gap-3">
                <div className="flex-1">
                  {renderSettingInput(setting)}
                </div>
                <button
                  onClick={() => handleTestWebhook(setting.setting_key)}
                  className="px-5 py-2.5 bg-gradient-to-r from-cyan-500 to-blue-600 hover:from-cyan-600 hover:to-blue-700 text-white rounded-xl font-bold text-sm whitespace-nowrap shadow-lg transition-all"
                >
                  Test Webhook
                </button>
              </div>
              <p className="mt-2 text-xs text-gray-600 font-medium">{setting.description}</p>
            </div>
          );
        })}
        
        {webhookSettings.length === 0 && (
          <div className="text-center py-12 bg-gradient-to-r from-gray-50 to-slate-50 rounded-xl border-2 border-gray-200">
            <Webhook className="w-12 h-12 mx-auto mb-3 text-gray-400" />
            <p className="text-gray-500 font-medium">No webhook endpoints configured</p>
          </div>
        )}
      </div>
    );
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-indigo-50 via-purple-50 to-pink-50 flex items-center justify-center">
        <div className="text-center">
          <div className="w-16 h-16 border-4 border-indigo-500 border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
          <p className="text-gray-600 font-semibold">Loading settings...</p>
        </div>
      </div>
    );
  }

  const activeTabConfig = TABS.find(t => t.id === activeTab);

  return (
    <div className="min-h-screen bg-gradient-to-br from-indigo-50 via-purple-50 to-pink-50">
      {/* Header */}
      <header className="bg-white/90 backdrop-blur-sm shadow-lg border-b-2 border-indigo-200 sticky top-0 z-10">
        <div className="max-w-7xl mx-auto px-6 py-4">
          <div className="flex items-center gap-4">
            <Link 
              to="/admin" 
              className="w-12 h-12 rounded-xl bg-gradient-to-br from-indigo-100 to-purple-100 hover:from-indigo-200 hover:to-purple-200 flex items-center justify-center transition-all border-2 border-indigo-300 shadow-md hover:scale-105"
            >
              <ArrowLeft className="w-5 h-5 text-indigo-600" />
            </Link>
            <div>
              <h1 className="text-2xl font-bold text-gray-900 flex items-center gap-3">
                <Settings className="w-7 h-7 text-indigo-600" />
                System Administration
              </h1>
              <p className="text-sm text-indigo-600 font-semibold">Manage system settings, integrations, and automation</p>
            </div>
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-6 py-8">
        {/* Tab Navigation */}
        <div className="bg-white rounded-2xl p-4 shadow-xl border-2 border-indigo-200 mb-6 overflow-x-auto">
          <div className="flex gap-2">
            {TABS.map((tab) => {
              const Icon = tab.icon;
              const isActive = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  onClick={() => setActiveTab(tab.id)}
                  className={`px-4 py-3 rounded-xl font-bold text-sm whitespace-nowrap transition-all flex items-center gap-2 ${
                    isActive
                      ? `bg-gradient-to-r ${tab.gradient} text-white shadow-lg`
                      : 'bg-gradient-to-r from-gray-100 to-slate-100 text-gray-600 hover:from-gray-200 hover:to-slate-200 border-2 border-gray-200'
                  }`}
                >
                  <Icon className="w-4 h-4" />
                  {tab.label}
                </button>
              );
            })}
          </div>
        </div>

        {/* Content Area */}
        <div className="bg-white rounded-2xl shadow-xl border-2 border-indigo-200 overflow-hidden">
          {/* Tab Header */}
          {activeTabConfig && (
            <div className={`bg-gradient-to-r ${activeTabConfig.gradient} p-6 text-white`}>
              <div className="flex items-center gap-3">
                <activeTabConfig.icon className="w-8 h-8" />
                <div>
                  <h2 className="text-xl font-bold">{activeTabConfig.label}</h2>
                  <p className="text-white/80 text-sm font-medium">Configure your {activeTabConfig.label.toLowerCase()} settings</p>
                </div>
              </div>
            </div>
          )}

          <div className="p-6">
            {['company', 'recruiting', 'communications', 'interviews'].includes(activeTab) && (
              <>
                {renderSettingsSection(activeTab)}
                <div className="mt-6 flex justify-end">
                  <button
                    onClick={handleSaveSettings}
                    disabled={saving}
                    className="flex items-center gap-2 px-6 py-3 bg-gradient-to-r from-indigo-500 to-purple-600 hover:from-indigo-600 hover:to-purple-700 text-white rounded-xl font-bold transition-all disabled:opacity-50 shadow-lg hover:shadow-xl"
                  >
                    <Save className="w-5 h-5" />
                    {saving ? 'Saving...' : 'Save Changes'}
                  </button>
                </div>
              </>
            )}

            {activeTab === 'apis' && (
              <>
                {renderAPISettings()}
                <div className="mt-6 flex justify-end">
                  <button
                    onClick={handleSaveSettings}
                    disabled={saving}
                    className="flex items-center gap-2 px-6 py-3 bg-gradient-to-r from-rose-500 to-red-600 hover:from-rose-600 hover:to-red-700 text-white rounded-xl font-bold transition-all disabled:opacity-50 shadow-lg hover:shadow-xl"
                  >
                    <Save className="w-5 h-5" />
                    {saving ? 'Saving...' : 'Save API Keys'}
                  </button>
                </div>
              </>
            )}

            {activeTab === 'webhooks' && (
              <>
                {renderWebhookSettings()}
                <div className="mt-6 flex justify-end">
                  <button
                    onClick={handleSaveSettings}
                    disabled={saving}
                    className="flex items-center gap-2 px-6 py-3 bg-gradient-to-r from-cyan-500 to-blue-600 hover:from-cyan-600 hover:to-blue-700 text-white rounded-xl font-bold transition-all disabled:opacity-50 shadow-lg hover:shadow-xl"
                  >
                    <Save className="w-5 h-5" />
                    {saving ? 'Saving...' : 'Save Webhooks'}
                  </button>
                </div>
              </>
            )}

            {activeTab === 'automation' && (
              <div className="space-y-8">
                {/* Webhook Endpoints */}
                <div>
                  <div className="flex justify-between items-center mb-4">
                    <h3 className="text-lg font-bold text-gray-900">Webhook Endpoints</h3>
                    <button className="flex items-center gap-2 px-4 py-2.5 bg-gradient-to-r from-violet-500 to-purple-600 text-white rounded-xl font-bold hover:shadow-lg transition-all">
                      <Plus className="w-4 h-4" />
                      Add Webhook
                    </button>
                  </div>

                  {webhooks.map((webhook, index) => {
                    const colors = [
                      { bg: 'from-violet-50 to-purple-50', border: 'border-violet-200' },
                      { bg: 'from-pink-50 to-rose-50', border: 'border-pink-200' },
                      { bg: 'from-indigo-50 to-blue-50', border: 'border-indigo-200' },
                    ];
                    const color = colors[index % colors.length];
                    
                    return (
                      <div key={webhook.id} className={`bg-gradient-to-r ${color.bg} p-5 rounded-xl border-2 ${color.border} mb-3 hover:shadow-lg transition-all`}>
                        <div className="flex justify-between items-start">
                          <div className="flex-1">
                            <div className="flex items-center gap-3 mb-2">
                              <h4 className="font-bold text-gray-900">{webhook.name}</h4>
                              <button onClick={() => handleToggleWebhook(webhook.id)}>
                                {webhook.is_active ? (
                                  <ToggleRight className="w-7 h-7 text-emerald-500" />
                                ) : (
                                  <ToggleLeft className="w-7 h-7 text-gray-400" />
                                )}
                              </button>
                              {webhook.error_count > 0 && (
                                <span className="px-2 py-1 text-xs bg-red-100 text-red-700 rounded-lg font-bold border border-red-200">
                                  {webhook.error_count} errors
                                </span>
                              )}
                            </div>
                            <p className="text-sm text-gray-600 font-medium truncate">{webhook.url}</p>
                            <div className="flex gap-4 mt-2 text-xs text-gray-500 font-medium">
                              <span>Event: {webhook.event_type}</span>
                              <span>Retries: {webhook.retry_count}</span>
                              <span>Timeout: {webhook.timeout_seconds}s</span>
                              {webhook.last_status && <span>Last: {webhook.last_status}</span>}
                            </div>
                          </div>
                          <div className="flex gap-2">
                            <button
                              onClick={() => handleTestWebhookManagement(webhook.id)}
                              className="px-4 py-2 text-sm bg-gradient-to-r from-gray-100 to-slate-100 hover:from-gray-200 hover:to-slate-200 text-gray-700 rounded-xl font-bold border-2 border-gray-200 transition-all"
                            >
                              Test
                            </button>
                            <button className="p-2 bg-gradient-to-r from-gray-100 to-slate-100 hover:from-gray-200 hover:to-slate-200 text-gray-700 rounded-xl border-2 border-gray-200 transition-all">
                              <Edit2 className="w-4 h-4" />
                            </button>
                            <button className="p-2 bg-gradient-to-r from-red-100 to-rose-100 hover:from-red-200 hover:to-rose-200 text-red-700 rounded-xl border-2 border-red-200 transition-all">
                              <Trash2 className="w-4 h-4" />
                            </button>
                          </div>
                        </div>
                      </div>
                    );
                  })}

                  {webhooks.length === 0 && (
                    <div className="text-center py-12 bg-gradient-to-r from-gray-50 to-slate-50 rounded-xl border-2 border-gray-200">
                      <Webhook className="w-12 h-12 mx-auto mb-3 text-gray-400" />
                      <p className="text-gray-500 font-medium">No webhook endpoints configured</p>
                    </div>
                  )}
                </div>

                {/* Automation Rules */}
                <div>
                  <div className="flex justify-between items-center mb-4">
                    <h3 className="text-lg font-bold text-gray-900">Automation Rules</h3>
                    <button className="flex items-center gap-2 px-4 py-2.5 bg-gradient-to-r from-violet-500 to-purple-600 text-white rounded-xl font-bold hover:shadow-lg transition-all">
                      <Plus className="w-4 h-4" />
                      Add Rule
                    </button>
                  </div>

                  {automationRules.map((rule, index) => {
                    const colors = [
                      { bg: 'from-amber-50 to-orange-50', border: 'border-amber-200' },
                      { bg: 'from-emerald-50 to-teal-50', border: 'border-emerald-200' },
                      { bg: 'from-cyan-50 to-blue-50', border: 'border-cyan-200' },
                    ];
                    const color = colors[index % colors.length];
                    
                    return (
                      <div key={rule.id} className={`bg-gradient-to-r ${color.bg} p-5 rounded-xl border-2 ${color.border} mb-3 hover:shadow-lg transition-all`}>
                        <div className="flex justify-between items-start">
                          <div className="flex-1">
                            <div className="flex items-center gap-3 mb-2">
                              <h4 className="font-bold text-gray-900">{rule.name}</h4>
                              <button onClick={() => handleToggleRule(rule.id)}>
                                {rule.is_active ? (
                                  <ToggleRight className="w-7 h-7 text-emerald-500" />
                                ) : (
                                  <ToggleLeft className="w-7 h-7 text-gray-400" />
                                )}
                              </button>
                              <span className="px-2 py-1 text-xs bg-gray-100 text-gray-700 rounded-lg font-bold border border-gray-200">
                                Priority: {rule.priority}
                              </span>
                            </div>
                            <p className="text-sm text-gray-600 font-medium">{rule.description}</p>
                            <div className="flex gap-4 mt-2 text-xs text-gray-500 font-medium">
                              <span>Trigger: {rule.trigger_type}</span>
                              <span>Action: {rule.action_type}</span>
                              <span>Executed: {rule.execution_count} times</span>
                            </div>
                          </div>
                          <div className="flex gap-2">
                            <button className="p-2 bg-gradient-to-r from-gray-100 to-slate-100 hover:from-gray-200 hover:to-slate-200 text-gray-700 rounded-xl border-2 border-gray-200 transition-all">
                              <Edit2 className="w-4 h-4" />
                            </button>
                            <button className="p-2 bg-gradient-to-r from-red-100 to-rose-100 hover:from-red-200 hover:to-rose-200 text-red-700 rounded-xl border-2 border-red-200 transition-all">
                              <Trash2 className="w-4 h-4" />
                            </button>
                          </div>
                        </div>
                      </div>
                    );
                  })}

                  {automationRules.length === 0 && (
                    <div className="text-center py-12 bg-gradient-to-r from-gray-50 to-slate-50 rounded-xl border-2 border-gray-200">
                      <Zap className="w-12 h-12 mx-auto mb-3 text-gray-400" />
                      <p className="text-gray-500 font-medium">No automation rules configured</p>
                    </div>
                  )}
                </div>
              </div>
            )}

            {activeTab === 'questions' && (
              <div className="space-y-4">
                <div className="flex justify-between items-center mb-4">
                  <h3 className="text-lg font-bold text-gray-900">Interview Questions Library</h3>
                  <button className="flex items-center gap-2 px-4 py-2.5 bg-gradient-to-r from-lime-500 to-green-600 text-white rounded-xl font-bold hover:shadow-lg transition-all">
                    <Plus className="w-4 h-4" />
                    Add Question
                  </button>
                </div>

                {interviewQuestions.map((question, index) => {
                  const colors = [
                    { bg: 'from-lime-50 to-green-50', border: 'border-lime-200' },
                    { bg: 'from-emerald-50 to-teal-50', border: 'border-emerald-200' },
                    { bg: 'from-cyan-50 to-sky-50', border: 'border-cyan-200' },
                  ];
                  const color = colors[index % colors.length];
                  
                  return (
                    <div key={question.id} className={`bg-gradient-to-r ${color.bg} p-5 rounded-xl border-2 ${color.border} hover:shadow-lg transition-all`}>
                      <div className="flex justify-between items-start">
                        <div className="flex-1">
                          <div className="flex items-center gap-2 mb-3 flex-wrap">
                            <span className="px-3 py-1 text-xs bg-gradient-to-r from-blue-100 to-indigo-100 text-blue-700 rounded-lg font-bold border border-blue-200">
                              {question.interview_type}
                            </span>
                            <span className="px-3 py-1 text-xs bg-gradient-to-r from-gray-100 to-slate-100 text-gray-700 rounded-lg font-bold border border-gray-200">
                              {question.question_category}
                            </span>
                            {question.is_required && (
                              <span className="px-3 py-1 text-xs bg-gradient-to-r from-red-100 to-rose-100 text-red-700 rounded-lg font-bold border border-red-200">
                                Required
                              </span>
                            )}
                          </div>
                          <p className="text-gray-900 font-medium">{question.question_text}</p>
                          <div className="flex gap-4 mt-3 text-xs text-gray-500 font-medium">
                            <span>Weight: {question.weight}</span>
                            <span>Order: {question.display_order}</span>
                          </div>
                        </div>
                        <div className="flex gap-2 ml-4">
                          <button className="p-2 bg-gradient-to-r from-gray-100 to-slate-100 hover:from-gray-200 hover:to-slate-200 text-gray-700 rounded-xl border-2 border-gray-200 transition-all">
                            <Edit2 className="w-4 h-4" />
                          </button>
                          <button className="p-2 bg-gradient-to-r from-red-100 to-rose-100 hover:from-red-200 hover:to-rose-200 text-red-700 rounded-xl border-2 border-red-200 transition-all">
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      </div>
                    </div>
                  );
                })}

                {interviewQuestions.length === 0 && (
                  <div className="text-center py-12 bg-gradient-to-r from-gray-50 to-slate-50 rounded-xl border-2 border-gray-200">
                    <MessageSquare className="w-12 h-12 mx-auto mb-3 text-gray-400" />
                    <p className="text-gray-500 font-medium">No interview questions configured</p>
                  </div>
                )}
              </div>
            )}
          </div>
        </div>
      </main>
    </div>
  );
}
