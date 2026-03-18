import { useState } from 'react';
import { AlertCircle, CheckCircle2, Database, Trash2 } from 'lucide-react';

export default function DataInitializer() {
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<any>(null);
  const [error, setError] = useState<string | null>(null);

  const initializeData = async () => {
    setLoading(true);
    setError(null);
    setResult(null);

    try {
      const response = await fetch('/api/initialize-data', {
        method: 'POST',
      });

      if (!response.ok) {
        throw new Error('Failed to initialize data');
      }

      const data = await response.json();
      setResult(data);
    } catch (err: any) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const clearData = async () => {
    if (!confirm('Are you sure you want to clear all data? This cannot be undone.')) {
      return;
    }

    setLoading(true);
    setError(null);
    setResult(null);

    try {
      const response = await fetch('/api/initialize-data', {
        method: 'DELETE',
      });

      if (!response.ok) {
        throw new Error('Failed to clear data');
      }

      const data = await response.json();
      setResult(data);
    } catch (err: any) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 to-slate-100 p-8">
      <div className="max-w-4xl mx-auto">
        <div className="bg-white rounded-2xl shadow-xl p-8">
          <div className="flex items-center gap-4 mb-8">
            <div className="p-3 bg-blue-100 rounded-xl">
              <Database className="w-8 h-8 text-blue-600" />
            </div>
            <div>
              <h1 className="text-3xl font-bold text-slate-900">Data Initializer</h1>
              <p className="text-slate-600 mt-1">
                Populate your app with sample data or clear existing data
              </p>
            </div>
          </div>

          <div className="bg-amber-50 border border-amber-200 rounded-xl p-4 mb-8">
            <div className="flex gap-3">
              <AlertCircle className="w-5 h-5 text-amber-600 flex-shrink-0 mt-0.5" />
              <div>
                <h3 className="font-semibold text-amber-900 mb-1">Temporary Storage Notice</h3>
                <p className="text-sm text-amber-800">
                  This app is currently using R2 object storage as a temporary workaround while the 
                  SQLite database is being repaired. Data is stored in JSON files and will be 
                  migrated back to the database once it's fixed.
                </p>
              </div>
            </div>
          </div>

          <div className="space-y-6">
            <div className="bg-slate-50 rounded-xl p-6">
              <h2 className="text-xl font-semibold text-slate-900 mb-4">
                Sample Data
              </h2>
              <p className="text-slate-600 mb-6">
                Initialize the app with comprehensive sample data including employment applications,
                caregivers, clients, and all related records. This will help you explore and test
                all features of the application.
              </p>
              <button
                onClick={initializeData}
                disabled={loading}
                className="px-6 py-3 bg-blue-600 text-white font-medium rounded-lg hover:bg-blue-700 
                         transition-colors disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-2"
              >
                <Database className="w-5 h-5" />
                {loading ? 'Initializing...' : 'Initialize Sample Data'}
              </button>
            </div>

            <div className="bg-slate-50 rounded-xl p-6">
              <h2 className="text-xl font-semibold text-slate-900 mb-4">
                Clear Data
              </h2>
              <p className="text-slate-600 mb-6">
                Remove all data from the temporary storage. This will delete all records including
                applications, caregivers, clients, and related data. This action cannot be undone.
              </p>
              <button
                onClick={clearData}
                disabled={loading}
                className="px-6 py-3 bg-red-600 text-white font-medium rounded-lg hover:bg-red-700 
                         transition-colors disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-2"
              >
                <Trash2 className="w-5 h-5" />
                {loading ? 'Clearing...' : 'Clear All Data'}
              </button>
            </div>
          </div>

          {error && (
            <div className="mt-8 bg-red-50 border border-red-200 rounded-xl p-6">
              <div className="flex gap-3">
                <AlertCircle className="w-6 h-6 text-red-600 flex-shrink-0" />
                <div>
                  <h3 className="font-semibold text-red-900 mb-1">Error</h3>
                  <p className="text-red-800">{error}</p>
                </div>
              </div>
            </div>
          )}

          {result && (
            <div className="mt-8 bg-green-50 border border-green-200 rounded-xl p-6">
              <div className="flex gap-3 mb-4">
                <CheckCircle2 className="w-6 h-6 text-green-600 flex-shrink-0" />
                <div className="flex-1">
                  <h3 className="font-semibold text-green-900 mb-1">Success</h3>
                  <p className="text-green-800">{result.message}</p>
                </div>
              </div>

              {result.summary && (
                <div className="mt-4 bg-white rounded-lg p-4">
                  <h4 className="font-semibold text-slate-900 mb-3">Data Summary</h4>
                  <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
                    {Object.entries(result.summary).map(([key, value]) => (
                      <div key={key} className="text-sm">
                        <div className="text-slate-600 capitalize">
                          {key.replace(/_/g, ' ')}
                        </div>
                        <div className="text-lg font-semibold text-slate-900">
                          {value as number}
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          )}

          <div className="mt-8 bg-blue-50 border border-blue-200 rounded-xl p-6">
            <h3 className="font-semibold text-blue-900 mb-3">What's Included</h3>
            <ul className="space-y-2 text-sm text-blue-800">
              <li className="flex items-start gap-2">
                <span className="text-blue-600 mt-1">•</span>
                <span><strong>Employment Applications:</strong> 2 sample applications with complete information</span>
              </li>
              <li className="flex items-start gap-2">
                <span className="text-blue-600 mt-1">•</span>
                <span><strong>Caregivers:</strong> 3 active caregivers with addresses, emergency contacts, skills, and certifications</span>
              </li>
              <li className="flex items-start gap-2">
                <span className="text-blue-600 mt-1">•</span>
                <span><strong>Clients:</strong> 3 clients with addresses, family contacts, care needs, medical info, and notes</span>
              </li>
              <li className="flex items-start gap-2">
                <span className="text-blue-600 mt-1">•</span>
                <span><strong>Related Data:</strong> Skills, certifications, work history, and other detailed records</span>
              </li>
            </ul>
          </div>
        </div>
      </div>
    </div>
  );
}
