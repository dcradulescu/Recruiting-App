import { useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowLeft, Download, Filter, Calendar, Users, FileText,
  CheckCircle, Loader2, Database, FileSpreadsheet, Settings
} from 'lucide-react';

type ExportType = 'candidates' | 'applications' | 'caregivers' | 'clients' | 'interviews';

const exportTypes: { id: ExportType; label: string; icon: React.ReactNode; description: string }[] = [
  { id: 'candidates', label: 'Candidates', icon: <Users className="w-5 h-5" />, description: 'Export all candidate profiles and application data' },
  { id: 'applications', label: 'Applications', icon: <FileText className="w-5 h-5" />, description: 'Export submitted employment applications' },
  { id: 'caregivers', label: 'Caregivers', icon: <Users className="w-5 h-5" />, description: 'Export caregiver profiles, certifications, and status' },
  { id: 'clients', label: 'Clients', icon: <Users className="w-5 h-5" />, description: 'Export client profiles and care information' },
  { id: 'interviews', label: 'Interviews', icon: <Calendar className="w-5 h-5" />, description: 'Export interview records and evaluations' },
];

const fieldsByType: Record<ExportType, { id: string; label: string }[]> = {
  candidates: [
    { id: 'id', label: 'ID' },
    { id: 'candidate_id', label: 'Candidate ID' },
    { id: 'first_name', label: 'First Name' },
    { id: 'last_name', label: 'Last Name' },
    { id: 'email', label: 'Email' },
    { id: 'phone_mobile', label: 'Phone' },
    { id: 'city', label: 'City' },
    { id: 'state', label: 'State' },
    { id: 'zip_code', label: 'Zip Code' },
    { id: 'ats_status', label: 'Pipeline Stage' },
    { id: 'source_platform', label: 'Source' },
    { id: 'years_experience', label: 'Experience' },
    { id: 'is_cna', label: 'Is CNA/HHA' },
    { id: 'quality_score', label: 'Quality Score' },
    { id: 'application_date', label: 'Application Date' },
    { id: 'created_at', label: 'Created At' },
  ],
  applications: [
    { id: 'id', label: 'ID' },
    { id: 'first_name', label: 'First Name' },
    { id: 'last_name', label: 'Last Name' },
    { id: 'email', label: 'Email' },
    { id: 'phone', label: 'Phone' },
    { id: 'status', label: 'Status' },
    { id: 'application_mode', label: 'Application Mode' },
    { id: 'referral_source', label: 'Referral Source' },
    { id: 'is_submitted', label: 'Submitted' },
    { id: 'submitted_at', label: 'Submitted At' },
    { id: 'created_at', label: 'Created At' },
  ],
  caregivers: [
    { id: 'id', label: 'ID' },
    { id: 'employee_id', label: 'Employee ID' },
    { id: 'first_name', label: 'First Name' },
    { id: 'last_name', label: 'Last Name' },
    { id: 'email', label: 'Email' },
    { id: 'cell_phone', label: 'Cell Phone' },
    { id: 'status', label: 'Status' },
    { id: 'birth_date', label: 'Birth Date' },
    { id: 'hourly_rate', label: 'Hourly Rate' },
    { id: 'created_at', label: 'Created At' },
  ],
  clients: [
    { id: 'id', label: 'ID' },
    { id: 'first_name', label: 'First Name' },
    { id: 'last_name', label: 'Last Name' },
    { id: 'preferred_name', label: 'Preferred Name' },
    { id: 'email', label: 'Email' },
    { id: 'phone', label: 'Phone' },
    { id: 'status', label: 'Status' },
    { id: 'birth_date', label: 'Birth Date' },
    { id: 'created_at', label: 'Created At' },
  ],
  interviews: [
    { id: 'id', label: 'ID' },
    { id: 'applicant_id', label: 'Applicant ID' },
    { id: 'interview_type', label: 'Type' },
    { id: 'status', label: 'Status' },
    { id: 'scheduled_at', label: 'Scheduled At' },
    { id: 'completed_date', label: 'Completed At' },
    { id: 'outcome', label: 'Outcome' },
    { id: 'recommendation', label: 'Recommendation' },
    { id: 'created_at', label: 'Created At' },
  ],
};

