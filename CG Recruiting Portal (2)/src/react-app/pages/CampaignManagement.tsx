import { useState, useEffect } from 'react';
import { useNavigate, Link } from 'react-router';
import {
  Plus, Send, Mail, MessageSquare, Users,
  Calendar, Eye, MousePointer, CheckCircle, XCircle,
  BarChart3, Clock, Search, Filter, Trash2, ArrowLeft
} from 'lucide-react';

interface Campaign {
  id: number;
  name: string;
  description: string;
  campaign_type: string;
  status: string;
  channel: string;
  subject_line: string;
  scheduled_at: string | null;
  sent_at: string | null;
  total_recipients: number;
  total_sent: number;
  total_delivered: number;
  total_opened: number;
  total_clicked: number;
  total_bounced: number;
  total_unsubscribed: number;
  created_at: string;
}

export default function CampaignManagement() {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(true);
  const [campaigns, setCampaigns] = useState<Campaign[]>([]);
  const [filteredCampaigns, setFilteredCampaigns] = useState<Campaign[]>([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<string>('all');
  const [channelFilter, setChannelFilter] = useState<string>('all');

  useEffect(() => { fetchCampaigns(); }, []);
  useEffect(() => { filterCampaigns(); }, [campaigns, searchQuery, statusFilter, channelFilter]);

  const fetchCampaigns = async () => {
    setLoading(true);
    try {
      const response = await fetch('/api/campaigns');
      const data = await response.json();
      setCampaigns(data.campaigns || []);
    } catch (error) { console.error('Error:', error); } finally { setLoading(false); }
  };

  const filterCampaigns = () => {
    let filtered = [...campaigns];
    if (searchQuery) filtered = filtered.filter(c => c.name.toLowerCase().includes(searchQuery.toLowerCase()) || c.description?.toLowerCase().includes(searchQuery.toLowerCase()));
    if (statusFilter !== 'all') filtered = filtered.filter(c => c.status === statusFilter);
    if (channelFilter !== 'all') filtered = filtered.filter(c => c.channel === channelFilter);
    setFilteredCampaigns(filtered);
  };

  const handleDeleteCampaign = async (id: number) => {
    if (!confirm('Delete this campaign?')) return;
    try {
      const response = await fetch(`/api/campaigns/${id}`, { method: 'DELETE' });
      if (response.ok) fetchCampaigns();
    } catch (error) { console.error('Error:', error); }
  };

  const getStatusBadge = (status: string) => {
    const styles: Record<string, string> = {
      draft: 'from-gray-500 to-slate-600',
      scheduled: 'from-blue-500 to-indigo-600',
      sending: 'from-amber-500 to-orange-600',
      sent: 'from-emerald-500 to-teal-600',
      paused: 'from-orange-500 to-red-600',
    };
    return styles[status] || styles.draft;
  };

  const calculateOpenRate = (opened: number, recipients: number) => recipients === 0 ? '0%' : `${((opened / recipients) * 100).toFixed(1)}%`;
  const calculateClickRate = (clicked: number, recipients: number) => recipients === 0 ? '0%' : `${((clicked / recipients) * 100).toFixed(1)}%`;

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-cyan-50 via-sky-50 to-blue-50 flex items-center justify-center">
        <div className="text-center">
          <div className="w-16 h-16 border-4 border-cyan-500 border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
          <p className="text-gray-600 font-semibold">Loading campaigns...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-cyan-50 via-sky-50 to-blue-50">
      {/* Header */}
      <header className="bg-white/90 backdrop-blur-sm shadow-lg border-b-2 border-cyan-200 sticky top-0 z-10">
        <div className="max-w-7xl mx-auto px-6 py-4">
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center gap-4">
              <Link to="/admin" className="w-12 h-12 rounded-xl bg-gradient-to-br from-cyan-100 to-sky-100 hover:from-cyan-200 hover:to-sky-200 flex items-center justify-center transition-all border-2 border-cyan-300 shadow-md hover:scale-105">
                <ArrowLeft className="w-5 h-5 text-cyan-600" />
              </Link>
              <div className="flex items-center gap-3">
                <div className="w-12 h-12 bg-gradient-to-br from-cyan-500 to-sky-600 rounded-xl flex items-center justify-center text-white shadow-lg">
                  <Send className="w-6 h-6" />
                </div>
                <div>
                  <h1 className="text-2xl font-bold text-gray-900">Campaign Management</h1>
                  <p className="text-sm text-cyan-600 font-semibold">Create, send, and track email & SMS campaigns</p>
                </div>
              </div>
            </div>
            <button onClick={() => navigate('/admin/campaigns/new')} className="flex items-center gap-2 px-6 py-3 bg-gradient-to-r from-cyan-500 to-sky-600 text-white rounded-xl font-bold hover:shadow-lg hover:scale-105 transition-all shadow-md">
              <Plus className="w-5 h-5" />Create Campaign
            </button>
          </div>

          {/* Search & Filters */}
          <div className="flex items-center gap-4">
            <div className="flex-1 relative">
              <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
              <input type="text" placeholder="Search campaigns..." value={searchQuery} onChange={(e) => setSearchQuery(e.target.value)} className="w-full pl-12 pr-4 py-3 bg-gradient-to-r from-gray-50 to-slate-50 border-2 border-gray-200 rounded-xl focus:ring-4 focus:ring-cyan-100 focus:border-cyan-400 font-medium" />
            </div>
            <div className="flex items-center gap-2">
              <Filter className="w-5 h-5 text-gray-400" />
              <select value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)} className="px-4 py-3 bg-gradient-to-r from-gray-50 to-slate-50 border-2 border-gray-200 rounded-xl focus:ring-4 focus:ring-cyan-100 focus:border-cyan-400 font-medium">
                <option value="all">All Statuses</option>
                <option value="draft">Draft</option>
                <option value="scheduled">Scheduled</option>
                <option value="sending">Sending</option>
                <option value="sent">Sent</option>
                <option value="paused">Paused</option>
              </select>
              <select value={channelFilter} onChange={(e) => setChannelFilter(e.target.value)} className="px-4 py-3 bg-gradient-to-r from-gray-50 to-slate-50 border-2 border-gray-200 rounded-xl focus:ring-4 focus:ring-cyan-100 focus:border-cyan-400 font-medium">
                <option value="all">All Channels</option>
                <option value="email">Email</option>
                <option value="sms">SMS</option>
              </select>
            </div>
          </div>
        </div>
      </header>

      {/* Campaign Grid */}
      <main className="max-w-7xl mx-auto px-6 py-8">
        {filteredCampaigns.length === 0 ? (
          <div className="text-center py-16 bg-white rounded-2xl shadow-xl border-2 border-cyan-200">
            <div className="w-20 h-20 bg-gradient-to-br from-cyan-100 to-sky-100 rounded-2xl flex items-center justify-center mx-auto mb-4 shadow-lg">
              <Send className="w-10 h-10 text-cyan-500" />
            </div>
            <h3 className="text-xl font-bold text-gray-900 mb-2">{campaigns.length === 0 ? 'No campaigns yet' : 'No campaigns match your filters'}</h3>
            <p className="text-gray-600 mb-6">{campaigns.length === 0 ? 'Create your first campaign to start engaging with candidates' : 'Try adjusting your search or filters'}</p>
            {campaigns.length === 0 && (
              <button onClick={() => navigate('/admin/campaigns/new')} className="px-6 py-3 bg-gradient-to-r from-cyan-500 to-sky-600 text-white rounded-xl font-bold hover:shadow-lg transition-all shadow-md">Create First Campaign</button>
            )}
          </div>
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {filteredCampaigns.map((campaign, idx) => {
              const cardColors = [
                { bg: 'from-blue-50 to-indigo-50', border: 'border-blue-200' },
                { bg: 'from-emerald-50 to-teal-50', border: 'border-emerald-200' },
                { bg: 'from-purple-50 to-violet-50', border: 'border-purple-200' },
                { bg: 'from-amber-50 to-orange-50', border: 'border-amber-200' },
              ];
              const cardColor = cardColors[idx % cardColors.length];

              return (
                <div key={campaign.id} className={`bg-gradient-to-br ${cardColor.bg} rounded-2xl border-2 ${cardColor.border} shadow-lg hover:shadow-xl transition-all overflow-hidden`}>
                  {/* Header */}
                  <div className="p-6 border-b border-white/50">
                    <div className="flex items-start justify-between mb-3">
                      <div className="flex items-start gap-3 flex-1">
                        <div className={`w-12 h-12 rounded-xl flex items-center justify-center shadow-lg ${campaign.channel === 'email' ? 'bg-gradient-to-r from-blue-500 to-indigo-600' : 'bg-gradient-to-r from-emerald-500 to-teal-600'} text-white`}>
                          {campaign.channel === 'email' ? <Mail className="w-6 h-6" /> : <MessageSquare className="w-6 h-6" />}
                        </div>
                        <div className="flex-1">
                          <h3 className="font-bold text-gray-900 text-lg mb-1">{campaign.name}</h3>
                          <p className="text-sm text-gray-600 line-clamp-2">{campaign.description || 'No description'}</p>
                        </div>
                      </div>
                      <span className={`px-3 py-1.5 rounded-xl text-xs font-bold text-white bg-gradient-to-r ${getStatusBadge(campaign.status)} shadow-sm`}>{campaign.status}</span>
                    </div>

                    {campaign.subject_line && (
                      <div className="mt-3 p-3 bg-white/60 rounded-xl">
                        <p className="text-sm text-gray-600 font-medium">Subject: <span className="text-gray-900 font-bold">{campaign.subject_line}</span></p>
                      </div>
                    )}
                  </div>

                  {/* Stats */}
                  {campaign.status === 'sent' && (
                    <div className="p-6 bg-white/40">
                      <div className="grid grid-cols-4 gap-3 mb-4">
                        {[
                          { icon: Users, value: campaign.total_recipients.toLocaleString(), label: 'Recipients', color: 'text-gray-600' },
                          { icon: CheckCircle, value: campaign.total_delivered.toLocaleString(), label: 'Delivered', color: 'text-emerald-600' },
                          { icon: Eye, value: calculateOpenRate(campaign.total_opened, campaign.total_recipients), label: 'Open Rate', color: 'text-blue-600' },
                          { icon: MousePointer, value: calculateClickRate(campaign.total_clicked, campaign.total_recipients), label: 'Click Rate', color: 'text-purple-600' },
                        ].map((stat, i) => (
                          <div key={i} className="text-center p-3 bg-white/60 rounded-xl">
                            <stat.icon className={`w-4 h-4 ${stat.color} mx-auto mb-1`} />
                            <div className="text-xl font-black text-gray-900">{stat.value}</div>
                            <div className="text-xs text-gray-600">{stat.label}</div>
                          </div>
                        ))}
                      </div>

                      {(campaign.total_bounced > 0 || campaign.total_unsubscribed > 0) && (
                        <div className="flex items-center gap-4 text-sm">
                          {campaign.total_bounced > 0 && <span className="flex items-center gap-1 text-red-600 font-medium"><XCircle className="w-4 h-4" />{campaign.total_bounced} bounced</span>}
                          {campaign.total_unsubscribed > 0 && <span className="text-orange-600 font-medium">{campaign.total_unsubscribed} unsubscribed</span>}
                        </div>
                      )}
                    </div>
                  )}

                  {campaign.status === 'scheduled' && campaign.scheduled_at && (
                    <div className="p-6 bg-gradient-to-r from-blue-100 to-indigo-100">
                      <div className="flex items-center gap-2 text-blue-700 font-bold">
                        <Clock className="w-5 h-5" />Scheduled for {new Date(campaign.scheduled_at).toLocaleString()}
                      </div>
                    </div>
                  )}

                  {campaign.status === 'draft' && (
                    <div className="p-6 bg-white/40">
                      <div className="flex items-center gap-2 text-gray-600">
                        <Calendar className="w-5 h-5" /><span className="text-sm font-medium">Created {new Date(campaign.created_at).toLocaleDateString()}</span>
                      </div>
                    </div>
                  )}

                  {/* Actions */}
                  <div className="p-4 bg-white/60 border-t border-white/50 flex items-center gap-2">
                    <button onClick={() => navigate(`/admin/campaigns/${campaign.id}/analytics`)} className="flex-1 flex items-center justify-center gap-2 px-4 py-2.5 bg-gradient-to-r from-gray-100 to-slate-100 text-gray-700 rounded-xl hover:shadow-md transition-all text-sm font-bold border-2 border-gray-200">
                      <BarChart3 className="w-4 h-4" />Analytics
                    </button>
                    <button onClick={() => navigate(`/admin/campaigns/${campaign.id}`)} className="flex-1 flex items-center justify-center gap-2 px-4 py-2.5 bg-gradient-to-r from-cyan-500 to-sky-600 text-white rounded-xl hover:shadow-lg transition-all text-sm font-bold shadow-md">
                      <Eye className="w-4 h-4" />View Details
                    </button>
                    {campaign.status === 'draft' && (
                      <button onClick={() => handleDeleteCampaign(campaign.id)} className="p-2.5 text-red-600 hover:bg-red-50 rounded-xl transition-colors" title="Delete">
                        <Trash2 className="w-4 h-4" />
                      </button>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </main>
    </div>
  );
}
