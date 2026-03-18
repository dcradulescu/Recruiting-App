import { useState, useEffect, useCallback } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowLeft, Settings, Plus, X, GripVertical,
  Users, Briefcase, Calendar, TrendingUp, Clock, CheckCircle,
  AlertTriangle, BarChart3, PieChart, Activity, Target, Award,
  Bell, Mail, FileText, Phone, MapPin, RefreshCw, Save, Trash2,
  Layout, Columns, Grid3X3
} from 'lucide-react';

interface Widget {
  id: string;
  type: string;
  title: string;
  size: 'small' | 'medium' | 'large' | 'full';
  position: number;
  config: Record<string, unknown>;
  visible: boolean;
}

interface WidgetTemplate {
  type: string;
  title: string;
  description: string;
  icon: React.ComponentType<{ className?: string }>;
  defaultSize: Widget['size'];
  category: string;
}

const widgetTemplates: WidgetTemplate[] = [
  { type: 'pipeline-stats', title: 'Pipeline Overview', description: 'Candidate counts by stage', icon: Users, defaultSize: 'medium', category: 'Recruiting' },
  { type: 'open-jobs', title: 'Open Positions', description: 'Active job listings', icon: Briefcase, defaultSize: 'medium', category: 'Recruiting' },
  { type: 'interviews-today', title: "Today's Interviews", description: 'Scheduled interviews', icon: Calendar, defaultSize: 'small', category: 'Schedule' },
  { type: 'hiring-funnel', title: 'Hiring Funnel', description: 'Conversion metrics', icon: TrendingUp, defaultSize: 'large', category: 'Analytics' },
  { type: 'time-to-hire', title: 'Time to Hire', description: 'Average hiring duration', icon: Clock, defaultSize: 'small', category: 'Analytics' },
  { type: 'tasks-due', title: 'Tasks Due', description: 'Pending action items', icon: CheckCircle, defaultSize: 'medium', category: 'Tasks' },
  { type: 'urgent-items', title: 'Urgent Items', description: 'Items needing attention', icon: AlertTriangle, defaultSize: 'small', category: 'Tasks' },
  { type: 'source-breakdown', title: 'Source Breakdown', description: 'Candidates by source', icon: PieChart, defaultSize: 'medium', category: 'Analytics' },
  { type: 'weekly-activity', title: 'Weekly Activity', description: 'Activity trends', icon: Activity, defaultSize: 'large', category: 'Analytics' },
  { type: 'goals-tracker', title: 'Goals Tracker', description: 'Hiring goals progress', icon: Target, defaultSize: 'medium', category: 'Performance' },
  { type: 'leaderboard', title: 'Team Leaderboard', description: 'Recruiter rankings', icon: Award, defaultSize: 'medium', category: 'Performance' },
  { type: 'recent-notifications', title: 'Notifications', description: 'Recent alerts', icon: Bell, defaultSize: 'small', category: 'Communication' },
  { type: 'unread-messages', title: 'Unread Messages', description: 'Pending messages', icon: Mail, defaultSize: 'small', category: 'Communication' },
  { type: 'documents-pending', title: 'Documents Pending', description: 'Awaiting review', icon: FileText, defaultSize: 'small', category: 'Tasks' },
  { type: 'calls-scheduled', title: 'Calls Scheduled', description: 'Upcoming calls', icon: Phone, defaultSize: 'small', category: 'Schedule' },
  { type: 'location-map', title: 'Candidate Map', description: 'Geographic distribution', icon: MapPin, defaultSize: 'large', category: 'Analytics' },
];

const defaultWidgets: Widget[] = [
  { id: '1', type: 'pipeline-stats', title: 'Pipeline Overview', size: 'medium', position: 0, config: {}, visible: true },
  { id: '2', type: 'interviews-today', title: "Today's Interviews", size: 'small', position: 1, config: {}, visible: true },
  { id: '3', type: 'hiring-funnel', title: 'Hiring Funnel', size: 'large', position: 2, config: {}, visible: true },
  { id: '4', type: 'tasks-due', title: 'Tasks Due', size: 'medium', position: 3, config: {}, visible: true },
  { id: '5', type: 'open-jobs', title: 'Open Positions', size: 'medium', position: 4, config: {}, visible: true },
  { id: '6', type: 'goals-tracker', title: 'Goals Tracker', size: 'medium', position: 5, config: {}, visible: true },
];

