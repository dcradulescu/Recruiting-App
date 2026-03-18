import { X } from 'lucide-react';
import { useState, useEffect } from 'react';

interface NodeConfigPanelProps {
  node: any;
  onClose: () => void;
  onSave: (config: any) => void;
}

const EMAIL_TEMPLATES = [
  { value: 'welcome_email', label: 'Welcome Email' },
  { value: 'team_culture', label: 'Team Culture & Benefits' },
  { value: 'interview_confirmation', label: 'Interview Confirmation' },
  { value: 'interview_reminder_24hr', label: '24hr Interview Reminder' },
  { value: 'final_reminder', label: 'Final Reminder' },
  { value: 'custom', label: 'Custom Email' },
];

const SMS_TEMPLATES = [
  { value: 'welcome_sms', label: 'Welcome SMS' },
  { value: 'interview_reminder', label: 'Interview Reminder' },
  { value: 'custom', label: 'Custom Message' },
];

const STATUSES = [
  'CG-candidate',
  'CG-applicant',
  'CG-interview1',
  'CG-interview2',
  'CG-orientation',
  'CG-new-hire',
  'CG-active',
];

const CONDITION_TYPES = [
  { value: 'tag_has', label: 'Has tag' },
  { value: 'tag_missing', label: 'Missing tag' },
  { value: 'status_is', label: 'Status is' },
  { value: 'status_not', label: 'Status is not' },
  { value: 'field_equals', label: 'Field equals' },
  { value: 'field_contains', label: 'Field contains' },
  { value: 'email_opened', label: 'Email was opened' },
  { value: 'email_clicked', label: 'Email link was clicked' },
];

