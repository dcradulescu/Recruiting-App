import { useState, useEffect } from 'react';
import { useNavigate, useParams } from 'react-router';
import { ArrowLeft, Eye } from 'lucide-react';
import EmailBuilder from '@/react-app/components/EmailBuilder/EmailBuilder';
import { EmailTemplate as BuilderTemplate } from '@/react-app/components/EmailBuilder/types';

interface EmailTemplate {
  id?: number;
  name: string;
  templateKey: string;
  description: string;
  category: string;
  subjectLine: string;
  htmlContent: string;
  plainTextContent: string;
  variables: string[];
  isActive: boolean;
}

export default function EmailTemplateEditor() {
  const navigate = useNavigate();
  const { id } = useParams();
  const isNewTemplate = !id;

  const [template, setTemplate] = useState<EmailTemplate>({
    name: '',
    templateKey: '',
    description: '',
    category: 'recruitment',
    subjectLine: '',
    htmlContent: '',
    plainTextContent: '',
    variables: [],
    isActive: true,
  });

  const [showPreview, setShowPreview] = useState(false);

  useEffect(() => {
    if (!isNewTemplate && id) {
      loadTemplate();
    }
  }, [id]);

  const loadTemplate = async () => {
    try {
      const response = await fetch(`/api/email-templates/${id}`);
      const data = await response.json();
      setTemplate(data.template);
      
      // Try to parse existing HTML content into builder format
      if (data.template.htmlContent) {
        // For now, start with empty builder if HTML exists
        // In future, could parse HTML to builder format
      }
    } catch (error) {
      console.error('Error loading template:', error);
      alert('Failed to load template');
    }
  };

  const handleSave = async (_builderData: BuilderTemplate, html: string, plainText: string) => {
    try {
      const payload = {
        ...template,
        htmlContent: html,
        plainTextContent: plainText,
      };

      const url = isNewTemplate ? '/api/email-templates' : `/api/email-templates/${id}`;
      const method = isNewTemplate ? 'POST' : 'PUT';

      const response = await fetch(url, {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });

      if (!response.ok) {
        throw new Error('Failed to save template');
      }

      alert('Template saved successfully!');
      navigate('/admin/email-templates');
    } catch (error) {
      console.error('Error saving template:', error);
      alert('Failed to save template');
    }
  };

  return (
    <div className="h-screen flex flex-col bg-gray-50">
      {/* Header */}
      <div className="bg-white border-b border-gray-200 px-6 py-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-4">
            <button
              onClick={() => navigate('/admin/email-templates')}
              className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
            >
              <ArrowLeft className="w-5 h-5" />
            </button>
            <div>
              <h1 className="text-2xl font-bold text-gray-900">
                {isNewTemplate ? 'Create Email Template' : 'Edit Email Template'}
              </h1>
              <p className="text-sm text-gray-600">Build your email using drag-and-drop blocks</p>
            </div>
          </div>
          <div className="flex items-center gap-3">
            <button
              onClick={() => setShowPreview(!showPreview)}
              className="flex items-center gap-2 px-4 py-2 bg-gray-100 text-gray-700 rounded-lg hover:bg-gray-200 transition-colors"
            >
              <Eye className="w-4 h-4" />
              {showPreview ? 'Hide' : 'Show'} Preview
            </button>
          </div>
        </div>

        {/* Template Metadata */}
        <div className="mt-4 grid grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Template Name</label>
            <input
              type="text"
              value={template.name}
              onChange={(e) => setTemplate({ ...template, name: e.target.value })}
              placeholder="e.g., Welcome Email"
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Template Key</label>
            <input
              type="text"
              value={template.templateKey}
              onChange={(e) => setTemplate({ ...template, templateKey: e.target.value })}
              placeholder="e.g., welcome_email"
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Subject Line</label>
            <input
              type="text"
              value={template.subjectLine}
              onChange={(e) => setTemplate({ ...template, subjectLine: e.target.value })}
              placeholder="e.g., Welcome to Visiting Angels!"
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Category</label>
            <select
              value={template.category}
              onChange={(e) => setTemplate({ ...template, category: e.target.value })}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500"
            >
              <option value="recruitment">Recruitment</option>
              <option value="interviews">Interviews</option>
              <option value="onboarding">Onboarding</option>
              <option value="notifications">Notifications</option>
              <option value="drip_campaigns">Drip Campaigns</option>
            </select>
          </div>
        </div>
      </div>

      {/* Email Builder */}
      <div className="flex-1 overflow-hidden">
        <EmailBuilder
          initialTemplate={{
            sections: [],
            globalStyles: {
              backgroundColor: '#f4f4f4',
              contentWidth: '600px',
              fontFamily: 'Arial, sans-serif',
            },
          }}
          onSave={handleSave}
          onCancel={() => navigate('/admin/email-templates')}
        />
      </div>
    </div>
  );
}
