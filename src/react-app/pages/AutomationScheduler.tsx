import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowLeft, Clock, Play, Pause, Trash2, Plus,
  RefreshCw, CheckCircle, XCircle,
  Settings, History, Filter
} from 'lucide-react';

interface ScheduledTask {
  id: number;
  name: string;
  type: 'cron' | 'one-time' | 'recurring';
  schedule: string;
  action: string;
  status: 'active' | 'paused' | 'completed' | 'failed';
  lastRun?: string;
  nextRun?: string;
  runCount: number;
  description: string;
}

interface TaskExecution {
  id: number;
  taskId: number;
  taskName: string;
  status: 'success' | 'failed' | 'running';
  startTime: string;
  endTime?: string;
  message: string;
  affectedRecords?: number;
}

export default function AutomationScheduler() {
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState<'tasks' | 'history' | 'create'>('tasks');
  const [tasks, setTasks] = useState<ScheduledTask[]>([]);
  const [executions, setExecutions] = useState<TaskExecution[]>([]);
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [filter, setFilter] = useState('all');

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    setLoading(true);
    await new Promise(resolve => setTimeout(resolve, 500));

    setTasks([
      {
        id: 1,
        name: 'Daily Follow-up Reminders',
        type: 'cron',
        schedule: '0 9 * * *',
        action: 'send_followup_reminders',
        status: 'active',
        lastRun: '2025-01-21 09:00:00',
        nextRun: '2025-01-22 09:00:00',
        runCount: 45,
        description: 'Send follow-up reminders to candidates with pending actions',
      },
      {
        id: 2,
        name: 'Interview Reminder Notifications',
        type: 'cron',
        schedule: '0 8,17 * * *',
        action: 'send_interview_reminders',
        status: 'active',
        lastRun: '2025-01-21 17:00:00',
        nextRun: '2025-01-22 08:00:00',
        runCount: 89,
        description: 'Send interview reminders 24h and 1h before scheduled interviews',
      },
      {
        id: 3,
        name: 'Stale Lead Cleanup',
        type: 'cron',
        schedule: '0 0 * * 0',
        action: 'archive_stale_leads',
        status: 'active',
        lastRun: '2025-01-19 00:00:00',
        nextRun: '2025-01-26 00:00:00',
        runCount: 12,
        description: 'Archive leads with no activity for 30+ days',
      },
      {
        id: 4,
        name: 'Document Expiry Check',
        type: 'cron',
        schedule: '0 6 * * *',
        action: 'check_document_expiry',
        status: 'active',
        lastRun: '2025-01-21 06:00:00',
        nextRun: '2025-01-22 06:00:00',
        runCount: 34,
        description: 'Alert recruiters about expiring candidate documents',
      },
      {
        id: 5,
        name: 'Weekly Pipeline Report',
        type: 'cron',
        schedule: '0 7 * * 1',
        action: 'generate_pipeline_report',
        status: 'active',
        lastRun: '2025-01-20 07:00:00',
        nextRun: '2025-01-27 07:00:00',
        runCount: 8,
        description: 'Generate and email weekly pipeline summary to managers',
      },
      {
        id: 6,
        name: 'Background Check Status Sync',
        type: 'cron',
        schedule: '*/30 * * * *',
        action: 'sync_background_checks',
        status: 'paused',
        lastRun: '2025-01-21 14:30:00',
        nextRun: undefined,
        runCount: 156,
        description: 'Poll background check providers for status updates',
      },
    ]);

    setExecutions([
      { id: 1, taskId: 1, taskName: 'Daily Follow-up Reminders', status: 'success', startTime: '2025-01-21 09:00:00', endTime: '2025-01-21 09:00:12', message: 'Sent 23 follow-up emails', affectedRecords: 23 },
      { id: 2, taskId: 2, taskName: 'Interview Reminder Notifications', status: 'success', startTime: '2025-01-21 17:00:00', endTime: '2025-01-21 17:00:08', message: 'Sent 8 interview reminders', affectedRecords: 8 },
      { id: 3, taskId: 4, taskName: 'Document Expiry Check', status: 'success', startTime: '2025-01-21 06:00:00', endTime: '2025-01-21 06:00:15', message: 'Found 5 expiring documents', affectedRecords: 5 },
      { id: 4, taskId: 6, taskName: 'Background Check Status Sync', status: 'failed', startTime: '2025-01-21 14:30:00', endTime: '2025-01-21 14:30:05', message: 'API connection timeout', affectedRecords: 0 },
      { id: 5, taskId: 2, taskName: 'Interview Reminder Notifications', status: 'success', startTime: '2025-01-21 08:00:00', endTime: '2025-01-21 08:00:06', message: 'Sent 12 interview reminders', affectedRecords: 12 },
    ]);

    setLoading(false);
  };

  const toggleTaskStatus = (taskId: number) => {
    setTasks(tasks.map(task => {
      if (task.id === taskId) {
        return {
          ...task,
          status: task.status === 'active' ? 'paused' : 'active',
        };
      }
      return task;
    }));
  };

  const runTaskNow = (taskId: number) => {
    const task = tasks.find(t => t.id === taskId);
    if (!task) return;
    
    const newExecution: TaskExecution = {
      id: executions.length + 1,
      taskId: task.id,
      taskName: task.name,
      status: 'running',
      startTime: new Date().toISOString().slice(0, 19).replace('T', ' '),
      message: 'Execution in progress...',
    };
    
    setExecutions([newExecution, ...executions]);
    
    // Simulate completion
    setTimeout(() => {
      setExecutions(prev => prev.map(e => 
        e.id === newExecution.id 
          ? { ...e, status: 'success', endTime: new Date().toISOString().slice(0, 19).replace('T', ' '), message: 'Manual execution completed', affectedRecords: Math.floor(Math.random() * 20) }
          : e
      ));
    }, 2000);
  };

  const filteredTasks = filter === 'all' 
    ? tasks 
    : tasks.filter(t => t.status === filter);

  const getStatusBadge = (status: ScheduledTask['status']) => {
    switch (status) {
      case 'active':
        return <span className="flex items-center gap-1 px-2 py-1 bg-green-500/20 text-green-400 rounded text-xs"><CheckCircle className="w-3 h-3" /> Active</span>;
      case 'paused':
        return <span className="flex items-center gap-1 px-2 py-1 bg-yellow-500/20 text-yellow-400 rounded text-xs"><Pause className="w-3 h-3" /> Paused</span>;
      case 'completed':
        return <span className="flex items-center gap-1 px-2 py-1 bg-blue-500/20 text-blue-400 rounded text-xs"><CheckCircle className="w-3 h-3" /> Completed</span>;
      case 'failed':
        return <span className="flex items-center gap-1 px-2 py-1 bg-red-500/20 text-red-400 rounded text-xs"><XCircle className="w-3 h-3" /> Failed</span>;
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900 flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-2 border-purple-500 border-t-transparent"></div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900">
      {/* Header */}
      <div className="bg-slate-800/50 border-b border-slate-700/50 backdrop-blur-sm sticky top-0 z-10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-4">
              <Link to="/admin" className="p-2 hover:bg-slate-700/50 rounded-lg transition-colors">
                <ArrowLeft className="w-5 h-5 text-slate-400" />
              </Link>
              <div>
                <h1 className="text-2xl font-bold text-white flex items-center gap-2">
                  <Clock className="w-6 h-6 text-purple-400" />
                  Automation Scheduler
                </h1>
                <p className="text-slate-400 text-sm">Schedule and manage automated tasks</p>
              </div>
            </div>
            <button
              onClick={() => setShowCreateModal(true)}
              className="flex items-center gap-2 px-4 py-2 bg-purple-600 text-white rounded-lg hover:bg-purple-700 transition-colors"
            >
              <Plus className="w-4 h-4" />
              New Task
            </button>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
        {/* Stats */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
          <div className="bg-slate-800/50 rounded-xl border border-slate-700/50 p-4">
            <p className="text-slate-400 text-sm">Total Tasks</p>
            <p className="text-2xl font-bold text-white">{tasks.length}</p>
          </div>
          <div className="bg-slate-800/50 rounded-xl border border-slate-700/50 p-4">
            <p className="text-slate-400 text-sm">Active</p>
            <p className="text-2xl font-bold text-green-400">{tasks.filter(t => t.status === 'active').length}</p>
          </div>
          <div className="bg-slate-800/50 rounded-xl border border-slate-700/50 p-4">
            <p className="text-slate-400 text-sm">Paused</p>
            <p className="text-2xl font-bold text-yellow-400">{tasks.filter(t => t.status === 'paused').length}</p>
          </div>
          <div className="bg-slate-800/50 rounded-xl border border-slate-700/50 p-4">
            <p className="text-slate-400 text-sm">Executions Today</p>
            <p className="text-2xl font-bold text-purple-400">{executions.length}</p>
          </div>
        </div>

        {/* Tabs */}
        <div className="flex gap-2 mb-6">
          <button
            onClick={() => setActiveTab('tasks')}
            className={`px-4 py-2 rounded-lg font-medium transition-colors ${
              activeTab === 'tasks'
                ? 'bg-purple-600 text-white'
                : 'bg-slate-700/50 text-slate-300 hover:bg-slate-600/50'
            }`}
          >
            <Clock className="w-4 h-4 inline mr-2" />
            Scheduled Tasks
          </button>
          <button
            onClick={() => setActiveTab('history')}
            className={`px-4 py-2 rounded-lg font-medium transition-colors ${
              activeTab === 'history'
                ? 'bg-purple-600 text-white'
                : 'bg-slate-700/50 text-slate-300 hover:bg-slate-600/50'
            }`}
          >
            <History className="w-4 h-4 inline mr-2" />
            Execution History
          </button>
        </div>

        {activeTab === 'tasks' && (
          <>
            {/* Filters */}
            <div className="flex items-center gap-4 mb-4">
              <div className="flex items-center gap-2">
                <Filter className="w-4 h-4 text-slate-400" />
                <select
                  value={filter}
                  onChange={(e) => setFilter(e.target.value)}
                  className="px-3 py-1.5 bg-slate-700/50 border border-slate-600/50 rounded-lg text-white text-sm focus:outline-none focus:ring-2 focus:ring-purple-500/50"
                >
                  <option value="all">All Tasks</option>
                  <option value="active">Active</option>
                  <option value="paused">Paused</option>
                </select>
              </div>
            </div>

            {/* Tasks Grid */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
              {filteredTasks.map(task => (
                <div key={task.id} className="bg-slate-800/50 rounded-xl border border-slate-700/50 p-5">
                  <div className="flex items-start justify-between mb-3">
                    <div className="flex-1">
                      <div className="flex items-center gap-2 mb-1">
                        <h3 className="text-white font-semibold">{task.name}</h3>
                        {getStatusBadge(task.status)}
                      </div>
                      <p className="text-sm text-slate-400">{task.description}</p>
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-4 mb-4 text-sm">
                    <div>
                      <p className="text-slate-500 text-xs mb-1">Schedule</p>
                      <p className="text-slate-300 font-mono bg-slate-700/50 px-2 py-1 rounded text-xs">{task.schedule}</p>
                    </div>
                    <div>
                      <p className="text-slate-500 text-xs mb-1">Run Count</p>
                      <p className="text-slate-300">{task.runCount} executions</p>
                    </div>
                    <div>
                      <p className="text-slate-500 text-xs mb-1">Last Run</p>
                      <p className="text-slate-300 text-xs">{task.lastRun || 'Never'}</p>
                    </div>
                    <div>
                      <p className="text-slate-500 text-xs mb-1">Next Run</p>
                      <p className="text-slate-300 text-xs">{task.nextRun || 'Not scheduled'}</p>
                    </div>
                  </div>

                  <div className="flex items-center gap-2 pt-3 border-t border-slate-700/50">
                    <button
                      onClick={() => toggleTaskStatus(task.id)}
                      className={`flex items-center gap-1 px-3 py-1.5 rounded-lg text-sm transition-colors ${
                        task.status === 'active'
                          ? 'bg-yellow-500/20 text-yellow-400 hover:bg-yellow-500/30'
                          : 'bg-green-500/20 text-green-400 hover:bg-green-500/30'
                      }`}
                    >
                      {task.status === 'active' ? <Pause className="w-4 h-4" /> : <Play className="w-4 h-4" />}
                      {task.status === 'active' ? 'Pause' : 'Resume'}
                    </button>
                    <button
                      onClick={() => runTaskNow(task.id)}
                      className="flex items-center gap-1 px-3 py-1.5 bg-purple-500/20 text-purple-400 rounded-lg text-sm hover:bg-purple-500/30 transition-colors"
                    >
                      <Play className="w-4 h-4" />
                      Run Now
                    </button>
                    <button className="flex items-center gap-1 px-3 py-1.5 bg-slate-700/50 text-slate-400 rounded-lg text-sm hover:bg-slate-600/50 transition-colors">
                      <Settings className="w-4 h-4" />
                      Edit
                    </button>
                    <button className="p-1.5 text-slate-400 hover:text-red-400 transition-colors ml-auto">
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </>
        )}

        {activeTab === 'history' && (
          <div className="bg-slate-800/50 rounded-xl border border-slate-700/50 overflow-hidden">
            <table className="w-full">
              <thead>
                <tr className="border-b border-slate-700/50">
                  <th className="text-left py-3 px-4 text-slate-400 font-medium text-sm">Task</th>
                  <th className="text-left py-3 px-4 text-slate-400 font-medium text-sm">Status</th>
                  <th className="text-left py-3 px-4 text-slate-400 font-medium text-sm">Start Time</th>
                  <th className="text-left py-3 px-4 text-slate-400 font-medium text-sm">Duration</th>
                  <th className="text-left py-3 px-4 text-slate-400 font-medium text-sm">Message</th>
                  <th className="text-center py-3 px-4 text-slate-400 font-medium text-sm">Records</th>
                </tr>
              </thead>
              <tbody>
                {executions.map(exec => (
                  <tr key={exec.id} className="border-b border-slate-700/30 hover:bg-slate-700/20">
                    <td className="py-3 px-4 text-white font-medium">{exec.taskName}</td>
                    <td className="py-3 px-4">
                      {exec.status === 'success' && (
                        <span className="flex items-center gap-1 text-green-400 text-sm">
                          <CheckCircle className="w-4 h-4" /> Success
                        </span>
                      )}
                      {exec.status === 'failed' && (
                        <span className="flex items-center gap-1 text-red-400 text-sm">
                          <XCircle className="w-4 h-4" /> Failed
                        </span>
                      )}
                      {exec.status === 'running' && (
                        <span className="flex items-center gap-1 text-blue-400 text-sm">
                          <RefreshCw className="w-4 h-4 animate-spin" /> Running
                        </span>
                      )}
                    </td>
                    <td className="py-3 px-4 text-slate-300 text-sm">{exec.startTime}</td>
                    <td className="py-3 px-4 text-slate-300 text-sm">
                      {exec.endTime ? `${Math.round((new Date(exec.endTime).getTime() - new Date(exec.startTime).getTime()) / 1000)}s` : '-'}
                    </td>
                    <td className="py-3 px-4 text-slate-400 text-sm">{exec.message}</td>
                    <td className="py-3 px-4 text-center text-slate-300">{exec.affectedRecords ?? '-'}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Create Modal */}
      {showCreateModal && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-slate-800 rounded-xl border border-slate-700 w-full max-w-lg">
            <div className="p-4 border-b border-slate-700 flex items-center justify-between">
              <h2 className="text-lg font-semibold text-white">Create Scheduled Task</h2>
              <button onClick={() => setShowCreateModal(false)} className="text-slate-400 hover:text-white">
                <XCircle className="w-5 h-5" />
              </button>
            </div>
            <div className="p-4 space-y-4">
              <div>
                <label className="block text-sm text-slate-400 mb-1">Task Name</label>
                <input
                  type="text"
                  placeholder="e.g., Daily Report Generation"
                  className="w-full px-3 py-2 bg-slate-700/50 border border-slate-600/50 rounded-lg text-white placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-purple-500/50"
                />
              </div>
              <div>
                <label className="block text-sm text-slate-400 mb-1">Schedule (Cron Expression)</label>
                <input
                  type="text"
                  placeholder="0 9 * * *"
                  className="w-full px-3 py-2 bg-slate-700/50 border border-slate-600/50 rounded-lg text-white placeholder-slate-400 font-mono focus:outline-none focus:ring-2 focus:ring-purple-500/50"
                />
                <p className="text-xs text-slate-500 mt-1">Format: minute hour day-of-month month day-of-week</p>
              </div>
              <div>
                <label className="block text-sm text-slate-400 mb-1">Action</label>
                <select className="w-full px-3 py-2 bg-slate-700/50 border border-slate-600/50 rounded-lg text-white focus:outline-none focus:ring-2 focus:ring-purple-500/50">
                  <option value="">Select an action...</option>
                  <option value="send_followup_reminders">Send Follow-up Reminders</option>
                  <option value="send_interview_reminders">Send Interview Reminders</option>
                  <option value="archive_stale_leads">Archive Stale Leads</option>
                  <option value="check_document_expiry">Check Document Expiry</option>
                  <option value="generate_pipeline_report">Generate Pipeline Report</option>
                  <option value="sync_background_checks">Sync Background Checks</option>
                </select>
              </div>
              <div>
                <label className="block text-sm text-slate-400 mb-1">Description</label>
                <textarea
                  rows={2}
                  placeholder="Describe what this task does..."
                  className="w-full px-3 py-2 bg-slate-700/50 border border-slate-600/50 rounded-lg text-white placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-purple-500/50"
                />
              </div>
            </div>
            <div className="p-4 border-t border-slate-700 flex justify-end gap-2">
              <button
                onClick={() => setShowCreateModal(false)}
                className="px-4 py-2 text-slate-300 hover:bg-slate-700/50 rounded-lg transition-colors"
              >
                Cancel
              </button>
              <button className="px-4 py-2 bg-purple-600 text-white rounded-lg hover:bg-purple-700 transition-colors">
                Create Task
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
