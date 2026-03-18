import { useState, useEffect } from 'react';
import { Link } from 'react-router';
import { 
  Users, UserCheck, Calendar, TrendingUp,
  Clock, Award, AlertCircle, CheckCircle
} from 'lucide-react';
import Header from '../components/Header';

export default function Dashboard() {
  const [stats, setStats] = useState({
    totalCaregivers: 0,
    activeCaregivers: 0,
    totalClients: 0,
    activeClients: 0,
    upcomingShifts: 0,
    pendingApplications: 0,
  });

  useEffect(() => { fetchDashboardStats(); }, []);

  const fetchDashboardStats = async () => {
    try {
      const [caregiversRes, clientsRes] = await Promise.all([
        fetch('/api/caregivers'), fetch('/api/clients'),
      ]);
      const caregiversData = await caregiversRes.json();
      const clientsData = await clientsRes.json();
      const caregivers = caregiversData.caregivers || [];
      const clients = clientsData.clients || [];
      setStats({
        totalCaregivers: caregivers.length,
        activeCaregivers: caregivers.filter((c: any) => c.status === 'active').length,
        totalClients: clients.length,
        activeClients: clients.filter((c: any) => c.status === 'active').length,
        upcomingShifts: 0,
        pendingApplications: caregivers.filter((c: any) => c.status === 'applicant').length,
      });
    } catch (error) { console.error('Error fetching dashboard stats:', error); }
  };

  const statCards = [
    { title: 'Total Caregivers', value: stats.totalCaregivers, change: '+12%', icon: Users, color: 'from-blue-500 to-indigo-600', bg: 'from-blue-50 to-indigo-50', border: 'border-blue-200', link: '/caregivers' },
    { title: 'Active Caregivers', value: stats.activeCaregivers, change: '+8%', icon: Award, color: 'from-emerald-500 to-teal-600', bg: 'from-emerald-50 to-teal-50', border: 'border-emerald-200', link: '/caregivers?status=active' },
    { title: 'Total Clients', value: stats.totalClients, change: '+15%', icon: UserCheck, color: 'from-purple-500 to-violet-600', bg: 'from-purple-50 to-violet-50', border: 'border-purple-200', link: '/clients' },
    { title: 'Active Clients', value: stats.activeClients, change: '+10%', icon: CheckCircle, color: 'from-cyan-500 to-sky-600', bg: 'from-cyan-50 to-sky-50', border: 'border-cyan-200', link: '/clients?status=active' },
  ];

  return (
    <div className="flex-1 flex flex-col bg-gradient-to-br from-cyan-50 via-sky-50 to-blue-50 min-h-screen">
      <Header title="Dashboard" subtitle="Welcome back! Here's what's happening today" />

      <div className="flex-1 p-8">
        {/* Stats Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
          {statCards.map((stat) => {
            const Icon = stat.icon;
            return (
              <Link key={stat.title} to={stat.link} className={`bg-gradient-to-br ${stat.bg} rounded-2xl border-2 ${stat.border} p-6 shadow-xl hover:shadow-2xl transition-all hover:scale-[1.02]`}>
                <div className="flex items-center justify-between mb-4">
                  <div className={`w-14 h-14 bg-gradient-to-br ${stat.color} rounded-xl flex items-center justify-center shadow-lg`}>
                    <Icon className="w-7 h-7 text-white" />
                  </div>
                  <div className="flex items-center gap-1 text-sm font-bold text-emerald-600 bg-emerald-100 px-2.5 py-1 rounded-lg">
                    <TrendingUp className="w-4 h-4" />
                    <span>{stat.change}</span>
                  </div>
                </div>
                <h3 className="text-sm font-semibold text-gray-600 mb-1">{stat.title}</h3>
                <p className="text-3xl font-black text-gray-900">{stat.value}</p>
              </Link>
            );
          })}
        </div>

        {/* Quick Actions & Alerts */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-8">
          {/* Quick Actions */}
          <div className="bg-white rounded-2xl border-2 border-indigo-200 p-6 shadow-xl">
            <h2 className="text-lg font-bold text-gray-900 mb-4 flex items-center gap-3">
              <div className="w-10 h-10 bg-gradient-to-br from-indigo-500 to-purple-600 rounded-xl flex items-center justify-center text-white shadow-lg">
                <TrendingUp className="w-5 h-5" />
              </div>
              Quick Actions
            </h2>
            <div className="space-y-3">
              <Link to="/caregivers/new" className="flex items-center gap-4 p-4 bg-gradient-to-r from-blue-50 to-indigo-50 rounded-xl hover:shadow-lg transition-all border-2 border-blue-200 group">
                <div className="w-12 h-12 bg-gradient-to-br from-blue-500 to-indigo-600 rounded-xl flex items-center justify-center shadow-md">
                  <Users className="w-6 h-6 text-white" />
                </div>
                <div>
                  <p className="font-bold text-gray-900 group-hover:text-indigo-700">Add New Caregiver</p>
                  <p className="text-sm text-gray-600 font-medium">Register a new caregiver to your team</p>
                </div>
              </Link>

              <Link to="/clients/new" className="flex items-center gap-4 p-4 bg-gradient-to-r from-emerald-50 to-teal-50 rounded-xl hover:shadow-lg transition-all border-2 border-emerald-200 group">
                <div className="w-12 h-12 bg-gradient-to-br from-emerald-500 to-teal-600 rounded-xl flex items-center justify-center shadow-md">
                  <UserCheck className="w-6 h-6 text-white" />
                </div>
                <div>
                  <p className="font-bold text-gray-900 group-hover:text-emerald-700">Add New Client</p>
                  <p className="text-sm text-gray-600 font-medium">Register a new client for care services</p>
                </div>
              </Link>

              <Link to="/scheduling/create" className="flex items-center gap-4 p-4 bg-gradient-to-r from-purple-50 to-violet-50 rounded-xl hover:shadow-lg transition-all border-2 border-purple-200 group">
                <div className="w-12 h-12 bg-gradient-to-br from-purple-500 to-violet-600 rounded-xl flex items-center justify-center shadow-md">
                  <Calendar className="w-6 h-6 text-white" />
                </div>
                <div>
                  <p className="font-bold text-gray-900 group-hover:text-purple-700">Create Shift</p>
                  <p className="text-sm text-gray-600 font-medium">Schedule a new caregiver shift</p>
                </div>
              </Link>
            </div>
          </div>

          {/* Alerts */}
          <div className="bg-white rounded-2xl border-2 border-amber-200 p-6 shadow-xl">
            <h2 className="text-lg font-bold text-gray-900 mb-4 flex items-center gap-3">
              <div className="w-10 h-10 bg-gradient-to-br from-amber-500 to-orange-600 rounded-xl flex items-center justify-center text-white shadow-lg">
                <AlertCircle className="w-5 h-5" />
              </div>
              Alerts & Notifications
            </h2>
            <div className="space-y-3">
              {stats.pendingApplications > 0 && (
                <div className="flex items-start gap-4 p-4 bg-gradient-to-r from-amber-50 to-yellow-50 rounded-xl border-2 border-amber-200">
                  <div className="w-10 h-10 bg-gradient-to-br from-amber-500 to-yellow-600 rounded-xl flex items-center justify-center shadow-md flex-shrink-0">
                    <AlertCircle className="w-5 h-5 text-white" />
                  </div>
                  <div>
                    <p className="font-bold text-gray-900">Pending Applications</p>
                    <p className="text-sm text-gray-600 font-medium">{stats.pendingApplications} caregiver application{stats.pendingApplications !== 1 ? 's' : ''} awaiting review</p>
                    <Link to="/caregivers?status=applicant" className="text-sm font-bold text-amber-600 hover:text-amber-700 mt-1 inline-block">Review Applications →</Link>
                  </div>
                </div>
              )}

              <div className="flex items-start gap-4 p-4 bg-gradient-to-r from-blue-50 to-cyan-50 rounded-xl border-2 border-blue-200">
                <div className="w-10 h-10 bg-gradient-to-br from-blue-500 to-cyan-600 rounded-xl flex items-center justify-center shadow-md flex-shrink-0">
                  <Clock className="w-5 h-5 text-white" />
                </div>
                <div>
                  <p className="font-bold text-gray-900">Certifications Expiring Soon</p>
                  <p className="text-sm text-gray-600 font-medium">5 caregiver certifications expire within 30 days</p>
                  <Link to="/caregivers" className="text-sm font-bold text-blue-600 hover:text-blue-700 mt-1 inline-block">View Details →</Link>
                </div>
              </div>

              <div className="flex items-start gap-4 p-4 bg-gradient-to-r from-emerald-50 to-teal-50 rounded-xl border-2 border-emerald-200">
                <div className="w-10 h-10 bg-gradient-to-br from-emerald-500 to-teal-600 rounded-xl flex items-center justify-center shadow-md flex-shrink-0">
                  <CheckCircle className="w-5 h-5 text-white" />
                </div>
                <div>
                  <p className="font-bold text-gray-900">All Systems Operational</p>
                  <p className="text-sm text-gray-600 font-medium">No critical issues detected</p>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Recent Activity */}
        <div className="bg-white rounded-2xl border-2 border-purple-200 shadow-xl overflow-hidden">
          <div className="px-6 py-4 border-b-2 border-purple-100 bg-gradient-to-r from-purple-50 to-violet-50">
            <h2 className="text-lg font-bold text-gray-900 flex items-center gap-3">
              <div className="w-8 h-8 bg-gradient-to-br from-purple-500 to-violet-600 rounded-lg flex items-center justify-center text-white shadow-md">
                <Clock className="w-4 h-4" />
              </div>
              Recent Activity
            </h2>
          </div>
          <div className="p-6">
            <div className="space-y-4">
              {[
                { icon: Users, iconColor: 'from-blue-500 to-indigo-600', bgColor: 'from-blue-50 to-indigo-50', title: 'New caregiver application received', desc: 'Jane Smith submitted an application for Home Health Aide', time: '2 hours ago' },
                { icon: UserCheck, iconColor: 'from-emerald-500 to-teal-600', bgColor: 'from-emerald-50 to-teal-50', title: 'New client inquiry', desc: 'Robert Johnson inquired about in-home care services', time: '4 hours ago' },
                { icon: Calendar, iconColor: 'from-purple-500 to-violet-600', bgColor: 'from-purple-50 to-violet-50', title: 'Shift scheduled', desc: 'Morning shift assigned to Sarah Williams for Client #125', time: '5 hours ago' },
                { icon: Award, iconColor: 'from-amber-500 to-orange-600', bgColor: 'from-amber-50 to-orange-50', title: 'Certification uploaded', desc: 'Michael Davis uploaded new CPR certification', time: 'Yesterday' },
              ].map((activity, idx) => (
                <div key={idx} className={`flex items-start gap-4 p-4 bg-gradient-to-r ${activity.bgColor} rounded-xl border border-gray-100 hover:shadow-lg transition-all`}>
                  <div className={`w-12 h-12 bg-gradient-to-br ${activity.iconColor} rounded-xl flex items-center justify-center shadow-md`}>
                    <activity.icon className="w-6 h-6 text-white" />
                  </div>
                  <div className="flex-1">
                    <p className="font-bold text-gray-900">{activity.title}</p>
                    <p className="text-sm text-gray-600 font-medium">{activity.desc}</p>
                    <p className="text-xs text-gray-500 mt-1 font-semibold">{activity.time}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
