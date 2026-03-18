import { useState } from 'react';
import { Sparkles, Loader2, Copy, Check, TrendingUp, RefreshCw } from 'lucide-react';

export default function AIJobGenerator() {
  const [jobTitle, setJobTitle] = useState('');
  const [employmentType, setEmploymentType] = useState('');
  const [location, setLocation] = useState('');
  const [payRange, setPayRange] = useState('');
  const [keyRequirements, setKeyRequirements] = useState<string[]>([]);
  const [requirementInput, setRequirementInput] = useState('');
  const [companyInfo, setCompanyInfo] = useState('');
  const [tone, setTone] = useState<'professional' | 'friendly' | 'exciting' | 'compassionate'>('compassionate');
  
  const [generatedDescription, setGeneratedDescription] = useState('');
  const [competitorAnalysis, setCompetitorAnalysis] = useState('');
  const [loading, setLoading] = useState(false);
  const [analyzingCompetitors, setAnalyzingCompetitors] = useState(false);
  const [copied, setCopied] = useState(false);
  const [activeTab, setActiveTab] = useState<'generator' | 'analysis'>('generator');

  const addRequirement = () => {
    if (requirementInput.trim()) {
      setKeyRequirements([...keyRequirements, requirementInput.trim()]);
      setRequirementInput('');
    }
  };

  const removeRequirement = (index: number) => {
    setKeyRequirements(keyRequirements.filter((_, i) => i !== index));
  };

  const generateDescription = async () => {
    if (!jobTitle) return;
    
    setLoading(true);
    try {
      const response = await fetch('/api/ai/generate-job-description', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          jobTitle,
          employmentType,
          location,
          payRange,
          keyRequirements,
          companyInfo,
          tone
        })
      });

      const data = await response.json();
      
      if (data.success) {
        setGeneratedDescription(data.description);
      } else {
        alert('Failed to generate description: ' + (data.error || 'Unknown error'));
      }
    } catch (error) {
      console.error('Error:', error);
      alert('Failed to generate description');
    } finally {
      setLoading(false);
    }
  };

  const analyzeCompetitors = async () => {
    if (!jobTitle) return;
    
    setAnalyzingCompetitors(true);
    try {
      const response = await fetch('/api/ai/analyze-competitors', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          jobTitle,
          location,
          industry: 'Healthcare'
        })
      });

      const data = await response.json();
      
      if (data.success) {
        setCompetitorAnalysis(data.analysis);
        setActiveTab('analysis');
      } else {
        alert('Failed to analyze competitors: ' + (data.error || 'Unknown error'));
      }
    } catch (error) {
      console.error('Error:', error);
      alert('Failed to analyze competitors');
    } finally {
      setAnalyzingCompetitors(false);
    }
  };

  const improveDescription = async () => {
    if (!generatedDescription) return;
    
    setLoading(true);
    try {
      const response = await fetch('/api/ai/improve-description', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          currentDescription: generatedDescription,
          focusAreas: ['clarity', 'appeal', 'benefits']
        })
      });

      const data = await response.json();
      
      if (data.success) {
        setGeneratedDescription(data.description);
      } else {
        alert('Failed to improve description: ' + (data.error || 'Unknown error'));
      }
    } catch (error) {
      console.error('Error:', error);
      alert('Failed to improve description');
    } finally {
      setLoading(false);
    }
  };

  const copyToClipboard = () => {
    navigator.clipboard.writeText(generatedDescription);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-950 via-blue-950 to-slate-950">
      <div className="max-w-7xl mx-auto px-6 py-8">
        {/* Header */}
        <div className="mb-8">
          <div className="flex items-center gap-3 mb-2">
            <Sparkles className="w-8 h-8 text-blue-400" />
            <h1 className="text-4xl font-bold text-white">AI Job Description Generator</h1>
          </div>
          <p className="text-slate-400">Create compelling job postings powered by AI</p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Input Form */}
          <div className="bg-white/5 backdrop-blur-xl border border-white/10 rounded-2xl p-8">
            <h2 className="text-2xl font-bold text-white mb-6">Job Details</h2>
            
            <div className="space-y-6">
              <div>
                <label className="block text-slate-300 font-medium mb-2">Job Title *</label>
                <input
                  type="text"
                  value={jobTitle}
                  onChange={(e) => setJobTitle(e.target.value)}
                  placeholder="e.g., Certified Nursing Assistant"
                  className="w-full px-4 py-3 bg-white/5 border border-white/10 rounded-xl text-white 
                           placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-slate-300 font-medium mb-2">Employment Type</label>
                  <select
                    value={employmentType}
                    onChange={(e) => setEmploymentType(e.target.value)}
                    className="w-full px-4 py-3 bg-white/5 border border-white/10 rounded-xl text-white 
                             focus:outline-none focus:ring-2 focus:ring-blue-500"
                  >
                    <option value="">Select type</option>
                    <option value="Full-Time">Full-Time</option>
                    <option value="Part-Time">Part-Time</option>
                    <option value="Contract">Contract</option>
                    <option value="Per Diem">Per Diem</option>
                  </select>
                </div>

                <div>
                  <label className="block text-slate-300 font-medium mb-2">Tone</label>
                  <select
                    value={tone}
                    onChange={(e) => setTone(e.target.value as any)}
                    className="w-full px-4 py-3 bg-white/5 border border-white/10 rounded-xl text-white 
                             focus:outline-none focus:ring-2 focus:ring-blue-500"
                  >
                    <option value="professional">Professional</option>
                    <option value="friendly">Friendly</option>
                    <option value="exciting">Exciting</option>
                    <option value="compassionate">Compassionate</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-slate-300 font-medium mb-2">Location</label>
                <input
                  type="text"
                  value={location}
                  onChange={(e) => setLocation(e.target.value)}
                  placeholder="e.g., Greenville, SC"
                  className="w-full px-4 py-3 bg-white/5 border border-white/10 rounded-xl text-white 
                           placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>

              <div>
                <label className="block text-slate-300 font-medium mb-2">Pay Range</label>
                <input
                  type="text"
                  value={payRange}
                  onChange={(e) => setPayRange(e.target.value)}
                  placeholder="e.g., $15-18/hour"
                  className="w-full px-4 py-3 bg-white/5 border border-white/10 rounded-xl text-white 
                           placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>

              <div>
                <label className="block text-slate-300 font-medium mb-2">Key Requirements</label>
                <div className="flex gap-2 mb-2">
                  <input
                    type="text"
                    value={requirementInput}
                    onChange={(e) => setRequirementInput(e.target.value)}
                    onKeyPress={(e) => e.key === 'Enter' && addRequirement()}
                    placeholder="Add a requirement..."
                    className="flex-1 px-4 py-3 bg-white/5 border border-white/10 rounded-xl text-white 
                             placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />
                  <button
                    onClick={addRequirement}
                    className="px-6 py-3 bg-blue-500 hover:bg-blue-600 text-white rounded-xl font-medium transition-colors"
                  >
                    Add
                  </button>
                </div>
                <div className="flex flex-wrap gap-2">
                  {keyRequirements.map((req, index) => (
                    <div
                      key={index}
                      className="px-3 py-1 bg-blue-500/20 border border-blue-500/30 rounded-lg text-blue-300 text-sm flex items-center gap-2"
                    >
                      {req}
                      <button
                        onClick={() => removeRequirement(index)}
                        className="text-blue-300 hover:text-white"
                      >
                        ×
                      </button>
                    </div>
                  ))}
                </div>
              </div>

              <div>
                <label className="block text-slate-300 font-medium mb-2">Company Info (Optional)</label>
                <textarea
                  value={companyInfo}
                  onChange={(e) => setCompanyInfo(e.target.value)}
                  placeholder="Brief company background..."
                  rows={3}
                  className="w-full px-4 py-3 bg-white/5 border border-white/10 rounded-xl text-white 
                           placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-blue-500 resize-none"
                />
              </div>

              <div className="flex gap-4">
                <button
                  onClick={generateDescription}
                  disabled={!jobTitle || loading}
                  className="flex-1 px-6 py-4 bg-gradient-to-r from-blue-500 to-purple-500 hover:from-blue-600 hover:to-purple-600 
                           text-white rounded-xl font-semibold transition-all disabled:opacity-50 disabled:cursor-not-allowed
                           flex items-center justify-center gap-2"
                >
                  {loading ? (
                    <>
                      <Loader2 className="w-5 h-5 animate-spin" />
                      Generating...
                    </>
                  ) : (
                    <>
                      <Sparkles className="w-5 h-5" />
                      Generate
                    </>
                  )}
                </button>

                <button
                  onClick={analyzeCompetitors}
                  disabled={!jobTitle || analyzingCompetitors}
                  className="px-6 py-4 bg-white/5 border border-white/10 hover:bg-white/10 
                           text-white rounded-xl font-semibold transition-all disabled:opacity-50 disabled:cursor-not-allowed
                           flex items-center gap-2"
                >
                  {analyzingCompetitors ? (
                    <>
                      <Loader2 className="w-5 h-5 animate-spin" />
                    </>
                  ) : (
                    <>
                      <TrendingUp className="w-5 h-5" />
                      Analyze
                    </>
                  )}
                </button>
              </div>
            </div>
          </div>

          {/* Output */}
          <div className="bg-white/5 backdrop-blur-xl border border-white/10 rounded-2xl p-8">
            {/* Tabs */}
            <div className="flex gap-4 mb-6 border-b border-white/10">
              <button
                onClick={() => setActiveTab('generator')}
                className={`px-4 py-2 font-semibold transition-colors border-b-2 ${
                  activeTab === 'generator'
                    ? 'text-white border-blue-500'
                    : 'text-slate-400 border-transparent hover:text-white'
                }`}
              >
                Generated Description
              </button>
              <button
                onClick={() => setActiveTab('analysis')}
                className={`px-4 py-2 font-semibold transition-colors border-b-2 ${
                  activeTab === 'analysis'
                    ? 'text-white border-blue-500'
                    : 'text-slate-400 border-transparent hover:text-white'
                }`}
              >
                Market Analysis
              </button>
            </div>

            {activeTab === 'generator' ? (
              <>
                {generatedDescription ? (
                  <>
                    <div className="mb-4 flex items-center justify-between">
                      <h2 className="text-2xl font-bold text-white">Your Job Description</h2>
                      <div className="flex gap-2">
                        <button
                          onClick={improveDescription}
                          disabled={loading}
                          className="px-4 py-2 bg-white/5 border border-white/10 hover:bg-white/10 
                                   text-white rounded-lg font-medium transition-all disabled:opacity-50
                                   flex items-center gap-2"
                        >
                          <RefreshCw className="w-4 h-4" />
                          Improve
                        </button>
                        <button
                          onClick={copyToClipboard}
                          className="px-4 py-2 bg-white/5 border border-white/10 hover:bg-white/10 
                                   text-white rounded-lg font-medium transition-all flex items-center gap-2"
                        >
                          {copied ? (
                            <>
                              <Check className="w-4 h-4 text-green-400" />
                              Copied!
                            </>
                          ) : (
                            <>
                              <Copy className="w-4 h-4" />
                              Copy
                            </>
                          )}
                        </button>
                      </div>
                    </div>
                    
                    <div className="bg-white/5 rounded-xl p-6 border border-white/10">
                      <div className="text-slate-200 whitespace-pre-wrap leading-relaxed">
                        {generatedDescription}
                      </div>
                    </div>
                  </>
                ) : (
                  <div className="flex flex-col items-center justify-center h-full min-h-[400px] text-center">
                    <Sparkles className="w-16 h-16 text-slate-600 mb-4" />
                    <h3 className="text-xl font-semibold text-slate-400 mb-2">
                      Generate Your First Job Description
                    </h3>
                    <p className="text-slate-500">
                      Fill in the job details and click Generate to create a compelling job posting
                    </p>
                  </div>
                )}
              </>
            ) : (
              <>
                {competitorAnalysis ? (
                  <>
                    <h2 className="text-2xl font-bold text-white mb-4">Market Analysis</h2>
                    <div className="bg-white/5 rounded-xl p-6 border border-white/10">
                      <div className="text-slate-200 whitespace-pre-wrap leading-relaxed">
                        {competitorAnalysis}
                      </div>
                    </div>
                  </>
                ) : (
                  <div className="flex flex-col items-center justify-center h-full min-h-[400px] text-center">
                    <TrendingUp className="w-16 h-16 text-slate-600 mb-4" />
                    <h3 className="text-xl font-semibold text-slate-400 mb-2">
                      Analyze Market Rates
                    </h3>
                    <p className="text-slate-500">
                      Click the Analyze button to see competitor pay rates and benefits
                    </p>
                  </div>
                )}
              </>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
