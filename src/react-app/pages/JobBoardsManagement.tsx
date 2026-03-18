import { useState, useEffect } from 'react';
import { Plus, Settings, Trash2, ChevronDown, ChevronUp, Globe, Play, Zap, Calendar, Upload, Users, Save, X } from 'lucide-react';
import ScrapeJobBoardModal from '@/react-app/components/ScrapeJobBoardModal';

interface JobBoard {
  id: number;
  name: string;
  description: string;
  baseUrl: string;
  loginUrl: string;
  searchUrl: string;
  postJobUrl: string;
  profileUrlPattern: string;
  email: string;
  password: string;
  isActive: boolean;
  autoScrapeEnabled: boolean;
  scrapeFrequency: string;
  scrapeTime: string;
  lastScrapedAt: string;
  nextScrapeAt: string;
  maxPagesPerScrape: number;
  autoPostEnabled: boolean;
  postFrequency: string;
  postTime: string;
  lastPostedAt: string;
  nextPostAt: string;
  aiOptimizePosts: boolean;
  createdAt: string;
  updatedAt: string;
}

interface ExpandedSections {
  [boardId: number]: {
    info: boolean;
    posting: boolean;
    scraping: boolean;
  };
}

export default function JobBoardsManagement() {
  const [boards, setBoards] = useState<JobBoard[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [showForm, setShowForm] = useState(false);
  const [editingBoard, setEditingBoard] = useState<JobBoard | null>(null);
  const [expandedSections, setExpandedSections] = useState<ExpandedSections>({});
  const [scrapeModalBoard, setScrapeModalBoard] = useState<{ id: number; name: string; searchUrl: string } | null>(null);

  const [formData, setFormData] = useState({
    name: '',
    description: '',
    baseUrl: '',
    loginUrl: '',
    searchUrl: '',
    postJobUrl: '',
    profileUrlPattern: '',
    email: '',
    password: '',
    isActive: true,
    autoScrapeEnabled: false,
    scrapeFrequency: 'daily',
    scrapeTime: '02:00',
    maxPagesPerScrape: 10,
    autoPostEnabled: false,
    postFrequency: 'manual',
    postTime: '09:00',
    aiOptimizePosts: true,
  });

  useEffect(() => {
    fetchBoards();
  }, []);

  const fetchBoards = async () => {
    try {
      setLoading(true);
      const response = await fetch('/api/job-boards');
      const data = await response.json();
      
      if (data.error) {
        setError(data.error);
      } else {
        const boardsList = data.boards || [];
        setBoards(boardsList);
        
        // Initialize all sections as collapsed
        const initialExpanded: ExpandedSections = {};
        boardsList.forEach((board: JobBoard) => {
          initialExpanded[board.id] = {
            info: false,
            posting: false,
            scraping: false,
          };
        });
        setExpandedSections(initialExpanded);
      }
    } catch (err: any) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const toggleSection = (boardId: number, section: 'info' | 'posting' | 'scraping') => {
    setExpandedSections(prev => ({
      ...prev,
      [boardId]: {
        ...prev[boardId],
        [section]: !prev[boardId]?.[section],
      },
    }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    try {
      const url = editingBoard ? `/api/job-boards/${editingBoard.id}` : '/api/job-boards';
      const method = editingBoard ? 'PUT' : 'POST';

      const response = await fetch(url, {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(formData)
      });

      const data = await response.json();

      if (data.error) {
        alert(data.error);
      } else {
        setShowForm(false);
        setEditingBoard(null);
        resetForm();
        fetchBoards();
      }
    } catch (err: any) {
      alert(err.message);
    }
  };

  const resetForm = () => {
    setFormData({
      name: '',
      description: '',
      baseUrl: '',
      loginUrl: '',
      searchUrl: '',
      postJobUrl: '',
      profileUrlPattern: '',
      email: '',
      password: '',
      isActive: true,
      autoScrapeEnabled: false,
      scrapeFrequency: 'daily',
      scrapeTime: '02:00',
      maxPagesPerScrape: 10,
      autoPostEnabled: false,
      postFrequency: 'manual',
      postTime: '09:00',
      aiOptimizePosts: true,
    });
  };

  const editBoard = (board: JobBoard) => {
    setEditingBoard(board);
    setFormData({
      name: board.name,
      description: board.description || '',
      baseUrl: board.baseUrl,
      loginUrl: board.loginUrl,
      searchUrl: board.searchUrl,
      postJobUrl: board.postJobUrl || '',
      profileUrlPattern: board.profileUrlPattern,
      email: board.email,
      password: board.password || '',
      isActive: board.isActive,
      autoScrapeEnabled: board.autoScrapeEnabled,
      scrapeFrequency: board.scrapeFrequency,
      scrapeTime: board.scrapeTime,
      maxPagesPerScrape: board.maxPagesPerScrape,
      autoPostEnabled: board.autoPostEnabled,
      postFrequency: board.postFrequency,
      postTime: board.postTime,
      aiOptimizePosts: board.aiOptimizePosts,
    });
    setShowForm(true);
  };

  const deleteBoard = async (id: number) => {
    if (!confirm('Are you sure you want to delete this job board? This cannot be undone.')) {
      return;
    }

    try {
      const response = await fetch(`/api/job-boards/${id}`, {
        method: 'DELETE'
      });

      if (response.ok) {
        setBoards(boards.filter(b => b.id !== id));
      } else {
        const data = await response.json();
        alert(data.error || 'Failed to delete job board');
      }
    } catch (err: any) {
      alert(err.message);
    }
  };

  const openScrapeModal = (board: JobBoard) => {
    if (!board.searchUrl) {
      alert('This board has no search URL configured. Please edit the board and add a search URL.');
      return;
    }
    setScrapeModalBoard({
      id: board.id,
      name: board.name,
      searchUrl: board.searchUrl
    });
  };

  const triggerScrapeAll = async () => {
    try {
      const response = await fetch('/api/scraper/trigger-all', {
        method: 'POST'
      });

      const data = await response.json();

      if (data.success) {
        alert(data.message);
        fetchBoards();
      } else {
        alert(data.error || 'Failed to trigger scraping');
      }
    } catch (err: any) {
      alert(err.message);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-50 to-slate-100 flex items-center justify-center">
        <div className="inline-block w-8 h-8 border-4 border-blue-500 border-t-transparent rounded-full animate-spin"></div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 to-slate-100 p-8">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="mb-8">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-4xl font-bold text-slate-900 mb-2">Job Boards</h1>
              <p className="text-slate-600">Manage job board connections for posting and candidate scraping</p>
            </div>
            <div className="flex gap-3">
              <button
                onClick={triggerScrapeAll}
                className="px-6 py-3 bg-green-600 text-white font-medium rounded-lg hover:bg-green-700 
                         transition-colors flex items-center gap-2"
              >
                <Zap className="w-5 h-5" />
                Scrape All Active
              </button>
              <button
                onClick={() => {
                  setShowForm(true);
                  setEditingBoard(null);
                  resetForm();
                }}
                className="px-6 py-3 bg-blue-600 text-white font-medium rounded-lg hover:bg-blue-700 
                         transition-colors flex items-center gap-2"
              >
                <Plus className="w-5 h-5" />
                Add Job Board
              </button>
            </div>
          </div>
        </div>

        {error && (
          <div className="mb-6 bg-red-50 border border-red-200 rounded-xl p-4">
            <p className="text-red-800">{error}</p>
          </div>
        )}

        {/* Form Modal */}
        {showForm && (
          <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center p-6 z-50">
            <div className="bg-white rounded-2xl p-8 max-w-4xl w-full max-h-[90vh] overflow-y-auto shadow-2xl">
              <div className="flex items-center justify-between mb-6">
                <h2 className="text-2xl font-bold text-slate-900">
                  {editingBoard ? 'Edit Job Board' : 'Add New Job Board'}
                </h2>
                <button
                  onClick={() => {
                    setShowForm(false);
                    setEditingBoard(null);
                    resetForm();
                  }}
                  className="text-slate-400 hover:text-slate-900 transition-colors"
                >
                  <X className="w-6 h-6" />
                </button>
              </div>

              <form onSubmit={handleSubmit} className="space-y-6">
                {/* Basic Info */}
                <div className="bg-slate-50 rounded-xl p-6">
                  <h3 className="text-lg font-semibold text-slate-900 mb-4 flex items-center gap-2">
                    <Globe className="w-5 h-5 text-blue-600" />
                    Basic Information
                  </h3>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-sm font-medium text-slate-700 mb-2">
                        Board Name *
                      </label>
                      <input
                        type="text"
                        value={formData.name}
                        onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                        className="w-full px-4 py-3 border border-slate-300 rounded-lg focus:ring-2 
                                 focus:ring-blue-500 focus:border-transparent"
                        required
                        placeholder="e.g., Indeed, ZipRecruiter"
                      />
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-slate-700 mb-2">
                        Base URL *
                      </label>
                      <input
                        type="url"
                        value={formData.baseUrl}
                        onChange={(e) => setFormData({ ...formData, baseUrl: e.target.value })}
                        className="w-full px-4 py-3 border border-slate-300 rounded-lg focus:ring-2 
                                 focus:ring-blue-500 focus:border-transparent"
                        required
                        placeholder="https://example.com"
                      />
                    </div>

                    <div className="md:col-span-2">
                      <label className="block text-sm font-medium text-slate-700 mb-2">
                        Description
                      </label>
                      <textarea
                        value={formData.description}
                        onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                        className="w-full px-4 py-3 border border-slate-300 rounded-lg focus:ring-2 
                                 focus:ring-blue-500 focus:border-transparent"
                        rows={2}
                        placeholder="Brief description of this job board"
                      />
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-slate-700 mb-2">
                        Email/Username *
                      </label>
                      <input
                        type="text"
                        value={formData.email}
                        onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                        className="w-full px-4 py-3 border border-slate-300 rounded-lg focus:ring-2 
                                 focus:ring-blue-500 focus:border-transparent"
                        required
                      />
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-slate-700 mb-2">
                        Password *
                      </label>
                      <input
                        type="password"
                        value={formData.password}
                        onChange={(e) => setFormData({ ...formData, password: e.target.value })}
                        className="w-full px-4 py-3 border border-slate-300 rounded-lg focus:ring-2 
                                 focus:ring-blue-500 focus:border-transparent"
                        required={!editingBoard}
                        placeholder={editingBoard ? "Leave blank to keep current" : ""}
                      />
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-slate-700 mb-2">
                        Login URL *
                      </label>
                      <input
                        type="url"
                        value={formData.loginUrl}
                        onChange={(e) => setFormData({ ...formData, loginUrl: e.target.value })}
                        className="w-full px-4 py-3 border border-slate-300 rounded-lg focus:ring-2 
                                 focus:ring-blue-500 focus:border-transparent"
                        required
                        placeholder="https://example.com/login"
                      />
                    </div>

                    <div>
                      <label className="flex items-center gap-3 cursor-pointer">
                        <input
                          type="checkbox"
                          checked={formData.isActive}
                          onChange={(e) => setFormData({ ...formData, isActive: e.target.checked })}
                          className="w-5 h-5 text-blue-600 border-slate-300 rounded focus:ring-blue-500"
                        />
                        <span className="text-sm font-medium text-slate-700">
                          Active
                        </span>
                      </label>
                    </div>
                  </div>
                </div>

                {/* Job Posting Configuration */}
                <div className="bg-blue-50 rounded-xl p-6">
                  <h3 className="text-lg font-semibold text-slate-900 mb-4 flex items-center gap-2">
                    <Upload className="w-5 h-5 text-blue-600" />
                    Job Posting Configuration
                  </h3>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div className="md:col-span-2">
                      <label className="block text-sm font-medium text-slate-700 mb-2">
                        Post Job URL
                      </label>
                      <input
                        type="url"
                        value={formData.postJobUrl}
                        onChange={(e) => setFormData({ ...formData, postJobUrl: e.target.value })}
                        className="w-full px-4 py-3 border border-slate-300 rounded-lg focus:ring-2 
                                 focus:ring-blue-500 focus:border-transparent"
                        placeholder="https://example.com/post-job"
                      />
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-slate-700 mb-2">
                        Post Frequency
                      </label>
                      <select
                        value={formData.postFrequency}
                        onChange={(e) => setFormData({ ...formData, postFrequency: e.target.value })}
                        className="w-full px-4 py-3 border border-slate-300 rounded-lg focus:ring-2 
                                 focus:ring-blue-500 focus:border-transparent"
                      >
                        <option value="manual">Manual Only</option>
                        <option value="daily">Daily</option>
                        <option value="weekly">Weekly</option>
                      </select>
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-slate-700 mb-2">
                        Post Time (24hr)
                      </label>
                      <input
                        type="time"
                        value={formData.postTime}
                        onChange={(e) => setFormData({ ...formData, postTime: e.target.value })}
                        className="w-full px-4 py-3 border border-slate-300 rounded-lg focus:ring-2 
                                 focus:ring-blue-500 focus:border-transparent"
                      />
                    </div>

                    <div className="md:col-span-2 flex gap-6">
                      <label className="flex items-center gap-3 cursor-pointer">
                        <input
                          type="checkbox"
                          checked={formData.autoPostEnabled}
                          onChange={(e) => setFormData({ ...formData, autoPostEnabled: e.target.checked })}
                          className="w-5 h-5 text-blue-600 border-slate-300 rounded focus:ring-blue-500"
                        />
                        <span className="text-sm font-medium text-slate-700">
                          Enable Auto-Posting
                        </span>
                      </label>

                      <label className="flex items-center gap-3 cursor-pointer">
                        <input
                          type="checkbox"
                          checked={formData.aiOptimizePosts}
                          onChange={(e) => setFormData({ ...formData, aiOptimizePosts: e.target.checked })}
                          className="w-5 h-5 text-blue-600 border-slate-300 rounded focus:ring-blue-500"
                        />
                        <span className="text-sm font-medium text-slate-700">
                          AI Optimize Posts
                        </span>
                      </label>
                    </div>
                  </div>
                </div>

                {/* Candidate Scraping Configuration */}
                <div className="bg-green-50 rounded-xl p-6">
                  <h3 className="text-lg font-semibold text-slate-900 mb-4 flex items-center gap-2">
                    <Users className="w-5 h-5 text-green-600" />
                    Candidate Scraping Configuration
                  </h3>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div className="md:col-span-2">
                      <label className="block text-sm font-medium text-slate-700 mb-2">
                        Search/Browse URL
                      </label>
                      <input
                        type="url"
                        value={formData.searchUrl}
                        onChange={(e) => setFormData({ ...formData, searchUrl: e.target.value })}
                        className="w-full px-4 py-3 border border-slate-300 rounded-lg focus:ring-2 
                                 focus:ring-blue-500 focus:border-transparent"
                        placeholder="https://example.com/search-resumes"
                      />
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-slate-700 mb-2">
                        Profile URL Pattern
                      </label>
                      <input
                        type="text"
                        value={formData.profileUrlPattern}
                        onChange={(e) => setFormData({ ...formData, profileUrlPattern: e.target.value })}
                        className="w-full px-4 py-3 border border-slate-300 rounded-lg focus:ring-2 
                                 focus:ring-blue-500 focus:border-transparent"
                        placeholder="/profile/{id}"
                      />
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-slate-700 mb-2">
                        Max Pages Per Scrape
                      </label>
                      <input
                        type="number"
                        value={formData.maxPagesPerScrape}
                        onChange={(e) => setFormData({ ...formData, maxPagesPerScrape: parseInt(e.target.value) })}
                        className="w-full px-4 py-3 border border-slate-300 rounded-lg focus:ring-2 
                                 focus:ring-blue-500 focus:border-transparent"
                        min="1"
                        max="100"
                      />
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-slate-700 mb-2">
                        Scrape Frequency
                      </label>
                      <select
                        value={formData.scrapeFrequency}
                        onChange={(e) => setFormData({ ...formData, scrapeFrequency: e.target.value })}
                        className="w-full px-4 py-3 border border-slate-300 rounded-lg focus:ring-2 
                                 focus:ring-blue-500 focus:border-transparent"
                      >
                        <option value="manual">Manual Only</option>
                        <option value="hourly">Hourly</option>
                        <option value="daily">Daily</option>
                        <option value="weekly">Weekly</option>
                      </select>
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-slate-700 mb-2">
                        Scrape Time (24hr)
                      </label>
                      <input
                        type="time"
                        value={formData.scrapeTime}
                        onChange={(e) => setFormData({ ...formData, scrapeTime: e.target.value })}
                        className="w-full px-4 py-3 border border-slate-300 rounded-lg focus:ring-2 
                                 focus:ring-blue-500 focus:border-transparent"
                      />
                    </div>

                    <div>
                      <label className="flex items-center gap-3 cursor-pointer">
                        <input
                          type="checkbox"
                          checked={formData.autoScrapeEnabled}
                          onChange={(e) => setFormData({ ...formData, autoScrapeEnabled: e.target.checked })}
                          className="w-5 h-5 text-green-600 border-slate-300 rounded focus:ring-green-500"
                        />
                        <span className="text-sm font-medium text-slate-700">
                          Enable Auto-Scraping
                        </span>
                      </label>
                    </div>
                  </div>
                </div>

                <div className="flex gap-4 pt-4 border-t border-slate-200">
                  <button
                    type="submit"
                    className="flex-1 px-6 py-3 bg-blue-600 text-white font-medium rounded-lg 
                             hover:bg-blue-700 transition-colors flex items-center justify-center gap-2"
                  >
                    <Save className="w-5 h-5" />
                    {editingBoard ? 'Update' : 'Create'} Job Board
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setShowForm(false);
                      setEditingBoard(null);
                      resetForm();
                    }}
                    className="px-6 py-3 border border-slate-300 text-slate-700 font-medium rounded-lg 
                             hover:bg-slate-50 transition-colors"
                  >
                    Cancel
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}

        {/* Boards List */}
        {boards.length === 0 && !showForm ? (
          <div className="bg-white rounded-2xl p-12 text-center shadow-xl">
            <div className="w-20 h-20 bg-blue-100 rounded-2xl flex items-center justify-center mx-auto mb-6">
              <Globe className="w-10 h-10 text-blue-600" />
            </div>
            <h3 className="text-2xl font-semibold text-slate-900 mb-3">No job boards configured</h3>
            <p className="text-slate-600 mb-8 max-w-md mx-auto">
              Add your first job board to start posting jobs and scraping candidates
            </p>
            <button
              onClick={() => {
                setShowForm(true);
                setEditingBoard(null);
                resetForm();
              }}
              className="inline-flex items-center gap-2 px-6 py-3 bg-blue-600 text-white 
                       font-medium rounded-lg hover:bg-blue-700 transition-colors"
            >
              <Plus className="w-5 h-5" />
              Add Job Board
            </button>
          </div>
        ) : (
          <div className="space-y-4">
            {boards.map((board) => (
              <div
                key={board.id}
                className="bg-white rounded-2xl border border-slate-200 shadow-lg overflow-hidden"
              >
                {/* Board Header */}
                <div className="p-6 bg-gradient-to-r from-slate-50 to-white border-b border-slate-200">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-4">
                      <div className="p-3 bg-blue-100 rounded-xl">
                        <Globe className="w-6 h-6 text-blue-600" />
                      </div>
                      <div>
                        <h3 className="text-xl font-bold text-slate-900">{board.name}</h3>
                        {board.description && (
                          <p className="text-sm text-slate-600 mt-1">{board.description}</p>
                        )}
                      </div>
                      {!board.isActive && (
                        <span className="px-3 py-1 bg-slate-200 text-slate-700 text-sm rounded-full font-medium">
                          Inactive
                        </span>
                      )}
                    </div>

                    <div className="flex gap-2">
                      <button
                        onClick={() => editBoard(board)}
                        className="p-2 text-blue-600 hover:bg-blue-50 rounded-lg transition-colors"
                        title="Edit"
                      >
                        <Settings className="w-5 h-5" />
                      </button>
                      <button
                        onClick={() => deleteBoard(board.id)}
                        className="p-2 text-red-600 hover:bg-red-50 rounded-lg transition-colors"
                        title="Delete"
                      >
                        <Trash2 className="w-5 h-5" />
                      </button>
                    </div>
                  </div>
                </div>

                {/* Expandable Sections */}
                <div className="divide-y divide-slate-200">
                  {/* Job Board Info */}
                  <div>
                    <button
                      onClick={() => toggleSection(board.id, 'info')}
                      className="w-full px-6 py-4 flex items-center justify-between hover:bg-slate-50 transition-colors"
                    >
                      <div className="flex items-center gap-3">
                        <Globe className="w-5 h-5 text-slate-600" />
                        <span className="font-semibold text-slate-900">Job Board Info</span>
                      </div>
                      {expandedSections[board.id]?.info ? (
                        <ChevronUp className="w-5 h-5 text-slate-400" />
                      ) : (
                        <ChevronDown className="w-5 h-5 text-slate-400" />
                      )}
                    </button>
                    {expandedSections[board.id]?.info && (
                      <div className="px-6 py-4 bg-slate-50 grid grid-cols-2 gap-4 text-sm">
                        <div>
                          <span className="text-slate-500 font-medium">Base URL:</span>
                          <p className="text-slate-900 mt-1 font-mono text-xs">{board.baseUrl}</p>
                        </div>
                        <div>
                          <span className="text-slate-500 font-medium">Login URL:</span>
                          <p className="text-slate-900 mt-1 font-mono text-xs">{board.loginUrl}</p>
                        </div>
                        <div>
                          <span className="text-slate-500 font-medium">Email:</span>
                          <p className="text-slate-900 mt-1">{board.email}</p>
                        </div>
                        <div>
                          <span className="text-slate-500 font-medium">Status:</span>
                          <p className={`mt-1 font-medium ${board.isActive ? 'text-green-600' : 'text-slate-400'}`}>
                            {board.isActive ? 'Active' : 'Inactive'}
                          </p>
                        </div>
                      </div>
                    )}
                  </div>

                  {/* Job Posting */}
                  <div>
                    <button
                      onClick={() => toggleSection(board.id, 'posting')}
                      className="w-full px-6 py-4 flex items-center justify-between hover:bg-slate-50 transition-colors"
                    >
                      <div className="flex items-center gap-3">
                        <Upload className="w-5 h-5 text-blue-600" />
                        <span className="font-semibold text-slate-900">Job Posting</span>
                        {board.autoPostEnabled && (
                          <span className="flex items-center gap-1 px-2 py-1 bg-blue-100 text-blue-700 text-xs rounded-full">
                            <Calendar className="w-3 h-3" />
                            Auto: {board.postFrequency} at {board.postTime}
                          </span>
                        )}
                      </div>
                      {expandedSections[board.id]?.posting ? (
                        <ChevronUp className="w-5 h-5 text-slate-400" />
                      ) : (
                        <ChevronDown className="w-5 h-5 text-slate-400" />
                      )}
                    </button>
                    {expandedSections[board.id]?.posting && (
                      <div className="px-6 py-4 bg-blue-50 grid grid-cols-2 gap-4 text-sm">
                        <div>
                          <span className="text-slate-700 font-medium">Post Job URL:</span>
                          <p className="text-slate-900 mt-1 font-mono text-xs">
                            {board.postJobUrl || 'Not configured'}
                          </p>
                        </div>
                        <div>
                          <span className="text-slate-700 font-medium">Auto-Posting:</span>
                          <p className={`mt-1 font-medium ${board.autoPostEnabled ? 'text-blue-600' : 'text-slate-400'}`}>
                            {board.autoPostEnabled ? `Enabled (${board.postFrequency})` : 'Disabled'}
                          </p>
                        </div>
                        <div>
                          <span className="text-slate-700 font-medium">AI Optimization:</span>
                          <p className={`mt-1 font-medium ${board.aiOptimizePosts ? 'text-green-600' : 'text-slate-400'}`}>
                            {board.aiOptimizePosts ? 'Enabled' : 'Disabled'}
                          </p>
                        </div>
                        {board.lastPostedAt && (
                          <div>
                            <span className="text-slate-700 font-medium">Last Posted:</span>
                            <p className="text-slate-900 mt-1">
                              {new Date(board.lastPostedAt).toLocaleString()}
                            </p>
                          </div>
                        )}
                      </div>
                    )}
                  </div>

                  {/* Candidate Scraping */}
                  <div>
                    <button
                      onClick={() => toggleSection(board.id, 'scraping')}
                      className="w-full px-6 py-4 flex items-center justify-between hover:bg-slate-50 transition-colors"
                    >
                      <div className="flex items-center gap-3">
                        <Users className="w-5 h-5 text-green-600" />
                        <span className="font-semibold text-slate-900">Candidate Scraping</span>
                        {board.autoScrapeEnabled && (
                          <span className="flex items-center gap-1 px-2 py-1 bg-green-100 text-green-700 text-xs rounded-full">
                            <Calendar className="w-3 h-3" />
                            Auto: {board.scrapeFrequency} at {board.scrapeTime}
                          </span>
                        )}
                      </div>
                      <div className="flex items-center gap-2">
                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                            openScrapeModal(board);
                          }}
                          disabled={!board.isActive}
                          className={`p-2 rounded-lg transition-all ${
                            board.isActive
                              ? 'text-green-600 hover:bg-green-50'
                              : 'text-slate-400 cursor-not-allowed'
                          }`}
                          title={board.isActive ? "Scrape now" : "Board inactive"}
                        >
                          <Play className="w-5 h-5" />
                        </button>
                        {expandedSections[board.id]?.scraping ? (
                          <ChevronUp className="w-5 h-5 text-slate-400" />
                        ) : (
                          <ChevronDown className="w-5 h-5 text-slate-400" />
                        )}
                      </div>
                    </button>
                    {expandedSections[board.id]?.scraping && (
                      <div className="px-6 py-4 bg-green-50 grid grid-cols-2 gap-4 text-sm">
                        <div>
                          <span className="text-slate-700 font-medium">Search URL:</span>
                          <p className="text-slate-900 mt-1 font-mono text-xs">
                            {board.searchUrl || 'Not configured'}
                          </p>
                        </div>
                        <div>
                          <span className="text-slate-700 font-medium">Max Pages:</span>
                          <p className="text-slate-900 mt-1 font-medium">{board.maxPagesPerScrape}</p>
                        </div>
                        <div>
                          <span className="text-slate-700 font-medium">Auto-Scraping:</span>
                          <p className={`mt-1 font-medium ${board.autoScrapeEnabled ? 'text-green-600' : 'text-slate-400'}`}>
                            {board.autoScrapeEnabled ? `Enabled (${board.scrapeFrequency})` : 'Disabled'}
                          </p>
                        </div>
                        {board.lastScrapedAt && (
                          <div>
                            <span className="text-slate-700 font-medium">Last Scraped:</span>
                            <p className="text-slate-900 mt-1">
                              {new Date(board.lastScrapedAt).toLocaleString()}
                            </p>
                          </div>
                        )}
                      </div>
                    )}
                  </div>
                </div>
              </div>
            ))}

            {/* Add Button at Bottom */}
            <button
              onClick={() => {
                setShowForm(true);
                setEditingBoard(null);
                resetForm();
              }}
              className="w-full px-6 py-4 border-2 border-dashed border-slate-300 rounded-2xl 
                       hover:border-blue-400 hover:bg-blue-50 transition-all flex items-center 
                       justify-center gap-2 text-slate-600 hover:text-blue-600 font-medium"
            >
              <Plus className="w-5 h-5" />
              Add Another Job Board
            </button>
          </div>
        )}

        {/* Scrape Job Board Modal */}
        {scrapeModalBoard && (
          <ScrapeJobBoardModal
            boardId={scrapeModalBoard.id}
            boardName={scrapeModalBoard.name}
            searchUrl={scrapeModalBoard.searchUrl}
            onClose={() => setScrapeModalBoard(null)}
            onSuccess={fetchBoards}
          />
        )}
      </div>
    </div>
  );
}
