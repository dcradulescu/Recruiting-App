import { useState } from 'react';
import { Download, Globe, AlertCircle, CheckCircle2, Loader } from 'lucide-react';

export default function LeadScraper() {
  const [url, setUrl] = useState('');
  const [source, setSource] = useState('job_board');
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<any>(null);
  const [error, setError] = useState<string | null>(null);

  const scrapeSingleUrl = async () => {
    if (!url) {
      setError('Please enter a URL');
      return;
    }

    setLoading(true);
    setError(null);
    setResult(null);

    try {
      const response = await fetch('/api/scrape-leads', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ url, source })
      });

      const data = await response.json();
      
      if (data.success) {
        setResult(data);
      } else {
        setError(data.error || 'Failed to scrape leads');
      }
    } catch (err: any) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const scrapeJobBoards = async () => {
    setLoading(true);
    setError(null);
    setResult(null);

    // Example job board URLs - customize for your area
    const jobBoardUrls = [
      'https://www.indeed.com/jobs?q=caregiver&l=Greenville%2C+SC',
      'https://www.indeed.com/jobs?q=home+health+aide&l=Anderson%2C+SC',
      'https://www.indeed.com/jobs?q=CNA&l=Greenville%2C+SC'
    ];

    try {
      const response = await fetch('/api/scrape-leads/job-boards', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ urls: jobBoardUrls })
      });

      const data = await response.json();
      
      if (data.success) {
        setResult(data);
      } else {
        setError(data.error || 'Failed to scrape job boards');
      }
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
              <Download className="w-8 h-8 text-blue-600" />
            </div>
            <div>
              <h1 className="text-3xl font-bold text-slate-900">Lead Scraper</h1>
              <p className="text-slate-600 mt-1">
                Find potential caregiver applicants from job boards and websites
              </p>
            </div>
          </div>

          <div className="bg-amber-50 border border-amber-200 rounded-xl p-4 mb-8">
            <div className="flex gap-3">
              <AlertCircle className="w-5 h-5 text-amber-600 flex-shrink-0 mt-0.5" />
              <div>
                <h3 className="font-semibold text-amber-900 mb-1">Important Notes</h3>
                <ul className="text-sm text-amber-800 space-y-1">
                  <li>• Web scraping should comply with website terms of service</li>
                  <li>• Scraped leads may need verification before contact</li>
                  <li>• Ensure compliance with email marketing laws (CAN-SPAM, GDPR)</li>
                  <li>• Always provide clear opt-out options in your emails</li>
                </ul>
              </div>
            </div>
          </div>

          {/* Single URL Scraping */}
          <div className="bg-slate-50 rounded-xl p-6 mb-6">
            <h2 className="text-xl font-semibold text-slate-900 mb-4">
              Scrape Single URL
            </h2>
            
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-2">
                  Website URL
                </label>
                <div className="relative">
                  <Globe className="absolute left-3 top-1/2 transform -translate-y-1/2 w-5 h-5 text-slate-400" />
                  <input
                    type="url"
                    value={url}
                    onChange={(e) => setUrl(e.target.value)}
                    placeholder="https://example.com/careers"
                    className="w-full pl-10 pr-4 py-3 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  />
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-slate-700 mb-2">
                  Lead Source Tag
                </label>
                <select
                  value={source}
                  onChange={(e) => setSource(e.target.value)}
                  className="w-full px-4 py-3 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                >
                  <option value="job_board">Job Board</option>
                  <option value="competitor">Competitor Website</option>
                  <option value="directory">Healthcare Directory</option>
                  <option value="social_media">Social Media</option>
                  <option value="other">Other</option>
                </select>
              </div>

              <button
                onClick={scrapeSingleUrl}
                disabled={loading || !url}
                className="w-full px-6 py-3 bg-blue-600 text-white font-medium rounded-lg hover:bg-blue-700 
                         transition-colors disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
              >
                {loading ? (
                  <>
                    <Loader className="w-5 h-5 animate-spin" />
                    Scraping...
                  </>
                ) : (
                  <>
                    <Download className="w-5 h-5" />
                    Scrape This URL
                  </>
                )}
              </button>
            </div>
          </div>

          {/* Job Board Batch Scraping */}
          <div className="bg-slate-50 rounded-xl p-6 mb-6">
            <h2 className="text-xl font-semibold text-slate-900 mb-4">
              Scrape Job Boards (Batch)
            </h2>
            
            <p className="text-slate-600 mb-4">
              Automatically scrape multiple job board URLs for caregiver positions in your area.
              This will search for CNAs, Home Health Aides, and Companions in Greenville and Anderson.
            </p>

            <button
              onClick={scrapeJobBoards}
              disabled={loading}
              className="w-full px-6 py-3 bg-green-600 text-white font-medium rounded-lg hover:bg-green-700 
                       transition-colors disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
            >
              {loading ? (
                <>
                  <Loader className="w-5 h-5 animate-spin" />
                  Scraping Job Boards...
                </>
              ) : (
                <>
                  <Download className="w-5 h-5" />
                  Scrape All Job Boards
                </>
              )}
            </button>
          </div>

          {/* Error Display */}
          {error && (
            <div className="mt-6 bg-red-50 border border-red-200 rounded-xl p-6">
              <div className="flex gap-3">
                <AlertCircle className="w-6 h-6 text-red-600 flex-shrink-0" />
                <div>
                  <h3 className="font-semibold text-red-900 mb-1">Error</h3>
                  <p className="text-red-800">{error}</p>
                </div>
              </div>
            </div>
          )}

          {/* Results Display */}
          {result && (
            <div className="mt-6 bg-green-50 border border-green-200 rounded-xl p-6">
              <div className="flex gap-3 mb-4">
                <CheckCircle2 className="w-6 h-6 text-green-600 flex-shrink-0" />
                <div className="flex-1">
                  <h3 className="font-semibold text-green-900 mb-1">Success!</h3>
                  <p className="text-green-800">{result.message}</p>
                </div>
              </div>

              <div className="mt-4 bg-white rounded-lg p-4">
                <h4 className="font-semibold text-slate-900 mb-3">Results Summary</h4>
                <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
                  {result.results && (
                    <>
                      {result.results.scraped !== undefined && (
                        <div>
                          <div className="text-sm text-slate-600">Leads Found</div>
                          <div className="text-2xl font-bold text-slate-900">{result.results.scraped}</div>
                        </div>
                      )}
                      {result.results.totalScraped !== undefined && (
                        <div>
                          <div className="text-sm text-slate-600">Total Scraped</div>
                          <div className="text-2xl font-bold text-slate-900">{result.results.totalScraped}</div>
                        </div>
                      )}
                      {result.results.created !== undefined && (
                        <div>
                          <div className="text-sm text-slate-600">New Leads</div>
                          <div className="text-2xl font-bold text-green-600">{result.results.created}</div>
                        </div>
                      )}
                      {result.results.totalCreated !== undefined && (
                        <div>
                          <div className="text-sm text-slate-600">Total Created</div>
                          <div className="text-2xl font-bold text-green-600">{result.results.totalCreated}</div>
                        </div>
                      )}
                      {result.results.existing !== undefined && (
                        <div>
                          <div className="text-sm text-slate-600">Already Existed</div>
                          <div className="text-2xl font-bold text-blue-600">{result.results.existing}</div>
                        </div>
                      )}
                      {result.results.totalExisting !== undefined && (
                        <div>
                          <div className="text-sm text-slate-600">Total Existing</div>
                          <div className="text-2xl font-bold text-blue-600">{result.results.totalExisting}</div>
                        </div>
                      )}
                      {result.results.sitesScraped !== undefined && (
                        <div>
                          <div className="text-sm text-slate-600">Sites Scraped</div>
                          <div className="text-2xl font-bold text-indigo-600">{result.results.sitesScraped}</div>
                        </div>
                      )}
                    </>
                  )}
                </div>

                {result.results?.errors && result.results.errors.length > 0 && (
                  <div className="mt-4">
                    <h5 className="font-semibold text-slate-900 mb-2">Errors:</h5>
                    <ul className="text-sm text-red-600 space-y-1">
                      {result.results.errors.map((err: string, i: number) => (
                        <li key={i}>• {err}</li>
                      ))}
                    </ul>
                  </div>
                )}
              </div>

              <div className="mt-4">
                <button
                  onClick={() => window.location.href = '/admin/leads'}
                  className="px-6 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
                >
                  View All Leads
                </button>
              </div>
            </div>
          )}

          <div className="mt-8 bg-blue-50 border border-blue-200 rounded-xl p-6">
            <h3 className="font-semibold text-blue-900 mb-3">How It Works</h3>
            <ol className="space-y-2 text-sm text-blue-800">
              <li className="flex items-start gap-2">
                <span className="font-semibold">1.</span>
                <span>The scraper visits the URL and extracts email addresses and phone numbers</span>
              </li>
              <li className="flex items-start gap-2">
                <span className="font-semibold">2.</span>
                <span>Filters out generic emails (info@, noreply@, etc.)</span>
              </li>
              <li className="flex items-start gap-2">
                <span className="font-semibold">3.</span>
                <span>Creates new lead records in your database</span>
              </li>
              <li className="flex items-start gap-2">
                <span className="font-semibold">4.</span>
                <span>You can then start drip campaigns to nurture these leads</span>
              </li>
            </ol>
          </div>
        </div>
      </div>
    </div>
  );
}
