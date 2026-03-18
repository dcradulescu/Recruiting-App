import { useState, useEffect } from "react";
import { Link } from "react-router";
import {
  ArrowLeft, Shield, Plus, Trash2, ExternalLink, Save,
  Globe, AlertTriangle, CheckCircle, Settings, Info,
  Search, ToggleLeft, ToggleRight, GripVertical
} from "lucide-react";
import Tooltip from "@/react-app/components/Tooltip";

interface BackgroundCheckSite {
  id: string;
  name: string;
  url: string;
  category: "criminal" | "sex_offender" | "professional" | "social_media" | "identity" | "employment" | "education" | "other";
  description: string;
  isActive: boolean;
  isRequired: boolean;
  checkMethod: "manual" | "automated" | "api";
  apiEndpoint?: string;
  apiKey?: string;
  costPerCheck?: number;
  averageTime?: string;
  notes?: string;
}

const DEFAULT_SITES: BackgroundCheckSite[] = [
  {
    id: "1",
    name: "National Sex Offender Registry",
    url: "https://www.nsopw.gov",
    category: "sex_offender",
    description: "Federal database of registered sex offenders across all states",
    isActive: true,
    isRequired: true,
    checkMethod: "manual",
    averageTime: "5-10 min",
    notes: "Required for all caregiving positions. Search by name and address."
  },
  {
    id: "2",
    name: "SC Sex Offender Registry",
    url: "https://scsor.sled.sc.gov",
    category: "sex_offender",
    description: "South Carolina State Law Enforcement Division sex offender registry",
    isActive: true,
    isRequired: true,
    checkMethod: "manual",
    averageTime: "2-5 min",
    notes: "Local verification for SC-based candidates"
  },
  {
    id: "3",
    name: "SC SLED Criminal Records",
    url: "https://sled.sc.gov/criminal-records",
    category: "criminal",
    description: "South Carolina criminal background check through SLED",
    isActive: true,
    isRequired: true,
    checkMethod: "manual",
    costPerCheck: 25,
    averageTime: "3-5 business days",
    notes: "Official fingerprint-based background check required for healthcare workers"
  },
  {
    id: "4",
    name: "SC Nurse Aide Registry",
    url: "https://www.llronline.com/POL/Nursing/index.asp",
    category: "professional",
    description: "Verify CNA certifications and check for abuse/neglect findings",
    isActive: true,
    isRequired: true,
    checkMethod: "manual",
    averageTime: "5-10 min",
    notes: "Verify certification status and check for any disciplinary actions"
  },
  {
    id: "5",
    name: "SC Healthcare Worker Registry",
    url: "https://www.scdhec.gov/health-regulation/healthcare-facility-licensing",
    category: "professional",
    description: "DHEC healthcare worker verification and licensing",
    isActive: true,
    isRequired: false,
    checkMethod: "manual",
    averageTime: "10-15 min"
  },
  {
    id: "6",
    name: "OIG Exclusion List",
    url: "https://exclusions.oig.hhs.gov",
    category: "professional",
    description: "Office of Inspector General list of excluded healthcare providers",
    isActive: true,
    isRequired: true,
    checkMethod: "manual",
    averageTime: "2-3 min",
    notes: "Federal requirement - cannot employ anyone on this list"
  },
  {
    id: "7",
    name: "SAM.gov Exclusions",
    url: "https://sam.gov/content/exclusions",
    category: "professional",
    description: "System for Award Management - federal debarment database",
    isActive: true,
    isRequired: false,
    checkMethod: "manual",
    averageTime: "3-5 min"
  },
  {
    id: "8",
    name: "SC Judicial Records",
    url: "https://www.sccourts.org/caseSearch",
    category: "criminal",
    description: "South Carolina court case search for civil and criminal records",
    isActive: true,
    isRequired: false,
    checkMethod: "manual",
    averageTime: "10-15 min",
    notes: "Search all counties where candidate has lived"
  },
  {
    id: "9",
    name: "National Criminal Database",
    url: "https://www.publicrecords.com",
    category: "criminal",
    description: "Multi-state criminal records aggregator",
    isActive: false,
    isRequired: false,
    checkMethod: "manual",
    costPerCheck: 15,
    averageTime: "Instant"
  },
  {
    id: "10",
    name: "E-Verify",
    url: "https://www.e-verify.gov",
    category: "identity",
    description: "Employment eligibility verification (I-9)",
    isActive: true,
    isRequired: true,
    checkMethod: "manual",
    averageTime: "5 min",
    notes: "Required for all new hires within 3 business days of start"
  },
  {
    id: "11",
    name: "DMV Records",
    url: "https://www.scdmvonline.com",
    category: "other",
    description: "Driving record verification for transportation-related duties",
    isActive: true,
    isRequired: false,
    checkMethod: "manual",
    costPerCheck: 8,
    averageTime: "1-2 business days",
    notes: "Required only for positions involving client transportation"
  },
  {
    id: "12",
    name: "LinkedIn Profile",
    url: "https://www.linkedin.com",
    category: "social_media",
    description: "Verify employment history and professional background",
    isActive: false,
    isRequired: false,
    checkMethod: "manual",
    averageTime: "5-10 min"
  },
];