export default function CustomizableDashboard() {
  const [widgets, setWidgets] = useState<Widget[]>(defaultWidgets);
  const [isEditing, setIsEditing] = useState(false);
  const [showWidgetLibrary, setShowWidgetLibrary] = useState(false);
  const [draggedWidget, setDraggedWidget] = useState<string | null>(null);
  const [layoutMode, setLayoutMode] = useState<'auto' | 'grid' | 'columns'>('auto');
  const [refreshing, setRefreshing] = useState(false);

  // Load saved layout
  useEffect(() => {
    const saved = localStorage.getItem('dashboardWidgets');
    if (saved) {
      try {
        setWidgets(JSON.parse(saved));
      } catch {
        setWidgets(defaultWidgets);
      }
    }
  }, []);

  // Save layout
  const saveLayout = useCallback(() => {
    localStorage.setItem('dashboardWidgets', JSON.stringify(widgets));
  }, [widgets]);

  const handleRefresh = async () => {
    setRefreshing(true);
    await new Promise(resolve => setTimeout(resolve, 1000));
    setRefreshing(false);
  };

  const addWidget = (template: WidgetTemplate) => {
    const newWidget: Widget = {
      id: Date.now().toString(),
      type: template.type,
      title: template.title,
      size: template.defaultSize,
      position: widgets.length,
      config: {},
      visible: true,
    };
    setWidgets([...widgets, newWidget]);
    setShowWidgetLibrary(false);
  };

  const removeWidget = (id: string) => {
    setWidgets(widgets.filter(w => w.id !== id));
  };

  const resizeWidget = (id: string, size: Widget['size']) => {
    setWidgets(widgets.map(w => w.id === id ? { ...w, size } : w));
  };

  const moveWidget = (dragId: string, targetPosition: number) => {
    const dragWidget = widgets.find(w => w.id === dragId);
    if (!dragWidget) return;

    const newWidgets = widgets.filter(w => w.id !== dragId);
    newWidgets.splice(targetPosition, 0, { ...dragWidget, position: targetPosition });
    setWidgets(newWidgets.map((w, i) => ({ ...w, position: i })));
  };

  const handleDragStart = (id: string) => {
    setDraggedWidget(id);
  };

  const handleDragOver = (e: React.DragEvent, position: number) => {
    e.preventDefault();
    if (draggedWidget) {
      moveWidget(draggedWidget, position);
    }
  };

  const handleDragEnd = () => {
    setDraggedWidget(null);
  };

  const resetLayout = () => {
    setWidgets(defaultWidgets);
    localStorage.removeItem('dashboardWidgets');
  };

  // Widget renderers
  const renderWidgetContent = (widget: Widget) => {
    switch (widget.type) {
      case 'pipeline-stats':
        return (
          <div className="grid grid-cols-2 gap-4">
            {[
              { label: 'New', count: 45, color: 'bg-blue-500' },
              { label: 'Screening', count: 32, color: 'bg-yellow-500' },
              { label: 'Interview', count: 18, color: 'bg-purple-500' },
              { label: 'Offer', count: 8, color: 'bg-green-500' },
            ].map(stage => (
              <div key={stage.label} className="text-center">
                <div className={`w-3 h-3 ${stage.color} rounded-full mx-auto mb-1`} />
                <p className="text-2xl font-bold text-white">{stage.count}</p>
                <p className="text-xs text-slate-400">{stage.label}</p>
              </div>
            ))}
          </div>
        );

      case 'open-jobs':
        return (
          <div className="space-y-3">
            {[
              { title: 'CNA - Phoenix', apps: 24, urgent: true },
              { title: 'RN - Scottsdale', apps: 12, urgent: false },
              { title: 'Caregiver - Mesa', apps: 18, urgent: false },
            ].map((job, i) => (
              <div key={i} className="flex items-center justify-between p-2 bg-slate-700/30 rounded-lg">
                <div className="flex items-center gap-2">
                  {job.urgent && <span className="w-2 h-2 bg-red-500 rounded-full" />}
                  <span className="text-white text-sm">{job.title}</span>
                </div>
                <span className="text-xs text-slate-400">{job.apps} apps</span>
              </div>
            ))}
          </div>
        );

      case 'interviews-today':
        return (
          <div className="space-y-2">
            {[
              { time: '10:00 AM', name: 'Maria Garcia', type: 'Phone' },
              { time: '2:00 PM', name: 'John Smith', type: 'Video' },
              { time: '4:30 PM', name: 'Emily Davis', type: 'In-Person' },
            ].map((interview, i) => (
              <div key={i} className="flex items-center justify-between text-sm">
                <span className="text-cyan-400 font-mono">{interview.time}</span>
                <span className="text-white truncate flex-1 mx-2">{interview.name}</span>
                <span className="text-xs text-slate-400">{interview.type}</span>
              </div>
            ))}
          </div>
        );

      case 'hiring-funnel':
        return (
          <div className="space-y-3">
            {[
              { stage: 'Applied', count: 245, width: '100%' },
              { stage: 'Screened', count: 156, width: '64%' },
              { stage: 'Interviewed', count: 89, width: '36%' },
              { stage: 'Offered', count: 34, width: '14%' },
              { stage: 'Hired', count: 28, width: '11%' },
            ].map(stage => (
              <div key={stage.stage}>
                <div className="flex justify-between text-sm mb-1">
                  <span className="text-slate-300">{stage.stage}</span>
                  <span className="text-white font-medium">{stage.count}</span>
                </div>
                <div className="h-2 bg-slate-700 rounded-full overflow-hidden">
                  <div
                    className="h-full bg-gradient-to-r from-cyan-500 to-cyan-400 rounded-full"
                    style={{ width: stage.width }}
                  />
                </div>
              </div>
            ))}
          </div>
        );

      case 'time-to-hire':
        return (
          <div className="text-center">
            <p className="text-4xl font-bold text-cyan-400">18</p>
            <p className="text-sm text-slate-400">days average</p>
            <div className="flex items-center justify-center gap-1 mt-2 text-green-400 text-xs">
              <TrendingUp className="w-3 h-3" />
              <span>3 days faster</span>
            </div>
          </div>
        );

      case 'tasks-due':
        return (
          <div className="space-y-2">
            {[
              { task: 'Review 5 applications', due: 'Today', priority: 'high' },
              { task: 'Send offer letter to M. Garcia', due: 'Today', priority: 'high' },
              { task: 'Schedule background check', due: 'Tomorrow', priority: 'medium' },
              { task: 'Update job posting', due: 'This week', priority: 'low' },
            ].map((task, i) => (
              <div key={i} className="flex items-center gap-2 text-sm">
                <div className={`w-2 h-2 rounded-full ${
                  task.priority === 'high' ? 'bg-red-500' :
                  task.priority === 'medium' ? 'bg-yellow-500' : 'bg-slate-500'
                }`} />
                <span className="text-white flex-1 truncate">{task.task}</span>
                <span className="text-xs text-slate-400 whitespace-nowrap">{task.due}</span>
              </div>
            ))}
          </div>
        );

      case 'urgent-items':
        return (
          <div className="space-y-2">
            <div className="flex items-center gap-2 text-red-400 text-sm">
              <AlertTriangle className="w-4 h-4" />
              <span>3 expired background checks</span>
            </div>
            <div className="flex items-center gap-2 text-yellow-400 text-sm">
              <AlertTriangle className="w-4 h-4" />
              <span>5 pending document reviews</span>
            </div>
          </div>
        );

      case 'source-breakdown':
        return (
          <div className="flex items-center gap-4">
            <div className="relative w-24 h-24">
              <svg className="w-full h-full" viewBox="0 0 100 100">
                <circle cx="50" cy="50" r="40" fill="none" stroke="#334155" strokeWidth="12" />
                <circle cx="50" cy="50" r="40" fill="none" stroke="#06b6d4" strokeWidth="12" strokeDasharray="100 151" strokeDashoffset="0" transform="rotate(-90 50 50)" />
                <circle cx="50" cy="50" r="40" fill="none" stroke="#8b5cf6" strokeWidth="12" strokeDasharray="60 191" strokeDashoffset="-100" transform="rotate(-90 50 50)" />
                <circle cx="50" cy="50" r="40" fill="none" stroke="#22c55e" strokeWidth="12" strokeDasharray="40 211" strokeDashoffset="-160" transform="rotate(-90 50 50)" />
              </svg>
            </div>
            <div className="space-y-1 text-sm">
              <div className="flex items-center gap-2">
                <span className="w-3 h-3 bg-cyan-500 rounded-full" />
                <span className="text-slate-300">Indeed (40%)</span>
              </div>
              <div className="flex items-center gap-2">
                <span className="w-3 h-3 bg-purple-500 rounded-full" />
                <span className="text-slate-300">LinkedIn (24%)</span>
              </div>
              <div className="flex items-center gap-2">
                <span className="w-3 h-3 bg-green-500 rounded-full" />
                <span className="text-slate-300">Referral (16%)</span>
              </div>
              <div className="flex items-center gap-2">
                <span className="w-3 h-3 bg-slate-500 rounded-full" />
                <span className="text-slate-300">Other (20%)</span>
              </div>
            </div>
          </div>
        );

      case 'weekly-activity':
        return (
          <div className="h-40">
            <div className="flex items-end justify-between h-full gap-2">
              {['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'].map((day, i) => {
                const heights = [65, 80, 45, 90, 75, 30, 20];
                return (
                  <div key={day} className="flex-1 flex flex-col items-center gap-1">
                    <div 
                      className="w-full bg-gradient-to-t from-cyan-600 to-cyan-400 rounded-t"
                      style={{ height: `${heights[i]}%` }}
                    />
                    <span className="text-xs text-slate-400">{day}</span>
                  </div>
                );
              })}
            </div>
          </div>
        );

      case 'goals-tracker':
        return (
          <div className="space-y-4">
            {[
              { goal: 'Monthly Hires', current: 28, target: 40, color: 'bg-cyan-500' },
              { goal: 'Response Rate', current: 85, target: 90, color: 'bg-green-500' },
              { goal: 'Quality Score', current: 72, target: 80, color: 'bg-purple-500' },
            ].map(goal => (
              <div key={goal.goal}>
                <div className="flex justify-between text-sm mb-1">
                  <span className="text-slate-300">{goal.goal}</span>
                  <span className="text-white">{goal.current}/{goal.target}</span>
                </div>
                <div className="h-2 bg-slate-700 rounded-full overflow-hidden">
                  <div
                    className={`h-full ${goal.color} rounded-full`}
                    style={{ width: `${Math.min(100, (goal.current / goal.target) * 100)}%` }}
                  />
                </div>
              </div>
            ))}
          </div>
        );

      case 'leaderboard':
        return (
          <div className="space-y-2">
            {[
              { name: 'Sarah Wilson', hires: 12, avatar: '👩‍💼' },
              { name: 'Mike Chen', hires: 10, avatar: '👨‍💼' },
              { name: 'Lisa Park', hires: 8, avatar: '👩‍💼' },
            ].map((person, i) => (
              <div key={i} className="flex items-center gap-3 p-2 bg-slate-700/30 rounded-lg">
                <span className={`text-lg font-bold ${
                  i === 0 ? 'text-yellow-400' : i === 1 ? 'text-slate-400' : 'text-orange-400'
                }`}>#{i + 1}</span>
                <span className="text-xl">{person.avatar}</span>
                <span className="text-white flex-1">{person.name}</span>
                <span className="text-cyan-400 font-medium">{person.hires}</span>
              </div>
            ))}
          </div>
        );

      case 'recent-notifications':
        return (
          <div className="space-y-2">
            {[
              { text: 'New application received', time: '5m ago' },
              { text: 'Interview completed', time: '1h ago' },
              { text: 'Background check cleared', time: '2h ago' },
            ].map((notif, i) => (
              <div key={i} className="flex items-center justify-between text-sm">
                <span className="text-white truncate">{notif.text}</span>
                <span className="text-xs text-slate-400 whitespace-nowrap ml-2">{notif.time}</span>
              </div>
            ))}
          </div>
        );

      case 'unread-messages':
        return (
          <div className="text-center">
            <p className="text-4xl font-bold text-cyan-400">7</p>
            <p className="text-sm text-slate-400">unread messages</p>
            <Link to="/admin/communications" className="text-xs text-cyan-400 hover:text-cyan-300 mt-2 inline-block">
              View all →
            </Link>
          </div>
        );

      case 'documents-pending':
        return (
          <div className="text-center">
            <p className="text-4xl font-bold text-orange-400">12</p>
            <p className="text-sm text-slate-400">awaiting review</p>
          </div>
        );

      case 'calls-scheduled':
        return (
          <div className="space-y-2">
            {[
              { name: 'Maria Garcia', time: '10:00 AM' },
              { name: 'John Smith', time: '2:00 PM' },
            ].map((call, i) => (
              <div key={i} className="flex items-center justify-between text-sm">
                <span className="text-white">{call.name}</span>
                <span className="text-cyan-400 font-mono">{call.time}</span>
              </div>
            ))}
          </div>
        );

      case 'location-map':
        return (
          <div className="h-40 bg-slate-700/30 rounded-lg flex items-center justify-center">
            <div className="text-center">
              <MapPin className="w-8 h-8 text-cyan-400 mx-auto mb-2" />
              <p className="text-sm text-slate-400">Phoenix Metro Area</p>
              <p className="text-lg font-bold text-white">156 Candidates</p>
            </div>
          </div>
        );

      default:
        return (
          <div className="text-center text-slate-400">
            <p>Widget content</p>
          </div>
        );
    }
  };

  const getWidgetClass = (size: Widget['size']) => {
    switch (size) {
      case 'small': return 'col-span-1';
      case 'medium': return 'col-span-1 md:col-span-2';
      case 'large': return 'col-span-1 md:col-span-2 lg:col-span-3';
      case 'full': return 'col-span-full';
      default: return 'col-span-1';
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900">
      {/* Header */}
      <div className="bg-slate-800/50 border-b border-slate-700/50 backdrop-blur-sm sticky top-0 z-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-4">
              <Link to="/admin" className="p-2 hover:bg-slate-700/50 rounded-lg transition-colors">
                <ArrowLeft className="w-5 h-5 text-slate-400" />
              </Link>
              <div>
                <h1 className="text-2xl font-bold text-white">My Dashboard</h1>
                <p className="text-slate-400 text-sm">Customize your view</p>
              </div>
            </div>
            <div className="flex items-center gap-2">
              <button
                onClick={handleRefresh}
                className={`p-2 text-slate-400 hover:text-white transition-colors ${refreshing ? 'animate-spin' : ''}`}
                disabled={refreshing}
              >
                <RefreshCw className="w-5 h-5" />
              </button>
              
              {/* Layout Mode */}
              <div className="flex items-center bg-slate-700/50 rounded-lg p-1">
                {[
                  { mode: 'auto', icon: Layout },
                  { mode: 'grid', icon: Grid3X3 },
                  { mode: 'columns', icon: Columns },
                ].map(({ mode, icon: Icon }) => (
                  <button
                    key={mode}
                    onClick={() => setLayoutMode(mode as typeof layoutMode)}
                    className={`p-2 rounded-lg transition-colors ${
                      layoutMode === mode ? 'bg-slate-600 text-white' : 'text-slate-400 hover:text-white'
                    }`}
                  >
                    <Icon className="w-4 h-4" />
                  </button>
                ))}
              </div>

              {isEditing ? (
                <>
                  <button
                    onClick={() => setShowWidgetLibrary(true)}
                    className="flex items-center gap-2 px-3 py-2 bg-cyan-600 text-white rounded-lg hover:bg-cyan-700 transition-colors"
                  >
                    <Plus className="w-4 h-4" />
                    Add Widget
                  </button>
                  <button
                    onClick={resetLayout}
                    className="flex items-center gap-2 px-3 py-2 bg-slate-700 text-slate-300 rounded-lg hover:bg-slate-600 transition-colors"
                  >
                    <Trash2 className="w-4 h-4" />
                    Reset
                  </button>
                  <button
                    onClick={() => {
                      saveLayout();
                      setIsEditing(false);
                    }}
                    className="flex items-center gap-2 px-3 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors"
                  >
                    <Save className="w-4 h-4" />
                    Save
                  </button>
                </>
              ) : (
                <button
                  onClick={() => setIsEditing(true)}
                  className="flex items-center gap-2 px-3 py-2 bg-slate-700 text-white rounded-lg hover:bg-slate-600 transition-colors"
                >
                  <Settings className="w-4 h-4" />
                  Customize
                </button>
              )}
            </div>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
        {/* Widgets Grid */}
        <div className={`grid gap-4 ${
          layoutMode === 'columns' ? 'grid-cols-1 md:grid-cols-2 lg:grid-cols-3' :
          layoutMode === 'grid' ? 'grid-cols-2 md:grid-cols-3 lg:grid-cols-4' :
          'grid-cols-1 md:grid-cols-2 lg:grid-cols-4'
        }`}>
          {widgets.filter(w => w.visible).sort((a, b) => a.position - b.position).map((widget, index) => {
            const template = widgetTemplates.find(t => t.type === widget.type);
            const Icon = template?.icon || BarChart3;
            
            return (
              <div
                key={widget.id}
                draggable={isEditing}
                onDragStart={() => handleDragStart(widget.id)}
                onDragOver={(e) => handleDragOver(e, index)}
                onDragEnd={handleDragEnd}
                className={`${getWidgetClass(widget.size)} ${
                  isEditing ? 'cursor-move' : ''
                } ${draggedWidget === widget.id ? 'opacity-50' : ''}`}
              >
                <div className={`bg-slate-800/50 rounded-xl border transition-all ${
                  isEditing ? 'border-cyan-500/50 shadow-lg shadow-cyan-500/10' : 'border-slate-700/50'
                }`}>
                  {/* Widget Header */}
                  <div className="flex items-center justify-between p-4 border-b border-slate-700/50">
                    <div className="flex items-center gap-3">
                      {isEditing && (
                        <GripVertical className="w-4 h-4 text-slate-500 cursor-grab" />
                      )}
                      <Icon className="w-5 h-5 text-cyan-400" />
                      <h3 className="text-white font-medium">{widget.title}</h3>
                    </div>
                    {isEditing && (
                      <div className="flex items-center gap-1">
                        {/* Size Controls */}
                        <div className="flex items-center bg-slate-700/50 rounded-lg p-0.5 mr-2">
                          {(['small', 'medium', 'large'] as const).map(size => (
                            <button
                              key={size}
                              onClick={() => resizeWidget(widget.id, size)}
                              className={`px-2 py-1 text-xs rounded transition-colors ${
                                widget.size === size
                                  ? 'bg-cyan-600 text-white'
                                  : 'text-slate-400 hover:text-white'
                              }`}
                            >
                              {size[0].toUpperCase()}
                            </button>
                          ))}
                        </div>
                        <button
                          onClick={() => removeWidget(widget.id)}
                          className="p-1.5 text-slate-400 hover:text-red-400 transition-colors"
                        >
                          <X className="w-4 h-4" />
                        </button>
                      </div>
                    )}
                  </div>
                  
                  {/* Widget Content */}
                  <div className="p-4">
                    {renderWidgetContent(widget)}
                  </div>
                </div>
              </div>
            );
          })}
        </div>

        {widgets.filter(w => w.visible).length === 0 && (
          <div className="text-center py-12">
            <Layout className="w-12 h-12 text-slate-600 mx-auto mb-4" />
            <h3 className="text-lg font-medium text-white mb-2">No widgets added</h3>
            <p className="text-slate-400 mb-4">Add widgets to customize your dashboard</p>
            <button
              onClick={() => {
                setIsEditing(true);
                setShowWidgetLibrary(true);
              }}
              className="px-4 py-2 bg-cyan-600 text-white rounded-lg hover:bg-cyan-700 transition-colors"
            >
              Add Widgets
            </button>
          </div>
        )}
      </div>

      {/* Widget Library Modal */}
      {showWidgetLibrary && (
        <div className="fixed inset-0 bg-black/70 backdrop-blur-sm flex items-center justify-center z-50 p-4">
          <div className="bg-slate-800 rounded-2xl border border-slate-700 w-full max-w-3xl max-h-[80vh] overflow-hidden">
            <div className="flex items-center justify-between p-4 border-b border-slate-700">
              <h2 className="text-lg font-semibold text-white">Widget Library</h2>
              <button
                onClick={() => setShowWidgetLibrary(false)}
                className="p-2 text-slate-400 hover:text-white transition-colors"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="p-4 overflow-y-auto max-h-[calc(80vh-80px)]">
              {['Recruiting', 'Analytics', 'Tasks', 'Schedule', 'Performance', 'Communication'].map(category => (
                <div key={category} className="mb-6">
                  <h3 className="text-sm font-medium text-slate-400 mb-3">{category}</h3>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                    {widgetTemplates
                      .filter(t => t.category === category)
                      .filter(t => !widgets.some(w => w.type === t.type && w.visible))
                      .map(template => (
                        <button
                          key={template.type}
                          onClick={() => addWidget(template)}
                          className="flex items-start gap-3 p-3 bg-slate-700/50 rounded-lg hover:bg-slate-700 transition-colors text-left"
                        >
                          <div className="p-2 bg-cyan-500/20 rounded-lg">
                            <template.icon className="w-5 h-5 text-cyan-400" />
                          </div>
                          <div>
                            <p className="text-white font-medium">{template.title}</p>
                            <p className="text-xs text-slate-400">{template.description}</p>
                          </div>
                          <Plus className="w-4 h-4 text-slate-400 ml-auto" />
                        </button>
                      ))}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
