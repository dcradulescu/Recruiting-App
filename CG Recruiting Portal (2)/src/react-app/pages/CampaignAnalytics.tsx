import { useState, useEffect } from 'react';
import { useNavigate, useParams } from 'react-router';
import {
  ArrowLeft, Users, Eye, MousePointer, TrendingUp,
  CheckCircle, XCircle, Download,
  BarChart3, PieChart, Calendar, ExternalLink
} from 'lucide-react';
import {
  AreaChart, Area, PieChart as RePieChart, Pie, Cell,
  XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer
} from 'recharts';

interface Campaign {
  id: number;
  name: string;
  description: string;
  status: string;
  channel: string;
  subject_line: string;
  sent_at: string;
  total_recipients: number;
  total_sent: number;
  total_delivered: number;
  total_opened: number;
  total_clicked: number;
  total_bounced: number;
  total_unsubscribed: number;
}

interface Analytics {
  summary: {
    totalRecipients: number;
    totalSent: number;
    totalDelivered: number;
    totalOpened: number;
    totalClicked: number;
    totalBounced: number;
    totalUnsubscribed: number;
    openRate: string;
    clickRate: string;
    clickToOpenRate: string;
  };
  timeline: Array<{ date: string; opens: number }>;
  topLinks: Array<{ original_url: string; total_clicks: number; unique_clicks: number }>;
}

const COLORS = ['#3b82f6', '#10b981', '#f59e0b', '#ef4444', '#8b5cf6'];

