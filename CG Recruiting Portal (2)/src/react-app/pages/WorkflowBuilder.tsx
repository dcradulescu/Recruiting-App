import { useState, useEffect } from "react";
import { useNavigate, useParams, Link } from "react-router";
import { 
  Zap, Plus, Trash2, Save, Play, ArrowLeft, Settings, 
  Mail, MessageSquare, Clock, Filter, CheckCircle, AlertCircle,
  GripVertical, Phone
} from "lucide-react";
import {
  DndContext,
  closestCenter,
  KeyboardSensor,
  PointerSensor,
  useSensor,
  useSensors,
  DragEndEvent,
} from '@dnd-kit/core';
import {
  arrayMove,
  SortableContext,
  sortableKeyboardCoordinates,
  useSortable,
  verticalListSortingStrategy,
} from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';

interface WorkflowTemplate {
  id: number;
  name: string;
  description: string;
  workflow_type: string;
  trigger_event: string;
  is_active: boolean;
  category: string;
}

interface WorkflowStep {
  id?: number;
  workflow_id?: number;
  step_order: number;
  step_type: string;
  step_name: string;
  action_type: string;
  action_config: any;
  condition_config?: any;
  delay_config?: any;
  is_active: boolean;
}

const TRIGGER_EVENTS = [
  { value: 'candidate_created', label: 'New Candidate Added', icon: <Plus className="w-4 h-4" /> },
  { value: 'interview_scheduled', label: 'Interview Scheduled', icon: <Clock className="w-4 h-4" /> },
  { value: 'interview_completed', label: 'Interview Completed', icon: <CheckCircle className="w-4 h-4" /> },
  { value: 'application_status_change', label: 'Application Status Changed', icon: <AlertCircle className="w-4 h-4" /> },
  { value: 'candidate_contacted', label: 'Candidate Contacted', icon: <MessageSquare className="w-4 h-4" /> },
];

const ACTION_TYPES = [
  { value: 'send_email', label: 'Send Email', icon: <Mail className="w-4 h-4" />, color: 'blue', gradient: 'from-blue-500 to-indigo-600' },
  { value: 'send_sms', label: 'Send SMS', icon: <Phone className="w-4 h-4" />, color: 'emerald', gradient: 'from-emerald-500 to-teal-600' },
  { value: 'delay', label: 'Wait/Delay', icon: <Clock className="w-4 h-4" />, color: 'amber', gradient: 'from-amber-500 to-orange-600' },
  { value: 'update_status', label: 'Update Status', icon: <Settings className="w-4 h-4" />, color: 'purple', gradient: 'from-purple-500 to-violet-600' },
  { value: 'conditional', label: 'If/Then Branch', icon: <Filter className="w-4 h-4" />, color: 'rose', gradient: 'from-rose-500 to-pink-600' },
];

const EMAIL_TEMPLATES = [
  { value: 'welcome_email', label: 'Welcome Email' },
  { value: 'team_culture', label: 'Team Culture & Benefits' },
  { value: 'interview_confirmation', label: 'Interview Confirmation' },
  { value: 'interview_reminder_24hr', label: '24hr Interview Reminder' },
  { value: 'final_reminder', label: 'Final Reminder' },
];

