import { useState, useEffect } from 'react';
import { Download, Search, Users, FileText, CheckCircle, Clock, XCircle, ArrowLeft } from 'lucide-react';
import { Link } from 'react-router';

interface Caregiver {
  id: number;
  first_name: string;
  last_name: string;
  email: string;
  phone?: string;
  cell_phone?: string;
  status: string;
  employee_id?: string;
  hourly_rate?: number;
  hire_date?: string;
  created_at: string;
  certifications?: string;
  skills?: string;
  city?: string;
  state?: string;
  location?: string;
  source?: string;
}

export default function Caregivers() {
  const [caregivers, setCaregivers] = useState<Caregiver[]>([]);
  const [filteredCaregivers, setFilteredCaregivers] = useState<Caregiver[]>([]);
  const [loading, setLoading] = useState(true);
  const [viewMode, setViewMode] = useState<'table' | 'cards'>('table');
  
  // Filters
  const [statusFilter, setStatusFilter] = useState<string>('all');
  const [startDate, setStartDate] = useState<string>('');
  const [endDate, setEndDate] = useState<string>('');
  const [searchQuery, setSearchQuery] = useState<string>('');

  useEffect(() => {
    loadCaregivers();
  }, [statusFilter, startDate, endDate]);

  useEffect(() => {
    filterCaregivers();
  }, [caregivers, searchQuery]);

  const loadCaregivers = async () => {
    try {
      setLoading(true);
      const params = new URLSearchParams();
      if (statusFilter !== 'all') params.append('status', statusFilter);
      if (startDate) params.append('startDate', startDate);
      if (endDate) params.append('endDate', endDate);

      // Fetch from scraped_candidates since that's where the actual candidate data is
      const response = await fetch(`/api/scraped-candidates?${params.toString()}`);
      const data = await response.json();
      
      // Map scraped_candidates to caregiver format
      const mappedCaregivers = (data.candidates || []).map((c: any) => ({
        id: c.id,
        first_name: c.first_name || '',
        last_name: c.last_name || '',
        email: c.email || 'No email',
        phone: c.phone || c.phone_mobile || '',
        cell_phone: c.phone || c.phone_mobile || '',
        status: c.status || c.ats_status || 'new',
        city: c.city,
        state: c.state,
        location: c.location || `${c.city || ''}, ${c.state || ''}`.trim(),
        certifications: c.certifications || '',
        created_at: c.created_at,
        source: c.source || c.source_platform || 'scraped'
      }));
      
      setCaregivers(mappedCaregivers);
    } catch (error) {
      console.error('Error loading caregivers:', error);
    } finally {
      setLoading(false);
    }
  };

  const filterCaregivers = () => {
    if (!searchQuery.trim()) {
      setFilteredCaregivers(caregivers);
      return;
    }

    const query = searchQuery.toLowerCase();
    const filtered = caregivers.filter(cg => 
      cg.first_name?.toLowerCase().includes(query) ||
      cg.last_name?.toLowerCase().includes(query) ||
      cg.email?.toLowerCase().includes(query) ||
      cg.cell_phone?.includes(query) ||
      cg.phone?.includes(query) ||
      cg.city?.toLowerCase().includes(query) ||
      cg.state?.toLowerCase().includes(query) ||
      cg.employee_id?.toLowerCase().includes(query)
    );
    setFilteredCaregivers(filtered);
  };

  const handleExport = async () => {
    try {
      const params = new URLSearchParams();
      if (statusFilter !== 'all') params.append('status', statusFilter);
      if (startDate) params.append('startDate', startDate);
      if (endDate) params.append('endDate', endDate);

      const response = await fetch(`/api/scraped-candidates/export/csv?${params.toString()}`);
      const blob = await response.blob();
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `caregivers-${new Date().toISOString().split('T')[0]}.csv`;
      document.body.appendChild(a);
      a.click();
      window.URL.revokeObjectURL(url);
      document.body.removeChild(a);
    } catch (error) {
      console.error('Error exporting:', error);
      alert('Failed to export caregivers');
    }
  };

  const getStatusStyle = (status: string) => {
    switch (status?.toLowerCase()) {
      case 'active': return { bg: 'from-emerald-100 to-green-100', text: 'text-emerald-700', border: 'border-emerald-300' };
      case 'inactive': return { bg: 'from-gray-100 to-slate-100', text: 'text-gray-600', border: 'border-gray-300' };
      case 'on leave': return { bg: 'from-amber-100 to-yellow-100', text: 'text-amber-700', border: 'border-amber-300' };
      case 'terminated': return { bg: 'from-red-100 to-rose-100', text: 'text-red-700', border: 'border-red-300' };
      default: return { bg: 'from-gray-100 to-slate-100', text: 'text-gray-500', border: 'border-gray-300' };
    }
  };

  const getStatusIcon = (status: string) => {
    switch (status?.toLowerCase()) {
      case 'active': return <CheckCircle className="w-4 h-4" />;
      case 'inactive': return <XCircle className="w-4 h-4" />;
      case 'on leave': return <Clock className="w-4 h-4" />;
      default: return <Users className="w-4 h-4" />;
    }
  };

  const displayCaregivers = filteredCaregivers.length > 0 ? filteredCaregivers : caregivers;

  return (
    <div className="min-h-screen bg-gradient-to-br from-teal-50 via-cyan-50 to-blue-50 p-6">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="mb-6 flex items-center gap-4">
          <Link 
            to="/admin" 
            className="w-12 h-12 rounded-xl bg-gradient-to-br from-teal-100 to-cyan-100 hover:from-teal-200 hover:to-cyan-200 flex items-center justify-center transition-all border-2 border-teal-300 shadow-md hover:scale-105"
          >
            <ArrowLeft className="w-5 h-5 text-teal-600" />
          </Link>
          <div>
            <h1 className="text-3xl font-bold text-gray-900">Caregivers</h1>
            <p className="text-teal-600 font-semibold">Manage your caregiver team</p>
          </div>
        </div>

        {/* Filters */}
        <div className="bg-white rounded-2xl border-2 border-cyan-200 p-6 mb-6 shadow-xl">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-4">
            {/* Search */}
            <div className="lg:col-span-2">
              <label className="block text-sm font-bold text-gray-700 mb-2">
                Search
              </label>
              <div className="relative">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-cyan-500" />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Name, email, phone, or employee ID..."
                  className="w-full pl-10 pr-4 py-3 bg-white border-2 border-cyan-200 rounded-xl text-gray-900 placeholder-gray-400 focus:outline-none focus:ring-4 focus:ring-cyan-100 focus:border-cyan-400 font-medium"
                />
              </div>
            </div>

            {/* Status Filter */}
            <div>
              <label className="block text-sm font-bold text-gray-700 mb-2">
                Status
              </label>
              <select
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value)}
                className="w-full px-4 py-3 bg-white border-2 border-cyan-200 rounded-xl text-gray-900 focus:outline-none focus:ring-4 focus:ring-cyan-100 focus:border-cyan-400 font-medium"
              >
                <option value="all">All Statuses</option>
                <option value="active">Active</option>
                <option value="inactive">Inactive</option>
                <option value="on leave">On Leave</option>
                <option value="terminated">Terminated</option>
              </select>
            </div>

            {/* Start Date */}
            <div>
              <label className="block text-sm font-bold text-gray-700 mb-2">
                From Date
              </label>
              <input
                type="date"
                value={startDate}
                onChange={(e) => setStartDate(e.target.value)}
                className="w-full px-4 py-3 bg-white border-2 border-cyan-200 rounded-xl text-gray-900 focus:outline-none focus:ring-4 focus:ring-cyan-100 focus:border-cyan-400 font-medium"
              />
            </div>

            {/* End Date */}
            <div>
              <label className="block text-sm font-bold text-gray-700 mb-2">
                To Date
              </label>
              <input
                type="date"
                value={endDate}
                onChange={(e) => setEndDate(e.target.value)}
                className="w-full px-4 py-3 bg-white border-2 border-cyan-200 rounded-xl text-gray-900 focus:outline-none focus:ring-4 focus:ring-cyan-100 focus:border-cyan-400 font-medium"
              />
            </div>
          </div>

          {/* Actions */}
          <div className="flex flex-wrap gap-3 mt-4 pt-4 border-t-2 border-cyan-100">
            <button
              onClick={() => {
                setStatusFilter('all');
                setStartDate('');
                setEndDate('');
                setSearchQuery('');
              }}
              className="px-5 py-2.5 bg-gradient-to-r from-gray-100 to-slate-100 text-gray-700 rounded-xl font-bold hover:from-gray-200 hover:to-slate-200 transition-all border-2 border-gray-200 shadow-md"
            >
              Clear Filters
            </button>
            <button
              onClick={handleExport}
              className="flex items-center gap-2 px-5 py-2.5 bg-gradient-to-r from-teal-500 to-cyan-600 text-white rounded-xl font-bold hover:from-teal-600 hover:to-cyan-700 transition-all shadow-lg hover:shadow-xl hover:scale-105"
            >
              <Download className="w-4 h-4" />
              Export CSV
            </button>
            <div className="ml-auto flex gap-2">
              <button
                onClick={() => setViewMode('table')}
                className={`px-5 py-2.5 rounded-xl font-bold transition-all shadow-md ${
                  viewMode === 'table'
                    ? 'bg-gradient-to-r from-teal-500 to-cyan-600 text-white'
                    : 'bg-gradient-to-r from-gray-100 to-slate-100 text-gray-600 hover:from-gray-200 hover:to-slate-200 border-2 border-gray-200'
                }`}
              >
                <FileText className="w-4 h-4 inline mr-2" />
                Table
              </button>
              <button
                onClick={() => setViewMode('cards')}
                className={`px-5 py-2.5 rounded-xl font-bold transition-all shadow-md ${
                  viewMode === 'cards'
                    ? 'bg-gradient-to-r from-teal-500 to-cyan-600 text-white'
                    : 'bg-gradient-to-r from-gray-100 to-slate-100 text-gray-600 hover:from-gray-200 hover:to-slate-200 border-2 border-gray-200'
                }`}
              >
                <Users className="w-4 h-4 inline mr-2" />
                Cards
              </button>
            </div>
          </div>
        </div>

        {/* Stats */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-6">
          {[
            { label: 'Total Caregivers', value: caregivers.length, gradient: 'from-blue-50 to-indigo-100', border: 'border-blue-300', iconBg: 'from-blue-500 to-indigo-600' },
            { label: 'Active', value: caregivers.filter(c => c.status?.toLowerCase() === 'active').length, gradient: 'from-emerald-50 to-green-100', border: 'border-emerald-300', iconBg: 'from-emerald-500 to-green-600' },
            { label: 'On Leave', value: caregivers.filter(c => c.status?.toLowerCase() === 'on leave').length, gradient: 'from-amber-50 to-yellow-100', border: 'border-amber-300', iconBg: 'from-amber-500 to-yellow-600' },
            { label: 'Inactive', value: caregivers.filter(c => c.status?.toLowerCase() === 'inactive').length, gradient: 'from-gray-50 to-slate-100', border: 'border-gray-300', iconBg: 'from-gray-500 to-slate-600' }
          ].map((stat, idx) => (
            <div key={idx} className={`bg-gradient-to-br ${stat.gradient} rounded-2xl border-2 ${stat.border} p-5 shadow-lg hover:shadow-xl hover:scale-105 transition-all`}>
              <div className="flex items-center gap-3">
                <div className={`w-12 h-12 bg-gradient-to-br ${stat.iconBg} rounded-xl flex items-center justify-center text-white shadow-md`}>
                  <Users className="w-6 h-6" />
                </div>
                <div>
                  <div className="text-xs font-bold text-gray-600 uppercase tracking-wide">{stat.label}</div>
                  <div className="text-3xl font-black text-gray-900">{stat.value}</div>
                </div>
              </div>
            </div>
          ))}
        </div>

        {/* Content */}
        {loading ? (
          <div className="bg-white rounded-2xl border-2 border-cyan-200 p-12 text-center shadow-xl">
            <div className="animate-spin rounded-full h-12 w-12 border-4 border-teal-500 border-t-transparent mx-auto mb-4"></div>
            <p className="text-gray-600 font-semibold">Loading caregivers...</p>
          </div>
        ) : displayCaregivers.length === 0 ? (
          <div className="bg-white rounded-2xl border-2 border-cyan-200 p-12 text-center shadow-xl">
            <div className="w-20 h-20 bg-gradient-to-br from-teal-100 to-cyan-100 rounded-2xl flex items-center justify-center mx-auto mb-4 shadow-lg">
              <Users className="w-10 h-10 text-teal-500" />
            </div>
            <p className="text-gray-600 font-semibold">No caregivers found</p>
          </div>
        ) : viewMode === 'table' ? (
          <div className="bg-white rounded-2xl border-2 border-cyan-200 shadow-xl overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead className="bg-gradient-to-r from-teal-50 to-cyan-50 border-b-2 border-cyan-200">
                  <tr>
                    <th className="px-6 py-4 text-left text-sm font-bold text-gray-900">Name</th>
                    <th className="px-6 py-4 text-left text-sm font-bold text-gray-900">Contact</th>
                    <th className="px-6 py-4 text-left text-sm font-bold text-gray-900">Employee ID</th>
                    <th className="px-6 py-4 text-left text-sm font-bold text-gray-900">Status</th>
                    <th className="px-6 py-4 text-left text-sm font-bold text-gray-900">Hire Date</th>
                    <th className="px-6 py-4 text-left text-sm font-bold text-gray-900">Certifications</th>
                    <th className="px-6 py-4 text-left text-sm font-bold text-gray-900">Rate</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-cyan-100">
                  {displayCaregivers.map((caregiver) => {
                    const statusStyle = getStatusStyle(caregiver.status);
                    return (
                      <tr key={caregiver.id} className="hover:bg-gradient-to-r hover:from-teal-50/50 hover:to-cyan-50/50 transition-colors">
                        <td className="px-6 py-4">
                          <div className="font-bold text-gray-900">
                            {caregiver.first_name} {caregiver.last_name}
                          </div>
                        </td>
                        <td className="px-6 py-4">
                          <div className="text-sm text-gray-700 font-medium">{caregiver.email}</div>
                          <div className="text-sm text-gray-500">{caregiver.cell_phone}</div>
                        </td>
                        <td className="px-6 py-4">
                          <span className="text-sm text-gray-600 font-medium">{caregiver.employee_id || '—'}</span>
                        </td>
                        <td className="px-6 py-4">
                          <span className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-sm font-bold bg-gradient-to-r ${statusStyle.bg} ${statusStyle.text} border ${statusStyle.border}`}>
                            {getStatusIcon(caregiver.status)}
                            {caregiver.status || 'Unknown'}
                          </span>
                        </td>
                        <td className="px-6 py-4 text-sm text-gray-600 font-medium">
                          {caregiver.hire_date ? new Date(caregiver.hire_date).toLocaleDateString() : '—'}
                        </td>
                        <td className="px-6 py-4">
                          <div className="text-sm text-gray-600 max-w-xs truncate font-medium">
                            {caregiver.certifications || '—'}
                          </div>
                        </td>
                        <td className="px-6 py-4 text-sm text-gray-900 font-bold">
                          {caregiver.hourly_rate ? `$${caregiver.hourly_rate}/hr` : '—'}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {displayCaregivers.map((caregiver) => {
              const statusStyle = getStatusStyle(caregiver.status);
              return (
                <div key={caregiver.id} className="bg-white rounded-2xl border-2 border-cyan-200 p-6 shadow-lg hover:shadow-2xl hover:scale-105 transition-all">
                  <div className="flex justify-between items-start mb-4">
                    <div>
                      <h3 className="text-lg font-bold text-gray-900">
                        {caregiver.first_name} {caregiver.last_name}
                      </h3>
                      <p className="text-sm text-gray-500 font-medium">{caregiver.employee_id || 'No Employee ID'}</p>
                    </div>
                    <span className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-sm font-bold bg-gradient-to-r ${statusStyle.bg} ${statusStyle.text} border ${statusStyle.border}`}>
                      {getStatusIcon(caregiver.status)}
                      {caregiver.status}
                    </span>
                  </div>
                  
                  <div className="space-y-2 text-sm">
                    <div className="flex items-start gap-2 text-gray-600">
                      <span className="font-bold min-w-20">Email:</span>
                      <span className="truncate">{caregiver.email}</span>
                    </div>
                    <div className="flex items-start gap-2 text-gray-600">
                      <span className="font-bold min-w-20">Phone:</span>
                      <span>{caregiver.cell_phone}</span>
                    </div>
                    <div className="flex items-start gap-2 text-gray-600">
                      <span className="font-bold min-w-20">Hired:</span>
                      <span>{caregiver.hire_date ? new Date(caregiver.hire_date).toLocaleDateString() : '—'}</span>
                    </div>
                    {caregiver.hourly_rate && (
                      <div className="flex items-start gap-2 text-gray-600">
                        <span className="font-bold min-w-20">Rate:</span>
                        <span className="text-emerald-600 font-bold">${caregiver.hourly_rate}/hr</span>
                      </div>
                    )}
                    {caregiver.certifications && (
                      <div className="flex items-start gap-2 text-gray-600">
                        <span className="font-bold min-w-20">Certs:</span>
                        <span className="line-clamp-2">{caregiver.certifications}</span>
                      </div>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
