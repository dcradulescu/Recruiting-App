// src/react-app/pages/AccountingSettings.tsx
import { useState, useEffect } from "react";
import { Link } from "react-router";
import { ArrowLeft, Settings, DollarSign, Clock, Percent, Save } from "lucide-react";

interface Setting {
  id: number;
  settingKey: string;
  settingValue: string;
  settingType: string;
  description: string;
}

export default function AccountingSettings() {
  const [settings, setSettings] = useState<Setting[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [editedSettings, setEditedSettings] = useState<Record<string, string>>({});

  useEffect(() => {
    loadSettings();
  }, []);

  const loadSettings = async () => {
    try {
      const response = await fetch('/api/accounting/settings');
      const data = await response.json();
      setSettings(data.settings || []);
      
      const initialValues: Record<string, string> = {};
      data.settings.forEach((s: Setting) => {
        initialValues[s.settingKey] = s.settingValue;
      });
      setEditedSettings(initialValues);
    } catch (error) {
      console.error('Error loading settings:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleSave = async () => {
    setSaving(true);
    try {
      const updates = Object.entries(editedSettings).map(([key, value]) => {
        return fetch(`/api/accounting/settings/${key}`, {
          method: 'PUT',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ value })
        });
      });

      await Promise.all(updates);
      await loadSettings();
    } catch (error) {
      console.error('Error saving settings:', error);
    } finally {
      setSaving(false);
    }
  };

  const getSettingIcon = (key: string) => {
    if (key.includes('rate') || key.includes('pay')) return <DollarSign className="w-5 h-5" />;
    if (key.includes('time') || key.includes('hours')) return <Clock className="w-5 h-5" />;
    if (key.includes('multiplier') || key.includes('percent')) return <Percent className="w-5 h-5" />;
    return <Settings className="w-5 h-5" />;
  };

  const formatLabel = (key: string) => {
    return key
      .split('_')
      .map(word => word.charAt(0).toUpperCase() + word.slice(1))
      .join(' ');
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50 to-indigo-50 flex items-center justify-center">
        <div className="text-center">
          <div className="w-16 h-16 border-4 border-blue-600 border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
          <p className="text-slate-600 font-medium">Loading settings...</p>
        </div>
      </div>
    );
  }

  const settingGroups = [
    {
      title: 'Pay Rates',
      icon: <DollarSign className="w-6 h-6" />,
      color: 'from-green-600 to-teal-600',
      settings: settings.filter(s => s.settingKey.includes('pay_rate') || s.settingKey.includes('mileage'))
    },
    {
      title: 'Overtime & Multipliers',
      icon: <Percent className="w-6 h-6" />,
      color: 'from-blue-600 to-indigo-600',
      settings: settings.filter(s => s.settingKey.includes('multiplier') || s.settingKey.includes('overtime'))
    },
    {
      title: 'Time Settings',
      icon: <Clock className="w-6 h-6" />,
      color: 'from-purple-600 to-pink-600',
      settings: settings.filter(s => s.settingKey.includes('time') || s.settingKey.includes('rounding'))
    },
    {
      title: 'Other Settings',
      icon: <Settings className="w-6 h-6" />,
      color: 'from-orange-600 to-red-600',
      settings: settings.filter(s => 
        !s.settingKey.includes('pay_rate') && 
        !s.settingKey.includes('multiplier') && 
        !s.settingKey.includes('time') &&
        !s.settingKey.includes('mileage') &&
        !s.settingKey.includes('overtime') &&
        !s.settingKey.includes('rounding')
      )
    }
  ];

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50 to-indigo-50">
      <header className="bg-white/80 backdrop-blur-lg border-b border-slate-200 sticky top-0 z-10">
        <div className="max-w-6xl mx-auto px-6 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-4">
              <Link 
                to="/admin" 
                className="w-10 h-10 rounded-xl bg-slate-100 hover:bg-slate-200 flex items-center justify-center transition-colors"
              >
                <ArrowLeft className="w-5 h-5 text-slate-700" />
              </Link>
              <div>
                <h1 className="text-2xl font-bold text-slate-900">Accounting Settings</h1>
                <p className="text-sm text-slate-600">Configure pay rates, overtime, and billing</p>
              </div>
            </div>
            <button
              onClick={handleSave}
              disabled={saving}
              className="px-5 py-2.5 bg-gradient-to-r from-blue-600 to-indigo-600 text-white rounded-xl font-semibold hover:shadow-lg hover:scale-105 transition-all disabled:opacity-50 flex items-center gap-2"
            >
              {saving ? (
                <>
                  <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                  Saving...
                </>
              ) : (
                <>
                  <Save className="w-5 h-5" />
                  Save Changes
                </>
              )}
            </button>
          </div>
        </div>
      </header>

      <main className="max-w-6xl mx-auto px-6 py-8">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {settingGroups.map((group) => (
            group.settings.length > 0 && (
              <div key={group.title} className="bg-white rounded-2xl p-6 shadow-sm border border-slate-200">
                <div className="flex items-center gap-3 mb-6">
                  <div className={`w-12 h-12 bg-gradient-to-br ${group.color} rounded-xl flex items-center justify-center text-white shadow-lg`}>
                    {group.icon}
                  </div>
                  <h2 className="text-lg font-bold text-slate-900">{group.title}</h2>
                </div>

                <div className="space-y-4">
                  {group.settings.map((setting) => (
                    <div key={setting.settingKey} className="space-y-2">
                      <label className="flex items-start gap-2 text-sm font-semibold text-slate-700">
                        <span className="text-slate-400 mt-1">
                          {getSettingIcon(setting.settingKey)}
                        </span>
                        <div>
                          <div>{formatLabel(setting.settingKey)}</div>
                          {setting.description && (
                            <div className="text-xs text-slate-500 font-normal mt-0.5">
                              {setting.description}
                            </div>
                          )}
                        </div>
                      </label>
                      <input
                        type={setting.settingType === 'integer' ? 'number' : 'text'}
                        step={setting.settingType === 'decimal' ? '0.01' : '1'}
                        value={editedSettings[setting.settingKey] || ''}
                        onChange={(e) => setEditedSettings({
                          ...editedSettings,
                          [setting.settingKey]: e.target.value
                        })}
                        className="w-full px-4 py-3 rounded-xl border border-slate-300 focus:border-blue-500 focus:ring-2 focus:ring-blue-100 transition-all"
                      />
                    </div>
                  ))}
                </div>
              </div>
            )
          ))}
        </div>

        {/* Integration Settings */}
        <div className="mt-6 bg-gradient-to-br from-indigo-500 to-purple-600 rounded-2xl p-8 text-white">
          <h2 className="text-2xl font-bold mb-4">Payroll Integrations</h2>
          <p className="text-indigo-100 mb-6">
            Connect your accounting system to QuickBooks or ADP for seamless payroll processing
          </p>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="bg-white/10 backdrop-blur-sm rounded-xl p-6 border border-white/20">
              <h3 className="font-bold text-lg mb-2">QuickBooks Online</h3>
              <p className="text-sm text-indigo-100 mb-4">Sync time entries and payroll data automatically</p>
              <button className="px-4 py-2 bg-white text-indigo-600 rounded-lg font-semibold hover:bg-indigo-50 transition-colors">
                Connect QuickBooks
              </button>
            </div>
            <div className="bg-white/10 backdrop-blur-sm rounded-xl p-6 border border-white/20">
              <h3 className="font-bold text-lg mb-2">ADP Run</h3>
              <p className="text-sm text-indigo-100 mb-4">Import employee data and export payroll hours</p>
              <button className="px-4 py-2 bg-white text-indigo-600 rounded-lg font-semibold hover:bg-indigo-50 transition-colors">
                Connect ADP
              </button>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}
