import { useState, useEffect } from 'react';
import { Link } from 'react-router';
import { 
  FileCode, Plus, Edit2, Trash2, Copy, CheckCircle, 
  ArrowLeft, Loader, TrendingUp
} from 'lucide-react';

interface ScraperTemplate {
  id: number;
  name: string;
  platform_type: string;
  description: string;
  field_mappings: string;
  extraction_prompts: string | null;
  css_selectors: string | null;
  is_active: boolean;
  usage_count: number;
  created_at: string;
  updated_at: string;
}

export default function ScraperTemplates() {
  const [templates, setTemplates] = useState<ScraperTemplate[]>([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [editingTemplate, setEditingTemplate] = useState<ScraperTemplate | null>(null);
  
  const [formData, setFormData] = useState({
    name: '',
    platform_type: '',
    description: '',
    field_mappings: '[]',
    extraction_prompts: '{}',
    css_selectors: '{}'
  });

  useEffect(() => {
    loadTemplates();
  }, []);

  const loadTemplates = async () => {
    try {
      const response = await fetch('/api/scraper-templates');
      const data = await response.json();
      setTemplates(data.templates || []);
    } catch (error) {
      console.error('Failed to load templates:', error);
    } finally {
      setLoading(false);
    }
  };

  const openCreateModal = () => {
    setEditingTemplate(null);
    setFormData({
      name: '',
      platform_type: 'job_board',
      description: '',
      field_mappings: JSON.stringify([
        { source_field: 'name', target_field: 'full_name' },
        { source_field: 'email', target_field: 'email' },
        { source_field: 'phone', target_field: 'phone_mobile' }
      ], null, 2),
      extraction_prompts: JSON.stringify({
        name: 'Extract the candidate\'s full name',
        email: 'Find the email address',
        phone: 'Find the phone number'
      }, null, 2),
      css_selectors: JSON.stringify({
        candidate_cards: '.candidate-item',
        name: '.candidate-name',
        email: '.contact-email'
      }, null, 2)
    });
    setShowModal(true);
  };

  const openEditModal = (template: ScraperTemplate) => {
    setEditingTemplate(template);
    setFormData({
      name: template.name,
      platform_type: template.platform_type,
      description: template.description || '',
      field_mappings: JSON.stringify(JSON.parse(template.field_mappings), null, 2),
      extraction_prompts: template.extraction_prompts 
        ? JSON.stringify(JSON.parse(template.extraction_prompts), null, 2)
        : '{}',
      css_selectors: template.css_selectors
        ? JSON.stringify(JSON.parse(template.css_selectors), null, 2)
        : '{}'
    });
    setShowModal(true);
  };

  const handleSave = async () => {
    try {
      // Validate JSON fields
      JSON.parse(formData.field_mappings);
      if (formData.extraction_prompts) JSON.parse(formData.extraction_prompts);
      if (formData.css_selectors) JSON.parse(formData.css_selectors);

      const payload = {
        name: formData.name,
        platform_type: formData.platform_type,
        description: formData.description,
        field_mappings: JSON.parse(formData.field_mappings),
        extraction_prompts: formData.extraction_prompts ? JSON.parse(formData.extraction_prompts) : null,
        css_selectors: formData.css_selectors ? JSON.parse(formData.css_selectors) : null
      };

      const url = editingTemplate 
        ? `/api/scraper-templates/${editingTemplate.id}`
        : '/api/scraper-templates';
      
      const method = editingTemplate ? 'PUT' : 'POST';

      const response = await fetch(url, {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      });

      if (response.ok) {
        setShowModal(false);
        loadTemplates();
      } else {
        const data = await response.json();
        alert(data.error || 'Failed to save template');
      }
    } catch (error: any) {
      alert('Invalid JSON: ' + error.message);
    }
  };

  const handleDelete = async (id: number) => {
    if (!confirm('Delete this template? This cannot be undone.')) return;

    try {
      await fetch(`/api/scraper-templates/${id}`, { method: 'DELETE' });
      loadTemplates();
    } catch (error) {
      console.error('Failed to delete template:', error);
    }
  };

  const handleDuplicate = (template: ScraperTemplate) => {
    setEditingTemplate(null);
    setFormData({
      name: `${template.name} (Copy)`,
      platform_type: template.platform_type,
      description: template.description || '',
      field_mappings: JSON.stringify(JSON.parse(template.field_mappings), null, 2),
      extraction_prompts: template.extraction_prompts 
        ? JSON.stringify(JSON.parse(template.extraction_prompts), null, 2)
        : '{}',
      css_selectors: template.css_selectors
        ? JSON.stringify(JSON.parse(template.css_selectors), null, 2)
        : '{}'
    });
    setShowModal(true);
  };

  const toggleActive = async (template: ScraperTemplate) => {
    try {
      await fetch(`/api/scraper-templates/${template.id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ is_active: !template.is_active })
      });
      loadTemplates();
    } catch (error) {
      console.error('Failed to toggle template:', error);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-950 via-purple-950 to-slate-950">
      {/* Header */}
      <header className="bg-white/5 backdrop-blur-xl border-b border-white/10 sticky top-0 z-10">
        <div className="max-w-7xl mx-auto px-6 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-4">
              <Link 
                to="/admin" 
                className="w-10 h-10 rounded-xl bg-white/5 hover:bg-white/10 flex items-center justify-center transition-colors border border-white/10"
              >
                <ArrowLeft className="w-5 h-5 text-white" />
              </Link>
              <div>
                <h1 className="text-2xl font-bold text-white">Scraper Templates</h1>
                <p className="text-sm text-slate-400">Manage data extraction templates for different platforms</p>
              </div>
            </div>
            <button
              onClick={openCreateModal}
              className="px-6 py-3 bg-gradient-to-r from-blue-500 to-purple-600 text-white font-semibold rounded-xl hover:from-blue-600 hover:to-purple-700 transition-all flex items-center gap-2 shadow-lg shadow-blue-500/25"
            >
              <Plus className="w-5 h-5" />
              New Template
            </button>
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-6 py-8">
        {/* Info Card */}
        <div className="bg-blue-500/10 backdrop-blur-xl border border-blue-500/20 rounded-2xl p-6 mb-6">
          <div className="flex gap-4">
            <FileCode className="w-6 h-6 text-blue-400 flex-shrink-0 mt-0.5" />
            <div>
              <h3 className="font-semibold text-blue-400 mb-2">About Scraper Templates</h3>
              <p className="text-sm text-slate-300">
                Templates define how to extract candidate data from different job boards and platforms. 
                Each template specifies field mappings, CSS selectors, and extraction prompts to ensure 
                consistent data collection across different sources.
              </p>
            </div>
          </div>
        </div>

        {/* Templates Grid */}
        {loading ? (
          <div className="text-center py-12">
            <Loader className="w-8 h-8 text-blue-500 animate-spin mx-auto mb-4" />
            <p className="text-slate-400">Loading templates...</p>
          </div>
        ) : templates.length === 0 ? (
          <div className="text-center py-12 bg-white/5 backdrop-blur-xl border border-white/10 rounded-2xl">
            <FileCode className="w-16 h-16 text-slate-600 mx-auto mb-4" />
            <p className="text-slate-400 text-lg mb-2">No templates yet</p>
            <p className="text-slate-500 text-sm mb-6">Create your first scraper template to get started</p>
            <button
              onClick={openCreateModal}
              className="px-6 py-3 bg-blue-500 text-white rounded-xl hover:bg-blue-600 transition-colors inline-flex items-center gap-2"
            >
              <Plus className="w-5 h-5" />
              Create Template
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {templates.map((template) => (
              <div
                key={template.id}
                className={`bg-white/5 backdrop-blur-xl border rounded-2xl p-6 transition-all ${
                  template.is_active 
                    ? 'border-white/10 hover:bg-white/10' 
                    : 'border-white/5 opacity-60'
                }`}
              >
                <div className="flex items-start justify-between mb-4">
                  <div className="flex-1">
                    <div className="flex items-center gap-3 mb-2">
                      <h3 className="text-xl font-semibold text-white">{template.name}</h3>
                      {template.is_active && (
                        <span className="px-2 py-1 bg-green-500/10 text-green-400 text-xs rounded-full border border-green-500/20 flex items-center gap-1">
                          <CheckCircle className="w-3 h-3" />
                          Active
                        </span>
                      )}
                    </div>
                    <p className="text-sm text-slate-400 mb-2">
                      Platform: <span className="text-purple-400 font-medium">{template.platform_type}</span>
                    </p>
                    {template.description && (
                      <p className="text-sm text-slate-300">{template.description}</p>
                    )}
                  </div>
                </div>

                <div className="flex items-center gap-4 mb-4 text-sm">
                  <div className="flex items-center gap-2 text-slate-400">
                    <TrendingUp className="w-4 h-4" />
                    <span>Used {template.usage_count} times</span>
                  </div>
                  <div className="text-slate-500 text-xs">
                    Updated {new Date(template.updated_at).toLocaleDateString()}
                  </div>
                </div>

                <div className="bg-white/5 rounded-lg p-3 mb-4 font-mono text-xs">
                  <div className="text-slate-400 mb-1">Field Mappings:</div>
                  <div className="text-slate-300 max-h-24 overflow-y-auto">
                    {JSON.stringify(JSON.parse(template.field_mappings), null, 2)}
                  </div>
                </div>

                <div className="flex items-center gap-2">
                  <button
                    onClick={() => toggleActive(template)}
                    className={`flex-1 px-4 py-2 rounded-lg font-medium transition-colors ${
                      template.is_active
                        ? 'bg-amber-500/20 text-amber-400 hover:bg-amber-500/30 border border-amber-500/30'
                        : 'bg-green-500/20 text-green-400 hover:bg-green-500/30 border border-green-500/30'
                    }`}
                  >
                    {template.is_active ? 'Deactivate' : 'Activate'}
                  </button>
                  <button
                    onClick={() => openEditModal(template)}
                    className="p-2 bg-blue-500/20 text-blue-400 rounded-lg hover:bg-blue-500/30 transition-colors border border-blue-500/30"
                    title="Edit"
                  >
                    <Edit2 className="w-4 h-4" />
                  </button>
                  <button
                    onClick={() => handleDuplicate(template)}
                    className="p-2 bg-purple-500/20 text-purple-400 rounded-lg hover:bg-purple-500/30 transition-colors border border-purple-500/30"
                    title="Duplicate"
                  >
                    <Copy className="w-4 h-4" />
                  </button>
                  <button
                    onClick={() => handleDelete(template.id)}
                    className="p-2 bg-red-500/20 text-red-400 rounded-lg hover:bg-red-500/30 transition-colors border border-red-500/30"
                    title="Delete"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </main>

      {/* Template Editor Modal */}
      {showModal && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center p-6 z-50 overflow-y-auto">
          <div className="bg-slate-900 border border-white/10 rounded-2xl p-8 max-w-4xl w-full max-h-[90vh] overflow-y-auto">
            <div className="flex items-start justify-between mb-6">
              <div>
                <h2 className="text-3xl font-bold text-white mb-2">
                  {editingTemplate ? 'Edit Template' : 'Create Template'}
                </h2>
                <p className="text-slate-400">
                  Define how to extract candidate data from this platform
                </p>
              </div>
              <button
                onClick={() => setShowModal(false)}
                className="text-slate-400 hover:text-white transition-colors text-2xl leading-none"
              >
                ✕
              </button>
            </div>

            <div className="space-y-6">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-slate-300 mb-2">
                    Template Name <span className="text-red-400">*</span>
                  </label>
                  <input
                    type="text"
                    value={formData.name}
                    onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                    placeholder="e.g., Indeed Candidate Scraper"
                    className="w-full bg-white/5 border border-white/10 rounded-lg px-4 py-3 text-white placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-slate-300 mb-2">
                    Platform Type <span className="text-red-400">*</span>
                  </label>
                  <select
                    value={formData.platform_type}
                    onChange={(e) => setFormData({ ...formData, platform_type: e.target.value })}
                    className="w-full bg-white/5 border border-white/10 rounded-lg px-4 py-3 text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
                  >
                    <option value="job_board">Job Board</option>
                    <option value="linkedin">LinkedIn</option>
                    <option value="indeed">Indeed</option>
                    <option value="mycnajobs">MyCNAJobs</option>
                    <option value="email">Email</option>
                    <option value="custom">Custom</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-slate-300 mb-2">
                  Description
                </label>
                <textarea
                  value={formData.description}
                  onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                  rows={2}
                  placeholder="Optional description of what this template is for..."
                  className="w-full bg-white/5 border border-white/10 rounded-lg px-4 py-3 text-white placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-blue-500 resize-none"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-slate-300 mb-2">
                  Field Mappings (JSON) <span className="text-red-400">*</span>
                </label>
                <textarea
                  value={formData.field_mappings}
                  onChange={(e) => setFormData({ ...formData, field_mappings: e.target.value })}
                  rows={8}
                  className="w-full bg-slate-950 border border-white/10 rounded-lg px-4 py-3 text-green-400 placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-blue-500 font-mono text-sm"
                  placeholder='[{"source_field": "name", "target_field": "full_name"}]'
                />
                <p className="text-xs text-slate-500 mt-1">
                  Array of objects mapping source fields to database fields
                </p>
              </div>

              <div>
                <label className="block text-sm font-medium text-slate-300 mb-2">
                  Extraction Prompts (JSON)
                </label>
                <textarea
                  value={formData.extraction_prompts}
                  onChange={(e) => setFormData({ ...formData, extraction_prompts: e.target.value })}
                  rows={6}
                  className="w-full bg-slate-950 border border-white/10 rounded-lg px-4 py-3 text-blue-400 placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-blue-500 font-mono text-sm"
                  placeholder='{"name": "Extract the candidate full name", "email": "Find email address"}'
                />
                <p className="text-xs text-slate-500 mt-1">
                  Optional AI prompts for extracting specific fields
                </p>
              </div>

              <div>
                <label className="block text-sm font-medium text-slate-300 mb-2">
                  CSS Selectors (JSON)
                </label>
                <textarea
                  value={formData.css_selectors}
                  onChange={(e) => setFormData({ ...formData, css_selectors: e.target.value })}
                  rows={6}
                  className="w-full bg-slate-950 border border-white/10 rounded-lg px-4 py-3 text-purple-400 placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-blue-500 font-mono text-sm"
                  placeholder='{"candidate_cards": ".candidate-item", "name": ".candidate-name"}'
                />
                <p className="text-xs text-slate-500 mt-1">
                  Optional CSS selectors for direct HTML extraction
                </p>
              </div>

              <div className="flex gap-3 pt-4 border-t border-white/10">
                <button
                  onClick={handleSave}
                  disabled={!formData.name || !formData.platform_type || !formData.field_mappings}
                  className="flex-1 px-6 py-3 bg-gradient-to-r from-blue-500 to-purple-600 text-white font-semibold rounded-xl hover:from-blue-600 hover:to-purple-700 transition-all disabled:opacity-50 disabled:cursor-not-allowed shadow-lg"
                >
                  {editingTemplate ? 'Update Template' : 'Create Template'}
                </button>
                <button
                  onClick={() => setShowModal(false)}
                  className="px-6 py-3 bg-white/5 text-white rounded-xl hover:bg-white/10 transition-colors border border-white/10"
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
