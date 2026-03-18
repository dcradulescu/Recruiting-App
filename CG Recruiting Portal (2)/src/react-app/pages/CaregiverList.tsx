import { useState, useEffect } from 'react';
import { Link } from 'react-router';
import { Plus, Filter, Download, Mail, Phone, MapPin, Award } from 'lucide-react';
import type { Caregiver } from '../../shared/caregiver-types';
import Header from '../components/Header';

export default function CaregiverList() {
  const [caregivers, setCaregivers] = useState<Caregiver[]>([]);
  const [loading, setLoading] = useState(true);
  const [statusFilter, setStatusFilter] = useState<string>('all');
  const [searchTerm, setSearchTerm] = useState('');

  useEffect(() => {
    fetchCaregivers();
  }, [statusFilter]);

  const fetchCaregivers = async () => {
    try {
      setLoading(true);
      const params = new URLSearchParams();
      if (statusFilter !== 'all') {
        params.append('status', statusFilter);
      }
      const response = await fetch(`/api/caregivers?${params.toString()}`);
      const data = await response.json();
      setCaregivers(data.caregivers || []);
    } catch (error) {
      console.error('Error fetching caregivers:', error);
    } finally {
      setLoading(false);
    }
  };

  const filteredCaregivers = caregivers.filter(caregiver => {
    const searchLower = searchTerm.toLowerCase();
    return (
      caregiver.firstName.toLowerCase().includes(searchLower) ||
      caregiver.lastName.toLowerCase().includes(searchLower) ||
      caregiver.email.toLowerCase().includes(searchLower)
    );
  });

  const getStatusBadge = (status: string) => {
    const styles = {
      applicant: 'bg-pastel-peach text-status-purple border-pastel-peach',
      hired: 'bg-pastel-blue text-va-blue border-pastel-blue',
      active: 'bg-pastel-green text-status-green border-pastel-green',
      inactive: 'bg-bg-light-gray text-text-medium border-bg-light-gray',
      terminated: 'bg-pastel-peach text-status-red border-pastel-peach',
    };
    return (
      <span className={`px-3 py-1 text-xs font-semibold rounded-full border ${styles[status as keyof typeof styles] || styles.inactive}`}>
        {status.charAt(0).toUpperCase() + status.slice(1)}
      </span>
    );
  };

  const stats = {
    total: caregivers.length,
    applicants: caregivers.filter(c => c.status === 'applicant').length,
    active: caregivers.filter(c => c.status === 'active').length,
    hired: caregivers.filter(c => c.status === 'hired').length,
  };

  return (
    <div className="flex-1 flex flex-col bg-slate-50 min-h-screen">
      <Header 
        title="Caregivers" 
        subtitle="Manage your caregiver workforce"
      />

      <div className="flex-1 p-8">
        {/* Stats Cards */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
          <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-slate-600">Total Caregivers</p>
                <p className="text-3xl font-bold text-slate-900 mt-2">{stats.total}</p>
              </div>
              <div className="w-12 h-12 bg-pastel-blue rounded-lg flex items-center justify-center">
                <Award className="w-6 h-6 text-va-blue" />
              </div>
            </div>
          </div>

          <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-slate-600">Active</p>
                <p className="text-3xl font-bold text-green-600 mt-2">{stats.active}</p>
              </div>
              <div className="w-12 h-12 bg-pastel-green rounded-lg flex items-center justify-center">
                <Award className="w-6 h-6 text-status-green" />
              </div>
            </div>
          </div>

          <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-slate-600">New Hires</p>
                <p className="text-3xl font-bold text-va-blue mt-2">{stats.hired}</p>
              </div>
              <div className="w-12 h-12 bg-blue-100 rounded-lg flex items-center justify-center">
                <Award className="w-6 h-6 text-blue-600" />
              </div>
            </div>
          </div>

          <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-slate-600">Applicants</p>
                <p className="text-3xl font-bold text-status-purple mt-2">{stats.applicants}</p>
              </div>
              <div className="w-12 h-12 bg-pastel-peach rounded-lg flex items-center justify-center">
                <Award className="w-6 h-6 text-status-purple" />
              </div>
            </div>
          </div>
        </div>

        {/* Actions Bar */}
        <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-6 mb-6">
          <div className="flex flex-col md:flex-row md:items-center md:justify-between space-y-4 md:space-y-0">
            <div className="flex items-center space-x-4">
              {/* Search */}
              <input
                type="text"
                placeholder="Search caregivers..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="px-4 py-2 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-va-blue focus:border-transparent w-64"
              />

              {/* Status Filter */}
              <select
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value)}
                className="px-4 py-2 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-va-blue focus:border-transparent"
              >
                <option value="all">All Status</option>
                <option value="applicant">Applicants</option>
                <option value="hired">Hired</option>
                <option value="active">Active</option>
                <option value="inactive">Inactive</option>
                <option value="terminated">Terminated</option>
              </select>

              <button className="flex items-center space-x-2 px-4 py-2 text-slate-700 bg-slate-100 rounded-lg hover:bg-slate-200 transition-colors">
                <Filter className="w-4 h-4" />
                <span>More Filters</span>
              </button>
            </div>

            <div className="flex items-center space-x-3">
              <button className="flex items-center space-x-2 px-4 py-2 text-slate-700 bg-slate-100 rounded-lg hover:bg-slate-200 transition-colors">
                <Download className="w-4 h-4" />
                <span>Export</span>
              </button>

              <Link
                to="/caregivers/new"
                className="flex items-center space-x-2 px-4 py-2 bg-gradient-to-r from-va-blue to-va-green text-white rounded-lg hover:from-va-blue-accent hover:to-va-green transition-all shadow-md hover:shadow-lg"
              >
                <Plus className="w-4 h-4" />
                <span>Add Caregiver</span>
              </Link>
            </div>
          </div>
        </div>

        {/* Caregivers Table */}
        <div className="bg-white rounded-xl shadow-sm border border-slate-200 overflow-hidden">
          {loading ? (
            <div className="p-12 text-center">
              <div className="inline-block w-8 h-8 border-4 border-va-blue border-t-transparent rounded-full animate-spin"></div>
              <p className="text-slate-600 mt-4">Loading caregivers...</p>
            </div>
          ) : filteredCaregivers.length === 0 ? (
            <div className="p-12 text-center">
              <Award className="w-16 h-16 text-slate-300 mx-auto mb-4" />
              <p className="text-lg font-medium text-slate-900 mb-2">No caregivers found</p>
              <p className="text-slate-600">
                {searchTerm ? 'Try adjusting your search' : 'Get started by adding your first caregiver'}
              </p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead className="bg-slate-50 border-b border-slate-200">
                  <tr>
                    <th className="px-6 py-4 text-left text-xs font-semibold text-slate-700 uppercase tracking-wider">
                      Name
                    </th>
                    <th className="px-6 py-4 text-left text-xs font-semibold text-slate-700 uppercase tracking-wider">
                      Contact
                    </th>
                    <th className="px-6 py-4 text-left text-xs font-semibold text-slate-700 uppercase tracking-wider">
                      Status
                    </th>
                    <th className="px-6 py-4 text-left text-xs font-semibold text-slate-700 uppercase tracking-wider">
                      Joined
                    </th>
                    <th className="px-6 py-4 text-right text-xs font-semibold text-slate-700 uppercase tracking-wider">
                      Actions
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-200">
                  {filteredCaregivers.map((caregiver) => (
                    <tr key={caregiver.id} className="hover:bg-slate-50 transition-colors">
                      <td className="px-6 py-4">
                        <Link 
                          to={`/caregivers/${caregiver.id}`}
                          className="flex items-center space-x-3 group"
                        >
                          <div className="w-10 h-10 bg-gradient-to-br from-va-blue to-va-green rounded-full flex items-center justify-center text-white font-semibold shadow-md">
                            {caregiver.firstName.charAt(0)}{caregiver.lastName.charAt(0)}
                          </div>
                          <div>
                            <p className="font-medium text-slate-900 group-hover:text-va-blue transition-colors">
                              {caregiver.firstName} {caregiver.lastName}
                            </p>
                            <p className="text-sm text-slate-500">{caregiver.email}</p>
                          </div>
                        </Link>
                      </td>
                      <td className="px-6 py-4">
                        <div className="flex flex-col space-y-1">
                          <div className="flex items-center space-x-2 text-sm text-slate-600">
                            <Phone className="w-4 h-4" />
                            <span>{caregiver.cellPhone}</span>
                          </div>
                          {caregiver.homePhone && (
                            <div className="flex items-center space-x-2 text-sm text-slate-500">
                              <MapPin className="w-4 h-4" />
                              <span>{caregiver.homePhone}</span>
                            </div>
                          )}
                        </div>
                      </td>
                      <td className="px-6 py-4">
                        {getStatusBadge(caregiver.status)}
                      </td>
                      <td className="px-6 py-4 text-sm text-slate-600">
                        {new Date(caregiver.createdAt).toLocaleDateString()}
                      </td>
                      <td className="px-6 py-4 text-right">
                        <div className="flex items-center justify-end space-x-2">
                          <a
                            href={`mailto:${caregiver.email}`}
                            className="p-2 text-slate-600 hover:bg-pastel-blue hover:text-va-blue rounded-lg transition-colors"
                            title="Email"
                          >
                            <Mail className="w-4 h-4" />
                          </a>
                          <a
                            href={`tel:${caregiver.cellPhone}`}
                            className="p-2 text-slate-600 hover:bg-pastel-green hover:text-va-green rounded-lg transition-colors"
                            title="Call"
                          >
                            <Phone className="w-4 h-4" />
                          </a>
                          <Link
                            to={`/caregivers/${caregiver.id}`}
                            className="px-3 py-2 text-sm font-medium text-va-blue hover:bg-pastel-blue rounded-lg transition-colors"
                          >
                            View Details
                          </Link>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
