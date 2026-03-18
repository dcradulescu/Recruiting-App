import { useState, useEffect } from "react";
import { useNavigate } from "react-router";
import { 
  Zap, Plus, Edit2, Trash2, Copy, Play, ToggleLeft, ToggleRight,
  Mail, MessageSquare, Clock, TrendingUp, AlertCircle
} from "lucide-react";

interface Workflow {
  id: number;
  name: string;
  description: string;
  workflow_type: string;
  trigger_event: string;
  is_active: boolean;
  category: string;
  step_count: number;
  execution_count: number;
  last_executed_at: string;
}

export default function WorkflowList() {
  const navigate = useNavigate();
  const [workflows, setWorkflows] = useState<Workflow[]>([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState<'all' | 'drip_campaign' | 'automation' | 'notification'>('all');

  useEffect(() => {
    loadWorkflows();
  }, []);

  const loadWorkflows = async () => {
    setLoading(true);
    try {
      const response = await fetch('/api/workflows');
      const data = await response.json();
      setWorkflows(data.workflows || []);
    } catch (error) {
      console.error("Error loading workflows:", error);
    } finally {
      setLoading(false);
    }
  };

  const handleToggle = async (id: number) => {
    try {
      await fetch(`/api/workflows/${id}/toggle`, {
        method: 'POST',
      });
      await loadWorkflows();
    } catch (error) {
      console.error("Error toggling workflow:", error);
    }
  };

  const handleDelete = async (id: number) => {
    if (!confirm('Are you sure you want to delete this workflow?')) return;

    try {
      await fetch(`/api/workflows/${id}`, {
        method: 'DELETE',
      });
      await loadWorkflows();
    } catch (error) {
      console.error("Error deleting workflow:", error);
    }
  };

  const handleDuplicate = async (id: number) => {
    try {
      const response = await fetch(`/api/workflows/${id}/duplicate`, {
        method: 'POST',
      });
      const data = await response.json();
      if (data.success) {
        await loadWorkflows();
        navigate(`/admin/workflows/${data.id}`);
      }
    } catch (error) {
      console.error("Error duplicating workflow:", error);
    }
  };

  const handleTest = async (id: number) => {
    try {
      await fetch(`/api/workflows/${id}/execute`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          entityType: 'test',
          entityId: 1,
        }),
      });
      alert('Test execution started! Check workflow logs for results.');
    } catch (error) {
      console.error("Error testing workflow:", error);
    }
  };

  const getWorkflowIcon = (type: string) => {
    switch (type) {
      case 'drip_campaign':
        return <Mail className="w-5 h-5" />;
      case 'automation':
        return <Zap className="w-5 h-5" />;
      case 'notification':
        return <MessageSquare className="w-5 h-5" />;
      default:
        return <Clock className="w-5 h-5" />;
    }
  };

  const getTypeColor = (type: string) => {
    switch (type) {
      case 'drip_campaign':
        return 'bg-blue-100 text-blue-700';
      case 'automation':
        return 'bg-purple-100 text-purple-700';
      case 'notification':
        return 'bg-green-100 text-green-700';
      default:
        return 'bg-gray-100 text-gray-700';
    }
  };

  const filteredWorkflows = filter === 'all' 
    ? workflows 
    : workflows.filter(w => w.workflow_type === filter);

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-gray-50 to-gray-100 p-6">
        <div className="max-w-7xl mx-auto">
          <div className="animate-pulse space-y-4">
            <div className="h-8 bg-gray-200 rounded w-1/4"></div>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {[1, 2, 3].map(i => (
                <div key={i} className="h-48 bg-gray-200 rounded"></div>
              ))}
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-indigo-50 to-purple-50 p-6">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="mb-8">
          <div className="flex justify-between items-start mb-4">
            <div>
              <h1 className="text-4xl font-bold bg-gradient-to-r from-va-blue to-purple-600 bg-clip-text text-transparent flex items-center gap-3">
                <Zap className="w-10 h-10 text-va-blue" />
                Workflow Automation
              </h1>
              <p className="text-gray-600 mt-2">Build and manage automated workflows for your recruiting pipeline</p>
            </div>
            <div className="flex gap-3">
              <button
                onClick={() => navigate('/admin/workflows/visual/new')}
                className="flex items-center gap-2 px-6 py-3 bg-gradient-to-r from-purple-600 to-purple-700 text-white rounded-lg hover:from-purple-700 hover:to-purple-800 transition-all shadow-md hover:shadow-lg"
              >
                <Zap className="w-5 h-5" />
                Visual Builder
              </button>
              <button
                onClick={() => navigate('/admin/workflows/new')}
                className="flex items-center gap-2 px-6 py-3 bg-gradient-to-r from-va-blue to-blue-600 text-white rounded-lg hover:from-blue-700 hover:to-blue-800 transition-all shadow-md hover:shadow-lg"
              >
                <Plus className="w-5 h-5" />
                Classic Builder
              </button>
            </div>
          </div>

          {/* Filter Tabs */}
          <div className="flex gap-2 border-b border-gray-200">
            <button
              onClick={() => setFilter('all')}
              className={`px-4 py-2 font-medium text-sm border-b-2 transition-colors ${
                filter === 'all'
                  ? 'border-va-blue text-va-blue'
                  : 'border-transparent text-gray-500 hover:text-gray-700'
              }`}
            >
              All Workflows
            </button>
            <button
              onClick={() => setFilter('drip_campaign')}
              className={`px-4 py-2 font-medium text-sm border-b-2 transition-colors ${
                filter === 'drip_campaign'
                  ? 'border-va-blue text-va-blue'
                  : 'border-transparent text-gray-500 hover:text-gray-700'
              }`}
            >
              Drip Campaigns
            </button>
            <button
              onClick={() => setFilter('automation')}
              className={`px-4 py-2 font-medium text-sm border-b-2 transition-colors ${
                filter === 'automation'
                  ? 'border-va-blue text-va-blue'
                  : 'border-transparent text-gray-500 hover:text-gray-700'
              }`}
            >
              Automations
            </button>
            <button
              onClick={() => setFilter('notification')}
              className={`px-4 py-2 font-medium text-sm border-b-2 transition-colors ${
                filter === 'notification'
                  ? 'border-va-blue text-va-blue'
                  : 'border-transparent text-gray-500 hover:text-gray-700'
              }`}
            >
              Notifications
            </button>
          </div>
        </div>

        {/* Workflow Grid */}
        {filteredWorkflows.length === 0 ? (
          <div className="text-center py-16">
            <Zap className="w-20 h-20 mx-auto text-gray-300 mb-4" />
            <h3 className="text-xl font-semibold text-gray-900 mb-2">No workflows yet</h3>
            <p className="text-gray-600 mb-6">Create your first workflow to automate your recruiting process</p>
            <button
              onClick={() => navigate('/admin/workflows/new')}
              className="inline-flex items-center gap-2 px-6 py-3 bg-va-blue text-white rounded-lg hover:bg-blue-700 transition-colors"
            >
              <Plus className="w-5 h-5" />
              Create Your First Workflow
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredWorkflows.map((workflow) => (
              <div
                key={workflow.id}
                className="bg-white rounded-xl shadow-md border border-gray-200 overflow-hidden hover:shadow-lg transition-shadow"
              >
                <div className="p-6">
                  <div className="flex items-start justify-between mb-4">
                    <div className="flex items-center gap-3">
                      <div className={`p-2 rounded-lg ${getTypeColor(workflow.workflow_type)}`}>
                        {getWorkflowIcon(workflow.workflow_type)}
                      </div>
                      <div className="flex-1">
                        <h3 className="font-bold text-gray-900 text-lg leading-tight">
                          {workflow.name}
                        </h3>
                        <span className={`inline-block mt-1 px-2 py-0.5 text-xs rounded ${getTypeColor(workflow.workflow_type)}`}>
                          {workflow.workflow_type.replace('_', ' ')}
                        </span>
                      </div>
                    </div>
                    <button
                      onClick={() => handleToggle(workflow.id)}
                      className="flex-shrink-0"
                    >
                      {workflow.is_active ? (
                        <ToggleRight className="w-8 h-8 text-green-500" />
                      ) : (
                        <ToggleLeft className="w-8 h-8 text-gray-400" />
                      )}
                    </button>
                  </div>

                  <p className="text-sm text-gray-600 mb-4 line-clamp-2">
                    {workflow.description || 'No description'}
                  </p>

                  <div className="flex items-center gap-4 text-xs text-gray-500 mb-4 pb-4 border-b border-gray-200">
                    <div className="flex items-center gap-1">
                      <Clock className="w-3 h-3" />
                      <span>{workflow.step_count || 0} steps</span>
                    </div>
                    <div className="flex items-center gap-1">
                      <TrendingUp className="w-3 h-3" />
                      <span>{workflow.execution_count || 0} runs</span>
                    </div>
                  </div>

                  <div className="flex items-center gap-2 text-xs text-gray-600 mb-4">
                    <AlertCircle className="w-3 h-3" />
                    <span>Trigger: {workflow.trigger_event.replace('_', ' ')}</span>
                  </div>

                  <div className="flex gap-2">
                    <button
                      onClick={() => navigate(`/admin/workflows/visual/${workflow.id}`)}
                      className="flex-1 flex items-center justify-center gap-2 px-3 py-2 bg-purple-100 text-purple-700 rounded-lg hover:bg-purple-200 transition-colors text-sm font-medium"
                    >
                      <Zap className="w-4 h-4" />
                      Visual
                    </button>
                    <button
                      onClick={() => navigate(`/admin/workflows/${workflow.id}`)}
                      className="flex-1 flex items-center justify-center gap-2 px-3 py-2 bg-gray-100 text-gray-700 rounded-lg hover:bg-gray-200 transition-colors text-sm font-medium"
                    >
                      <Edit2 className="w-4 h-4" />
                      Classic
                    </button>
                    <button
                      onClick={() => handleTest(workflow.id)}
                      className="flex items-center justify-center px-3 py-2 bg-blue-100 text-blue-700 rounded-lg hover:bg-blue-200 transition-colors"
                      title="Test Run"
                    >
                      <Play className="w-4 h-4" />
                    </button>
                    <button
                      onClick={() => handleDuplicate(workflow.id)}
                      className="flex items-center justify-center px-3 py-2 bg-purple-100 text-purple-700 rounded-lg hover:bg-purple-200 transition-colors"
                      title="Duplicate"
                    >
                      <Copy className="w-4 h-4" />
                    </button>
                    <button
                      onClick={() => handleDelete(workflow.id)}
                      className="flex items-center justify-center px-3 py-2 bg-red-100 text-red-700 rounded-lg hover:bg-red-200 transition-colors"
                      title="Delete"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>

                {!workflow.is_active && (
                  <div className="bg-gray-50 px-6 py-2 text-xs text-gray-600 border-t border-gray-200">
                    <span className="font-medium">Inactive:</span> This workflow will not run automatically
                  </div>
                )}
              </div>
            ))}
          </div>
        )}

        {/* Quick Stats */}
        <div className="mt-8 grid grid-cols-1 md:grid-cols-4 gap-4">
          <div className="bg-white rounded-lg p-4 border border-gray-200">
            <div className="text-sm text-gray-600">Total Workflows</div>
            <div className="text-2xl font-bold text-gray-900 mt-1">{workflows.length}</div>
          </div>
          <div className="bg-white rounded-lg p-4 border border-gray-200">
            <div className="text-sm text-gray-600">Active Workflows</div>
            <div className="text-2xl font-bold text-green-600 mt-1">
              {workflows.filter(w => w.is_active).length}
            </div>
          </div>
          <div className="bg-white rounded-lg p-4 border border-gray-200">
            <div className="text-sm text-gray-600">Drip Campaigns</div>
            <div className="text-2xl font-bold text-blue-600 mt-1">
              {workflows.filter(w => w.workflow_type === 'drip_campaign').length}
            </div>
          </div>
          <div className="bg-white rounded-lg p-4 border border-gray-200">
            <div className="text-sm text-gray-600">Total Executions</div>
            <div className="text-2xl font-bold text-purple-600 mt-1">
              {workflows.reduce((sum, w) => sum + (w.execution_count || 0), 0)}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
