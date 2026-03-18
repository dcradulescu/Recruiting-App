import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowLeft, Activity, Download, Filter, Search, Calendar,
  User, FileText, Clock, ChevronLeft, ChevronRight, RefreshCw,
  Eye, Edit, Trash2, Plus, CheckCircle, XCircle, AlertCircle
} from 'lucide-react';

interface ActivityLog {
  id: number;
  user_id: number | null;
  user_email?: string;
  applicant_id: number | null;
  action: string;
  details: string | null;
  ip_address: string | null;
  created_at: string;
}

interface RecruiterActivity {
  id: number;
  recruiter_id: number;
  recruiter_name: string | null;
  action_type: string;
  entity_type: string | null;
  entity_id: number | null;
  description: string | null;
  metadata: string | null;
  created_at: string;
}

type CombinedActivity = {
  id: string;
  type: 'audit' | 'recruiter';
  user: string;
  action: string;
  description: string;
  entity: string | null;
  entityId: number | null;
  ipAddress: string | null;
  timestamp: string;
  metadata?: Record<string, any>;
};

export default function AdminActivityViewer() {
  const [activities, setActivities] = useState<CombinedActivity[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [dateFrom, setDateFrom] = useState('');
  const [dateTo, setDateTo] = useState('');
  const [actionFilter, setActionFilter] = useState('');
  const [entityFilter, setEntityFilter] = useState('');
  const [userFilter, setUserFilter] = useState('');
  const [currentPage, setCurrentPage] = useState(1);
  const [showFilters, setShowFilters] = useState(false);
  const itemsPerPage = 25;

  const actionTypes = [
    'create', 'update', 'delete', 'view', 'login', 'logout',
    'import', 'export', 'schedule', 'send', 'approve', 'reject'
  ];

  const entityTypes = [
    'candidate', 'caregiver', 'client', 'job', 'application',
    'interview', 'document', 'email', 'workflow', 'user'
  ];

  useEffect(() => {
    fetchActivities();
  }, []);

  const fetchActivities = async () => {
    setLoading(true);
    try {
      // Fetch both audit logs and recruiter activity logs
      const [auditRes, recruiterRes] = await Promise.all([
        fetch('/api/audit-logs'),
        fetch('/api/recruiter-activity')
      ]);

      const auditData = auditRes.ok ? await auditRes.json() : [];
      const recruiterData = recruiterRes.ok ? await recruiterRes.json() : [];

      // Combine and normalize the data
      const combined: CombinedActivity[] = [];

      // Process audit logs
      (auditData.logs || auditData || []).forEach((log: ActivityLog) => {
        combined.push({
          id: `audit-${log.id}`,
          type: 'audit',
          user: log.user_email || `User #${log.user_id}` || 'System',
          action: log.action,
          description: log.details || log.action,
          entity: log.applicant_id ? 'applicant' : null,
          entityId: log.applicant_id,
          ipAddress: log.ip_address,
          timestamp: log.created_at
        });
      });

      // Process recruiter activity
      (recruiterData.activities || recruiterData || []).forEach((activity: RecruiterActivity) => {
        combined.push({
          id: `recruiter-${activity.id}`,
          type: 'recruiter',
          user: activity.recruiter_name || `Recruiter #${activity.recruiter_id}`,
          action: activity.action_type,
          description: activity.description || activity.action_type,
          entity: activity.entity_type,
          entityId: activity.entity_id,
          ipAddress: null,
          timestamp: activity.created_at,
          metadata: activity.metadata ? JSON.parse(activity.metadata) : undefined
        });
      });

      // Sort by timestamp descending
      combined.sort((a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime());

      setActivities(combined);
    } catch (error) {
      console.error('Error fetching activities:', error);
    } finally {
      setLoading(false);
    }
  };

  const getActionIcon = (action: string) => {
    const actionLower = action.toLowerCase();
    if (actionLower.includes('create') || actionLower.includes('add')) return <Plus className="w-4 h-4 text-green-500" />;
    if (actionLower.includes('update') || actionLower.includes('edit')) return <Edit className="w-4 h-4 text-blue-500" />;
    if (actionLower.includes('delete') || actionLower.includes('remove')) return <Trash2 className="w-4 h-4 text-red-500" />;
    if (actionLower.includes('view') || actionLower.includes('read')) return <Eye className="w-4 h-4 text-gray-500" />;
    if (actionLower.includes('approve') || actionLower.includes('accept')) return <CheckCircle className="w-4 h-4 text-green-500" />;
    if (actionLower.includes('reject') || actionLower.includes('deny')) return <XCircle className="w-4 h-4 text-red-500" />;
    return <Activity className="w-4 h-4 text-purple-500" />;
  };

  const getActionBadgeColor = (action: string) => {
    const actionLower = action.toLowerCase();
    if (actionLower.includes('create') || actionLower.includes('add')) return 'bg-green-100 text-green-800';
    if (actionLower.includes('update') || actionLower.includes('edit')) return 'bg-blue-100 text-blue-800';
    if (actionLower.includes('delete') || actionLower.includes('remove')) return 'bg-red-100 text-red-800';
    if (actionLower.includes('view')) return 'bg-gray-100 text-gray-800';
    if (actionLower.includes('login') || actionLower.includes('logout')) return 'bg-purple-100 text-purple-800';
    if (actionLower.includes('send') || actionLower.includes('email')) return 'bg-indigo-100 text-indigo-800';
    return 'bg-gray-100 text-gray-800';
  };

  const filteredActivities = activities.filter(activity => {
    const matchesSearch = !searchTerm || 
      activity.user.toLowerCase().includes(searchTerm.toLowerCase()) ||
      activity.action.toLowerCase().includes(searchTerm.toLowerCase()) ||
      activity.description.toLowerCase().includes(searchTerm.toLowerCase());

    const matchesAction = !actionFilter || activity.action.toLowerCase().includes(actionFilter.toLowerCase());
    const matchesEntity = !entityFilter || activity.entity?.toLowerCase().includes(entityFilter.toLowerCase());
    const matchesUser = !userFilter || activity.user.toLowerCase().includes(userFilter.toLowerCase());

    const activityDate = new Date(activity.timestamp);
    const matchesDateFrom = !dateFrom || activityDate >= new Date(dateFrom);
    const matchesDateTo = !dateTo || activityDate <= new Date(dateTo + 'T23:59:59');

    return matchesSearch && matchesAction && matchesEntity && matchesUser && matchesDateFrom && matchesDateTo;
  });

  const totalPages = Math.ceil(filteredActivities.length / itemsPerPage);
  const paginatedActivities = filteredActivities.slice(
    (currentPage - 1) * itemsPerPage,
    currentPage * itemsPerPage
  );

  const exportToCSV = () => {
    const headers = ['Timestamp', 'User', 'Action', 'Description', 'Entity Type', 'Entity ID', 'IP Address'];
    const rows = filteredActivities.map(a => [
      new Date(a.timestamp).toISOString(),
      a.user,
      a.action,
      a.description,
      a.entity || '',
      a.entityId?.toString() || '',
      a.ipAddress || ''
    ]);

    const csvContent = [headers, ...rows]
      .map(row => row.map(cell => `"${cell}"`).join(','))
      .join('\n');

    const blob = new Blob([csvContent], { type: 'text/csv' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `activity-log-${new Date().toISOString().split('T')[0]}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const clearFilters = () => {
    setSearchTerm('');
    setDateFrom('');
    setDateTo('');
    setActionFilter('');
    setEntityFilter('');
    setUserFilter('');
    setCurrentPage(1);
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900">
      {/* Header */}
      <div className="bg-slate-800/50 border-b border-slate-700/50 backdrop-blur-sm sticky top-0 z-10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-4">
              <Link
                to="/admin"
                className="p-2 hover:bg-slate-700/50 rounded-lg transition-colors"
              >
                <ArrowLeft className="w-5 h-5 text-slate-400" />
              </Link>
              <div>
                <h1 className="text-2xl font-bold text-white flex items-center gap-2">
                  <Activity className="w-6 h-6 text-purple-400" />
                  Activity Viewer
                </h1>
                <p className="text-slate-400 text-sm">Full audit log with filters and export</p>
              </div>
            </div>
            <div className="flex items-center gap-3">
              <button
                onClick={fetchActivities}
                className="flex items-center gap-2 px-4 py-2 bg-slate-700/50 text-slate-300 rounded-lg hover:bg-slate-600/50 transition-colors"
              >
                <RefreshCw className="w-4 h-4" />
                Refresh
              </button>
              <button
                onClick={exportToCSV}
                className="flex items-center gap-2 px-4 py-2 bg-purple-600 text-white rounded-lg hover:bg-purple-700 transition-colors"
              >
                <Download className="w-4 h-4" />
                Export CSV
              </button>
            </div>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
        {/* Stats Cards */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-6">
          <div className="bg-slate-800/50 rounded-xl p-4 border border-slate-700/50">
            <div className="flex items-center gap-3">
              <div className="p-2 bg-purple-500/20 rounded-lg">
                <Activity className="w-5 h-5 text-purple-400" />
              </div>
              <div>
                <p className="text-2xl font-bold text-white">{activities.length}</p>
                <p className="text-slate-400 text-sm">Total Activities</p>
              </div>
            </div>
          </div>
          <div className="bg-slate-800/50 rounded-xl p-4 border border-slate-700/50">
            <div className="flex items-center gap-3">
              <div className="p-2 bg-green-500/20 rounded-lg">
                <Plus className="w-5 h-5 text-green-400" />
              </div>
              <div>
                <p className="text-2xl font-bold text-white">
                  {activities.filter(a => a.action.toLowerCase().includes('create')).length}
                </p>
                <p className="text-slate-400 text-sm">Creates</p>
              </div>
            </div>
          </div>
          <div className="bg-slate-800/50 rounded-xl p-4 border border-slate-700/50">
            <div className="flex items-center gap-3">
              <div className="p-2 bg-blue-500/20 rounded-lg">
                <Edit className="w-5 h-5 text-blue-400" />
              </div>
              <div>
                <p className="text-2xl font-bold text-white">
                  {activities.filter(a => a.action.toLowerCase().includes('update')).length}
                </p>
                <p className="text-slate-400 text-sm">Updates</p>
              </div>
            </div>
          </div>
          <div className="bg-slate-800/50 rounded-xl p-4 border border-slate-700/50">
            <div className="flex items-center gap-3">
              <div className="p-2 bg-red-500/20 rounded-lg">
                <Trash2 className="w-5 h-5 text-red-400" />
              </div>
              <div>
                <p className="text-2xl font-bold text-white">
                  {activities.filter(a => a.action.toLowerCase().includes('delete')).length}
                </p>
                <p className="text-slate-400 text-sm">Deletes</p>
              </div>
            </div>
          </div>
        </div>

        {/* Search and Filters */}
        <div className="bg-slate-800/50 rounded-xl border border-slate-700/50 mb-6">
          <div className="p-4 border-b border-slate-700/50">
            <div className="flex flex-col md:flex-row gap-4">
              <div className="flex-1 relative">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-400" />
                <input
                  type="text"
                  placeholder="Search activities..."
                  value={searchTerm}
                  onChange={(e) => { setSearchTerm(e.target.value); setCurrentPage(1); }}
                  className="w-full pl-10 pr-4 py-2 bg-slate-700/50 border border-slate-600/50 rounded-lg text-white placeholder:text-slate-500 focus:outline-none focus:ring-2 focus:ring-purple-500/50"
                />
              </div>
              <button
                onClick={() => setShowFilters(!showFilters)}
                className={`flex items-center gap-2 px-4 py-2 rounded-lg transition-colors ${
                  showFilters ? 'bg-purple-600 text-white' : 'bg-slate-700/50 text-slate-300 hover:bg-slate-600/50'
                }`}
              >
                <Filter className="w-4 h-4" />
                Filters
                {(dateFrom || dateTo || actionFilter || entityFilter || userFilter) && (
                  <span className="bg-purple-500 text-white text-xs px-1.5 py-0.5 rounded-full">
                    {[dateFrom, dateTo, actionFilter, entityFilter, userFilter].filter(Boolean).length}
                  </span>
                )}
              </button>
            </div>
          </div>

          {showFilters && (
            <div className="p-4 bg-slate-800/30 border-b border-slate-700/50">
              <div className="grid grid-cols-1 md:grid-cols-3 lg:grid-cols-5 gap-4">
                <div>
                  <label className="block text-sm text-slate-400 mb-1">From Date</label>
                  <div className="relative">
                    <Calendar className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                    <input
                      type="date"
                      value={dateFrom}
                      onChange={(e) => { setDateFrom(e.target.value); setCurrentPage(1); }}
                      className="w-full pl-10 pr-3 py-2 bg-slate-700/50 border border-slate-600/50 rounded-lg text-white focus:outline-none focus:ring-2 focus:ring-purple-500/50"
                    />
                  </div>
                </div>
                <div>
                  <label className="block text-sm text-slate-400 mb-1">To Date</label>
                  <div className="relative">
                    <Calendar className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                    <input
                      type="date"
                      value={dateTo}
                      onChange={(e) => { setDateTo(e.target.value); setCurrentPage(1); }}
                      className="w-full pl-10 pr-3 py-2 bg-slate-700/50 border border-slate-600/50 rounded-lg text-white focus:outline-none focus:ring-2 focus:ring-purple-500/50"
                    />
                  </div>
                </div>
                <div>
                  <label className="block text-sm text-slate-400 mb-1">Action Type</label>
                  <select
                    value={actionFilter}
                    onChange={(e) => { setActionFilter(e.target.value); setCurrentPage(1); }}
                    className="w-full px-3 py-2 bg-slate-700/50 border border-slate-600/50 rounded-lg text-white focus:outline-none focus:ring-2 focus:ring-purple-500/50"
                  >
                    <option value="">All Actions</option>
                    {actionTypes.map(action => (
                      <option key={action} value={action}>{action.charAt(0).toUpperCase() + action.slice(1)}</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-sm text-slate-400 mb-1">Entity Type</label>
                  <select
                    value={entityFilter}
                    onChange={(e) => { setEntityFilter(e.target.value); setCurrentPage(1); }}
                    className="w-full px-3 py-2 bg-slate-700/50 border border-slate-600/50 rounded-lg text-white focus:outline-none focus:ring-2 focus:ring-purple-500/50"
                  >
                    <option value="">All Entities</option>
                    {entityTypes.map(entity => (
                      <option key={entity} value={entity}>{entity.charAt(0).toUpperCase() + entity.slice(1)}</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-sm text-slate-400 mb-1">User</label>
                  <div className="relative">
                    <User className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                    <input
                      type="text"
                      placeholder="Filter by user..."
                      value={userFilter}
                      onChange={(e) => { setUserFilter(e.target.value); setCurrentPage(1); }}
                      className="w-full pl-10 pr-3 py-2 bg-slate-700/50 border border-slate-600/50 rounded-lg text-white placeholder:text-slate-500 focus:outline-none focus:ring-2 focus:ring-purple-500/50"
                    />
                  </div>
                </div>
              </div>
              <div className="mt-4 flex justify-end">
                <button
                  onClick={clearFilters}
                  className="text-sm text-purple-400 hover:text-purple-300 transition-colors"
                >
                  Clear all filters
                </button>
              </div>
            </div>
          )}

          {/* Results Info */}
          <div className="px-4 py-3 bg-slate-800/30 border-b border-slate-700/50">
            <p className="text-sm text-slate-400">
              Showing {paginatedActivities.length} of {filteredActivities.length} activities
              {filteredActivities.length !== activities.length && ` (filtered from ${activities.length} total)`}
            </p>
          </div>

          {/* Activity List */}
          <div className="divide-y divide-slate-700/50">
            {loading ? (
              <div className="p-8 text-center">
                <div className="animate-spin rounded-full h-8 w-8 border-2 border-purple-500 border-t-transparent mx-auto mb-3"></div>
                <p className="text-slate-400">Loading activities...</p>
              </div>
            ) : paginatedActivities.length === 0 ? (
              <div className="p-8 text-center">
                <AlertCircle className="w-12 h-12 text-slate-600 mx-auto mb-3" />
                <p className="text-slate-400">No activities found</p>
                <p className="text-slate-500 text-sm mt-1">Try adjusting your filters</p>
              </div>
            ) : (
              paginatedActivities.map((activity) => (
                <div key={activity.id} className="p-4 hover:bg-slate-700/30 transition-colors">
                  <div className="flex items-start gap-4">
                    <div className="p-2 bg-slate-700/50 rounded-lg">
                      {getActionIcon(activity.action)}
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-3 flex-wrap">
                        <span className={`px-2 py-0.5 rounded text-xs font-medium ${getActionBadgeColor(activity.action)}`}>
                          {activity.action}
                        </span>
                        {activity.entity && (
                          <span className="px-2 py-0.5 bg-slate-700/50 rounded text-xs text-slate-400">
                            {activity.entity} {activity.entityId && `#${activity.entityId}`}
                          </span>
                        )}
                        <span className={`px-2 py-0.5 rounded text-xs ${
                          activity.type === 'audit' ? 'bg-blue-500/20 text-blue-400' : 'bg-green-500/20 text-green-400'
                        }`}>
                          {activity.type === 'audit' ? 'System' : 'Recruiter'}
                        </span>
                      </div>
                      <p className="text-white mt-1">{activity.description}</p>
                      <div className="flex items-center gap-4 mt-2 text-sm text-slate-500">
                        <span className="flex items-center gap-1">
                          <User className="w-3.5 h-3.5" />
                          {activity.user}
                        </span>
                        <span className="flex items-center gap-1">
                          <Clock className="w-3.5 h-3.5" />
                          {new Date(activity.timestamp).toLocaleString()}
                        </span>
                        {activity.ipAddress && (
                          <span className="flex items-center gap-1">
                            <FileText className="w-3.5 h-3.5" />
                            {activity.ipAddress}
                          </span>
                        )}
                      </div>
                    </div>
                  </div>
                </div>
              ))
            )}
          </div>

          {/* Pagination */}
          {totalPages > 1 && (
            <div className="p-4 border-t border-slate-700/50 flex items-center justify-between">
              <button
                onClick={() => setCurrentPage(p => Math.max(1, p - 1))}
                disabled={currentPage === 1}
                className="flex items-center gap-2 px-3 py-2 bg-slate-700/50 text-slate-300 rounded-lg hover:bg-slate-600/50 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
              >
                <ChevronLeft className="w-4 h-4" />
                Previous
              </button>
              <div className="flex items-center gap-2">
                {Array.from({ length: Math.min(5, totalPages) }, (_, i) => {
                  let pageNum;
                  if (totalPages <= 5) {
                    pageNum = i + 1;
                  } else if (currentPage <= 3) {
                    pageNum = i + 1;
                  } else if (currentPage >= totalPages - 2) {
                    pageNum = totalPages - 4 + i;
                  } else {
                    pageNum = currentPage - 2 + i;
                  }
                  return (
                    <button
                      key={pageNum}
                      onClick={() => setCurrentPage(pageNum)}
                      className={`w-10 h-10 rounded-lg transition-colors ${
                        currentPage === pageNum
                          ? 'bg-purple-600 text-white'
                          : 'bg-slate-700/50 text-slate-300 hover:bg-slate-600/50'
                      }`}
                    >
                      {pageNum}
                    </button>
                  );
                })}
              </div>
              <button
                onClick={() => setCurrentPage(p => Math.min(totalPages, p + 1))}
                disabled={currentPage === totalPages}
                className="flex items-center gap-2 px-3 py-2 bg-slate-700/50 text-slate-300 rounded-lg hover:bg-slate-600/50 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
              >
                Next
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
