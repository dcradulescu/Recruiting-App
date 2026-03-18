import { useState, useEffect } from 'react';
import { Link } from 'react-router';
import { Search, Plus, Mail, Download, Upload, RefreshCw, ArrowLeft, Users, UserPlus, Zap, Target } from 'lucide-react';

export default function LeadManagement() {
  const [leads, setLeads] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState({
    status: 'all',
    source: 'all',
    search: ''
  });

  useEffect(() => {
    fetchLeads();
  }, [filter]);

  const fetchLeads = async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams();
      if (filter.status !== 'all') params.append('status', filter.status);
      if (filter.source !== 'all') params.append('source', filter.source);
      
      const response = await fetch(`/api/leads?${params.toString()}`);
      const data = await response.json();
      setLeads(data.leads || []);
    } catch (error) {
      console.error('Error fetching leads:', error);
    } finally {
      setLoading(false);
    }
  };

  const startDripCampaign = async (leadId: number) => {
    try {
      const response = await fetch('/api/drip-campaign/start', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ leadId })
      });
      
      if (response.ok) {
        alert('Drip campaign started!');
        fetchLeads();
      }
    } catch (error) {
      console.error('Error starting campaign:', error);
      alert('Failed to start campaign');
    }
  };

  const filteredLeads = leads.filter(lead => {
    if (filter.search) {
      const search = filter.search.toLowerCase();
      return (
        lead.email?.toLowerCase().includes(search) ||
        lead.first_name?.toLowerCase().includes(search) ||
        lead.last_name?.toLowerCase().includes(search)
      );
    }
    return true;
  });

  const getStatusStyles = (status: string) => {
    switch (status) {
      case 'new': return 'bg-gradient-to-r from-blue-500 to-indigo-600 text-white';
      case 'contacted': return 'bg-gradient-to-r from-amber-500 to-orange-600 text-white';
      case 'interested': return 'bg-gradient-to-r from-emerald-500 to-teal-600 text-white';
      case 'applied': return 'bg-gradient-to-r from-purple-500 to-violet-600 text-white';
      default: return 'bg-gradient-to-r from-gray-400 to-slate-500 text-white';
    }
  };

  const getCampaignStyles = (status: string) => {
    switch (status) {
      case 'active': return 'bg-gradient-to-r from-emerald-500 to-teal-600 text-white';
      case 'completed': return 'bg-gradient-to-r from-blue-500 to-indigo-600 text-white';
      case 'paused': return 'bg-gradient-to-r from-amber-500 to-orange-600 text-white';
      default: return 'bg-gradient-to-r from-gray-400 to-slate-500 text-white';
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-orange-50 via-amber-50 to-yellow-50">
      {/* Header */}
      <header className="bg-white/90 backdrop-blur-sm shadow-lg border-b-2 border-amber-200 sticky top-0 z-10">
        <div className="max-w-7xl mx-auto px-6 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-4">
              <Link 
                to="/admin" 
                className="w-12 h-12 rounded-xl bg-gradient-to-br from-amber-100 to-orange-100 hover:from-amber-200 hover:to-orange-200 flex items-center justify-center transition-all border-2 border-amber-300 shadow-md hover:scale-105"
              >
                <ArrowLeft className="w-5 h-5 text-amber-600" />
              </Link>
              <div>
                <h1 className="text-2xl font-bold text-gray-900">Lead Management</h1>
                <p className="text-sm text-amber-600 font-semibold">Manage recruitment leads and email campaigns</p>
              </div>
            </div>
            <div className="flex gap-3">
              <button
                onClick={() => window.location.href = '/admin/leads/scrape'}
                className="flex items-center gap-2 px-4 py-2.5 bg-gradient-to-r from-blue-500 to-indigo-600 text-white rounded-xl font-bold hover:shadow-lg hover:scale-105 transition-all shadow-md"
              >
                <Download className="w-5 h-5" />
                Scrape
              </button>
              <button
                onClick={() => window.location.href = '/admin/leads/import'}
                className="flex items-center gap-2 px-4 py-2.5 bg-gradient-to-r from-emerald-500 to-teal-600 text-white rounded-xl font-bold hover:shadow-lg hover:scale-105 transition-all shadow-md"
              >
                <Upload className="w-5 h-5" />
                Import
              </button>
              <button
                onClick={() => window.location.href = '/admin/leads/new'}
                className="flex items-center gap-2 px-4 py-2.5 bg-gradient-to-r from-amber-500 to-orange-600 text-white rounded-xl font-bold hover:shadow-lg hover:scale-105 transition-all shadow-md"
              >
                <Plus className="w-5 h-5" />
                Add Lead
              </button>
            </div>
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-6 py-8">
        {/* Stats */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-6">
          {[
            { label: 'Total Leads', value: leads.length, icon: Users, color: 'from-blue-500 to-indigo-600', bg: 'from-blue-50 to-indigo-50', border: 'border-blue-200' },
            { label: 'New', value: leads.filter(l => l.status === 'new').length, icon: UserPlus, color: 'from-emerald-500 to-teal-600', bg: 'from-emerald-50 to-teal-50', border: 'border-emerald-200' },
            { label: 'In Campaign', value: leads.filter(l => l.drip_campaign_status === 'active').length, icon: Zap, color: 'from-amber-500 to-orange-600', bg: 'from-amber-50 to-orange-50', border: 'border-amber-200' },
            { label: 'Applied', value: leads.filter(l => l.status === 'applied').length, icon: Target, color: 'from-purple-500 to-violet-600', bg: 'from-purple-50 to-violet-50', border: 'border-purple-200' },
          ].map((stat, index) => (
            <div key={index} className={`bg-gradient-to-br ${stat.bg} rounded-2xl p-5 shadow-lg border-2 ${stat.border}`}>
              <div className="flex items-center gap-3 mb-3">
                <div className={`w-12 h-12 bg-gradient-to-br ${stat.color} rounded-xl flex items-center justify-center text-white shadow-lg`}>
                  <stat.icon className="w-6 h-6" />
                </div>
              </div>
              <p className="text-3xl font-black text-gray-900 mb-1">{stat.value}</p>
              <p className="text-sm text-gray-600 font-semibold">{stat.label}</p>
            </div>
          ))}
        </div>

        {/* Filters */}
        <div className="bg-white rounded-2xl p-6 shadow-xl border-2 border-amber-200 mb-6">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div>
              <label className="block text-sm font-bold text-gray-700 mb-2">Search</label>
              <div className="relative">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-5 h-5 text-gray-400" />
                <input
                  type="text"
                  value={filter.search}
                  onChange={(e) => setFilter({ ...filter, search: e.target.value })}
                  placeholder="Search by name or email..."
                  className="w-full pl-10 pr-4 py-3 bg-gradient-to-r from-gray-50 to-slate-50 border-2 border-gray-200 rounded-xl focus:ring-4 focus:ring-amber-100 focus:border-amber-400 font-medium"
                />
              </div>
            </div>
            
            <div>
              <label className="block text-sm font-bold text-gray-700 mb-2">Status</label>
              <select
                value={filter.status}
                onChange={(e) => setFilter({ ...filter, status: e.target.value })}
                className="w-full px-4 py-3 bg-gradient-to-r from-gray-50 to-slate-50 border-2 border-gray-200 rounded-xl focus:ring-4 focus:ring-amber-100 focus:border-amber-400 font-medium"
              >
                <option value="all">All Statuses</option>
                <option value="new">New</option>
                <option value="contacted">Contacted</option>
                <option value="interested">Interested</option>
                <option value="applied">Applied</option>
                <option value="rejected">Rejected</option>
                <option value="unsubscribed">Unsubscribed</option>
              </select>
            </div>
            
            <div>
              <label className="block text-sm font-bold text-gray-700 mb-2">Source</label>
              <select
                value={filter.source}
                onChange={(e) => setFilter({ ...filter, source: e.target.value })}
                className="w-full px-4 py-3 bg-gradient-to-r from-gray-50 to-slate-50 border-2 border-gray-200 rounded-xl focus:ring-4 focus:ring-amber-100 focus:border-amber-400 font-medium"
              >
                <option value="all">All Sources</option>
                <option value="job_board">Job Board</option>
                <option value="referral">Referral</option>
                <option value="website">Website</option>
                <option value="manual">Manual</option>
                <option value="scraped">Scraped</option>
              </select>
            </div>
          </div>
        </div>

        {/* Leads Table */}
        <div className="bg-white rounded-2xl shadow-xl border-2 border-amber-200 overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="bg-gradient-to-r from-amber-50 to-orange-50 border-b-2 border-amber-200">
                <tr>
                  <th className="px-6 py-4 text-left text-xs font-black text-gray-700 uppercase tracking-wider">Name</th>
                  <th className="px-6 py-4 text-left text-xs font-black text-gray-700 uppercase tracking-wider">Email</th>
                  <th className="px-6 py-4 text-left text-xs font-black text-gray-700 uppercase tracking-wider">Status</th>
                  <th className="px-6 py-4 text-left text-xs font-black text-gray-700 uppercase tracking-wider">Source</th>
                  <th className="px-6 py-4 text-left text-xs font-black text-gray-700 uppercase tracking-wider">Campaign</th>
                  <th className="px-6 py-4 text-left text-xs font-black text-gray-700 uppercase tracking-wider">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-amber-100">
                {loading ? (
                  <tr>
                    <td colSpan={6} className="px-6 py-12 text-center">
                      <RefreshCw className="w-10 h-10 animate-spin mx-auto mb-3 text-amber-500" />
                      <p className="text-gray-500 font-semibold">Loading leads...</p>
                    </td>
                  </tr>
                ) : filteredLeads.length === 0 ? (
                  <tr>
                    <td colSpan={6} className="px-6 py-12 text-center">
                      <div className="w-16 h-16 bg-gradient-to-br from-amber-100 to-orange-100 rounded-2xl flex items-center justify-center mx-auto mb-3 shadow-lg">
                        <Users className="w-8 h-8 text-amber-500" />
                      </div>
                      <p className="text-gray-500 font-semibold">No leads found</p>
                    </td>
                  </tr>
                ) : (
                  filteredLeads.map((lead, index) => {
                    const rowColors = [
                      'bg-gradient-to-r from-white to-amber-50/30',
                      'bg-gradient-to-r from-white to-orange-50/30',
                    ];
                    
                    return (
                      <tr key={lead.id} className={`${rowColors[index % 2]} hover:bg-amber-50/50 transition-colors`}>
                        <td className="px-6 py-4">
                          <div className="font-bold text-gray-900">
                            {lead.first_name} {lead.last_name}
                          </div>
                        </td>
                        <td className="px-6 py-4">
                          <div className="text-gray-600 font-medium">{lead.email}</div>
                        </td>
                        <td className="px-6 py-4">
                          <span className={`inline-flex items-center px-3 py-1.5 rounded-xl text-xs font-bold shadow-sm ${getStatusStyles(lead.status)}`}>
                            {lead.status}
                          </span>
                        </td>
                        <td className="px-6 py-4">
                          <div className="text-gray-600 font-medium text-sm bg-gray-100 px-3 py-1 rounded-lg inline-block">{lead.source}</div>
                        </td>
                        <td className="px-6 py-4">
                          <span className={`inline-flex items-center px-3 py-1.5 rounded-xl text-xs font-bold shadow-sm ${getCampaignStyles(lead.drip_campaign_status)}`}>
                            {lead.drip_campaign_status === 'not_started' ? 'Not Started' : lead.drip_campaign_status}
                          </span>
                        </td>
                        <td className="px-6 py-4">
                          <div className="flex items-center gap-2">
                            {lead.drip_campaign_status === 'not_started' && (
                              <button
                                onClick={() => startDripCampaign(lead.id)}
                                className="flex items-center gap-1 px-3 py-2 text-sm bg-gradient-to-r from-blue-500 to-indigo-600 text-white rounded-xl font-bold hover:shadow-md transition-all"
                              >
                                <Mail className="w-4 h-4" />
                                Start Campaign
                              </button>
                            )}
                            <button
                              onClick={() => window.location.href = `/admin/leads/${lead.id}`}
                              className="px-4 py-2 text-sm text-amber-600 hover:bg-amber-100 rounded-xl font-bold transition-all"
                            >
                              View
                            </button>
                          </div>
                        </td>
                      </tr>
                    );
                  })
                )}
              </tbody>
            </table>
          </div>
        </div>
      </main>
    </div>
  );
}
