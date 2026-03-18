import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { ArrowLeft, Save, Briefcase } from 'lucide-react';
import ImageUploader from '../components/ImageUploader';
import JobBoardSelector from '../components/JobBoardSelector';

interface JobFormData {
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
  expiresAt: string;
  autoRefreshEnabled: boolean;
  refreshFrequencyDays: number;
  imageUrls: string;
}

export default function JobFormPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const isEditMode = !!id;

  const [formData, setFormData] = useState<JobFormData>({
    title: '',
    description: '',
    jobType: '',
    payRateMin: '',
    payRateMax: '',
    payPeriod: 'hour',
    benefits: '',
    location: '',
    requirements: '',
    status: 'draft',
    expiresAt: '',
    autoRefreshEnabled: false,
    refreshFrequencyDays: 30,
    imageUrls: '',
  });

  const [images, setImages] = useState<string[]>([]);
  const [selectedBoardIds, setSelectedBoardIds] = useState<number[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (isEditMode) {
      fetchJob();
    }
  }, [id]);

  const fetchJob = async () => {
    try {
      const response = await fetch(`/api/jobs/${id}`);
      const data = await response.json();
      
      if (data.error) {
        setError(data.error);
      } else {
        const job = data.job;
        setFormData({
          title: job.title || '',
          description: job.description || '',
          jobType: job.jobType || '',
          payRateMin: job.payRateMin || '',
          payRateMax: job.payRateMax || '',
          payPeriod: job.payPeriod || 'hour',
          benefits: job.benefits || '',
          location: job.location || '',
          requirements: job.requirements || '',
          status: job.status || 'draft',
          expiresAt: job.expiresAt ? job.expiresAt.split('T')[0] : '',
          autoRefreshEnabled: job.autoRefreshEnabled || false,
          refreshFrequencyDays: job.refreshFrequencyDays || 30,
          imageUrls: job.imageUrls || '',
        });

        if (job.imageUrls) {
          setImages(JSON.parse(job.imageUrls));
        }

        // Fetch board postings for this job
        const postingsResponse = await fetch(`/api/job-board-postings?job_id=${id}`);
        const postingsData = await postingsResponse.json();
        if (postingsData.postings) {
          setSelectedBoardIds(postingsData.postings.map((p: any) => p.jobBoardId));
        }
      }
    } catch (err: any) {
      setError(err.message);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError(null);

    try {
      const dataToSubmit = {
        ...formData,
        imageUrls: images.length > 0 ? JSON.stringify(images) : null,
        expiresAt: formData.expiresAt || null,
        selectedBoardIds,
      };

      const url = isEditMode ? `/api/jobs/${id}` : '/api/jobs';
      const method = isEditMode ? 'PUT' : 'POST';

      const response = await fetch(url, {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(dataToSubmit),
      });

      const data = await response.json();

      if (data.error) {
        setError(data.error);
      } else {
        navigate('/admin/jobs');
      }
    } catch (err: any) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
    const { name, value, type } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: type === 'checkbox' ? (e.target as HTMLInputElement).checked : value
    }));
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 to-slate-100 p-8">
      <div className="max-w-4xl mx-auto">
        <div className="bg-white rounded-2xl shadow-xl p-8">
          <div className="flex items-center justify-between mb-8">
            <div className="flex items-center gap-4">
              <button
                onClick={() => navigate('/admin/jobs')}
                className="p-2 hover:bg-slate-100 rounded-lg transition-colors"
              >
                <ArrowLeft className="w-6 h-6 text-slate-600" />
              </button>
              <div className="flex items-center gap-3">
                <div className="p-3 bg-blue-100 rounded-xl">
                  <Briefcase className="w-8 h-8 text-blue-600" />
                </div>
                <div>
                  <h1 className="text-3xl font-bold text-slate-900">
                    {isEditMode ? 'Edit Job Posting' : 'Create Job Posting'}
                  </h1>
                  <p className="text-slate-600 mt-1">
                    {isEditMode ? 'Update job details' : 'Add a new job to your listings'}
                  </p>
                </div>
              </div>
            </div>
          </div>

          {error && (
            <div className="mb-6 bg-red-50 border border-red-200 rounded-xl p-4">
              <p className="text-red-800">{error}</p>
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-6">
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-2">
                Job Title *
              </label>
              <input
                type="text"
                name="title"
                value={formData.title}
                onChange={handleChange}
                required
                className="w-full px-4 py-3 border border-slate-300 rounded-lg focus:ring-2 
                         focus:ring-blue-500 focus:border-transparent"
                placeholder="e.g., Certified Nursing Assistant (CNA)"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-slate-700 mb-2">
                Job Type
              </label>
              <select
                name="jobType"
                value={formData.jobType}
                onChange={handleChange}
                className="w-full px-4 py-3 border border-slate-300 rounded-lg focus:ring-2 
                         focus:ring-blue-500 focus:border-transparent"
              >
                <option value="">Select job type</option>
                <option value="Full-time">Full-time</option>
                <option value="Part-time">Part-time</option>
                <option value="Contract">Contract</option>
                <option value="Temporary">Temporary</option>
                <option value="Per Diem">Per Diem</option>
              </select>
            </div>

            <div>
              <label className="block text-sm font-medium text-slate-700 mb-2">
                Description
              </label>
              <textarea
                name="description"
                value={formData.description}
                onChange={handleChange}
                rows={6}
                className="w-full px-4 py-3 border border-slate-300 rounded-lg focus:ring-2 
                         focus:ring-blue-500 focus:border-transparent"
                placeholder="Detailed job description..."
              />
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-2">
                  Min Pay Rate
                </label>
                <input
                  type="text"
                  name="payRateMin"
                  value={formData.payRateMin}
                  onChange={handleChange}
                  className="w-full px-4 py-3 border border-slate-300 rounded-lg focus:ring-2 
                           focus:ring-blue-500 focus:border-transparent"
                  placeholder="15.00"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-slate-700 mb-2">
                  Max Pay Rate
                </label>
                <input
                  type="text"
                  name="payRateMax"
                  value={formData.payRateMax}
                  onChange={handleChange}
                  className="w-full px-4 py-3 border border-slate-300 rounded-lg focus:ring-2 
                           focus:ring-blue-500 focus:border-transparent"
                  placeholder="25.00"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-slate-700 mb-2">
                  Pay Period
                </label>
                <select
                  name="payPeriod"
                  value={formData.payPeriod}
                  onChange={handleChange}
                  className="w-full px-4 py-3 border border-slate-300 rounded-lg focus:ring-2 
                           focus:ring-blue-500 focus:border-transparent"
                >
                  <option value="hour">Per Hour</option>
                  <option value="day">Per Day</option>
                  <option value="week">Per Week</option>
                  <option value="month">Per Month</option>
                  <option value="year">Per Year</option>
                </select>
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-slate-700 mb-2">
                Location
              </label>
              <input
                type="text"
                name="location"
                value={formData.location}
                onChange={handleChange}
                className="w-full px-4 py-3 border border-slate-300 rounded-lg focus:ring-2 
                         focus:ring-blue-500 focus:border-transparent"
                placeholder="e.g., New York, NY"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-slate-700 mb-2">
                Benefits
              </label>
              <textarea
                name="benefits"
                value={formData.benefits}
                onChange={handleChange}
                rows={4}
                className="w-full px-4 py-3 border border-slate-300 rounded-lg focus:ring-2 
                         focus:ring-blue-500 focus:border-transparent"
                placeholder="Health insurance, paid time off, etc."
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-slate-700 mb-2">
                Requirements
              </label>
              <textarea
                name="requirements"
                value={formData.requirements}
                onChange={handleChange}
                rows={4}
                className="w-full px-4 py-3 border border-slate-300 rounded-lg focus:ring-2 
                         focus:ring-blue-500 focus:border-transparent"
                placeholder="Required qualifications and experience..."
              />
            </div>

            <ImageUploader
              category="jobs"
              maxImages={5}
              existingImages={images}
              onImagesChange={setImages}
            />

            <div className="border-t border-slate-200 pt-6">
              <JobBoardSelector
                selectedBoardIds={selectedBoardIds}
                onSelectionChange={setSelectedBoardIds}
              />
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-2">
                  Status
                </label>
                <select
                  name="status"
                  value={formData.status}
                  onChange={handleChange}
                  className="w-full px-4 py-3 border border-slate-300 rounded-lg focus:ring-2 
                           focus:ring-blue-500 focus:border-transparent"
                >
                  <option value="draft">Draft</option>
                  <option value="active">Active</option>
                  <option value="paused">Paused</option>
                  <option value="expired">Expired</option>
                </select>
              </div>

              <div>
                <label className="block text-sm font-medium text-slate-700 mb-2">
                  Expires At
                </label>
                <input
                  type="date"
                  name="expiresAt"
                  value={formData.expiresAt}
                  onChange={handleChange}
                  className="w-full px-4 py-3 border border-slate-300 rounded-lg focus:ring-2 
                           focus:ring-blue-500 focus:border-transparent"
                />
              </div>
            </div>

            <div className="flex items-center gap-3 p-4 bg-slate-50 rounded-lg">
              <input
                type="checkbox"
                name="autoRefreshEnabled"
                checked={formData.autoRefreshEnabled}
                onChange={handleChange}
                className="w-5 h-5 text-blue-600 border-slate-300 rounded focus:ring-blue-500"
              />
              <div className="flex-1">
                <label className="text-sm font-medium text-slate-700">
                  Enable Auto-Refresh
                </label>
                <p className="text-xs text-slate-500 mt-1">
                  Automatically refresh this job posting to keep it at the top of listings
                </p>
              </div>
              {formData.autoRefreshEnabled && (
                <div className="w-32">
                  <input
                    type="number"
                    name="refreshFrequencyDays"
                    value={formData.refreshFrequencyDays}
                    onChange={handleChange}
                    min="1"
                    max="90"
                    className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm"
                  />
                  <span className="text-xs text-slate-500 mt-1 block">days</span>
                </div>
              )}
            </div>

            <div className="flex gap-4 pt-6">
              <button
                type="button"
                onClick={() => navigate('/admin/jobs')}
                className="flex-1 px-6 py-3 border border-slate-300 text-slate-700 font-medium 
                         rounded-lg hover:bg-slate-50 transition-colors"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={loading}
                className="flex-1 px-6 py-3 bg-blue-600 text-white font-medium rounded-lg 
                         hover:bg-blue-700 disabled:bg-blue-400 disabled:cursor-not-allowed
                         transition-colors flex items-center justify-center gap-2"
              >
                <Save className="w-5 h-5" />
                {loading ? 'Saving...' : isEditMode ? 'Update Job' : 'Create Job'}
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
}
