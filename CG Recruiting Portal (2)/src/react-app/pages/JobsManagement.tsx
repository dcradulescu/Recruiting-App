import { useState, useEffect } from 'react';
import { Plus, Briefcase, Edit, Trash2, Calendar, TrendingUp, Send } from 'lucide-react';
import { Link } from 'react-router-dom';
import PostToJobBoardsModal from '@/react-app/components/PostToJobBoardsModal';

interface Job {
  id: number;
  title: string;
  description: string;
  jobType: string;
  payRateMin: string;
  payRateMax: string;
  payPeriod: string;
  benefits: string;
  location: string;
  requirements: string;
  status: string;
  postedAt: string;
  expiresAt: string;
  autoRefreshEnabled: boolean;
  refreshFrequencyDays: number;
  lastRefreshedAt: string;
  imageUrls: string;
  competitorAnalysis: string;
  postingUrls: string;
  createdAt: string;
  updatedAt: string;
  applicantCount?: number;
}

export default function JobsManagement() {
  const [jobs, setJobs] = useState<Job[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [statusFilter, setStatusFilter] = useState<string>('all');
  const [postModalJob, setPostModalJob] = useState<{ id: number; title: string } | null>(null);

  useEffect(() => {
    fetchJobs();
  }, [statusFilter]);

  const fetchJobs = async () => {
    try {
      setLoading(true);
      const params = new URLSearchParams();
      if (statusFilter !== 'all') {
        params.set('status', statusFilter);
      }

      const response = await fetch(`/api/jobs?${params}`);
      const data = await response.json();
      
      if (data.error) {
        setError(data.error);
      } else {
        setJobs(data.jobs || []);
      }
    } catch (err: any) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const deleteJob = async (id: number) => {
    if (!confirm('Are you sure you want to delete this job posting?')) {
      return;
    }

    try {
      const response = await fetch(`/api/jobs/${id}`, {
        method: 'DELETE'
      });

      if (response.ok) {
        setJobs(jobs.filter(j => j.id !== id));
      } else {
        const data = await response.json();
        alert(data.error || 'Failed to delete job');
      }
    } catch (err: any) {
      alert(err.message);
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'active': return 'bg-green-100 text-green-800';
      case 'draft': return 'bg-gray-100 text-gray-800';
      case 'expired': return 'bg-red-100 text-red-800';
      case 'paused': return 'bg-yellow-100 text-yellow-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-50 to-slate-100 flex items-center justify-center">
        <div className="text-slate-600">Loading jobs...</div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 to-slate-100 p-8">
      <div className="max-w-7xl mx-auto">
        <div className="bg-white rounded-2xl shadow-xl p-8">
          <div className="flex items-center justify-between mb-8">
            <div className="flex items-center gap-4">
              <div className="p-3 bg-blue-100 rounded-xl">
                <Briefcase className="w-8 h-8 text-blue-600" />
              </div>
              <div>
                <h1 className="text-3xl font-bold text-slate-900">Job Postings</h1>
                <p className="text-slate-600 mt-1">
                  Manage your job listings and track performance
                </p>
              </div>
            </div>
            <Link
              to="/admin/jobs/new"
              className="px-6 py-3 bg-blue-600 text-white font-medium rounded-lg hover:bg-blue-700 
                       transition-colors flex items-center gap-2"
            >
              <Plus className="w-5 h-5" />
              Create Job Posting
            </Link>
          </div>

          {error && (
            <div className="mb-6 bg-red-50 border border-red-200 rounded-xl p-4">
              <p className="text-red-800">{error}</p>
            </div>
          )}

          {/* Filters */}
          <div className="mb-6">
            <div className="flex gap-2">
              {['all', 'active', 'draft', 'expired', 'paused'].map((status) => (
                <button
                  key={status}
                  onClick={() => setStatusFilter(status)}
                  className={`px-4 py-2 rounded-lg font-medium transition-colors ${
                    statusFilter === status
                      ? 'bg-blue-600 text-white'
                      : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                  }`}
                >
                  {status.charAt(0).toUpperCase() + status.slice(1)}
                </button>
              ))}
            </div>
          </div>

          {/* Jobs List */}
          {jobs.length === 0 ? (
            <div className="text-center py-12">
              <Briefcase className="w-16 h-16 text-slate-300 mx-auto mb-4" />
              <h3 className="text-xl font-semibold text-slate-900 mb-2">No jobs found</h3>
              <p className="text-slate-600 mb-6">
                {statusFilter === 'all' 
                  ? 'Create your first job posting to get started'
                  : `No ${statusFilter} jobs found`
                }
              </p>
              {statusFilter === 'all' && (
                <Link
                  to="/admin/jobs/new"
                  className="inline-flex items-center gap-2 px-6 py-3 bg-blue-600 text-white 
                           font-medium rounded-lg hover:bg-blue-700 transition-colors"
                >
                  <Plus className="w-5 h-5" />
                  Create Job Posting
                </Link>
              )}
            </div>
          ) : (
            <div className="space-y-4">
              {jobs.map((job) => (
                <div
                  key={job.id}
                  className="bg-slate-50 rounded-xl p-6 hover:bg-slate-100 transition-colors"
                >
                  <div className="flex items-start justify-between">
                    <div className="flex-1">
                      <div className="flex items-center gap-3 mb-2">
                        <h3 className="text-xl font-semibold text-slate-900">
                          {job.title}
                        </h3>
                        <span className={`px-3 py-1 rounded-full text-sm font-medium ${getStatusColor(job.status)}`}>
                          {job.status}
                        </span>
                        {job.autoRefreshEnabled && (
                          <span className="flex items-center gap-1 text-sm text-blue-600">
                            <Calendar className="w-4 h-4" />
                            Auto-refresh
                          </span>
                        )}
                      </div>

                      <div className="flex flex-wrap gap-4 mb-3 text-sm text-slate-600">
                        {job.jobType && (
                          <span>Type: {job.jobType}</span>
                        )}
                        {job.location && (
                          <span>Location: {job.location}</span>
                        )}
                        {(job.payRateMin || job.payRateMax) && (
                          <span>
                            Pay: {job.payRateMin && `$${job.payRateMin}`}
                            {job.payRateMin && job.payRateMax && ' - '}
                            {job.payRateMax && `$${job.payRateMax}`}
                            {job.payPeriod && ` / ${job.payPeriod}`}
                          </span>
                        )}
                      </div>

                      {job.description && (
                        <p className="text-slate-700 line-clamp-2 mb-3">
                          {job.description}
                        </p>
                      )}

                      <div className="flex gap-4 text-sm text-slate-500">
                        {job.postedAt && (
                          <span>Posted: {new Date(job.postedAt).toLocaleDateString()}</span>
                        )}
                        {job.expiresAt && (
                          <span>Expires: {new Date(job.expiresAt).toLocaleDateString()}</span>
                        )}
                        {job.applicantCount !== undefined && (
                          <span className="flex items-center gap-1 text-blue-600 font-medium">
                            <TrendingUp className="w-4 h-4" />
                            {job.applicantCount} applicants
                          </span>
                        )}
                      </div>
                    </div>

                    <div className="flex gap-2 ml-4">
                      <button
                        onClick={() => setPostModalJob({ id: job.id, title: job.title })}
                        className="p-2 text-purple-600 hover:bg-purple-50 rounded-lg transition-colors"
                        title="Post to Job Boards"
                      >
                        <Send className="w-5 h-5" />
                      </button>
                      <Link
                        to={`/admin/jobs/${job.id}`}
                        className="p-2 text-blue-600 hover:bg-blue-50 rounded-lg transition-colors"
                        title="Edit"
                      >
                        <Edit className="w-5 h-5" />
                      </Link>
                      <button
                        onClick={() => deleteJob(job.id)}
                        className="p-2 text-red-600 hover:bg-red-50 rounded-lg transition-colors"
                        title="Delete"
                      >
                        <Trash2 className="w-5 h-5" />
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Post to Job Boards Modal */}
      {postModalJob && (
        <PostToJobBoardsModal
          jobId={postModalJob.id}
          jobTitle={postModalJob.title}
          onClose={() => setPostModalJob(null)}
          onSuccess={fetchJobs}
        />
      )}
    </div>
  );
}