function SortableStep({ step, index, onEdit, onDelete, onToggle }: any) {
  const { attributes, listeners, setNodeRef, transform, transition, isDragging } = useSortable({ id: step.step_order });
  const style = { transform: CSS.Transform.toString(transform), transition, opacity: isDragging ? 0.5 : 1 };

  const actionType = ACTION_TYPES.find(a => a.value === step.action_type);
  const colors: Record<string, { bg: string; border: string; icon: string }> = {
    blue: { bg: 'from-blue-50 to-indigo-50', border: 'border-blue-300', icon: 'from-blue-500 to-indigo-600' },
    emerald: { bg: 'from-emerald-50 to-teal-50', border: 'border-emerald-300', icon: 'from-emerald-500 to-teal-600' },
    amber: { bg: 'from-amber-50 to-orange-50', border: 'border-amber-300', icon: 'from-amber-500 to-orange-600' },
    purple: { bg: 'from-purple-50 to-violet-50', border: 'border-purple-300', icon: 'from-purple-500 to-violet-600' },
    rose: { bg: 'from-rose-50 to-pink-50', border: 'border-rose-300', icon: 'from-rose-500 to-pink-600' },
  };
  const color = colors[actionType?.color || 'blue'];

  return (
    <div ref={setNodeRef} style={style} className="relative">
      {index > 0 && (
        <div className="flex justify-center mb-2">
          <div className="w-1 h-6 bg-gradient-to-b from-violet-300 to-purple-400 rounded-full"></div>
        </div>
      )}
      
      <div className={`border-2 ${color.border} rounded-2xl p-5 bg-gradient-to-r ${color.bg} shadow-lg ${!step.is_active ? 'opacity-50' : ''} hover:shadow-xl transition-all`}>
        <div className="flex items-start gap-3">
          <button {...attributes} {...listeners} className="cursor-grab active:cursor-grabbing mt-1 text-gray-400 hover:text-gray-600">
            <GripVertical className="w-5 h-5" />
          </button>

          <div className="flex-1">
            <div className="flex items-center gap-2 mb-2">
              <div className={`w-8 h-8 rounded-lg bg-gradient-to-r ${color.icon} flex items-center justify-center text-white shadow-md`}>
                {actionType?.icon}
              </div>
              <span className="font-bold text-gray-900">{step.step_name}</span>
              <span className="px-2.5 py-1 text-xs bg-white border-2 border-gray-200 rounded-lg font-bold text-gray-600">Step {index + 1}</span>
            </div>

            {step.action_type === 'send_email' && step.action_config && (
              <div className="text-sm text-gray-600 ml-10 font-medium">
                <div>Template: {EMAIL_TEMPLATES.find(t => t.value === step.action_config.template)?.label || 'Custom'}</div>
                <div>Subject: {step.action_config.subject}</div>
              </div>
            )}

            {step.action_type === 'send_sms' && step.action_config && (
              <div className="text-sm text-gray-600 ml-10 font-medium">Message: {step.action_config.message}</div>
            )}

            {step.action_type === 'delay' && step.delay_config && (
              <div className="text-sm text-gray-600 ml-10 font-medium">Wait: {step.delay_config.delay_amount} {step.delay_config.delay_unit}</div>
            )}

            {step.action_type === 'update_status' && step.action_config && (
              <div className="text-sm text-gray-600 ml-10 font-medium">Change status to: {step.action_config.new_status}</div>
            )}
          </div>

          <div className="flex gap-2">
            <button onClick={() => onToggle(index)} className={`px-3 py-1.5 text-xs rounded-xl font-bold transition-all ${step.is_active ? 'bg-gradient-to-r from-emerald-500 to-teal-600 text-white shadow-md' : 'bg-gray-200 text-gray-600'}`}>
              {step.is_active ? 'Active' : 'Inactive'}
            </button>
            <button onClick={() => onEdit(index)} className="p-2 hover:bg-white/60 rounded-xl transition-colors"><Settings className="w-4 h-4 text-gray-600" /></button>
            <button onClick={() => onDelete(index)} className="p-2 hover:bg-white/60 rounded-xl transition-colors"><Trash2 className="w-4 h-4 text-red-500" /></button>
          </div>
        </div>
      </div>
    </div>
  );
}

