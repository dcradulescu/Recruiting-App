import { useState, useEffect } from 'react';
import { useNavigate, useParams } from 'react-router';
import {
  ArrowLeft, Save, Play, Plus, Settings, Trash2, Mail, Clock,
  MessageSquare, Filter, User, Database, Zap
} from 'lucide-react';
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
  verticalListSortingStrategy,
} from '@dnd-kit/sortable';
import { useSortable } from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';

interface WorkflowNode {
  id: string;
  type: 'trigger' | 'action' | 'condition' | 'delay';
  action: string;
  label: string;
  config: any;
  position: number;
}

interface Workflow {
  id?: number;
  name: string;
  description: string;
  triggerEvent: string;
  isActive: boolean;
  nodes: WorkflowNode[];
}

const NODE_TYPES = [
  {
    type: 'action',
    action: 'send_email',
    label: 'Send Email',
    icon: <Mail className="w-5 h-5" />,
    color: 'blue',
    gradient: 'from-blue-500 to-indigo-600',
  },
  {
    type: 'action',
    action: 'send_sms',
    label: 'Send SMS',
    icon: <MessageSquare className="w-5 h-5" />,
    color: 'emerald',
    gradient: 'from-emerald-500 to-teal-600',
  },
  {
    type: 'delay',
    action: 'delay',
    label: 'Wait/Delay',
    icon: <Clock className="w-5 h-5" />,
    color: 'amber',
    gradient: 'from-amber-500 to-orange-600',
  },
  {
    type: 'action',
    action: 'update_status',
    label: 'Update Status',
    icon: <Database className="w-5 h-5" />,
    color: 'purple',
    gradient: 'from-purple-500 to-violet-600',
  },
  {
    type: 'condition',
    action: 'if_then',
    label: 'If/Then Branch',
    icon: <Filter className="w-5 h-5" />,
    color: 'rose',
    gradient: 'from-rose-500 to-pink-600',
  },
  {
    type: 'action',
    action: 'assign_to',
    label: 'Assign To User',
    icon: <User className="w-5 h-5" />,
    color: 'cyan',
    gradient: 'from-cyan-500 to-sky-600',
  },
];

const TRIGGER_EVENTS = [
  { value: 'candidate_created', label: 'New Candidate Added' },
  { value: 'application_submitted', label: 'Application Submitted' },
  { value: 'interview_scheduled', label: 'Interview Scheduled' },
  { value: 'interview_completed', label: 'Interview Completed' },
  { value: 'status_changed', label: 'Status Changed' },
  { value: 'document_uploaded', label: 'Document Uploaded' },
];