const statusOptions: Record<ExportType, string[]> = {
  candidates: ['All', 'new', 'contacted', 'screening', 'interview', 'offer', 'hired', 'rejected'],
  applications: ['All', 'application', 'screening', 'interview', 'offer', 'hired', 'rejected'],
  caregivers: ['All', 'applicant', 'active', 'inactive', 'terminated'],
  clients: ['All', 'inquiry', 'active', 'on_hold', 'discharged'],
  interviews: ['All', 'scheduled', 'completed', 'cancelled', 'no_show'],
};

export default function AdminDataExport() {
  const [selectedType, setSelectedType] = useState<ExportType>('candidates');
  const [format, setFormat] = useState<'csv' | 'json'>('csv');
  const [dateFrom, setDateFrom] = useState('');
  const [dateTo, setDateTo] = useState('');
  const [status, setStatus] = useState('All');
  const [selectedFields, setSelectedFields] = useState<string[]>(
    fieldsByType.candidates.map(f => f.id)
  );
  const [exporting, setExporting] = useState(false);
  const [exportHistory, setExportHistory] = useState<{ type: string; date: string; records: number }[]>([]);

  const handleTypeChange = (type: ExportType) => {
    setSelectedType(type);
    setSelectedFields(fieldsByType[type].map(f => f.id));
    setStatus('All');
  };

  const toggleField = (fieldId: string) => {
    setSelectedFields(prev => 
      prev.includes(fieldId) 
        ? prev.filter(f => f !== fieldId)
        : [...prev, fieldId]
    );
  };

  const selectAllFields = () => {
    setSelectedFields(fieldsByType[selectedType].map(f => f.id));
  };

  const deselectAllFields = () => {
    setSelectedFields([]);
  };

  const handleExport = async () => {
    if (selectedFields.length === 0) {
      alert('Please select at least one field to export');
      return;
    }

    setExporting(true);

    try {
      // Build query params
      const params = new URLSearchParams();
      params.append('format', format);
      params.append('fields', selectedFields.join(','));
      if (dateFrom) params.append('from_date', dateFrom);
      if (dateTo) params.append('to_date', dateTo);
      if (status !== 'All') params.append('status', status);

      const endpoint = `/api/data-export/${selectedType}?${params.toString()}`;
      const response = await fetch(endpoint);

      if (!response.ok) {
        throw new Error('Export failed');
      }

      const data = await response.json();
      const records = data.data || [];

      // Generate file content
      let fileContent: string;
      let filename: string;
      let mimeType: string;

      if (format === 'csv') {
        // CSV export
        const headers = selectedFields.join(',');
        const rows = records.map((record: Record<string, any>) => 
          selectedFields.map(field => {
            const value = record[field];
            if (value === null || value === undefined) return '';
            if (typeof value === 'string' && (value.includes(',') || value.includes('"') || value.includes('\n'))) {
              return `"${value.replace(/"/g, '""')}"`;
            }
            return value;
          }).join(',')
        );
        fileContent = [headers, ...rows].join('\n');
        filename = `${selectedType}-export-${new Date().toISOString().split('T')[0]}.csv`;
        mimeType = 'text/csv';
      } else {
        // JSON export
        const filteredData = records.map((record: Record<string, any>) => {
          const filtered: Record<string, any> = {};
          selectedFields.forEach(field => {
            filtered[field] = record[field];
          });
          return filtered;
        });
        fileContent = JSON.stringify(filteredData, null, 2);
        filename = `${selectedType}-export-${new Date().toISOString().split('T')[0]}.json`;
        mimeType = 'application/json';
      }

      // Download file
      const blob = new Blob([fileContent], { type: mimeType });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = filename;
      a.click();
      URL.revokeObjectURL(url);

      // Add to history
      setExportHistory(prev => [
        { type: selectedType, date: new Date().toLocaleString(), records: records.length },
        ...prev.slice(0, 9)
      ]);
    } catch (error) {
      console.error('Export error:', error);
      alert('Failed to export data. Please try again.');
    } finally {
      setExporting(false);
    }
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
                  <Download className="w-6 h-6 text-teal-400" />
                  Data Export
                </h1>
                <p className="text-slate-400 text-sm">Export candidate and applicant data with filters</p>
              </div>
            </div>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Left Column - Export Configuration */}
          <div className="lg:col-span-2 space-y-6">
            {/* Data Type Selection */}
            <div className="bg-slate-800/50 rounded-xl border border-slate-700/50 p-6">
              <h2 className="text-lg font-semibold text-white mb-4 flex items-center gap-2">
                <Database className="w-5 h-5 text-teal-400" />
                Select Data Type
              </h2>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                {exportTypes.map((type) => (
                  <button
                    key={type.id}
                    onClick={() => handleTypeChange(type.id)}
                    className={`p-4 rounded-lg border text-left transition-all ${
                      selectedType === type.id
                        ? 'bg-teal-500/20 border-teal-500/50 text-white'
                        : 'bg-slate-700/30 border-slate-600/50 text-slate-300 hover:bg-slate-700/50'
                    }`}
                  >
                    <div className="flex items-center gap-3">
                      <div className={`p-2 rounded-lg ${
                        selectedType === type.id ? 'bg-teal-500/30' : 'bg-slate-600/50'
                      }`}>
                        {type.icon}
                      </div>
                      <div>
                        <p className="font-medium">{type.label}</p>
                        <p className="text-sm text-slate-400">{type.description}</p>
                      </div>
                    </div>
                  </button>
                ))}
              </div>
            </div>

            {/* Filters */}
            <div className="bg-slate-800/50 rounded-xl border border-slate-700/50 p-6">
              <h2 className="text-lg font-semibold text-white mb-4 flex items-center gap-2">
                <Filter className="w-5 h-5 text-teal-400" />
                Filters
              </h2>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div>
                  <label className="block text-sm text-slate-400 mb-1">From Date</label>
                  <div className="relative">
                    <Calendar className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                    <input
                      type="date"
                      value={dateFrom}
                      onChange={(e) => setDateFrom(e.target.value)}
                      className="w-full pl-10 pr-3 py-2 bg-slate-700/50 border border-slate-600/50 rounded-lg text-white focus:outline-none focus:ring-2 focus:ring-teal-500/50"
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
                      onChange={(e) => setDateTo(e.target.value)}
                      className="w-full pl-10 pr-3 py-2 bg-slate-700/50 border border-slate-600/50 rounded-lg text-white focus:outline-none focus:ring-2 focus:ring-teal-500/50"
                    />
                  </div>
                </div>
                <div>
                  <label className="block text-sm text-slate-400 mb-1">Status</label>
                  <select
                    value={status}
                    onChange={(e) => setStatus(e.target.value)}
                    className="w-full px-3 py-2 bg-slate-700/50 border border-slate-600/50 rounded-lg text-white focus:outline-none focus:ring-2 focus:ring-teal-500/50"
                  >
                    {statusOptions[selectedType].map(s => (
                      <option key={s} value={s}>{s === 'All' ? 'All Statuses' : s.charAt(0).toUpperCase() + s.slice(1)}</option>
                    ))}
                  </select>
                </div>
              </div>
            </div>

            {/* Field Selection */}
            <div className="bg-slate-800/50 rounded-xl border border-slate-700/50 p-6">
              <div className="flex items-center justify-between mb-4">
                <h2 className="text-lg font-semibold text-white flex items-center gap-2">
                  <Settings className="w-5 h-5 text-teal-400" />
                  Select Fields ({selectedFields.length} of {fieldsByType[selectedType].length})
                </h2>
                <div className="flex gap-2">
                  <button
                    onClick={selectAllFields}
                    className="text-sm text-teal-400 hover:text-teal-300"
                  >
                    Select All
                  </button>
                  <span className="text-slate-600">|</span>
                  <button
                    onClick={deselectAllFields}
                    className="text-sm text-slate-400 hover:text-slate-300"
                  >
                    Deselect All
                  </button>
                </div>
              </div>
              <div className="grid grid-cols-2 md:grid-cols-4 gap-2">
                {fieldsByType[selectedType].map((field) => (
                  <label
                    key={field.id}
                    className={`flex items-center gap-2 p-2 rounded-lg cursor-pointer transition-colors ${
                      selectedFields.includes(field.id)
                        ? 'bg-teal-500/20 text-white'
                        : 'bg-slate-700/30 text-slate-400 hover:bg-slate-700/50'
                    }`}
                  >
                    <input
                      type="checkbox"
                      checked={selectedFields.includes(field.id)}
                      onChange={() => toggleField(field.id)}
                      className="w-4 h-4 rounded border-slate-600 text-teal-500 focus:ring-teal-500/50"
                    />
                    <span className="text-sm truncate">{field.label}</span>
                  </label>
                ))}
              </div>
            </div>

            {/* Export Format & Action */}
            <div className="bg-slate-800/50 rounded-xl border border-slate-700/50 p-6">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-4">
                  <h2 className="text-lg font-semibold text-white flex items-center gap-2">
                    <FileSpreadsheet className="w-5 h-5 text-teal-400" />
                    Export Format
                  </h2>
                  <div className="flex gap-2">
                    <button
                      onClick={() => setFormat('csv')}
                      className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
                        format === 'csv'
                          ? 'bg-teal-500 text-white'
                          : 'bg-slate-700/50 text-slate-300 hover:bg-slate-600/50'
                      }`}
                    >
                      CSV
                    </button>
                    <button
                      onClick={() => setFormat('json')}
                      className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
                        format === 'json'
                          ? 'bg-teal-500 text-white'
                          : 'bg-slate-700/50 text-slate-300 hover:bg-slate-600/50'
                      }`}
                    >
                      JSON
                    </button>
                  </div>
                </div>
                <button
                  onClick={handleExport}
                  disabled={exporting || selectedFields.length === 0}
                  className="flex items-center gap-2 px-6 py-3 bg-teal-600 text-white rounded-lg hover:bg-teal-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  {exporting ? (
                    <>
                      <Loader2 className="w-5 h-5 animate-spin" />
                      Exporting...
                    </>
                  ) : (
                    <>
                      <Download className="w-5 h-5" />
                      Export Data
                    </>
                  )}
                </button>
              </div>
            </div>
          </div>

          {/* Right Column - Export History */}
          <div className="space-y-6">
            <div className="bg-slate-800/50 rounded-xl border border-slate-700/50 p-6">
              <h2 className="text-lg font-semibold text-white mb-4">Recent Exports</h2>
              {exportHistory.length === 0 ? (
                <p className="text-slate-400 text-sm text-center py-8">
                  No exports yet. Configure and run your first export.
                </p>
              ) : (
                <div className="space-y-3">
                  {exportHistory.map((exp, index) => (
                    <div key={index} className="flex items-center gap-3 p-3 bg-slate-700/30 rounded-lg">
                      <CheckCircle className="w-5 h-5 text-green-400" />
                      <div className="flex-1 min-w-0">
                        <p className="text-white text-sm font-medium capitalize">{exp.type}</p>
                        <p className="text-slate-400 text-xs">{exp.date}</p>
                      </div>
                      <span className="text-slate-300 text-sm">{exp.records} rows</span>
                    </div>
                  ))}
                </div>
              )}
            </div>

            <div className="bg-slate-800/50 rounded-xl border border-slate-700/50 p-6">
              <h2 className="text-lg font-semibold text-white mb-4">Export Tips</h2>
              <ul className="space-y-3 text-sm text-slate-400">
                <li className="flex items-start gap-2">
                  <span className="text-teal-400">•</span>
                  CSV format works best with Excel and Google Sheets
                </li>
                <li className="flex items-start gap-2">
                  <span className="text-teal-400">•</span>
                  JSON format is ideal for data processing and integrations
                </li>
                <li className="flex items-start gap-2">
                  <span className="text-teal-400">•</span>
                  Use date filters to limit export size for large datasets
                </li>
                <li className="flex items-start gap-2">
                  <span className="text-teal-400">•</span>
                  Select only needed fields to reduce file size
                </li>
              </ul>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