export default function CampaignAnalytics() {
  const navigate = useNavigate();
  const { id } = useParams();
  const [loading, setLoading] = useState(true);
  const [campaign, setCampaign] = useState<Campaign | null>(null);
  const [analytics, setAnalytics] = useState<Analytics | null>(null);

  useEffect(() => {
    fetchData();
  }, [id]);

  const fetchData = async () => {
    setLoading(true);
    try {
      const [campaignRes, analyticsRes] = await Promise.all([
        fetch(`/api/campaigns/${id}`),
        fetch(`/api/campaigns/${id}/analytics`),
      ]);

      const [campaignData, analyticsData] = await Promise.all([
        campaignRes.json(),
        analyticsRes.json(),
      ]);

      setCampaign(campaignData.campaign);
      setAnalytics(analyticsData);
    } catch (error) {
      console.error('Error fetching analytics:', error);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-screen">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-va-blue"></div>
      </div>
    );
  }

  if (!campaign || !analytics) {
    return (
      <div className="flex items-center justify-center h-screen">
        <div className="text-center">
          <p className="text-gray-600">Campaign not found</p>
          <button
            onClick={() => navigate('/admin/campaigns')}
            className="mt-4 text-va-blue hover:underline"
          >
            Back to campaigns
          </button>
        </div>
      </div>
    );
  }

  const deliveryData = [
    { name: 'Delivered', value: analytics.summary.totalDelivered, color: COLORS[1] },
    { name: 'Bounced', value: analytics.summary.totalBounced, color: COLORS[3] },
  ];

  const engagementData = [
    { name: 'Opened', value: analytics.summary.totalOpened, color: COLORS[0] },
    { name: 'Clicked', value: analytics.summary.totalClicked, color: COLORS[4] },
    { name: 'No Action', value: analytics.summary.totalDelivered - analytics.summary.totalOpened, color: COLORS[2] },
  ];

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <div className="bg-white border-b border-gray-200 sticky top-0 z-10">
        <div className="max-w-7xl mx-auto px-6 py-6">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-4">
              <button
                onClick={() => navigate('/admin/campaigns')}
                className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
              >
                <ArrowLeft className="w-5 h-5 text-gray-600" />
              </button>
              <div>
                <h1 className="text-2xl font-bold text-gray-900">{campaign.name}</h1>
                <p className="text-sm text-gray-600">Campaign Analytics</p>
              </div>
            </div>

            <button
              onClick={() => window.print()}
              className="flex items-center gap-2 px-4 py-2 bg-white border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition-colors"
            >
              <Download className="w-4 h-4" />
              Export Report
            </button>
          </div>
        </div>
      </div>

      {/* Content */}
      <div className="max-w-7xl mx-auto px-6 py-8">
        {/* Key Metrics */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
          <div className="bg-white rounded-xl border border-gray-200 p-6">
            <div className="flex items-center justify-between mb-2">
              <div className="p-2 bg-blue-50 rounded-lg">
                <Users className="w-5 h-5 text-va-blue" />
              </div>
              <TrendingUp className="w-4 h-4 text-green-600" />
            </div>
            <div className="text-3xl font-bold text-gray-900 mb-1">
              {analytics.summary.totalRecipients.toLocaleString()}
            </div>
            <div className="text-sm text-gray-600">Total Recipients</div>
          </div>

          <div className="bg-white rounded-xl border border-gray-200 p-6">
            <div className="flex items-center justify-between mb-2">
              <div className="p-2 bg-green-50 rounded-lg">
                <CheckCircle className="w-5 h-5 text-green-600" />
              </div>
              <div className="text-xs font-medium text-green-600">
                {((analytics.summary.totalDelivered / analytics.summary.totalRecipients) * 100).toFixed(1)}%
              </div>
            </div>
            <div className="text-3xl font-bold text-gray-900 mb-1">
              {analytics.summary.totalDelivered.toLocaleString()}
            </div>
            <div className="text-sm text-gray-600">Delivered</div>
          </div>

          <div className="bg-white rounded-xl border border-gray-200 p-6">
            <div className="flex items-center justify-between mb-2">
              <div className="p-2 bg-purple-50 rounded-lg">
                <Eye className="w-5 h-5 text-purple-600" />
              </div>
              <div className="text-xs font-medium text-purple-600">{analytics.summary.openRate}</div>
            </div>
            <div className="text-3xl font-bold text-gray-900 mb-1">
              {analytics.summary.totalOpened.toLocaleString()}
            </div>
            <div className="text-sm text-gray-600">Opens</div>
          </div>

          <div className="bg-white rounded-xl border border-gray-200 p-6">
            <div className="flex items-center justify-between mb-2">
              <div className="p-2 bg-blue-50 rounded-lg">
                <MousePointer className="w-5 h-5 text-va-blue" />
              </div>
              <div className="text-xs font-medium text-va-blue">{analytics.summary.clickRate}</div>
            </div>
            <div className="text-3xl font-bold text-gray-900 mb-1">
              {analytics.summary.totalClicked.toLocaleString()}
            </div>
            <div className="text-sm text-gray-600">Clicks</div>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-8">
          {/* Delivery Chart */}
          <div className="bg-white rounded-xl border border-gray-200 p-6">
            <div className="flex items-center gap-2 mb-6">
              <PieChart className="w-5 h-5 text-va-blue" />
              <h3 className="text-lg font-bold text-gray-900">Delivery Status</h3>
            </div>
            <ResponsiveContainer width="100%" height={250}>
              <RePieChart>
                <Pie
                  data={deliveryData}
                  cx="50%"
                  cy="50%"
                  labelLine={false}
                  label={({ name, percent }) => `${name} ${((percent || 0) * 100).toFixed(0)}%`}
                  outerRadius={80}
                  fill="#8884d8"
                  dataKey="value"
                >
                  {deliveryData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.color} />
                  ))}
                </Pie>
                <Tooltip />
              </RePieChart>
            </ResponsiveContainer>
          </div>

          {/* Engagement Chart */}
          <div className="bg-white rounded-xl border border-gray-200 p-6">
            <div className="flex items-center gap-2 mb-6">
              <BarChart3 className="w-5 h-5 text-va-blue" />
              <h3 className="text-lg font-bold text-gray-900">Engagement</h3>
            </div>
            <ResponsiveContainer width="100%" height={250}>
              <RePieChart>
                <Pie
                  data={engagementData}
                  cx="50%"
                  cy="50%"
                  labelLine={false}
                  label={({ name, percent }) => `${name} ${((percent || 0) * 100).toFixed(0)}%`}
                  outerRadius={80}
                  fill="#8884d8"
                  dataKey="value"
                >
                  {engagementData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.color} />
                  ))}
                </Pie>
                <Tooltip />
              </RePieChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Timeline Chart */}
        {analytics.timeline && analytics.timeline.length > 0 && (
          <div className="bg-white rounded-xl border border-gray-200 p-6 mb-8">
            <div className="flex items-center gap-2 mb-6">
              <Calendar className="w-5 h-5 text-va-blue" />
              <h3 className="text-lg font-bold text-gray-900">Opens Over Time</h3>
            </div>
            <ResponsiveContainer width="100%" height={300}>
              <AreaChart data={analytics.timeline}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="date" />
                <YAxis />
                <Tooltip />
                <Area type="monotone" dataKey="opens" stroke="#3b82f6" fill="#93c5fd" />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        )}

        {/* Top Links */}
        {analytics.topLinks && analytics.topLinks.length > 0 && (
          <div className="bg-white rounded-xl border border-gray-200 p-6">
            <div className="flex items-center gap-2 mb-6">
              <ExternalLink className="w-5 h-5 text-va-blue" />
              <h3 className="text-lg font-bold text-gray-900">Top Clicked Links</h3>
            </div>
            <div className="space-y-3">
              {analytics.topLinks.map((link, index) => (
                <div key={index} className="flex items-center justify-between p-4 bg-gray-50 rounded-lg">
                  <div className="flex-1 min-w-0">
                    <div className="font-medium text-gray-900 truncate">
                      {link.original_url}
                    </div>
                    <div className="text-sm text-gray-600">
                      {link.unique_clicks} unique clicks
                    </div>
                  </div>
                  <div className="text-right ml-4">
                    <div className="text-2xl font-bold text-va-blue">
                      {link.total_clicks}
                    </div>
                    <div className="text-xs text-gray-600">clicks</div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Campaign Details */}
        <div className="bg-white rounded-xl border border-gray-200 p-6 mt-8">
          <h3 className="text-lg font-bold text-gray-900 mb-4">Campaign Details</h3>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <div className="text-sm text-gray-600 mb-1">Subject Line</div>
              <div className="font-medium text-gray-900">{campaign.subject_line || 'N/A'}</div>
            </div>
            <div>
              <div className="text-sm text-gray-600 mb-1">Sent Date</div>
              <div className="font-medium text-gray-900">
                {campaign.sent_at ? new Date(campaign.sent_at).toLocaleString() : 'Not sent'}
              </div>
            </div>
            <div>
              <div className="text-sm text-gray-600 mb-1">Channel</div>
              <div className="font-medium text-gray-900 capitalize">{campaign.channel}</div>
            </div>
            <div>
              <div className="text-sm text-gray-600 mb-1">Status</div>
              <div className="font-medium text-gray-900 capitalize">{campaign.status}</div>
            </div>
          </div>
        </div>

        {/* Performance Insights */}
        <div className="bg-gradient-to-br from-blue-50 to-purple-50 rounded-xl border border-blue-200 p-6 mt-8">
          <h3 className="text-lg font-bold text-gray-900 mb-4">Performance Insights</h3>
          <div className="space-y-3">
            {parseFloat(analytics.summary.openRate) > 20 && (
              <div className="flex items-start gap-3">
                <CheckCircle className="w-5 h-5 text-green-600 flex-shrink-0 mt-0.5" />
                <div>
                  <div className="font-medium text-gray-900">Strong Open Rate</div>
                  <div className="text-sm text-gray-600">
                    Your {analytics.summary.openRate} open rate is above the industry average of 20%
                  </div>
                </div>
              </div>
            )}
            {parseFloat(analytics.summary.clickRate) > 2.5 && (
              <div className="flex items-start gap-3">
                <CheckCircle className="w-5 h-5 text-green-600 flex-shrink-0 mt-0.5" />
                <div>
                  <div className="font-medium text-gray-900">Excellent Click Rate</div>
                  <div className="text-sm text-gray-600">
                    Your {analytics.summary.clickRate} click rate exceeds the industry average of 2.5%
                  </div>
                </div>
              </div>
            )}
            {parseFloat(analytics.summary.clickToOpenRate) > 15 && (
              <div className="flex items-start gap-3">
                <CheckCircle className="w-5 h-5 text-green-600 flex-shrink-0 mt-0.5" />
                <div>
                  <div className="font-medium text-gray-900">High Engagement</div>
                  <div className="text-sm text-gray-600">
                    {analytics.summary.clickToOpenRate} of people who opened also clicked
                  </div>
                </div>
              </div>
            )}
            {analytics.summary.totalBounced > analytics.summary.totalRecipients * 0.05 && (
              <div className="flex items-start gap-3">
                <XCircle className="w-5 h-5 text-orange-600 flex-shrink-0 mt-0.5" />
                <div>
                  <div className="font-medium text-gray-900">Elevated Bounce Rate</div>
                  <div className="text-sm text-gray-600">
                    Consider cleaning your email list to improve deliverability
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
