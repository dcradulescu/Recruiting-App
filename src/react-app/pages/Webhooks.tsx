import { useState, useEffect } from "react";
import { Link } from "react-router";
import { ArrowLeft, Save, Plus, Trash2, Power, PowerOff, ExternalLink } from "lucide-react";
import { EVENT_TYPE_DESCRIPTIONS } from "@/shared/webhook-types";

interface Webhook {
  id: number;
  label: string;
  eventType: string;
  webhookUrl: string;
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
}

export default function Webhooks() {
  const [webhooks, setWebhooks] = useState<Webhook[]>([]);
  const [loading, setLoading] = useState(true);
  const [editingId, setEditingId] = useState<number | null>(null);
  const [editedUrl, setEditedUrl] = useState("");

  useEffect(() => {
    loadWebhooks();
  }, []);

  const loadWebhooks = async () => {
    try {
      const response = await fetch("/api/webhooks");
      const data = await response.json();
      setWebhooks(data.webhooks || []);
    } catch (error) {
      console.error("Error loading webhooks:", error);
    } finally {
      setLoading(false);
    }
  };

  const handleEdit = (webhook: Webhook) => {
    setEditingId(webhook.id);
    setEditedUrl(webhook.webhookUrl);
  };

  const handleSave = async (id: number) => {
    try {
      const webhook = webhooks.find(w => w.id === id);
      if (!webhook) return;

      await fetch(`/api/webhooks/${id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ...webhook,
          webhookUrl: editedUrl
        })
      });

      await loadWebhooks();
      setEditingId(null);
      setEditedUrl("");
    } catch (error) {
      console.error("Error saving webhook:", error);
      alert("Failed to save webhook");
    }
  };

  const handleToggleActive = async (webhook: Webhook) => {
    try {
      await fetch(`/api/webhooks/${webhook.id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ...webhook,
          isActive: !webhook.isActive
        })
      });

      await loadWebhooks();
    } catch (error) {
      console.error("Error toggling webhook:", error);
      alert("Failed to toggle webhook");
    }
  };

  const handleDelete = async (id: number) => {
    if (!confirm("Are you sure you want to delete this webhook?")) return;

    try {
      await fetch(`/api/webhooks/${id}`, { method: "DELETE" });
      await loadWebhooks();
    } catch (error) {
      console.error("Error deleting webhook:", error);
      alert("Failed to delete webhook");
    }
  };

  const handleAddNew = async () => {
    const label = prompt("Enter webhook label (e.g., 'Zapier Webhook Catch Custom Event'):");
    if (!label) return;

    const eventType = prompt("Enter event type (e.g., 'custom_event'):");
    if (!eventType) return;

    try {
      await fetch("/api/webhooks", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          label,
          eventType,
          webhookUrl: "",
          isActive: true
        })
      });

      await loadWebhooks();
    } catch (error) {
      console.error("Error creating webhook:", error);
      alert("Failed to create webhook");
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50 to-indigo-50 flex items-center justify-center">
        <div className="text-center">
          <div className="w-16 h-16 border-4 border-blue-600 border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
          <p className="text-slate-600 font-medium">Loading webhooks...</p>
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
                <h1 className="text-2xl font-bold text-slate-900">Webhook Management</h1>
                <p className="text-sm text-slate-600">Configure webhooks for Zapier and other integrations</p>
              </div>
            </div>
            <button
              onClick={handleAddNew}
              className="px-5 py-2.5 bg-gradient-to-r from-blue-600 to-indigo-600 text-white rounded-xl font-semibold hover:shadow-lg hover:scale-105 transition-all flex items-center gap-2"
            >
              <Plus className="w-5 h-5" />
              Add Webhook
            </button>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-7xl mx-auto px-6 py-8">
        {/* Info Banner */}
        <div className="bg-blue-50 border border-blue-200 rounded-2xl p-6 mb-8">
          <div className="flex items-start gap-4">
            <div className="w-12 h-12 bg-blue-500 rounded-xl flex items-center justify-center flex-shrink-0">
              <ExternalLink className="w-6 h-6 text-white" />
            </div>
            <div>
              <h3 className="text-lg font-bold text-slate-900 mb-2">How Webhooks Work</h3>
              <p className="text-slate-700 leading-relaxed">
                Webhooks send real-time data to external services like Zapier when specific events occur. 
                Simply paste your webhook URL (no API key required) and the system will POST JSON data to that endpoint 
                whenever the event triggers. Perfect for automation workflows!
              </p>
            </div>
          </div>
        </div>

        {/* Webhooks List */}
        <div className="space-y-4">
          {webhooks.map((webhook) => (
            <div
              key={webhook.id}
              className={`bg-white rounded-2xl p-6 shadow-sm border transition-all ${
                webhook.isActive ? "border-slate-200" : "border-slate-300 opacity-60"
              }`}
            >
              <div className="flex items-start gap-4">
                {/* Status Indicator */}
                <button
                  onClick={() => handleToggleActive(webhook)}
                  className={`w-12 h-12 rounded-xl flex items-center justify-center flex-shrink-0 transition-colors ${
                    webhook.isActive
                      ? "bg-gradient-to-br from-green-400 to-emerald-500 hover:from-green-500 hover:to-emerald-600"
                      : "bg-slate-300 hover:bg-slate-400"
                  }`}
                  title={webhook.isActive ? "Active - Click to disable" : "Inactive - Click to enable"}
                >
                  {webhook.isActive ? (
                    <Power className="w-6 h-6 text-white" />
                  ) : (
                    <PowerOff className="w-6 h-6 text-slate-600" />
                  )}
                </button>

                {/* Content */}
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-3 mb-2">
                    <h3 className="text-lg font-bold text-slate-900">{webhook.label}</h3>
                    <span className="px-3 py-1 bg-blue-100 text-blue-700 text-xs font-bold rounded-lg">
                      {webhook.eventType}
                    </span>
                  </div>

                  {/* Description */}
                  {EVENT_TYPE_DESCRIPTIONS[webhook.eventType] && (
                    <p className="text-sm text-slate-600 mb-4">
                      {EVENT_TYPE_DESCRIPTIONS[webhook.eventType]}
                    </p>
                  )}

                  {/* URL Input */}
                  <div className="space-y-2">
                    <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wide">
                      Webhook URL
                    </label>
                    {editingId === webhook.id ? (
                      <div className="flex gap-2">
                        <input
                          type="url"
                          value={editedUrl}
                          onChange={(e) => setEditedUrl(e.target.value)}
                          className="flex-1 px-4 py-2.5 rounded-xl border border-slate-300 focus:border-blue-500 focus:ring-2 focus:ring-blue-100 font-mono text-sm"
                          placeholder="https://hooks.zapier.com/hooks/catch/..."
                          autoFocus
                        />
                        <button
                          onClick={() => handleSave(webhook.id)}
                          className="px-5 py-2.5 bg-gradient-to-r from-green-600 to-emerald-600 text-white rounded-xl font-semibold hover:shadow-lg hover:scale-105 transition-all flex items-center gap-2"
                        >
                          <Save className="w-4 h-4" />
                          Save
                        </button>
                        <button
                          onClick={() => {
                            setEditingId(null);
                            setEditedUrl("");
                          }}
                          className="px-5 py-2.5 bg-slate-200 text-slate-700 rounded-xl font-semibold hover:bg-slate-300 transition-colors"
                        >
                          Cancel
                        </button>
                      </div>
                    ) : (
                      <div
                        onClick={() => handleEdit(webhook)}
                        className={`px-4 py-2.5 rounded-xl border-2 border-dashed cursor-pointer transition-all ${
                          webhook.webhookUrl
                            ? "border-slate-300 bg-slate-50 hover:bg-slate-100"
                            : "border-blue-300 bg-blue-50 hover:bg-blue-100"
                        }`}
                      >
                        {webhook.webhookUrl ? (
                          <p className="font-mono text-sm text-slate-700 truncate">{webhook.webhookUrl}</p>
                        ) : (
                          <p className="text-sm text-blue-600 font-medium">Click to add webhook URL</p>
                        )}
                      </div>
                    )}
                  </div>
                </div>

                {/* Delete Button */}
                <button
                  onClick={() => handleDelete(webhook.id)}
                  className="w-10 h-10 rounded-xl bg-red-50 hover:bg-red-100 flex items-center justify-center transition-colors flex-shrink-0"
                  title="Delete webhook"
                >
                  <Trash2 className="w-5 h-5 text-red-600" />
                </button>
              </div>
            </div>
          ))}

          {webhooks.length === 0 && (
            <div className="text-center py-16">
              <div className="w-20 h-20 bg-slate-100 rounded-2xl flex items-center justify-center mx-auto mb-4">
                <ExternalLink className="w-10 h-10 text-slate-400" />
              </div>
              <h3 className="text-xl font-bold text-slate-900 mb-2">No Webhooks Yet</h3>
              <p className="text-slate-600 mb-6">Get started by adding your first webhook</p>
              <button
                onClick={handleAddNew}
                className="px-6 py-3 bg-gradient-to-r from-blue-600 to-indigo-600 text-white rounded-xl font-semibold hover:shadow-lg hover:scale-105 transition-all inline-flex items-center gap-2"
              >
                <Plus className="w-5 h-5" />
                Add Your First Webhook
              </button>
            </div>
          )}
        </div>
      </main>
    </div>
  );
}