const CATEGORY_LABELS: Record<string, { label: string; color: string; description: string }> = {
  sex_offender: { 
    label: "Sex Offender Registry", 
    color: "bg-red-100 text-red-700",
    description: "Federal and state sex offender registries - CRITICAL for caregiver screening"
  },
  criminal: { 
    label: "Criminal Records", 
    color: "bg-orange-100 text-orange-700",
    description: "Criminal background databases at federal, state, and county levels"
  },
  professional: { 
    label: "Professional Licenses", 
    color: "bg-blue-100 text-blue-700",
    description: "Healthcare certifications, exclusion lists, and license verification"
  },
  social_media: { 
    label: "Social Media", 
    color: "bg-purple-100 text-purple-700",
    description: "Optional verification of candidate's online presence"
  },
  identity: { 
    label: "Identity Verification", 
    color: "bg-green-100 text-green-700",
    description: "Employment eligibility and identity confirmation"
  },
  employment: { 
    label: "Employment History", 
    color: "bg-cyan-100 text-cyan-700",
    description: "Previous employer verification services"
  },
  education: { 
    label: "Education Verification", 
    color: "bg-indigo-100 text-indigo-700",
    description: "Degree and certification verification"
  },
  other: { 
    label: "Other Checks", 
    color: "bg-slate-100 text-slate-700",
    description: "Additional screening requirements"
  },
};

