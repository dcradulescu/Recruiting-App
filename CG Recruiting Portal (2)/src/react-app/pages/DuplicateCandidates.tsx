import { useState, useEffect } from 'react';
import { Link } from 'react-router';
import { 
  Users, ArrowLeft, Loader, CheckCircle, 
  UserX, GitMerge, Eye, Mail, Phone, MapPin, Star,
  Calendar, AlertTriangle
} from 'lucide-react';

interface Duplicate {
  id: number;
  primary_candidate_id: number;
  duplicate_candidate_id: number;
  match_type: string;
  match_confidence: number;
  merged_at: string | null;
  merged_by: string | null;
  created_at: string;
  primary: CandidateData;
  duplicate: CandidateData;
}

interface CandidateData {
  id: number;
  candidate_id: string;
  full_name: string;
  first_name: string;
  last_name: string;
  email: string;
  phone_mobile: string;
  city: string;
  state: string;
  source_platform: string;
  years_experience: number;
  is_cna: boolean;
  cpr_certified: boolean;
  bls_certified: boolean;
  created_at: string;
  quality_score?: number;
  ats_status: string;
}

interface MergePreview {
  primary: CandidateData;
  duplicate: CandidateData;
  merged: Record<string, any>;
}

export default function DuplicateCandidates() {
  const [duplicates, setDuplicates] = useState<Duplicate[]>([]);
  const [loading, setLoading] = useState(true);
  const [scanning, setScanning] = useState(false);
  const [scanResult, setScanResult] = useState<any>(null);
  
  const [selectedDuplicate, setSelectedDuplicate] = useState<Duplicate | null>(null);
  const [mergePreview, setMergePreview] = useState<MergePreview | null>(null);
  const [merging, setMerging] = useState(false);

  useEffect(() => {
    loadDuplicates();
  }, []);

  const loadDuplicates = async () => {
    try {
      const response = await fetch('/api/candidate-duplicates?status=pending');
      const data = await response.json();
      setDuplicates(data.duplicates || []);
    } catch (error) {
      console.error('Failed to load duplicates:', error);
    } finally {
      setLoading(false);
    }
  };

  const runScan = async () => {
    setScanning(true);
    setScanResult(null);

    try {
      const response = await fetch('/api/candidate-duplicates/scan', {
        method: 'POST'
      });
      const data = await response.json();
      
      if (data.success) {
        setScanResult(data);
        loadDuplicates();
      } else {
        alert('Scan failed: ' + (data.error || 'Unknown error'));
      }
    } catch (error: any) {
      alert('Scan failed: ' + error.message);
    } finally {
      setScanning(false);
    }
  };

  const viewMergePreview = async (duplicate: Duplicate) => {
    setSelectedDuplicate(duplicate);
    
    try {
      const response = await fetch(
        `/api/candidate-duplicates/${duplicate.id}/preview`
      );
      const data = await response.json();
      setMergePreview(data.preview);
    } catch (error) {
      console.error('Failed to load merge preview:', error);
    }
  };

  const mergeCandidates = async (duplicateId: number, keepPrimary: boolean) => {
    if (!confirm('This will permanently merge these candidates. Continue?')) return;

    setMerging(true);
    try {
      const response = await fetch(`/api/candidate-duplicates/${duplicateId}/merge`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ keep_primary: keepPrimary })
      });

      const data = await response.json();
      
      if (data.success) {
        setSelectedDuplicate(null);
        setMergePreview(null);
        loadDuplicates();
      } else {
        alert('Merge failed: ' + (data.error || 'Unknown error'));
      }
    } catch (error: any) {
      alert('Merge failed: ' + error.message);
    } finally {
      setMerging(false);
    }
  };

  const dismissDuplicate = async (duplicateId: number) => {
    if (!confirm('Mark these as not duplicates?')) return;

    try {
      await fetch(`/api/candidate-duplicates/${duplicateId}/dismiss`, {
        method: 'POST'
      });
      loadDuplicates();
    } catch (error) {
      console.error('Failed to dismiss:', error);
    }
  };

  const getMatchTypeColor = (type: string) => {
    const colors: Record<string, string> = {
      'exact_email': 'bg-red-500/10 text-red-400 border-red-500/20',
      'exact_phone': 'bg-orange-500/10 text-orange-400 border-orange-500/20',
      'exact_name': 'bg-yellow-500/10 text-yellow-400 border-yellow-500/20',
      'similar_name_email': 'bg-blue-500/10 text-blue-400 border-blue-500/20',
      'similar_name_phone': 'bg-purple-500/10 text-purple-400 border-purple-500/20'
    };
    return colors[type] || 'bg-slate-500/10 text-slate-400 border-slate-500/20';
  };

  const getMatchTypeLabel = (type: string) => {
    const labels: Record<string, string> = {
      'exact_email': 'Exact Email Match',
      'exact_phone': 'Exact Phone Match',
      'exact_name': 'Exact Name Match',
      'similar_name_email': 'Similar Name + Email',
      'similar_name_phone': 'Similar Name + Phone'
    };
    return labels[type] || type;
  };

  const getConfidenceColor = (confidence: number) => {
    if (confidence >= 0.9) return 'text-red-400';
    if (confidence >= 0.7) return 'text-orange-400';
    return 'text-yellow-400';
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-950 via-red-950 to-slate-950">
      {/* Header */}
      <header className="bg-white/5 backdrop-blur-xl border-b border-white/10 sticky top-0 z-10">
        <div className="max-w-7xl mx-auto px-6 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-4">
              <Link 
                to="/admin/candidates" 
                className="w-10 h-10 rounded-xl bg-white/5 hover:bg-white/10 flex items-center justify-center transition-colors border border-white/10"
              >
                <ArrowLeft className="w-5 h-5 text-white" />
              </Link>
              <div>
                <h1 className="text-2xl font-bold text-white">Duplicate Candidates</h1>
                <p className="text-sm text-slate-400">Identify and merge duplicate candidate records</p>
              </div>
            </div>
            <button
              onClick={runScan}
              disabled={scanning}
              className="px-6 py-3 bg-gradient-to-r from-red-500 to-orange-600 text-white font-semibold rounded-xl hover:from-red-600 hover:to-orange-700 transition-all flex items-center gap-2 shadow-lg shadow-red-500/25 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {scanning ? (
                <>
                  <Loader className="w-5 h-5 animate-spin" />
                  Scanning...
                </>
              ) : (
                <>
                  <Users className="w-5 h-5" />
                  Scan for Duplicates
                </>
              )}
            </button>
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-6 py-8">
        {/* Scan Result Banner */}
        {scanResult && (
          <div className="bg-green-500/10 backdrop-blur-xl border border-green-500/20 rounded-2xl p-6 mb-6">
            <div className="flex items-center gap-4">
              <CheckCircle className="w-8 h-8 text-green-400 flex-shrink-0" />
              <div className="flex-1">
                <h3 className="font-semibold text-green-400 mb-1">Scan Complete</h3>
                <p className="text-sm text-slate-300">
                  Found {scanResult.duplicatesFound} potential duplicate{scanResult.duplicatesFound !== 1 ? 's' : ''} 
                  {' '}from {scanResult.candidatesScanned} candidate{scanResult.candidatesScanned !== 1 ? 's' : ''}
                </p>
              </div>
              <button
                onClick={() => setScanResult(null)}
                className="text-slate-400 hover:text-white transition-colors"
              >
                ✕
              </button>
            </div>
          </div>
        )}

        {/* Info Card */}
        <div className="bg-amber-500/10 backdrop-blur-xl border border-amber-500/20 rounded-2xl p-6 mb-6">
          <div className="flex gap-4">
            <AlertTriangle className="w-6 h-6 text-amber-400 flex-shrink-0 mt-0.5" />
            <div>
              <h3 className="font-semibold text-amber-400 mb-2">About Duplicate Detection</h3>
              <p className="text-sm text-slate-300 mb-3">
                The system automatically detects potential duplicates based on matching emails, phone numbers, 
                and similar names. Review each match and choose to merge or dismiss as needed.
              </p>
              <ul className="text-sm text-slate-400 space-y-1">
                <li>• Exact email/phone matches are highest confidence</li>
                <li>• Similar names with matching contact info are flagged</li>
                <li>• Merging combines all data, keeping the most complete information</li>
                <li>• You can choose which candidate to keep as the primary record</li>
              </ul>
            </div>
          </div>
        </div>

        {/* Duplicates List */}
        {loading ? (
          <div className="text-center py-12">
            <Loader className="w-8 h-8 text-red-500 animate-spin mx-auto mb-4" />
            <p className="text-slate-400">Loading duplicates...</p>
          </div>
        ) : duplicates.length === 0 ? (
          <div className="text-center py-12 bg-white/5 backdrop-blur-xl border border-white/10 rounded-2xl">
            <CheckCircle className="w-16 h-16 text-green-500 mx-auto mb-4" />
            <p className="text-slate-300 text-lg mb-2">No duplicates found</p>
            <p className="text-slate-500 text-sm mb-6">Your candidate database looks clean!</p>
            <button
              onClick={runScan}
              className="px-6 py-3 bg-red-500 text-white rounded-xl hover:bg-red-600 transition-colors inline-flex items-center gap-2"
            >
              <Users className="w-5 h-5" />
              Run New Scan
            </button>
          </div>
        ) : (
          <div className="space-y-4">
            {duplicates.map((duplicate) => (
              <div
                key={duplicate.id}
                className="bg-white/5 backdrop-blur-xl border border-white/10 rounded-2xl p-6 hover:bg-white/10 transition-all"
              >
                <div className="flex items-start justify-between mb-4">
                  <div className="flex items-center gap-3">
                    <span className={`px-3 py-1 rounded-full text-xs font-medium border ${getMatchTypeColor(duplicate.match_type)}`}>
                      {getMatchTypeLabel(duplicate.match_type)}
                    </span>
                    <span className={`text-sm font-semibold ${getConfidenceColor(duplicate.match_confidence)}`}>
                      {Math.round(duplicate.match_confidence * 100)}% Confidence
                    </span>
                  </div>
                  <div className="flex items-center gap-2">
                    <button
                      onClick={() => viewMergePreview(duplicate)}
                      className="px-4 py-2 bg-blue-500/20 text-blue-400 rounded-lg hover:bg-blue-500/30 transition-colors border border-blue-500/30 flex items-center gap-2"
                    >
                      <Eye className="w-4 h-4" />
                      Review & Merge
                    </button>
                    <button
                      onClick={() => dismissDuplicate(duplicate.id)}
                      className="px-4 py-2 bg-slate-500/20 text-slate-400 rounded-lg hover:bg-slate-500/30 transition-colors border border-slate-500/30 flex items-center gap-2"
                    >
                      <UserX className="w-4 h-4" />
                      Not Duplicate
                    </button>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-6">
                  {/* Primary Candidate */}
                  <div className="bg-white/5 rounded-xl p-4 border border-white/10">
                    <div className="flex items-center gap-2 mb-3">
                      <div className="w-8 h-8 bg-blue-500/20 rounded-lg flex items-center justify-center">
                        <Users className="w-5 h-5 text-blue-400" />
                      </div>
                      <div>
                        <div className="text-xs text-blue-400 font-medium">Primary Record</div>
                        <div className="text-sm text-slate-500">{duplicate.primary.candidate_id}</div>
                      </div>
                    </div>
                    
                    <h4 className="text-lg font-semibold text-white mb-2">
                      {duplicate.primary.full_name || `${duplicate.primary.first_name} ${duplicate.primary.last_name}`}
                    </h4>
                    
                    <div className="space-y-2 text-sm">
                      {duplicate.primary.email && (
                        <div className="flex items-center gap-2 text-slate-300">
                          <Mail className="w-4 h-4 text-slate-500" />
                          {duplicate.primary.email}
                        </div>
                      )}
                      {duplicate.primary.phone_mobile && (
                        <div className="flex items-center gap-2 text-slate-300">
                          <Phone className="w-4 h-4 text-slate-500" />
                          {duplicate.primary.phone_mobile}
                        </div>
                      )}
                      {duplicate.primary.city && (
                        <div className="flex items-center gap-2 text-slate-300">
                          <MapPin className="w-4 h-4 text-slate-500" />
                          {duplicate.primary.city}, {duplicate.primary.state}
                        </div>
                      )}
                      <div className="flex items-center gap-2 text-slate-300">
                        <Calendar className="w-4 h-4 text-slate-500" />
                        Added {new Date(duplicate.primary.created_at).toLocaleDateString()}
                      </div>
                      {duplicate.primary.quality_score !== undefined && (
                        <div className="flex items-center gap-2 text-slate-300">
                          <Star className="w-4 h-4 text-slate-500" />
                          Quality Score: {duplicate.primary.quality_score}
                        </div>
                      )}
                    </div>

                    <div className="mt-3 pt-3 border-t border-white/10 flex flex-wrap gap-2">
                      {duplicate.primary.is_cna && (
                        <span className="px-2 py-1 bg-green-500/10 text-green-400 text-xs rounded-full">CNA</span>
                      )}
                      {duplicate.primary.cpr_certified && (
                        <span className="px-2 py-1 bg-blue-500/10 text-blue-400 text-xs rounded-full">CPR</span>
                      )}
                      {duplicate.primary.source_platform && (
                        <span className="px-2 py-1 bg-purple-500/10 text-purple-400 text-xs rounded-full">
                          {duplicate.primary.source_platform}
                        </span>
                      )}
                    </div>
                  </div>

                  {/* Duplicate Candidate */}
                  <div className="bg-white/5 rounded-xl p-4 border border-white/10">
                    <div className="flex items-center gap-2 mb-3">
                      <div className="w-8 h-8 bg-orange-500/20 rounded-lg flex items-center justify-center">
                        <Users className="w-5 h-5 text-orange-400" />
                      </div>
                      <div>
                        <div className="text-xs text-orange-400 font-medium">Duplicate Record</div>
                        <div className="text-sm text-slate-500">{duplicate.duplicate.candidate_id}</div>
                      </div>
                    </div>
                    
                    <h4 className="text-lg font-semibold text-white mb-2">
                      {duplicate.duplicate.full_name || `${duplicate.duplicate.first_name} ${duplicate.duplicate.last_name}`}
                    </h4>
                    
                    <div className="space-y-2 text-sm">
                      {duplicate.duplicate.email && (
                        <div className="flex items-center gap-2 text-slate-300">
                          <Mail className="w-4 h-4 text-slate-500" />
                          {duplicate.duplicate.email}
                        </div>
                      )}
                      {duplicate.duplicate.phone_mobile && (
                        <div className="flex items-center gap-2 text-slate-300">
                          <Phone className="w-4 h-4 text-slate-500" />
                          {duplicate.duplicate.phone_mobile}
                        </div>
                      )}
                      {duplicate.duplicate.city && (
                        <div className="flex items-center gap-2 text-slate-300">
                          <MapPin className="w-4 h-4 text-slate-500" />
                          {duplicate.duplicate.city}, {duplicate.duplicate.state}
                        </div>
                      )}
                      <div className="flex items-center gap-2 text-slate-300">
                        <Calendar className="w-4 h-4 text-slate-500" />
                        Added {new Date(duplicate.duplicate.created_at).toLocaleDateString()}
                      </div>
                      {duplicate.duplicate.quality_score !== undefined && (
                        <div className="flex items-center gap-2 text-slate-300">
                          <Star className="w-4 h-4 text-slate-500" />
                          Quality Score: {duplicate.duplicate.quality_score}
                        </div>
                      )}
                    </div>

                    <div className="mt-3 pt-3 border-t border-white/10 flex flex-wrap gap-2">
                      {duplicate.duplicate.is_cna && (
                        <span className="px-2 py-1 bg-green-500/10 text-green-400 text-xs rounded-full">CNA</span>
                      )}
                      {duplicate.duplicate.cpr_certified && (
                        <span className="px-2 py-1 bg-blue-500/10 text-blue-400 text-xs rounded-full">CPR</span>
                      )}
                      {duplicate.duplicate.source_platform && (
                        <span className="px-2 py-1 bg-purple-500/10 text-purple-400 text-xs rounded-full">
                          {duplicate.duplicate.source_platform}
                        </span>
                      )}
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </main>

      {/* Merge Preview Modal */}
      {selectedDuplicate && mergePreview && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center p-6 z-50 overflow-y-auto">
          <div className="bg-slate-900 border border-white/10 rounded-2xl p-8 max-w-5xl w-full max-h-[90vh] overflow-y-auto">
            <div className="flex items-start justify-between mb-6">
              <div>
                <h2 className="text-3xl font-bold text-white mb-2">Merge Candidates</h2>
                <p className="text-slate-400">
                  Review the merged data and choose which record to keep as primary
                </p>
              </div>
              <button
                onClick={() => {
                  setSelectedDuplicate(null);
                  setMergePreview(null);
                }}
                className="text-slate-400 hover:text-white transition-colors text-2xl leading-none"
              >
                ✕
              </button>
            </div>

            <div className="grid grid-cols-3 gap-4 mb-6">
              {/* Primary */}
              <div className="bg-blue-500/10 rounded-xl p-4 border border-blue-500/20">
                <h3 className="font-semibold text-blue-400 mb-3 flex items-center gap-2">
                  <Users className="w-4 h-4" />
                  Primary Record
                </h3>
                <div className="text-sm text-slate-300 space-y-1">
                  <div><strong>ID:</strong> {mergePreview.primary.candidate_id}</div>
                  <div><strong>Name:</strong> {mergePreview.primary.full_name}</div>
                  <div><strong>Email:</strong> {mergePreview.primary.email || 'N/A'}</div>
                  <div><strong>Phone:</strong> {mergePreview.primary.phone_mobile || 'N/A'}</div>
                  <div><strong>Created:</strong> {new Date(mergePreview.primary.created_at).toLocaleDateString()}</div>
                </div>
              </div>

              {/* Duplicate */}
              <div className="bg-orange-500/10 rounded-xl p-4 border border-orange-500/20">
                <h3 className="font-semibold text-orange-400 mb-3 flex items-center gap-2">
                  <Users className="w-4 h-4" />
                  Duplicate Record
                </h3>
                <div className="text-sm text-slate-300 space-y-1">
                  <div><strong>ID:</strong> {mergePreview.duplicate.candidate_id}</div>
                  <div><strong>Name:</strong> {mergePreview.duplicate.full_name}</div>
                  <div><strong>Email:</strong> {mergePreview.duplicate.email || 'N/A'}</div>
                  <div><strong>Phone:</strong> {mergePreview.duplicate.phone_mobile || 'N/A'}</div>
                  <div><strong>Created:</strong> {new Date(mergePreview.duplicate.created_at).toLocaleDateString()}</div>
                </div>
              </div>

              {/* Merged Result */}
              <div className="bg-green-500/10 rounded-xl p-4 border border-green-500/20">
                <h3 className="font-semibold text-green-400 mb-3 flex items-center gap-2">
                  <GitMerge className="w-4 h-4" />
                  Merged Result
                </h3>
                <div className="text-sm text-slate-300 space-y-1">
                  <div><strong>Name:</strong> {mergePreview.merged.full_name}</div>
                  <div><strong>Email:</strong> {mergePreview.merged.email || 'N/A'}</div>
                  <div><strong>Phone:</strong> {mergePreview.merged.phone_mobile || 'N/A'}</div>
                  <div><strong>Location:</strong> {mergePreview.merged.city || 'N/A'}</div>
                  <div><strong>Experience:</strong> {mergePreview.merged.years_experience || 0} years</div>
                </div>
              </div>
            </div>

            <div className="bg-white/5 rounded-xl p-4 mb-6">
              <h4 className="font-semibold text-white mb-3">Merge Strategy</h4>
              <p className="text-sm text-slate-300 mb-2">
                The system will combine all data from both records, preferring:
              </p>
              <ul className="text-sm text-slate-400 space-y-1 ml-4">
                <li>• More complete fields (non-null values)</li>
                <li>• Higher quality scores</li>
                <li>• Most recent updates</li>
                <li>• The primary record's ID and timestamps</li>
              </ul>
            </div>

            <div className="flex gap-3 pt-4 border-t border-white/10">
              <button
                onClick={() => mergeCandidates(selectedDuplicate.id, true)}
                disabled={merging}
                className="flex-1 px-6 py-4 bg-gradient-to-r from-blue-500 to-blue-600 text-white font-semibold rounded-xl hover:from-blue-600 hover:to-blue-700 transition-all disabled:opacity-50 disabled:cursor-not-allowed shadow-lg flex items-center justify-center gap-2"
              >
                {merging ? (
                  <Loader className="w-5 h-5 animate-spin" />
                ) : (
                  <>
                    <GitMerge className="w-5 h-5" />
                    Keep Primary Record
                  </>
                )}
              </button>
              <button
                onClick={() => mergeCandidates(selectedDuplicate.id, false)}
                disabled={merging}
                className="flex-1 px-6 py-4 bg-gradient-to-r from-orange-500 to-orange-600 text-white font-semibold rounded-xl hover:from-orange-600 hover:to-orange-700 transition-all disabled:opacity-50 disabled:cursor-not-allowed shadow-lg flex items-center justify-center gap-2"
              >
                {merging ? (
                  <Loader className="w-5 h-5 animate-spin" />
                ) : (
                  <>
                    <GitMerge className="w-5 h-5" />
                    Keep Duplicate Record
                  </>
                )}
              </button>
              <button
                onClick={() => {
                  setSelectedDuplicate(null);
                  setMergePreview(null);
                }}
                disabled={merging}
                className="px-6 py-4 bg-white/5 text-white rounded-xl hover:bg-white/10 transition-colors border border-white/10 disabled:opacity-50"
              >
                Cancel
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