function SortableNode({ node, onEdit, onDelete }: any) {
  const { attributes, listeners, setNodeRef, transform, transition, isDragging } = useSortable({
    id: node.id,
  });

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
    opacity: isDragging ? 0.5 : 1,
  };

  const nodeType = NODE_TYPES.find((t) => t.action === node.action);
  const colors: Record<string, { bg: string; border: string; icon: string }> = {
    blue: { bg: 'from-blue-50 to-indigo-50', border: 'border-blue-300', icon: 'from-blue-500 to-indigo-600' },
    emerald: { bg: 'from-emerald-50 to-teal-50', border: 'border-emerald-300', icon: 'from-emerald-500 to-teal-600' },
    amber: { bg: 'from-amber-50 to-orange-50', border: 'border-amber-300', icon: 'from-amber-500 to-orange-600' },
    purple: { bg: 'from-purple-50 to-violet-50', border: 'border-purple-300', icon: 'from-purple-500 to-violet-600' },
    rose: { bg: 'from-rose-50 to-pink-50', border: 'border-rose-300', icon: 'from-rose-500 to-pink-600' },
    cyan: { bg: 'from-cyan-50 to-sky-50', border: 'border-cyan-300', icon: 'from-cyan-500 to-sky-600' },
  };
  const color = colors[nodeType?.color || 'blue'];

  return (
    <div ref={setNodeRef} style={style} className="mb-4">
      {node.position > 0 && (
        <div className="flex justify-center mb-2">
          <div className="w-1 h-8 bg-gradient-to-b from-violet-300 to-purple-400 rounded-full"></div>
        </div>
      )}

      <div
        className={`border-2 ${color.border} rounded-2xl p-6 bg-gradient-to-r ${color.bg} shadow-lg hover:shadow-xl transition-all`}
      >
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-4">
            <div
              {...attributes}
              {...listeners}
              className="cursor-grab active:cursor-grabbing"
            >
              <div className={`w-12 h-12 rounded-xl bg-gradient-to-r ${color.icon} flex items-center justify-center text-white shadow-md`}>
                {nodeType?.icon}
              </div>
            </div>
            <div>
              <h3 className="font-bold text-gray-900 text-lg">{node.label}</h3>
              {node.config && (
                <p className="text-sm text-gray-600 mt-1">
                  {node.action === 'send_email' && `Template: ${node.config.template || 'Not set'}`}
                  {node.action === 'send_sms' && `Message: ${node.config.message?.substring(0, 50) || 'Not set'}...`}
                  {node.action === 'delay' && `Wait: ${node.config.amount || 0} ${node.config.unit || 'days'}`}
                  {node.action === 'update_status' && `New status: ${node.config.status || 'Not set'}`}
                </p>
              )}
            </div>
          </div>
          <div className="flex gap-2">
            <button
              onClick={() => onEdit(node.id)}
              className="p-2 hover:bg-white/60 rounded-xl transition-colors"
            >
              <Settings className="w-5 h-5 text-gray-600" />
            </button>
            <button
              onClick={() => onDelete(node.id)}
              className="p-2 hover:bg-white/60 rounded-xl transition-colors"
            >
              <Trash2 className="w-5 h-5 text-red-500" />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

function NodePalette({ onAddNode }: { onAddNode: (type: any) => void }) {
  return (
    <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
      <h3 className="font-bold text-gray-900 mb-4 flex items-center gap-2">
        <Zap className="w-5 h-5 text-indigo-500" />
        Workflow Actions
      </h3>
      <div className="space-y-2">
        {NODE_TYPES.map((nodeType) => {
          const colors: Record<string, string> = {
            blue: 'from-blue-500 to-indigo-600',
            emerald: 'from-emerald-500 to-teal-600',
            amber: 'from-amber-500 to-orange-600',
            purple: 'from-purple-500 to-violet-600',
            rose: 'from-rose-500 to-pink-600',
            cyan: 'from-cyan-500 to-sky-600',
          };

          return (
            <button
              key={nodeType.action}
              onClick={() => onAddNode(nodeType)}
              className="w-full flex items-center gap-3 p-3 rounded-lg border-2 border-gray-200 hover:border-indigo-300 hover:bg-indigo-50 transition-all group"
            >
              <div
                className={`w-10 h-10 rounded-lg bg-gradient-to-r ${colors[nodeType.color]} flex items-center justify-center text-white shadow-md`}
              >
                {nodeType.icon}
              </div>
              <span className="font-medium text-gray-700 group-hover:text-indigo-700">
                {nodeType.label}
              </span>
            </button>
          );
        })}
      </div>
    </div>
  );
}

export default function VisualWorkflowEditor() {
  const navigate = useNavigate();
  const { id } = useParams();
  const isNewWorkflow = !id;

  const [workflow, setWorkflow] = useState<Workflow>({
    name: '',
    description: '',
    triggerEvent: 'candidate_created',
    isActive: false,
    nodes: [],
  });

  const sensors = useSensors(
    useSensor(PointerSensor),
    useSensor(KeyboardSensor, {
      coordinateGetter: sortableKeyboardCoordinates,
    })
  );

  useEffect(() => {
    if (!isNewWorkflow && id) {
      loadWorkflow();
    }
  }, [id]);

  const loadWorkflow = async () => {
    try {
      const response = await fetch(`/api/workflows/${id}`);
      const data = await response.json();
      // Map workflow steps to nodes
      const nodes = data.steps.map((step: any, index: number) => ({
        id: `node-${index}`,
        type: step.step_type,
        action: step.action_type,
        label: step.step_name,
        config: step.action_config,
        position: index,
      }));
      setWorkflow({
        name: data.workflow.name,
        description: data.workflow.description,
        triggerEvent: data.workflow.trigger_event,
        isActive: data.workflow.is_active,
        nodes,
      });
    } catch (error) {
      console.error('Error loading workflow:', error);
    }
  };

  const handleDragEnd = (event: DragEndEvent) => {
    const { active, over } = event;
    if (!over || active.id === over.id) return;

    const oldIndex = workflow.nodes.findIndex((n) => n.id === active.id);
    const newIndex = workflow.nodes.findIndex((n) => n.id === over.id);

    const reordered = arrayMove(workflow.nodes, oldIndex, newIndex);
    setWorkflow({
      ...workflow,
      nodes: reordered.map((node, index) => ({ ...node, position: index })),
    });
  };

  const handleAddNode = (nodeType: any) => {
    const newNode: WorkflowNode = {
      id: `node-${Date.now()}`,
      type: nodeType.type,
      action: nodeType.action,
      label: nodeType.label,
      config: {},
      position: workflow.nodes.length,
    };
    setWorkflow({ ...workflow, nodes: [...workflow.nodes, newNode] });
  };

  const handleDeleteNode = (nodeId: string) => {
    setWorkflow({
      ...workflow,
      nodes: workflow.nodes
        .filter((n) => n.id !== nodeId)
        .map((node, index) => ({ ...node, position: index })),
    });
  };

  const handleSave = async () => {
    if (!workflow.name || !workflow.triggerEvent) {
      alert('Please provide a workflow name and trigger event');
      return;
    }

    try {
      const payload = {
        name: workflow.name,
        description: workflow.description,
        workflow_type: 'automated',
        trigger_event: workflow.triggerEvent,
        is_active: workflow.isActive,
        category: 'recruitment',
        steps: workflow.nodes.map((node, index) => ({
          step_order: index,
          step_type: node.type,
          step_name: node.label,
          action_type: node.action,
          action_config: node.config,
          is_active: true,
        })),
      };

      const url = isNewWorkflow ? '/api/workflows' : `/api/workflows/${id}`;
      const method = isNewWorkflow ? 'POST' : 'PUT';

      const response = await fetch(url, {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });

      if (!response.ok) {
        throw new Error('Failed to save workflow');
      }

      alert('Workflow saved successfully!');
      navigate('/admin/workflows');
    } catch (error) {
      console.error('Error saving workflow:', error);
      alert('Failed to save workflow');
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 p-6">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6 mb-6">
          <div className="flex items-center justify-between mb-6">
            <div className="flex items-center gap-4">
              <button
                onClick={() => navigate('/admin/workflows')}
                className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
              >
                <ArrowLeft className="w-5 h-5" />
              </button>
              <div>
                <h1 className="text-3xl font-bold text-gray-900">
                  {isNewWorkflow ? 'Create Workflow' : 'Edit Workflow'}
                </h1>
                <p className="text-gray-600">Build automated workflows with drag-and-drop</p>
              </div>
            </div>
            <div className="flex items-center gap-3">
              <button
                onClick={() => setWorkflow({ ...workflow, isActive: !workflow.isActive })}
                className={`px-4 py-2 rounded-lg font-medium transition-all ${
                  workflow.isActive
                    ? 'bg-gradient-to-r from-emerald-500 to-teal-600 text-white'
                    : 'bg-gray-200 text-gray-600'
                }`}
              >
                {workflow.isActive ? 'Active' : 'Inactive'}
              </button>
              <button
                onClick={handleSave}
                className="flex items-center gap-2 px-6 py-2 bg-gradient-to-r from-indigo-500 to-purple-600 text-white rounded-lg hover:shadow-lg transition-all"
              >
                <Save className="w-5 h-5" />
                Save Workflow
              </button>
            </div>
          </div>

          {/* Workflow Metadata */}
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Workflow Name
              </label>
              <input
                type="text"
                value={workflow.name}
                onChange={(e) => setWorkflow({ ...workflow, name: e.target.value })}
                placeholder="e.g., New Candidate Welcome Sequence"
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Trigger Event
              </label>
              <select
                value={workflow.triggerEvent}
                onChange={(e) => setWorkflow({ ...workflow, triggerEvent: e.target.value })}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500"
              >
                {TRIGGER_EVENTS.map((event) => (
                  <option key={event.value} value={event.value}>
                    {event.label}
                  </option>
                ))}
              </select>
            </div>
            <div className="col-span-2">
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Description
              </label>
              <textarea
                value={workflow.description}
                onChange={(e) => setWorkflow({ ...workflow, description: e.target.value })}
                placeholder="Describe what this workflow does..."
                rows={2}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500"
              />
            </div>
          </div>
        </div>

        {/* Main Content */}
        <div className="grid grid-cols-3 gap-6">
          {/* Node Palette */}
          <div className="col-span-1">
            <NodePalette onAddNode={handleAddNode} />
          </div>

          {/* Workflow Canvas */}
          <div className="col-span-2">
            <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
              <h3 className="font-bold text-gray-900 mb-6 flex items-center gap-2">
                <Play className="w-5 h-5 text-indigo-500" />
                Workflow Steps
              </h3>

              {/* Trigger Node */}
              <div className="mb-6">
                <div className="border-2 border-indigo-300 rounded-2xl p-6 bg-gradient-to-r from-indigo-50 to-purple-50 shadow-lg">
                  <div className="flex items-center gap-4">
                    <div className="w-12 h-12 rounded-xl bg-gradient-to-r from-indigo-500 to-purple-600 flex items-center justify-center text-white shadow-md">
                      <Zap className="w-6 h-6" />
                    </div>
                    <div>
                      <h3 className="font-bold text-gray-900 text-lg">Trigger</h3>
                      <p className="text-sm text-gray-600 mt-1">
                        {TRIGGER_EVENTS.find((e) => e.value === workflow.triggerEvent)?.label}
                      </p>
                    </div>
                  </div>
                </div>
                {workflow.nodes.length > 0 && (
                  <div className="flex justify-center mt-2">
                    <div className="w-1 h-8 bg-gradient-to-b from-indigo-300 to-violet-400 rounded-full"></div>
                  </div>
                )}
              </div>

              {/* Workflow Nodes */}
              {workflow.nodes.length === 0 ? (
                <div className="text-center py-12 border-2 border-dashed border-gray-300 rounded-xl">
                  <Plus className="w-12 h-12 text-gray-300 mx-auto mb-4" />
                  <p className="text-gray-600 font-medium">No steps yet</p>
                  <p className="text-sm text-gray-500 mt-2">
                    Click an action on the left to add it to your workflow
                  </p>
                </div>
              ) : (
                <DndContext
                  sensors={sensors}
                  collisionDetection={closestCenter}
                  onDragEnd={handleDragEnd}
                >
                  <SortableContext
                    items={workflow.nodes.map((n) => n.id)}
                    strategy={verticalListSortingStrategy}
                  >
                    {workflow.nodes.map((node) => (
                      <SortableNode
                        key={node.id}
                        node={node}
                        onEdit={() => {}}
                        onDelete={handleDeleteNode}
                      />
                    ))}
                  </SortableContext>
                </DndContext>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
