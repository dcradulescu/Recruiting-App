import { useState, useCallback, useEffect } from 'react';
import { useNavigate, useParams } from 'react-router';
import ReactFlow, {
  MiniMap,
  Controls,
  Background,
  useNodesState,
  useEdgesState,
  addEdge,
  Connection,
  Edge,
  Node,
  BackgroundVariant,
} from 'reactflow';
import 'reactflow/dist/style.css';
import { ArrowLeft, Save, Settings, Zap } from 'lucide-react';

import { WorkflowNode, TriggerNode } from '@/react-app/components/workflow/WorkflowNode';
import NodePalette from '@/react-app/components/workflow/NodePalette';
import NodeConfigPanel from '@/react-app/components/workflow/NodeConfigPanel';

const nodeTypes = {
  trigger: TriggerNode,
  action: WorkflowNode,
};

const TRIGGER_EVENTS = [
  { value: 'candidate_created', label: 'New Candidate Added' },
  { value: 'status_changed', label: 'Status Changed' },
  { value: 'interview_scheduled', label: 'Interview Scheduled' },
  { value: 'interview_completed', label: 'Interview Completed' },
  { value: 'application_submitted', label: 'Application Submitted' },
];

export default function VisualWorkflowBuilder() {
  const navigate = useNavigate();
  const { id } = useParams();
  const isNewWorkflow = !id;

  const [nodes, setNodes, onNodesChange] = useNodesState([]);
  const [edges, setEdges, onEdgesChange] = useEdgesState([]);
  const [selectedNode, setSelectedNode] = useState<Node | null>(null);
  const [showConfigPanel, setShowConfigPanel] = useState(false);
  const [saving, setSaving] = useState(false);

  const [workflow, setWorkflow] = useState({
    name: '',
    description: '',
    trigger_event: 'candidate_created',
    is_active: false,
  });

  useEffect(() => {
    if (!isNewWorkflow) {
      loadWorkflow();
    } else {
      // Initialize with trigger node
      const initialNodes: Node[] = [
        {
          id: 'trigger',
          type: 'trigger',
          position: { x: 250, y: 50 },
          data: {
            label: 'New Candidate Added',
            type: 'trigger',
          },
        },
      ];
      setNodes(initialNodes);
    }
  }, [id]);

  const loadWorkflow = async () => {
    try {
      const response = await fetch(`/api/workflows/${id}`);
      const data = await response.json();

      setWorkflow({
        name: data.workflow.name,
        description: data.workflow.description || '',
        trigger_event: data.workflow.trigger_event,
        is_active: Boolean(data.workflow.is_active),
      });

      // Convert database steps to flow nodes
      const flowNodes: Node[] = [
        {
          id: 'trigger',
          type: 'trigger',
          position: { x: 250, y: 50 },
          data: {
            label: TRIGGER_EVENTS.find(t => t.value === data.workflow.trigger_event)?.label || 'Trigger',
            type: 'trigger',
          },
        },
      ];

      const flowEdges: Edge[] = [];
      let yPosition = 200;

      for (let i = 0; i < data.steps.length; i++) {
        const step = data.steps[i];
        const stepConfig = step.action_config ? JSON.parse(step.action_config) : {};
        const delayConfig = step.delay_config ? JSON.parse(step.delay_config) : {};
        const conditionConfig = step.condition_config ? JSON.parse(step.condition_config) : {};

        const nodeId = `step-${step.id || i}`;

        flowNodes.push({
          id: nodeId,
          type: 'action',
          position: { x: 250, y: yPosition },
          data: {
            label: step.step_name,
            type: step.action_type,
            description: stepConfig.description || '',
            config: {
              ...stepConfig,
              ...delayConfig,
              ...conditionConfig,
            },
          },
        });

        // Connect to previous node
        const sourceId = i === 0 ? 'trigger' : `step-${data.steps[i - 1].id || (i - 1)}`;
        flowEdges.push({
          id: `e-${sourceId}-${nodeId}`,
          source: sourceId,
          target: nodeId,
          animated: true,
        });

        yPosition += 150;
      }

      setNodes(flowNodes);
      setEdges(flowEdges);
    } catch (error) {
      console.error('Error loading workflow:', error);
    }
  };

  const onConnect = useCallback(
    (params: Connection) => setEdges((eds) => addEdge({ ...params, animated: true }, eds)),
    [setEdges]
  );

  const onNodeClick = useCallback((_event: React.MouseEvent, node: Node) => {
    if (node.type !== 'trigger') {
      setSelectedNode(node);
      setShowConfigPanel(true);
    }
  }, []);

  const handleAddNode = useCallback((nodeType: string) => {
    const newNodeId = `node-${Date.now()}`;
    const lastNode = nodes[nodes.length - 1];
    const yPosition = lastNode ? lastNode.position.y + 150 : 200;

    const newNode: Node = {
      id: newNodeId,
      type: 'action',
      position: { x: 250, y: yPosition },
      data: {
        label: nodeType.replace(/_/g, ' ').replace(/\b\w/g, l => l.toUpperCase()),
        type: nodeType,
        description: '',
        config: {},
      },
    };

    setNodes((nds) => [...nds, newNode]);

    // Auto-connect to the last node
    if (lastNode) {
      const newEdge: Edge = {
        id: `e-${lastNode.id}-${newNodeId}`,
        source: lastNode.id,
        target: newNodeId,
        animated: true,
      };
      setEdges((eds) => [...eds, newEdge]);
    }

    // Open config panel for the new node
    setSelectedNode(newNode);
    setShowConfigPanel(true);
  }, [nodes, setNodes, setEdges]);

  const handleSaveNodeConfig = useCallback((updatedData: any) => {
    setNodes((nds) =>
      nds.map((node) => {
        if (node.id === selectedNode?.id) {
          return {
            ...node,
            data: {
              ...node.data,
              ...updatedData,
              label: updatedData.config?.name || node.data.label,
            },
          };
        }
        return node;
      })
    );
  }, [selectedNode, setNodes]);

  const handleSave = async () => {
    setSaving(true);
    try {
      // Convert flow nodes back to workflow steps
      const actionNodes = nodes.filter(n => n.type === 'action');
      const steps = actionNodes.map((node, index) => {
        const config = node.data.config || {};
        
        return {
          step_order: index + 1,
          step_type: node.data.type === 'delay' ? 'delay' : node.data.type === 'conditional' ? 'conditional' : 'action',
          step_name: node.data.label,
          action_type: node.data.type,
          action_config: {
            template: config.template,
            subject: config.subject,
            body: config.body,
            message: config.message,
            status: config.status,
            tag: config.tag,
            conditionType: config.conditionType,
            field: config.field,
            value: config.value,
            action: config.action,
            maxRetries: config.maxRetries,
            description: config.description,
            name: config.name,
          },
          delay_config: node.data.type === 'delay' ? {
            delay_amount: config.duration || 1,
            delay_unit: config.unit || 'days',
          } : null,
          condition_config: node.data.type === 'conditional' ? {
            condition_type: config.conditionType,
            field: config.field,
            value: config.value,
          } : null,
        };
      });

      const endpoint = isNewWorkflow ? '/api/workflows' : `/api/workflows/${id}`;
      const method = isNewWorkflow ? 'POST' : 'PUT';

      const response = await fetch(endpoint, {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: workflow.name,
          description: workflow.description,
          workflowType: 'automation',
          triggerEvent: workflow.trigger_event,
          isTemplate: false,
          isActive: workflow.is_active,
          steps,
        }),
      });

      const data = await response.json();

      if (data.success) {
        if (isNewWorkflow) {
          navigate(`/admin/workflows/visual/${data.id}`);
        }
      }
    } catch (error) {
      console.error('Error saving workflow:', error);
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="h-screen flex flex-col bg-gray-50">
      {/* Header */}
      <div className="bg-white border-b border-gray-200 p-4 flex items-center justify-between">
        <div className="flex items-center gap-4">
          <button
            onClick={() => navigate('/admin/workflows')}
            className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
          >
            <ArrowLeft className="w-5 h-5 text-gray-600" />
          </button>
          <div className="flex items-center gap-3">
            <Zap className="w-6 h-6 text-va-blue" />
            <div>
              <h1 className="text-xl font-bold text-gray-900">
                {isNewWorkflow ? 'New Workflow' : 'Edit Workflow'}
              </h1>
              <p className="text-sm text-gray-600">Visual workflow builder</p>
            </div>
          </div>
        </div>

        <div className="flex items-center gap-3">
          <button
            onClick={() => setShowConfigPanel(true)}
            className="flex items-center gap-2 px-4 py-2 bg-white border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition-colors"
          >
            <Settings className="w-4 h-4" />
            Settings
          </button>
          <button
            onClick={handleSave}
            disabled={saving}
            className="flex items-center gap-2 px-6 py-2 bg-gradient-to-r from-va-blue to-blue-600 text-white rounded-lg hover:from-blue-700 hover:to-blue-800 transition-all disabled:opacity-50"
          >
            <Save className="w-4 h-4" />
            {saving ? 'Saving...' : 'Save Workflow'}
          </button>
        </div>
      </div>

      {/* Main Content */}
      <div className="flex-1 flex">
        {/* Node Palette Sidebar */}
        <div className="w-80 bg-gray-50 border-r border-gray-200 p-4 overflow-y-auto">
          <div className="mb-6">
            <h3 className="font-bold text-gray-900 mb-3">Workflow Settings</h3>
            <div className="space-y-3">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Workflow Name
                </label>
                <input
                  type="text"
                  value={workflow.name}
                  onChange={(e) => setWorkflow({ ...workflow, name: e.target.value })}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-va-blue text-sm"
                  placeholder="e.g., Welcome Sequence"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Trigger Event
                </label>
                <select
                  value={workflow.trigger_event}
                  onChange={(e) => {
                    setWorkflow({ ...workflow, trigger_event: e.target.value });
                    // Update trigger node label
                    setNodes((nds) =>
                      nds.map((node) => {
                        if (node.id === 'trigger') {
                          return {
                            ...node,
                            data: {
                              ...node.data,
                              label: TRIGGER_EVENTS.find(t => t.value === e.target.value)?.label || 'Trigger',
                            },
                          };
                        }
                        return node;
                      })
                    );
                  }}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-va-blue text-sm"
                >
                  {TRIGGER_EVENTS.map(trigger => (
                    <option key={trigger.value} value={trigger.value}>
                      {trigger.label}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="flex items-center cursor-pointer">
                  <input
                    type="checkbox"
                    checked={workflow.is_active}
                    onChange={(e) => setWorkflow({ ...workflow, is_active: e.target.checked })}
                    className="mr-2 w-4 h-4 text-va-blue rounded focus:ring-va-blue"
                  />
                  <span className="text-sm text-gray-700">Workflow is active</span>
                </label>
              </div>
            </div>
          </div>

          <NodePalette onAddNode={handleAddNode} />
        </div>

        {/* React Flow Canvas */}
        <div className="flex-1 relative">
          <ReactFlow
            nodes={nodes}
            edges={edges}
            onNodesChange={onNodesChange}
            onEdgesChange={onEdgesChange}
            onConnect={onConnect}
            onNodeClick={onNodeClick}
            nodeTypes={nodeTypes}
            fitView
          >
            <Controls />
            <MiniMap zoomable pannable />
            <Background variant={BackgroundVariant.Dots} gap={12} size={1} />
          </ReactFlow>
        </div>
      </div>

      {/* Node Config Panel */}
      {showConfigPanel && selectedNode && (
        <NodeConfigPanel
          node={selectedNode}
          onClose={() => setShowConfigPanel(false)}
          onSave={handleSaveNodeConfig}
        />
      )}
    </div>
  );
}