export default function NodeConfigPanel({ node, onClose, onSave }: NodeConfigPanelProps) {
  const [config, setConfig] = useState(node.data.config || {});

  useEffect(() => {
    setConfig(node.data.config || {});
  }, [node]);

  const handleSave = () => {
    onSave({
      ...node.data,
      config,
    });
    onClose();
  };

  const renderConfigFields = () => {
    switch (node.data.type) {
      case 'send_email':
        return (
          <>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Email Template
              </label>
              <select
                value={config.template || ''}
                onChange={(e) => setConfig({ ...config, template: e.target.value })}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-va-blue"
              >
                <option value="">Select template...</option>
                {EMAIL_TEMPLATES.map(t => (
                  <option key={t.value} value={t.value}>{t.label}</option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Subject Line
              </label>
              <input
                type="text"
                value={config.subject || ''}
                onChange={(e) => setConfig({ ...config, subject: e.target.value })}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-va-blue"
                placeholder="Enter email subject..."
              />
            </div>
            {config.template === 'custom' && (
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Email Body
                </label>
                <textarea
                  value={config.body || ''}
                  onChange={(e) => setConfig({ ...config, body: e.target.value })}
                  rows={6}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-va-blue font-mono text-sm"
                  placeholder="Email content..."
                />
              </div>
            )}
          </>
        );

      case 'send_sms':
        return (
          <>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                SMS Template
              </label>
              <select
                value={config.template || ''}
                onChange={(e) => setConfig({ ...config, template: e.target.value })}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-va-blue"
              >
                <option value="">Select template...</option>
                {SMS_TEMPLATES.map(t => (
                  <option key={t.value} value={t.value}>{t.label}</option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Message ({(config.message || '').length}/160)
              </label>
              <textarea
                value={config.message || ''}
                onChange={(e) => setConfig({ ...config, message: e.target.value })}
                maxLength={160}
                rows={3}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-va-blue"
                placeholder="SMS message..."
              />
            </div>
          </>
        );

      case 'delay':
        return (
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Wait Duration
              </label>
              <input
                type="number"
                min="1"
                value={config.duration || 1}
                onChange={(e) => setConfig({ ...config, duration: parseInt(e.target.value) })}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-va-blue"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Time Unit
              </label>
              <select
                value={config.unit || 'days'}
                onChange={(e) => setConfig({ ...config, unit: e.target.value })}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-va-blue"
              >
                <option value="minutes">Minutes</option>
                <option value="hours">Hours</option>
                <option value="days">Days</option>
                <option value="weeks">Weeks</option>
              </select>
            </div>
          </div>
        );

      case 'update_status':
        return (
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              New Status
            </label>
            <select
              value={config.status || ''}
              onChange={(e) => setConfig({ ...config, status: e.target.value })}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-va-blue"
            >
              <option value="">Select status...</option>
              {STATUSES.map(s => (
                <option key={s} value={s}>{s}</option>
              ))}
            </select>
          </div>
        );

      case 'add_tag':
        return (
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Tag Name
            </label>
            <input
              type="text"
              value={config.tag || ''}
              onChange={(e) => setConfig({ ...config, tag: e.target.value })}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-va-blue"
              placeholder="Enter tag name..."
            />
          </div>
        );

      case 'conditional':
        return (
          <>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Condition Type
              </label>
              <select
                value={config.conditionType || ''}
                onChange={(e) => setConfig({ ...config, conditionType: e.target.value })}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-va-blue"
              >
                <option value="">Select condition...</option>
                {CONDITION_TYPES.map(c => (
                  <option key={c.value} value={c.value}>{c.label}</option>
                ))}
              </select>
            </div>
            {(config.conditionType === 'tag_has' || config.conditionType === 'tag_missing') && (
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Tag Name
                </label>
                <input
                  type="text"
                  value={config.value || ''}
                  onChange={(e) => setConfig({ ...config, value: e.target.value })}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-va-blue"
                  placeholder="Tag name..."
                />
              </div>
            )}
            {(config.conditionType === 'status_is' || config.conditionType === 'status_not') && (
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Status
                </label>
                <select
                  value={config.value || ''}
                  onChange={(e) => setConfig({ ...config, value: e.target.value })}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-va-blue"
                >
                  <option value="">Select status...</option>
                  {STATUSES.map(s => (
                    <option key={s} value={s}>{s}</option>
                  ))}
                </select>
              </div>
            )}
            {(config.conditionType === 'field_equals' || config.conditionType === 'field_contains') && (
              <>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Field Name
                  </label>
                  <input
                    type="text"
                    value={config.field || ''}
                    onChange={(e) => setConfig({ ...config, field: e.target.value })}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-va-blue"
                    placeholder="Field name..."
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Value
                  </label>
                  <input
                    type="text"
                    value={config.value || ''}
                    onChange={(e) => setConfig({ ...config, value: e.target.value })}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-va-blue"
                    placeholder="Expected value..."
                  />
                </div>
              </>
            )}
          </>
        );

      case 'error_handler':
        return (
          <>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Error Action
              </label>
              <select
                value={config.action || 'retry'}
                onChange={(e) => setConfig({ ...config, action: e.target.value })}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-va-blue"
              >
                <option value="retry">Retry step</option>
                <option value="continue">Continue workflow</option>
                <option value="stop">Stop workflow</option>
                <option value="notify">Notify admin</option>
              </select>
            </div>
            {config.action === 'retry' && (
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Max Retries
                </label>
                <input
                  type="number"
                  min="1"
                  max="10"
                  value={config.maxRetries || 3}
                  onChange={(e) => setConfig({ ...config, maxRetries: parseInt(e.target.value) })}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-va-blue"
                />
              </div>
            )}
          </>
        );

      default:
        return (
          <div className="text-sm text-gray-500">
            No configuration options available for this action type.
          </div>
        );
    }
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
      <div className="bg-white rounded-xl shadow-2xl max-w-2xl w-full max-h-[90vh] overflow-y-auto">
        <div className="sticky top-0 bg-white p-6 border-b border-gray-200 flex items-center justify-between">
          <div>
            <h3 className="text-xl font-bold text-gray-900">Configure Action</h3>
            <p className="text-sm text-gray-600 mt-1">{node.data.label}</p>
          </div>
          <button
            onClick={onClose}
            className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
          >
            <X className="w-5 h-5 text-gray-600" />
          </button>
        </div>

        <div className="p-6 space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Action Name
            </label>
            <input
              type="text"
              value={config.name || node.data.label}
              onChange={(e) => setConfig({ ...config, name: e.target.value })}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-va-blue"
              placeholder="Enter a custom name for this action..."
            />
          </div>

          {renderConfigFields()}

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Description (Optional)
            </label>
            <textarea
              value={config.description || ''}
              onChange={(e) => setConfig({ ...config, description: e.target.value })}
              rows={2}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-va-blue"
              placeholder="Add notes about this action..."
            />
          </div>
        </div>

        <div className="sticky bottom-0 bg-gray-50 p-6 border-t border-gray-200 flex justify-end gap-3">
          <button
            onClick={onClose}
            className="px-6 py-2 bg-white border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition-colors"
          >
            Cancel
          </button>
          <button
            onClick={handleSave}
            className="px-6 py-2 bg-gradient-to-r from-va-blue to-blue-600 text-white rounded-lg hover:from-blue-700 hover:to-blue-800 transition-all"
          >
            Save Configuration
          </button>
        </div>
      </div>
    </div>
  );
}