export default function BackgroundCheckSettings() {
  const [sites, setSites] = useState<BackgroundCheckSite[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [filterCategory, setFilterCategory] = useState<string>("all");
  const [showAddModal, setShowAddModal] = useState(false);
  const [editingSite, setEditingSite] = useState<BackgroundCheckSite | null>(null);
  const [hasChanges, setHasChanges] = useState(false);

  useEffect(() => {
    loadSettings();
  }, []);

  const loadSettings = async () => {
    try {
      const response = await fetch("/api/admin/background-check-settings");
      if (response.ok) {
        const data = await response.json();
        setSites(data.sites?.length > 0 ? data.sites : DEFAULT_SITES);
      } else {
        setSites(DEFAULT_SITES);
      }
    } catch (error) {
      console.error("Error loading settings:", error);
      setSites(DEFAULT_SITES);
    } finally {
      setLoading(false);
    }
  };

  const saveSettings = async () => {
    setSaving(true);
    try {
      await fetch("/api/admin/background-check-settings", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ sites }),
      });
      setHasChanges(false);
    } catch (error) {
      console.error("Error saving settings:", error);
    } finally {
      setSaving(false);
    }
  };

  const toggleSiteActive = (siteId: string) => {
    setSites(prev => prev.map(site => 
      site.id === siteId ? { ...site, isActive: !site.isActive } : site
    ));
    setHasChanges(true);
  };

  const toggleSiteRequired = (siteId: string) => {
    setSites(prev => prev.map(site => 
      site.id === siteId ? { ...site, isRequired: !site.isRequired } : site
    ));
    setHasChanges(true);
  };

  const deleteSite = (siteId: string) => {
    if (confirm("Are you sure you want to remove this background check site?")) {
      setSites(prev => prev.filter(site => site.id !== siteId));
      setHasChanges(true);
    }
  };

  const addOrUpdateSite = (siteData: Partial<BackgroundCheckSite>) => {
    if (editingSite) {
      setSites(prev => prev.map(site => 
        site.id === editingSite.id ? { ...site, ...siteData } : site
      ));
    } else {
      const newSite: BackgroundCheckSite = {
        id: Date.now().toString(),
        name: siteData.name || "",
        url: siteData.url || "",
        category: siteData.category || "other",
        description: siteData.description || "",
        isActive: true,
        isRequired: false,
        checkMethod: siteData.checkMethod || "manual",
        ...siteData,
      };
      setSites(prev => [...prev, newSite]);
    }
    setHasChanges(true);
    setShowAddModal(false);
    setEditingSite(null);
  };

  const filteredSites = sites.filter(site => {
    const matchesSearch = site.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      site.description.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesCategory = filterCategory === "all" || site.category === filterCategory;
    return matchesSearch && matchesCategory;
  });

  const groupedSites = filteredSites.reduce((acc, site) => {
    if (!acc[site.category]) acc[site.category] = [];
    acc[site.category].push(site);
    return acc;
  }, {} as Record<string, BackgroundCheckSite[]>);

  const activeSitesCount = sites.filter(s => s.isActive).length;
  const requiredSitesCount = sites.filter(s => s.isRequired).length;
  const totalEstimatedTime = sites.filter(s => s.isActive).reduce((acc, site) => {
    const match = site.averageTime?.match(/(\d+)/);
    return acc + (match ? parseInt(match[1]) : 0);
  }, 0);

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50 to-indigo-50 flex items-center justify-center">
        <div className="text-center">
          <div className="w-16 h-16 border-4 border-blue-600 border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
          <p className="text-slate-600 font-medium">Loading background check settings...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50 to-indigo-50">
      {/* Header */}
      <header className="bg-white/80 backdrop-blur-lg border-b border-slate-200 sticky top-0 z-10">
        <div className="max-w-7xl mx-auto px-6 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-4">
              <Link
                to="/portal/admin"
                className="w-10 h-10 rounded-xl bg-slate-100 hover:bg-slate-200 flex items-center justify-center transition-colors"
              >
                <ArrowLeft className="w-5 h-5 text-slate-700" />
              </Link>
              <div>
                <h1 className="text-2xl font-bold text-slate-900">Background Check Settings</h1>
                <p className="text-sm text-slate-600">Configure websites and databases to check during screening</p>
              </div>
            </div>
            <div className="flex items-center gap-3">
              {hasChanges && (
                <span className="text-sm text-orange-600 font-medium">Unsaved changes</span>
              )}
              <button
                onClick={saveSettings}
                disabled={saving || !hasChanges}
                className={`flex items-center gap-2 px-4 py-2 rounded-xl font-semibold transition-all ${
                  hasChanges 
                    ? "bg-gradient-to-r from-blue-600 to-indigo-600 text-white hover:shadow-lg"
                    : "bg-slate-200 text-slate-500 cursor-not-allowed"
                }`}
              >
                {saving ? (
                  <>
                    <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                    Saving...
                  </>
                ) : (
                  <>
                    <Save className="w-4 h-4" />
                    Save Settings
                  </>
                )}
              </button>
            </div>
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-6 py-8">
        {/* Info Banner */}
        <div className="bg-blue-50 border border-blue-200 rounded-xl p-4 mb-6 flex items-start gap-3">
          <Info className="w-5 h-5 text-blue-600 flex-shrink-0 mt-0.5" />
          <div>
            <p className="text-blue-900 font-semibold">Background Check Configuration</p>
            <p className="text-sm text-blue-700 mt-1">
              Configure which websites and databases should be checked during candidate screening. 
              Enable or disable sites, mark them as required, and add custom check sources. 
              Recruiters will see this checklist when processing background checks.
            </p>
          </div>
        </div>

        {/* Stats Summary */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-6">
          <div className="bg-white rounded-xl p-4 border border-slate-200">
            <div className="flex items-center gap-3">
              <div className="p-2 bg-blue-100 rounded-lg">
                <Globe className="w-5 h-5 text-blue-600" />
              </div>
              <div>
                <p className="text-2xl font-bold text-slate-900">{sites.length}</p>
                <p className="text-sm text-slate-600">Total Sites</p>
              </div>
            </div>
          </div>
          <div className="bg-white rounded-xl p-4 border border-slate-200">
            <div className="flex items-center gap-3">
              <div className="p-2 bg-green-100 rounded-lg">
                <CheckCircle className="w-5 h-5 text-green-600" />
              </div>
              <div>
                <p className="text-2xl font-bold text-slate-900">{activeSitesCount}</p>
                <p className="text-sm text-slate-600">Active Checks</p>
              </div>
            </div>
          </div>
          <div className="bg-white rounded-xl p-4 border border-slate-200">
            <div className="flex items-center gap-3">
              <div className="p-2 bg-red-100 rounded-lg">
                <AlertTriangle className="w-5 h-5 text-red-600" />
              </div>
              <div>
                <p className="text-2xl font-bold text-slate-900">{requiredSitesCount}</p>
                <p className="text-sm text-slate-600">Required</p>
              </div>
            </div>
          </div>
          <div className="bg-white rounded-xl p-4 border border-slate-200">
            <div className="flex items-center gap-3">
              <div className="p-2 bg-purple-100 rounded-lg">
                <Settings className="w-5 h-5 text-purple-600" />
              </div>
              <div>
                <p className="text-2xl font-bold text-slate-900">~{totalEstimatedTime}min</p>
                <p className="text-sm text-slate-600">Est. Time</p>
              </div>
            </div>
          </div>
        </div>

        {/* Filters and Actions */}
        <div className="bg-white rounded-xl p-4 border border-slate-200 mb-6">
          <div className="flex flex-wrap items-center gap-4">
            <div className="flex-1 min-w-64">
              <div className="relative">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-400" />
                <input
                  type="text"
                  placeholder="Search sites..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="w-full pl-10 pr-4 py-2 border border-slate-200 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                />
              </div>
            </div>
            <select
              value={filterCategory}
              onChange={(e) => setFilterCategory(e.target.value)}
              className="px-4 py-2 border border-slate-200 rounded-xl focus:ring-2 focus:ring-blue-500"
            >
              <option value="all">All Categories</option>
              {Object.entries(CATEGORY_LABELS).map(([key, { label }]) => (
                <option key={key} value={key}>{label}</option>
              ))}
            </select>
            <button
              onClick={() => {
                setEditingSite(null);
                setShowAddModal(true);
              }}
              className="flex items-center gap-2 px-4 py-2 bg-gradient-to-r from-blue-600 to-indigo-600 text-white rounded-xl font-semibold hover:shadow-lg transition-all"
            >
              <Plus className="w-4 h-4" />
              Add Site
            </button>
          </div>
        </div>

        {/* Sites by Category */}
        {Object.entries(CATEGORY_LABELS).map(([category, { label, color, description }]) => {
          const categorySites = groupedSites[category];
          if (!categorySites || categorySites.length === 0) return null;

          return (
            <div key={category} className="mb-8">
              <div className="flex items-center gap-3 mb-4">
                <span className={`px-3 py-1 rounded-full text-sm font-semibold ${color}`}>
                  {label}
                </span>
                <Tooltip
                  title={label}
                  content={description}
                />
              </div>
              <div className="space-y-3">
                {categorySites.map((site) => (
                  <div
                    key={site.id}
                    className={`bg-white rounded-xl border transition-all ${
                      site.isActive ? "border-slate-200 hover:shadow-md" : "border-slate-100 opacity-60"
                    }`}
                  >
                    <div className="p-4">
                      <div className="flex items-start justify-between">
                        <div className="flex items-start gap-3 flex-1">
                          <div className="p-2 bg-slate-100 rounded-lg mt-1 cursor-grab">
                            <GripVertical className="w-4 h-4 text-slate-400" />
                          </div>
                          <div className="flex-1">
                            <div className="flex items-center gap-2">
                              <h3 className="font-bold text-slate-900">{site.name}</h3>
                              {site.isRequired && (
                                <span className="px-2 py-0.5 bg-red-100 text-red-700 text-xs font-semibold rounded-full">
                                  Required
                                </span>
                              )}
                              {site.costPerCheck && (
                                <span className="px-2 py-0.5 bg-green-100 text-green-700 text-xs font-semibold rounded-full">
                                  ${site.costPerCheck}/check
                                </span>
                              )}
                            </div>
                            <p className="text-sm text-slate-600 mt-1">{site.description}</p>
                            <div className="flex flex-wrap items-center gap-4 mt-2 text-xs text-slate-500">
                              <a
                                href={site.url}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="flex items-center gap-1 text-blue-600 hover:underline"
                              >
                                <ExternalLink className="w-3 h-3" />
                                {site.url}
                              </a>
                              {site.averageTime && (
                                <span>⏱️ {site.averageTime}</span>
                              )}
                              <span className="capitalize">📋 {site.checkMethod} check</span>
                            </div>
                            {site.notes && (
                              <p className="text-xs text-slate-500 mt-2 italic bg-slate-50 p-2 rounded-lg">
                                💡 {site.notes}
                              </p>
                            )}
                          </div>
                        </div>
                        <div className="flex items-center gap-2">
                          <button
                            onClick={() => toggleSiteRequired(site.id)}
                            className="p-2 text-slate-400 hover:text-red-600 hover:bg-red-50 rounded-lg transition-colors"
                            title={site.isRequired ? "Mark as optional" : "Mark as required"}
                          >
                            <AlertTriangle className={`w-4 h-4 ${site.isRequired ? "text-red-600" : ""}`} />
                          </button>
                          <button
                            onClick={() => toggleSiteActive(site.id)}
                            className="p-2 text-slate-400 hover:text-blue-600 hover:bg-blue-50 rounded-lg transition-colors"
                            title={site.isActive ? "Disable" : "Enable"}
                          >
                            {site.isActive ? (
                              <ToggleRight className="w-5 h-5 text-green-600" />
                            ) : (
                              <ToggleLeft className="w-5 h-5" />
                            )}
                          </button>
                          <button
                            onClick={() => {
                              setEditingSite(site);
                              setShowAddModal(true);
                            }}
                            className="p-2 text-slate-400 hover:text-blue-600 hover:bg-blue-50 rounded-lg transition-colors"
                          >
                            <Settings className="w-4 h-4" />
                          </button>
                          <button
                            onClick={() => deleteSite(site.id)}
                            className="p-2 text-slate-400 hover:text-red-600 hover:bg-red-50 rounded-lg transition-colors"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          );
        })}

        {filteredSites.length === 0 && (
          <div className="bg-white rounded-xl p-12 text-center border border-slate-200">
            <Shield className="w-16 h-16 text-slate-300 mx-auto mb-4" />
            <h2 className="text-xl font-bold text-slate-900 mb-2">No sites found</h2>
            <p className="text-slate-600">Try adjusting your search or add a new site.</p>
          </div>
        )}
      </main>

      {/* Add/Edit Modal */}
      {showAddModal && (
        <SiteFormModal
          site={editingSite}
          onClose={() => {
            setShowAddModal(false);
            setEditingSite(null);
          }}
          onSave={addOrUpdateSite}
        />
      )}
    </div>
  );
}

function SiteFormModal({
  site,
  onClose,
  onSave,
}: {
  site: BackgroundCheckSite | null;
  onClose: () => void;
  onSave: (data: Partial<BackgroundCheckSite>) => void;
}) {
  const [formData, setFormData] = useState<Partial<BackgroundCheckSite>>(
    site || {
      name: "",
      url: "",
      category: "other",
      description: "",
      checkMethod: "manual",
      averageTime: "",
      costPerCheck: undefined,
      notes: "",
    }
  );

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-2xl w-full max-w-2xl max-h-[90vh] overflow-y-auto">
        <div className="p-6 border-b border-slate-200">
          <h2 className="text-xl font-bold text-slate-900">
            {site ? "Edit Background Check Site" : "Add Background Check Site"}
          </h2>
        </div>
        <div className="p-6 space-y-4">
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">Site Name *</label>
            <input
              type="text"
              value={formData.name || ""}
              onChange={(e) => setFormData({ ...formData, name: e.target.value })}
              placeholder="e.g., National Sex Offender Registry"
              className="w-full px-4 py-2 border border-slate-200 rounded-xl focus:ring-2 focus:ring-blue-500"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">URL *</label>
            <input
              type="url"
              value={formData.url || ""}
              onChange={(e) => setFormData({ ...formData, url: e.target.value })}
              placeholder="https://example.gov"
              className="w-full px-4 py-2 border border-slate-200 rounded-xl focus:ring-2 focus:ring-blue-500"
            />
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">Category *</label>
              <select
                value={formData.category || "other"}
                onChange={(e) => setFormData({ ...formData, category: e.target.value as any })}
                className="w-full px-4 py-2 border border-slate-200 rounded-xl focus:ring-2 focus:ring-blue-500"
              >
                {Object.entries(CATEGORY_LABELS).map(([key, { label }]) => (
                  <option key={key} value={key}>{label}</option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">Check Method</label>
              <select
                value={formData.checkMethod || "manual"}
                onChange={(e) => setFormData({ ...formData, checkMethod: e.target.value as any })}
                className="w-full px-4 py-2 border border-slate-200 rounded-xl focus:ring-2 focus:ring-blue-500"
              >
                <option value="manual">Manual Check</option>
                <option value="automated">Automated</option>
                <option value="api">API Integration</option>
              </select>
            </div>
          </div>
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">Description</label>
            <textarea
              value={formData.description || ""}
              onChange={(e) => setFormData({ ...formData, description: e.target.value })}
              placeholder="What is this site used for?"
              rows={2}
              className="w-full px-4 py-2 border border-slate-200 rounded-xl focus:ring-2 focus:ring-blue-500"
            />
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">Average Time</label>
              <input
                type="text"
                value={formData.averageTime || ""}
                onChange={(e) => setFormData({ ...formData, averageTime: e.target.value })}
                placeholder="e.g., 5-10 min"
                className="w-full px-4 py-2 border border-slate-200 rounded-xl focus:ring-2 focus:ring-blue-500"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">Cost Per Check ($)</label>
              <input
                type="number"
                value={formData.costPerCheck || ""}
                onChange={(e) => setFormData({ ...formData, costPerCheck: parseFloat(e.target.value) || undefined })}
                placeholder="0"
                className="w-full px-4 py-2 border border-slate-200 rounded-xl focus:ring-2 focus:ring-blue-500"
              />
            </div>
          </div>
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">Notes / Instructions</label>
            <textarea
              value={formData.notes || ""}
              onChange={(e) => setFormData({ ...formData, notes: e.target.value })}
              placeholder="Special instructions for recruiters..."
              rows={2}
              className="w-full px-4 py-2 border border-slate-200 rounded-xl focus:ring-2 focus:ring-blue-500"
            />
          </div>
        </div>
        <div className="p-6 border-t border-slate-200 flex justify-end gap-3">
          <button
            onClick={onClose}
            className="px-4 py-2 text-slate-700 hover:bg-slate-100 rounded-xl font-semibold transition-colors"
          >
            Cancel
          </button>
          <button
            onClick={() => onSave(formData)}
            disabled={!formData.name || !formData.url}
            className="px-4 py-2 bg-gradient-to-r from-blue-600 to-indigo-600 text-white rounded-xl font-semibold hover:shadow-lg transition-all disabled:opacity-50"
          >
            {site ? "Update Site" : "Add Site"}
          </button>
        </div>
      </div>
    </div>
  );
}
