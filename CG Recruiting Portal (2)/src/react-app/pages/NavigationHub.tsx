import { Link } from 'react-router';
import { 
  Users, UserCheck, Calendar, FileText, Settings, Webhook, BookOpen,
  MessageSquare, Headphones, DollarSign, BarChart3, Shield, FolderOpen, CheckSquare,
  GraduationCap, Mail, ClipboardList, LayoutDashboard, Briefcase, Home, Database, Download, Search
} from 'lucide-react';

export default function NavigationHub() {
  const modules = [
    {
      category: 'Dashboards',
      color: 'from-indigo-500 to-purple-600',
      bg: 'from-indigo-50 to-purple-50',
      border: 'border-indigo-200',
      items: [
        { title: 'Main Dashboard', description: 'Operations overview with stats and quick actions', icon: LayoutDashboard, color: 'from-blue-500 to-indigo-600', link: '/dashboard' },
        { title: 'Admin Dashboard', description: 'Administrative controls and system settings', icon: Settings, color: 'from-slate-500 to-gray-600', link: '/admin' },
      ],
    },
    {
      category: 'Core Operations',
      color: 'from-emerald-500 to-teal-600',
      bg: 'from-emerald-50 to-teal-50',
      border: 'border-emerald-200',
      items: [
        { title: 'Clients', description: 'Manage client profiles, medical info, and care plans', icon: Users, color: 'from-blue-500 to-indigo-600', link: '/clients' },
        { title: 'Caregivers', description: 'Manage caregiver staff, certifications, and availability', icon: UserCheck, color: 'from-purple-500 to-violet-600', link: '/caregivers' },
        { title: 'Scheduling', description: 'Create and manage caregiver shifts and assignments', icon: Calendar, color: 'from-emerald-500 to-teal-600', link: '/admin/scheduling' },
        { title: 'Accounting', description: 'Manage pay rates, billing, and payroll settings', icon: DollarSign, color: 'from-green-500 to-emerald-600', link: '/admin/accounting' },
      ],
    },
    {
      category: 'Recruiting & Hiring',
      color: 'from-cyan-500 to-sky-600',
      bg: 'from-cyan-50 to-sky-50',
      border: 'border-cyan-200',
      items: [
        { title: 'Applicant Search', description: 'Quick lookup with advanced filters', icon: Search, color: 'from-blue-500 to-cyan-600', link: '/applicant-search' },
        { title: 'Recruiting Dashboard', description: 'Funnel metrics by source', icon: BarChart3, color: 'from-blue-500 to-indigo-600', link: '/admin/recruiting-dashboard' },
        { title: 'Employment Application', description: 'Public employment form', icon: ClipboardList, color: 'from-cyan-500 to-blue-600', link: '/apply' },
        { title: 'Lead Management', description: 'Manage leads and drip campaigns', icon: Download, color: 'from-emerald-500 to-teal-600', link: '/admin/leads' },
        { title: 'Job Postings', description: 'Create and track job postings', icon: Briefcase, color: 'from-violet-500 to-purple-600', link: '/admin/jobs' },
        { title: 'Job Boards', description: 'Manage job board connections', icon: Settings, color: 'from-indigo-500 to-blue-600', link: '/admin/job-boards' },
        { title: 'Applications', description: 'View submitted applications', icon: FileText, color: 'from-cyan-500 to-blue-600', link: '/admin/applications' },
        { title: 'Pipeline', description: 'Kanban hiring stages', icon: Briefcase, color: 'from-indigo-500 to-purple-600', link: '/admin/pipeline' },
        { title: 'Interviews', description: 'Schedule and track interviews', icon: Calendar, color: 'from-purple-500 to-pink-600', link: '/admin/interviews' },
        { title: 'Background Checks', description: 'Monitor background checks', icon: Shield, color: 'from-amber-500 to-orange-600', link: '/admin/background-checks' },
        { title: 'Offer Letters', description: 'Send job offers', icon: Mail, color: 'from-emerald-500 to-green-600', link: '/admin/offer-letters' },
        { title: 'Onboarding', description: 'Track onboarding tasks', icon: CheckSquare, color: 'from-indigo-500 to-blue-600', link: '/admin/onboarding' },
      ],
    },
    {
      category: 'Documents & Training',
      color: 'from-purple-500 to-violet-600',
      bg: 'from-purple-50 to-violet-50',
      border: 'border-purple-200',
      items: [
        { title: 'Documents', description: 'Review uploaded documents', icon: FolderOpen, color: 'from-blue-500 to-cyan-600', link: '/admin/documents' },
        { title: 'Training', description: 'Manage training records', icon: GraduationCap, color: 'from-purple-500 to-violet-600', link: '/admin/training' },
        { title: 'PDF Templates', description: 'Custom PDF form templates', icon: FileText, color: 'from-cyan-500 to-blue-600', link: '/admin/pdf-templates' },
      ],
    },
    {
      category: 'Analytics & Support',
      color: 'from-amber-500 to-orange-600',
      bg: 'from-amber-50 to-orange-50',
      border: 'border-amber-200',
      items: [
        { title: 'Analytics', description: 'Recruiting metrics', icon: BarChart3, color: 'from-emerald-500 to-teal-600', link: '/admin/analytics' },
        { title: 'Knowledge Base', description: 'Help articles', icon: BookOpen, color: 'from-teal-500 to-cyan-600', link: '/admin/knowledge-base' },
        { title: 'Support Tickets', description: 'Handle requests', icon: MessageSquare, color: 'from-orange-500 to-red-600', link: '/admin/support-tickets' },
        { title: 'Live Chat', description: 'Real-time support', icon: Headphones, color: 'from-pink-500 to-rose-600', link: '/admin/chat' },
      ],
    },
    {
      category: 'Portals',
      color: 'from-rose-500 to-pink-600',
      bg: 'from-rose-50 to-pink-50',
      border: 'border-rose-200',
      items: [
        { title: 'Admin Portal', description: 'Full admin system with docs and support', icon: Shield, color: 'from-slate-500 to-gray-600', link: '/portal/admin' },
        { title: 'Recruiter Portal', description: 'Recruiter dashboard with KPIs', icon: Users, color: 'from-blue-500 to-indigo-600', link: '/portal/recruiter' },
        { title: 'Candidate Portal', description: 'Self-service with journey tracking', icon: UserCheck, color: 'from-purple-500 to-pink-600', link: '/portal/candidate' },
        { title: 'Caregiver Portal', description: 'Employee self-service', icon: Home, color: 'from-emerald-500 to-teal-600', link: '/caregiver' },
      ],
    },
    {
      category: 'System & Integrations',
      color: 'from-slate-500 to-gray-600',
      bg: 'from-slate-50 to-gray-50',
      border: 'border-slate-200',
      items: [
        { title: 'Data Initializer', description: 'Initialize sample data', icon: Database, color: 'from-blue-500 to-indigo-600', link: '/admin/data-initializer' },
        { title: 'Job Board Scrapers', description: 'Manage all ATS and job board scrapers', icon: Download, color: 'from-purple-500 to-pink-600', link: '/admin/scraping-sources' },
        { title: 'Form Settings', description: 'Configure form fields', icon: Settings, color: 'from-slate-500 to-gray-600', link: '/admin/form-settings' },
        { title: 'Webhooks', description: 'Configure automation webhooks', icon: Webhook, color: 'from-violet-500 to-purple-600', link: '/admin/webhooks' },
      ],
    },
  ];

  return (
    <div className="min-h-screen bg-gradient-to-br from-cyan-50 via-sky-50 to-blue-50">
      {/* Header */}
      <header className="bg-white/90 backdrop-blur-sm shadow-lg border-b-2 border-cyan-200 sticky top-0 z-10">
        <div className="max-w-7xl mx-auto px-6 py-6">
          <div className="flex items-center gap-4">
            <div className="w-14 h-14 bg-gradient-to-br from-cyan-500 to-sky-600 rounded-2xl flex items-center justify-center shadow-lg">
              <Home className="w-8 h-8 text-white" />
            </div>
            <div>
              <h1 className="text-3xl font-bold text-gray-900">Visiting Angels Greenville</h1>
              <p className="text-sm text-cyan-600 font-semibold">Complete Application Navigation Hub</p>
            </div>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-7xl mx-auto px-6 py-8 pb-16">
        {/* Welcome Message */}
        <div className="mb-8 bg-gradient-to-r from-cyan-500 via-sky-500 to-blue-600 rounded-3xl p-8 text-white shadow-2xl border-2 border-cyan-400/30">
          <h2 className="text-2xl font-bold mb-2">Welcome to the Testing Hub</h2>
          <p className="text-cyan-100 text-lg font-medium">
            All modules and screens are accessible below. Click any card to navigate to that area of the application.
          </p>
        </div>

        {/* Module Categories */}
        {modules.map((category) => (
          <div key={category.category} className="mb-12">
            <h2 className="text-2xl font-bold text-gray-900 mb-6 flex items-center gap-3">
              <div className={`w-3 h-10 bg-gradient-to-b ${category.color} rounded-full shadow-md`}></div>
              {category.category}
            </h2>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5">
              {category.items.map((item) => {
                const Icon = item.icon;
                return (
                  <Link key={item.title} to={item.link} className={`group bg-gradient-to-br ${category.bg} rounded-2xl p-5 border-2 ${category.border} shadow-lg hover:shadow-2xl hover:scale-[1.03] transition-all duration-300`}>
                    <div className={`w-14 h-14 bg-gradient-to-br ${item.color} rounded-xl flex items-center justify-center text-white mb-4 shadow-lg group-hover:scale-110 transition-transform`}>
                      <Icon className="w-7 h-7" />
                    </div>
                    <h3 className="text-lg font-bold text-gray-900 mb-1">{item.title}</h3>
                    <p className="text-gray-600 text-sm leading-relaxed font-medium">{item.description}</p>
                    <div className="mt-3 flex items-center text-gray-700 font-bold text-sm group-hover:text-gray-900">
                      <span>View Module</span>
                      <svg className="w-4 h-4 ml-2 group-hover:translate-x-1 transition-transform" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 5l7 7-7 7" />
                      </svg>
                    </div>
                  </Link>
                );
              })}
            </div>
          </div>
        ))}

        {/* Footer Info */}
        <div className="mt-12 bg-white rounded-2xl p-6 shadow-xl border-2 border-indigo-200">
          <h3 className="text-lg font-bold text-gray-900 mb-4 flex items-center gap-2">
            <div className="w-8 h-8 bg-gradient-to-br from-indigo-500 to-purple-600 rounded-lg flex items-center justify-center text-white shadow-md">
              <BookOpen className="w-4 h-4" />
            </div>
            Testing Notes
          </h3>
          <div className="space-y-2 text-sm text-gray-600 font-medium">
            <p>• <strong>Data Initializer:</strong> Use the <Link to="/admin/data-initializer" className="text-indigo-600 hover:underline font-bold">Data Initializer</Link> to populate the app with sample data</p>
            <p>• <strong>Purpose:</strong> This hub allows you to navigate and test all frontend screens and modules</p>
            <p>• <strong>Employment Application:</strong> Access the public application form at <Link to="/apply" className="text-indigo-600 hover:underline font-bold">/apply</Link></p>
          </div>
        </div>
      </main>
    </div>
  );
}