export default function WorkflowBuilder() {
  const navigate = useNavigate();
  const { id } = useParams();
  const isNewWorkflow = !id;

  const [workflow, setWorkflow] = useState<WorkflowTemplate>({ id: 0, name: '', description: '', workflow_type: 'drip_campaign', trigger_event: 'candidate_created', is_active: false, category: 'recruitment' });
  const [steps, setSteps] = useState<WorkflowStep[]>([]);
  const [editingStep, setEditingStep] = useState<number | null>(null);
  const [showStepEditor, setShowStepEditor] = useState(false);
  const [saving, setSaving] = useState(false);
  const [testing, setTesting] = useState(false);

  const sensors = useSensors(useSensor(PointerSensor), useSensor(KeyboardSensor, { coordinateGetter: sortableKeyboardCoordinates }));

  useEffect(() => { if (!isNewWorkflow) loadWorkflow(); }, [id]);

  const loadWorkflow = async () => {
    try {
      const response = await fetch(`/api/workflows/${id}`);
      const data = await response.json();
      setWorkflow(data.workflow);
      setSteps(data.steps.map((s: any) => ({
        ...s,
        action_config: s.action_config ? JSON.parse(s.action_config) : {},
        condition_config: s.condition_config ? JSON.parse(s.condition_config) : null,
        delay_config: s.delay_config ? JSON.parse(s.delay_config) : null,
        is_active: Boolean(s.is_active),
      })));
    } catch (error) { console.error("Error:", error); }
  };

  const handleDragEnd = (event: DragEndEvent) => {
    const { active, over } = event;
    if (over && active.id !== over.id) {
      setSteps((items) => {
        const oldIndex = items.findIndex((item) => item.step_order === active.id);
        const newIndex = items.findIndex((item) => item.step_order === over.id);
        return arrayMove(items, oldIndex, newIndex).map((item, index) => ({ ...item, step_order: index + 1 }));
      });
    }
  };

  const addStep = (actionType: string) => {
    const newStep: WorkflowStep = {
      step_order: steps.length + 1,
      step_type: actionType === 'delay' ? 'delay' : actionType === 'conditional' ? 'conditional' : 'action',
      step_name: `New ${actionType.replace('_', ' ')} step`,
      action_type: actionType,
      action_config: {},
      is_active: true,
    };
    if (actionType === 'delay') newStep.delay_config = { delay_amount: 1, delay_unit: 'days' };
    setSteps([...steps, newStep]);
    setEditingStep(steps.length);
    setShowStepEditor(true);
  };

  const updateStep = (index: number, updates: Partial<WorkflowStep>) => {
    const newSteps = [...steps];
    newSteps[index] = { ...newSteps[index], ...updates };
    setSteps(newSteps);
  };

  const deleteStep = (index: number) => setSteps(steps.filter((_, i) => i !== index).map((step, i) => ({ ...step, step_order: i + 1 })));
  const toggleStep = (index: number) => updateStep(index, { is_active: !steps[index].is_active });

  const handleSave = async () => {
    setSaving(true);
    try {
      const endpoint = isNewWorkflow ? '/api/workflows' : `/api/workflows/${id}`;
      const response = await fetch(endpoint, {
        method: isNewWorkflow ? 'POST' : 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ...workflow, workflowType: workflow.workflow_type, triggerEvent: workflow.trigger_event, isTemplate: false, isActive: workflow.is_active, steps }),
      });
      const data = await response.json();
      if (data.success) isNewWorkflow ? navigate(`/admin/workflows/${data.id}`) : await loadWorkflow();
    } catch (error) { console.error("Error:", error); } finally { setSaving(false); }
  };

  const handleTest = async () => {
    setTesting(true);
    try {
      await fetch(`/api/workflows/${id}/execute`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ entityType: 'test', entityId: 1 }) });
      alert('Workflow test started! Check logs for results.');
    } catch (error) { console.error("Error:", error); } finally { setTesting(false); }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-violet-50 via-purple-50 to-indigo-50">
      {/* Header */}
      <header className="bg-white/90 backdrop-blur-sm shadow-lg border-b-2 border-violet-200 sticky top-0 z-10">
        <div className="max-w-6xl mx-auto px-6 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-4">
              <Link to="/admin/workflows" className="w-12 h-12 rounded-xl bg-gradient-to-br from-violet-100 to-purple-100 hover:from-violet-200 hover:to-purple-200 flex items-center justify-center transition-all border-2 border-violet-300 shadow-md hover:scale-105">
                <ArrowLeft className="w-5 h-5 text-violet-600" />
              </Link>
              <div className="flex items-center gap-3">
                <div className="w-12 h-12 bg-gradient-to-br from-violet-500 to-purple-600 rounded-xl flex items-center justify-center text-white shadow-lg">
                  <Zap className="w-6 h-6" />
                </div>
                <div>
                  <h1 className="text-2xl font-bold text-gray-900">{isNewWorkflow ? 'New Workflow' : 'Edit Workflow'}</h1>
                  <p className="text-sm text-violet-600 font-semibold">Build automated recruiting workflows</p>
                </div>
              </div>
            </div>

            <div className="flex gap-3">
              {!isNewWorkflow && (
                <button onClick={handleTest} disabled={testing} className="flex items-center gap-2 px-5 py-2.5 bg-gradient-to-r from-gray-100 to-slate-100 text-gray-700 rounded-xl font-bold border-2 border-gray-200 hover:shadow-md transition-all disabled:opacity-50">
                  <Play className="w-4 h-4" />{testing ? 'Testing...' : 'Test Run'}
                </button>
              )}
              <button onClick={handleSave} disabled={saving} className="flex items-center gap-2 px-6 py-2.5 bg-gradient-to-r from-violet-500 to-purple-600 text-white rounded-xl font-bold hover:shadow-lg hover:scale-105 transition-all shadow-md disabled:opacity-50">
                <Save className="w-4 h-4" />{saving ? 'Saving...' : 'Save Workflow'}
              </button>
            </div>
          </div>
        </div>
      </header>

      <main className="max-w-6xl mx-auto px-6 py-8">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Settings Panel */}
          <div className="lg:col-span-1">
            <div className="bg-white rounded-2xl shadow-xl border-2 border-violet-200 p-6">
              <h2 className="text-lg font-bold text-gray-900 mb-4 flex items-center gap-2">
                <div className="w-8 h-8 bg-gradient-to-br from-violet-500 to-purple-600 rounded-lg flex items-center justify-center text-white shadow-md"><Settings className="w-4 h-4" /></div>
                Workflow Settings
              </h2>

              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-bold text-gray-700 mb-2">Workflow Name</label>
                  <input type="text" value={workflow.name} onChange={(e) => setWorkflow({ ...workflow, name: e.target.value })} className="w-full px-4 py-3 bg-gradient-to-r from-gray-50 to-slate-50 border-2 border-gray-200 rounded-xl focus:ring-4 focus:ring-violet-100 focus:border-violet-400 font-medium" placeholder="e.g., Welcome Sequence" />
                </div>

                <div>
                  <label className="block text-sm font-bold text-gray-700 mb-2">Description</label>
                  <textarea value={workflow.description} onChange={(e) => setWorkflow({ ...workflow, description: e.target.value })} rows={3} className="w-full px-4 py-3 bg-gradient-to-r from-gray-50 to-slate-50 border-2 border-gray-200 rounded-xl focus:ring-4 focus:ring-violet-100 focus:border-violet-400 font-medium" placeholder="Describe what this workflow does..." />
                </div>

                <div>
                  <label className="block text-sm font-bold text-gray-700 mb-2">Trigger Event</label>
                  <select value={workflow.trigger_event} onChange={(e) => setWorkflow({ ...workflow, trigger_event: e.target.value })} className="w-full px-4 py-3 bg-gradient-to-r from-gray-50 to-slate-50 border-2 border-gray-200 rounded-xl focus:ring-4 focus:ring-violet-100 focus:border-violet-400 font-medium">
                    {TRIGGER_EVENTS.map(t => <option key={t.value} value={t.value}>{t.label}</option>)}
                  </select>
                </div>

                <div>
                  <label className="block text-sm font-bold text-gray-700 mb-2">Workflow Type</label>
                  <select value={workflow.workflow_type} onChange={(e) => setWorkflow({ ...workflow, workflow_type: e.target.value })} className="w-full px-4 py-3 bg-gradient-to-r from-gray-50 to-slate-50 border-2 border-gray-200 rounded-xl focus:ring-4 focus:ring-violet-100 focus:border-violet-400 font-medium">
                    <option value="drip_campaign">Drip Campaign</option>
                    <option value="automation">Automation</option>
                    <option value="notification">Notification</option>
                  </select>
                </div>

                <label className="flex items-center cursor-pointer p-3 bg-gradient-to-r from-violet-50 to-purple-50 rounded-xl border-2 border-violet-200">
                  <input type="checkbox" checked={workflow.is_active} onChange={(e) => setWorkflow({ ...workflow, is_active: e.target.checked })} className="mr-3 w-5 h-5 text-violet-600 rounded focus:ring-violet-500" />
                  <span className="text-sm text-gray-700 font-bold">Workflow is active</span>
                </label>
              </div>

              <div className="mt-6 pt-6 border-t-2 border-violet-100">
                <h3 className="text-sm font-bold text-gray-900 mb-3">Add Step</h3>
                <div className="space-y-2">
                  {ACTION_TYPES.map(action => (
                    <button key={action.value} onClick={() => addStep(action.value)} className={`w-full flex items-center gap-3 px-4 py-3 bg-gradient-to-r ${colors[action.color]?.bg || 'from-gray-50 to-slate-50'} hover:shadow-lg rounded-xl transition-all text-left border-2 ${colors[action.color]?.border || 'border-gray-200'}`}>
                      <div className={`w-8 h-8 rounded-lg bg-gradient-to-r ${action.gradient} flex items-center justify-center text-white shadow-md`}>{action.icon}</div>
                      <span className="text-sm font-bold text-gray-700">{action.label}</span>
                    </button>
                  ))}
                </div>
              </div>
            </div>
          </div>

          {/* Steps Panel */}
          <div className="lg:col-span-2">
            <div className="bg-white rounded-2xl shadow-xl border-2 border-violet-200 p-6">
              <div className="flex items-center justify-between mb-6">
                <h2 className="text-lg font-bold text-gray-900 flex items-center gap-2">
                  <div className="w-8 h-8 bg-gradient-to-br from-indigo-500 to-blue-600 rounded-lg flex items-center justify-center text-white shadow-md"><Zap className="w-4 h-4" /></div>
                  Workflow Steps
                </h2>
                <span className="px-3 py-1.5 bg-gradient-to-r from-violet-500 to-purple-600 text-white rounded-xl text-sm font-bold shadow-md">{steps.length} {steps.length === 1 ? 'step' : 'steps'}</span>
              </div>

              {steps.length === 0 ? (
                <div className="text-center py-12 bg-gradient-to-r from-violet-50 to-purple-50 rounded-2xl border-2 border-dashed border-violet-300">
                  <div className="w-16 h-16 bg-gradient-to-br from-violet-100 to-purple-100 rounded-2xl flex items-center justify-center mx-auto mb-3 shadow-lg">
                    <Zap className="w-8 h-8 text-violet-400" />
                  </div>
                  <p className="text-lg font-bold text-gray-700">No steps yet</p>
                  <p className="text-sm text-gray-500 mt-1">Add steps from the panel on the left</p>
                </div>
              ) : (
                <DndContext sensors={sensors} collisionDetection={closestCenter} onDragEnd={handleDragEnd}>
                  <SortableContext items={steps.map(s => s.step_order)} strategy={verticalListSortingStrategy}>
                    <div className="space-y-0">
                      {steps.map((step, index) => (
                        <SortableStep key={step.step_order} step={step} index={index} onEdit={(i: number) => { setEditingStep(i); setShowStepEditor(true); }} onDelete={deleteStep} onToggle={toggleStep} />
                      ))}
                    </div>
                  </SortableContext>
                </DndContext>
              )}
            </div>
          </div>
        </div>
      </main>

      {/* Step Editor Modal */}
      {showStepEditor && editingStep !== null && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-2xl shadow-2xl max-w-2xl w-full max-h-[90vh] overflow-y-auto border-2 border-violet-200">
            <div className="p-6 border-b-2 border-violet-100 bg-gradient-to-r from-violet-50 to-purple-50">
              <h3 className="text-xl font-bold text-gray-900">Edit Step</h3>
            </div>

            <div className="p-6 space-y-4">
              <div>
                <label className="block text-sm font-bold text-gray-700 mb-2">Step Name</label>
                <input type="text" value={steps[editingStep].step_name} onChange={(e) => updateStep(editingStep, { step_name: e.target.value })} className="w-full px-4 py-3 bg-gradient-to-r from-gray-50 to-slate-50 border-2 border-gray-200 rounded-xl focus:ring-4 focus:ring-violet-100 focus:border-violet-400 font-medium" />
              </div>

              {steps[editingStep].action_type === 'send_email' && (
                <>
                  <div>
                    <label className="block text-sm font-bold text-gray-700 mb-2">Email Template</label>
                    <select value={steps[editingStep].action_config?.template || ''} onChange={(e) => updateStep(editingStep, { action_config: { ...steps[editingStep].action_config, template: e.target.value } })} className="w-full px-4 py-3 bg-gradient-to-r from-gray-50 to-slate-50 border-2 border-gray-200 rounded-xl focus:ring-4 focus:ring-violet-100 focus:border-violet-400 font-medium">
                      <option value="">Select template...</option>
                      {EMAIL_TEMPLATES.map(t => <option key={t.value} value={t.value}>{t.label}</option>)}
                    </select>
                  </div>
                  <div>
                    <label className="block text-sm font-bold text-gray-700 mb-2">Subject Line</label>
                    <input type="text" value={steps[editingStep].action_config?.subject || ''} onChange={(e) => updateStep(editingStep, { action_config: { ...steps[editingStep].action_config, subject: e.target.value } })} className="w-full px-4 py-3 bg-gradient-to-r from-gray-50 to-slate-50 border-2 border-gray-200 rounded-xl focus:ring-4 focus:ring-violet-100 focus:border-violet-400 font-medium" />
                  </div>
                </>
              )}

              {steps[editingStep].action_type === 'send_sms' && (
                <div>
                  <label className="block text-sm font-bold text-gray-700 mb-2">SMS Message</label>
                  <textarea value={steps[editingStep].action_config?.message || ''} onChange={(e) => updateStep(editingStep, { action_config: { ...steps[editingStep].action_config, message: e.target.value } })} rows={3} className="w-full px-4 py-3 bg-gradient-to-r from-gray-50 to-slate-50 border-2 border-gray-200 rounded-xl focus:ring-4 focus:ring-violet-100 focus:border-violet-400 font-medium" maxLength={160} />
                  <p className="text-xs text-gray-500 mt-1 font-medium">{(steps[editingStep].action_config?.message || '').length}/160 characters</p>
                </div>
              )}

              {steps[editingStep].action_type === 'delay' && (
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-bold text-gray-700 mb-2">Wait Duration</label>
                    <input type="number" min="1" value={steps[editingStep].delay_config?.delay_amount || 1} onChange={(e) => updateStep(editingStep, { delay_config: { ...steps[editingStep].delay_config, delay_amount: parseInt(e.target.value) } })} className="w-full px-4 py-3 bg-gradient-to-r from-gray-50 to-slate-50 border-2 border-gray-200 rounded-xl focus:ring-4 focus:ring-violet-100 focus:border-violet-400 font-medium" />
                  </div>
                  <div>
                    <label className="block text-sm font-bold text-gray-700 mb-2">Time Unit</label>
                    <select value={steps[editingStep].delay_config?.delay_unit || 'days'} onChange={(e) => updateStep(editingStep, { delay_config: { ...steps[editingStep].delay_config, delay_unit: e.target.value } })} className="w-full px-4 py-3 bg-gradient-to-r from-gray-50 to-slate-50 border-2 border-gray-200 rounded-xl focus:ring-4 focus:ring-violet-100 focus:border-violet-400 font-medium">
                      <option value="minutes">Minutes</option>
                      <option value="hours">Hours</option>
                      <option value="days">Days</option>
                      <option value="weeks">Weeks</option>
                    </select>
                  </div>
                </div>
              )}
            </div>

            <div className="p-6 border-t-2 border-violet-100 flex justify-end gap-3 bg-gradient-to-r from-gray-50 to-slate-50">
              <button onClick={() => { setShowStepEditor(false); setEditingStep(null); }} className="px-5 py-2.5 bg-gradient-to-r from-gray-100 to-slate-100 text-gray-700 rounded-xl font-bold border-2 border-gray-200 hover:shadow-md transition-all">Cancel</button>
              <button onClick={() => { setShowStepEditor(false); setEditingStep(null); }} className="px-5 py-2.5 bg-gradient-to-r from-violet-500 to-purple-600 text-white rounded-xl font-bold hover:shadow-lg transition-all shadow-md">Save Step</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

const colors: Record<string, { bg: string; border: string }> = {
  blue: { bg: 'from-blue-50 to-indigo-50', border: 'border-blue-200' },
  emerald: { bg: 'from-emerald-50 to-teal-50', border: 'border-emerald-200' },
  amber: { bg: 'from-amber-50 to-orange-50', border: 'border-amber-200' },
  purple: { bg: 'from-purple-50 to-violet-50', border: 'border-purple-200' },
  rose: { bg: 'from-rose-50 to-pink-50', border: 'border-rose-200' },
};
