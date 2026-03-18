import { useState } from "react";
import { Link } from "react-router";
import { ArrowLeft, Save, Zap, Shield, Palette } from "lucide-react";

export default function FormSettings() {
  const [settings, setSettings] = useState({
    enableAvatarMode: true,
    enableTraditionalMode: true,
    enableConversationalMode: true,
    requireEmailVerification: false,
    enableAutosave: true,
    autosaveInterval: 30,
    maxFileSize: 10,
    allowedFileTypes: "pdf,doc,docx,jpg,png",
    brandColor: "#2563eb",
    logoUrl: ""
  });

  const handleSave = () => {
    // Save settings
    alert("Settings saved successfully!");
  };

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
                <h1 className="text-2xl font-bold text-slate-900">Form Settings</h1>
                <p className="text-sm text-slate-600">Configure application form behavior and appearance</p>
              </div>
            </div>
            <button
              onClick={handleSave}
              className="px-5 py-2.5 bg-gradient-to-r from-blue-600 to-indigo-600 text-white rounded-xl font-semibold hover:shadow-lg hover:scale-105 transition-all flex items-center gap-2"
            >
              <Save className="w-5 h-5" />
              Save Settings
            </button>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-5xl mx-auto px-6 py-8">
        <div className="space-y-6">
          {/* Application Modes */}
          <div className="bg-white rounded-2xl p-6 shadow-sm border border-slate-200">
            <div className="flex items-center gap-3 mb-6">
              <div className="w-10 h-10 bg-gradient-to-br from-blue-500 to-indigo-600 rounded-xl flex items-center justify-center">
                <Zap className="w-5 h-5 text-white" />
              </div>
              <div>
                <h2 className="text-lg font-bold text-slate-900">Application Modes</h2>
                <p className="text-sm text-slate-600">Choose which application modes are available to candidates</p>
              </div>
            </div>

            <div className="space-y-4">
              <ToggleRow
                label="Avatar Video Interview Mode"
                description="Zoom-like interface with AI avatar conducting the interview"
                checked={settings.enableAvatarMode}
                onChange={(checked) => setSettings({ ...settings, enableAvatarMode: checked })}
              />
              <ToggleRow
                label="Avatar Assist Mode"
                description="Avatar helps candidates fill out the traditional form"
                checked={settings.enableConversationalMode}
                onChange={(checked) => setSettings({ ...settings, enableConversationalMode: checked })}
              />
              <ToggleRow
                label="Traditional Form Mode"
                description="Standard web form without AI assistance"
                checked={settings.enableTraditionalMode}
                onChange={(checked) => setSettings({ ...settings, enableTraditionalMode: checked })}
              />
            </div>
          </div>

          {/* Security & Validation */}
          <div className="bg-white rounded-2xl p-6 shadow-sm border border-slate-200">
            <div className="flex items-center gap-3 mb-6">
              <div className="w-10 h-10 bg-gradient-to-br from-green-500 to-teal-600 rounded-xl flex items-center justify-center">
                <Shield className="w-5 h-5 text-white" />
              </div>
              <div>
                <h2 className="text-lg font-bold text-slate-900">Security & Validation</h2>
                <p className="text-sm text-slate-600">Configure security and data validation settings</p>
              </div>
            </div>

            <div className="space-y-4">
              <ToggleRow
                label="Email Verification Required"
                description="Candidates must verify their email before submitting"
                checked={settings.requireEmailVerification}
                onChange={(checked) => setSettings({ ...settings, requireEmailVerification: checked })}
              />
              <ToggleRow
                label="Auto-save Progress"
                description="Automatically save candidate progress as they fill out the form"
                checked={settings.enableAutosave}
                onChange={(checked) => setSettings({ ...settings, enableAutosave: checked })}
              />
              
              <div>
                <label className="block text-sm font-semibold text-slate-700 mb-2">
                  Auto-save Interval (seconds)
                </label>
                <input
                  type="number"
                  value={settings.autosaveInterval}
                  onChange={(e) => setSettings({ ...settings, autosaveInterval: Number(e.target.value) })}
                  className="w-full px-4 py-2.5 rounded-xl border border-slate-300 focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
                  disabled={!settings.enableAutosave}
                />
              </div>

              <div>
                <label className="block text-sm font-semibold text-slate-700 mb-2">
                  Max File Upload Size (MB)
                </label>
                <input
                  type="number"
                  value={settings.maxFileSize}
                  onChange={(e) => setSettings({ ...settings, maxFileSize: Number(e.target.value) })}
                  className="w-full px-4 py-2.5 rounded-xl border border-slate-300 focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
                />
              </div>

              <div>
                <label className="block text-sm font-semibold text-slate-700 mb-2">
                  Allowed File Types
                </label>
                <input
                  type="text"
                  value={settings.allowedFileTypes}
                  onChange={(e) => setSettings({ ...settings, allowedFileTypes: e.target.value })}
                  className="w-full px-4 py-2.5 rounded-xl border border-slate-300 focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
                  placeholder="pdf,doc,docx,jpg,png"
                />
                <p className="text-xs text-slate-500 mt-1">Comma-separated list of file extensions</p>
              </div>
            </div>
          </div>

          {/* Branding */}
          <div className="bg-white rounded-2xl p-6 shadow-sm border border-slate-200">
            <div className="flex items-center gap-3 mb-6">
              <div className="w-10 h-10 bg-gradient-to-br from-purple-500 to-pink-600 rounded-xl flex items-center justify-center">
                <Palette className="w-5 h-5 text-white" />
              </div>
              <div>
                <h2 className="text-lg font-bold text-slate-900">Branding</h2>
                <p className="text-sm text-slate-600">Customize the look and feel of your application portal</p>
              </div>
            </div>

            <div className="space-y-4">
              <div>
                <label className="block text-sm font-semibold text-slate-700 mb-2">
                  Brand Color
                </label>
                <div className="flex gap-3">
                  <input
                    type="color"
                    value={settings.brandColor}
                    onChange={(e) => setSettings({ ...settings, brandColor: e.target.value })}
                    className="w-16 h-12 rounded-xl border border-slate-300 cursor-pointer"
                  />
                  <input
                    type="text"
                    value={settings.brandColor}
                    onChange={(e) => setSettings({ ...settings, brandColor: e.target.value })}
                    className="flex-1 px-4 py-2.5 rounded-xl border border-slate-300 focus:border-blue-500 focus:ring-2 focus:ring-blue-100 font-mono"
                  />
                </div>
              </div>

              <div>
                <label className="block text-sm font-semibold text-slate-700 mb-2">
                  Logo URL
                </label>
                <input
                  type="text"
                  value={settings.logoUrl}
                  onChange={(e) => setSettings({ ...settings, logoUrl: e.target.value })}
                  className="w-full px-4 py-2.5 rounded-xl border border-slate-300 focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
                  placeholder="https://example.com/logo.png"
                />
              </div>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}

function ToggleRow({ 
  label, 
  description, 
  checked, 
  onChange 
}: { 
  label: string; 
  description: string; 
  checked: boolean; 
  onChange: (checked: boolean) => void;
}) {
  return (
    <div className="flex items-center justify-between py-3 px-4 bg-slate-50 rounded-xl">
      <div className="flex-1">
        <p className="text-sm font-semibold text-slate-900">{label}</p>
        <p className="text-xs text-slate-600 mt-0.5">{description}</p>
      </div>
      <label className="relative inline-flex items-center cursor-pointer ml-4">
        <input
          type="checkbox"
          checked={checked}
          onChange={(e) => onChange(e.target.checked)}
          className="sr-only peer"
        />
        <div className="w-11 h-6 bg-slate-300 peer-focus:ring-2 peer-focus:ring-blue-300 rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-slate-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-blue-600"></div>
      </label>
    </div>
  );
}
