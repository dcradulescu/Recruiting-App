import { useState } from "react";
import { Link } from "react-router";
import { ArrowLeft, FileText, Plus, Edit2, Trash2 } from "lucide-react";

export default function PDFTemplates() {
  const [templates] = useState<any[]>([]);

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
                <h1 className="text-2xl font-bold text-slate-900">PDF Templates</h1>
                <p className="text-sm text-slate-600">Create and manage custom form templates</p>
              </div>
            </div>
            <Link
              to="/admin/pdf-templates/create"
              className="px-5 py-2.5 bg-gradient-to-r from-blue-600 to-indigo-600 text-white rounded-xl font-semibold hover:shadow-lg hover:scale-105 transition-all flex items-center gap-2"
            >
              <Plus className="w-5 h-5" />
              Create Template
            </Link>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-7xl mx-auto px-6 py-8">
        {templates.length === 0 ? (
          <div className="bg-white rounded-2xl p-12 text-center shadow-sm border border-slate-200">
            <div className="w-20 h-20 bg-gradient-to-br from-blue-100 to-indigo-100 rounded-2xl flex items-center justify-center mx-auto mb-6">
              <FileText className="w-10 h-10 text-blue-600" />
            </div>
            <h2 className="text-2xl font-bold text-slate-900 mb-3">No templates yet</h2>
            <p className="text-slate-600 mb-6 max-w-md mx-auto">
              Create your first PDF template to start generating custom forms from application data
            </p>
            <Link
              to="/admin/pdf-templates/create"
              className="inline-flex items-center gap-2 px-6 py-3 bg-gradient-to-r from-blue-600 to-indigo-600 text-white rounded-xl font-semibold hover:shadow-lg hover:scale-105 transition-all"
            >
              <Plus className="w-5 h-5" />
              Create Your First Template
            </Link>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {templates.map((template) => (
              <TemplateCard key={template.id} template={template} />
            ))}
          </div>
        )}
      </main>
    </div>
  );
}

function TemplateCard({ template }: { template: any }) {
  return (
    <div className="bg-white rounded-2xl p-6 shadow-sm border border-slate-200 hover:shadow-xl transition-all group">
      <div className="flex items-start justify-between mb-4">
        <div className="w-12 h-12 bg-gradient-to-br from-blue-500 to-indigo-600 rounded-xl flex items-center justify-center">
          <FileText className="w-6 h-6 text-white" />
        </div>
        <div className="flex gap-2">
          <button className="w-8 h-8 rounded-lg bg-slate-100 hover:bg-blue-100 flex items-center justify-center transition-colors">
            <Edit2 className="w-4 h-4 text-slate-600 hover:text-blue-600" />
          </button>
          <button className="w-8 h-8 rounded-lg bg-slate-100 hover:bg-red-100 flex items-center justify-center transition-colors">
            <Trash2 className="w-4 h-4 text-slate-600 hover:text-red-600" />
          </button>
        </div>
      </div>
      <h3 className="text-lg font-bold text-slate-900 mb-2">{template.name}</h3>
      <p className="text-sm text-slate-600 mb-4">{template.description}</p>
      <div className="flex items-center justify-between text-xs text-slate-500">
        <span>{template.templateType}</span>
        <span className={`px-2 py-1 rounded-full ${template.isActive ? 'bg-green-100 text-green-700' : 'bg-slate-100 text-slate-600'}`}>
          {template.isActive ? 'Active' : 'Inactive'}
        </span>
      </div>
    </div>
  );
}
