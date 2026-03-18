import { Link } from "react-router";
import { FileText, Settings, Upload, Users, Webhook, TrendingUp, Calendar, BookOpen, MessageSquare, Headphones, DollarSign, BarChart3, Shield, FolderOpen, CheckSquare, GraduationCap, Mail, Search, Briefcase, Link2, Activity, Download } from "lucide-react";

export default function AdminDashboard() {
  return (
    <div className="p-6">
      {/* Header */}
      <div className="mb-8">
        <div className="flex items-center gap-4 mb-2">
          <div className="w-16 h-16 bg-gradient-to-br from-purple-500 to-indigo-600 rounded-2xl flex items-center justify-center shadow-lg">
            <Settings className="w-8 h-8 text-white" />
          </div>
          <div>
            <h1 className="text-3xl font-bold text-gray-900">Admin Dashboard</h1>
            <p className="text-sm text-purple-600 mt-0.5 font-semibold">Recruiting Portal Management</p>
          </div>
        </div>
      </div>
      {/* Quick Stats */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
        <StatCard
            icon={<Users className="w-6 h-6" />}
            label="Total Applications"
            value="0"
            color="pastel-blue"
          />
          <StatCard
            icon={<FileText className="w-6 h-6" />}
            label="PDF Templates"
            value="0"
            color="pastel-teal"
          />
          <StatCard
            icon={<Upload className="w-6 h-6" />}
            label="Generated PDFs"
            value="0"
            color="pastel-mint"
          />
          <StatCard
            icon={<Settings className="w-6 h-6" />}
            label="Active Forms"
            value="3"
            color="pastel-blue"
          />
      </div>

      {/* Main Actions */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          <ActionCard
            title="Clients"
            description="Manage client profiles, medical info, and care plans"
            icon={<Users className="w-8 h-8" />}
            link="/admin/clients"
          />
          
          <ActionCard
            title="Caregivers"
            description="Manage caregiver staff, certifications, and availability"
            icon={<Users className="w-8 h-8" />}
            link="/admin/caregivers"
          />
          
          <ActionCard
            title="Scheduling"
            description="Create and manage caregiver shifts and assignments"
            icon={<Calendar className="w-8 h-8" />}
            link="/admin/scheduling"
          />
          
          <ActionCard
            title="Accounting"
            description="Manage pay rates, billing, and payroll settings"
            icon={<DollarSign className="w-8 h-8" />}
            link="/admin/accounting"
          />
          
          <ActionCard
            title="Reports"
            description="Generate custom reports and analytics"
            icon={<BarChart3 className="w-8 h-8" />}
            link="/admin/reports"
          />
          
          <ActionCard
            title="Recruiting Overview"
            description="Complete recruiting metrics and pipeline status"
            icon={<TrendingUp className="w-8 h-8" />}
            link="/admin/recruiting"
          />
          
          <ActionCard
            title="Applications"
            description="View and manage submitted employment applications"
            icon={<Users className="w-8 h-8" />}
            link="/admin/applications"
          />
          
          <ActionCard
            title="Job Postings"
            description="Create, manage, and track job postings across multiple boards"
            icon={<Briefcase className="w-8 h-8" />}
            link="/admin/jobs"
          />
          
          <ActionCard
            title="Job Board Configuration"
            description="Configure and manage multiple job board scrapers"
            icon={<Settings className="w-8 h-8" />}
            link="/admin/job-boards"
          />
          
          <ActionCard
            title="MyCNAJobs Scraper"
            description="Find and import candidates from MyCNAJobs.com"
            icon={<Search className="w-8 h-8" />}
            link="/admin/mycnajobs"
          />
          
          <ActionCard
            title="Daily Scraping"
            description="Automated daily candidate scraping (350 views/month limit)"
            icon={<Calendar className="w-8 h-8" />}
            link="/admin/daily-scraping"
          />
          
          <ActionCard
            title="ATS Scraping"
            description="Hourly check for new job applicants from your MyCNAJobs ATS"
            icon={<Download className="w-8 h-8" />}
            link="/admin/ats-scraping"
          />
          
          <ActionCard
            title="Pipeline"
            description="Manage candidates through hiring stages with visual Kanban board"
            icon={<TrendingUp className="w-8 h-8" />}
            link="/admin/pipeline"
          />
          
          <ActionCard
            title="Interviews"
            description="Schedule and track candidate interviews"
            icon={<Calendar className="w-8 h-8" />}
            link="/admin/interviews"
          />
          
          <ActionCard
            title="Background Checks"
            description="Request and monitor background check status"
            icon={<Shield className="w-8 h-8" />}
            link="/admin/background-checks"
          />
          
          <ActionCard
            title="Documents"
            description="Review uploaded documents and certifications"
            icon={<FolderOpen className="w-8 h-8" />}
            link="/admin/documents"
          />
          
          <ActionCard
            title="Offer Letters"
            description="Create and send job offers to candidates"
            icon={<Mail className="w-8 h-8" />}
            link="/admin/offer-letters"
          />
          
          <ActionCard
            title="Onboarding"
            description="Track new hire onboarding tasks and completion"
            icon={<CheckSquare className="w-8 h-8" />}
            link="/admin/onboarding"
          />
          
          <ActionCard
            title="Training"
            description="Manage training records and certifications"
            icon={<GraduationCap className="w-8 h-8" />}
            link="/admin/training"
          />
          
          <ActionCard
            title="Analytics"
            description="Track recruiting metrics, conversion rates, and performance"
            icon={<TrendingUp className="w-8 h-8" />}
            link="/admin/analytics"
          />
          
          <ActionCard
            title="Knowledge Base"
            description="Create and manage help articles and documentation"
            icon={<BookOpen className="w-8 h-8" />}
            link="/admin/knowledge-base"
          />
          
          <ActionCard
            title="Support Tickets"
            description="Handle customer support requests and track resolutions"
            icon={<MessageSquare className="w-8 h-8" />}
            link="/admin/support-tickets"
          />
          
          <ActionCard
            title="Live Chat"
            description="Real-time customer support conversations"
            icon={<Headphones className="w-8 h-8" />}
            link="/admin/chat"
          />
          
          <ActionCard
            title="PDF Templates"
            description="Create and manage custom PDF form templates"
            icon={<FileText className="w-8 h-8" />}
            link="/admin/pdf-templates"
          />
          
          <ActionCard
            title="Data Sources & Integrations"
            description="Manage all external data connections, APIs, and integration points"
            icon={<Link2 className="w-8 h-8" />}
            link="/admin/integrations"
          />
          
          <ActionCard
            title="Webhooks"
            description="Configure webhooks for Zapier and automation integrations"
            icon={<Webhook className="w-8 h-8" />}
            link="/admin/webhooks"
          />
          
          <ActionCard
            title="Activity Viewer"
            description="Full audit log with filters, export, and activity tracking"
            icon={<Activity className="w-8 h-8" />}
            link="/admin/activity"
          />
          
          <ActionCard
            title="Data Export"
            description="Export candidate and applicant data with custom filters"
            icon={<Download className="w-8 h-8" />}
            link="/admin/data-export"
          />
          
          <ActionCard
            title="Form Settings"
            description="Configure form fields, validation rules, and application modes"
            icon={<Settings className="w-8 h-8" />}
            link="/admin/form-settings"
          />
        </div>
      </div>
    );
  }

function StatCard({ 
  icon, 
  label, 
  value, 
  color 
}: { 
  icon: React.ReactNode; 
  label: string; 
  value: string; 
  color: string;
}) {
  const colorConfig = {
    'pastel-blue': {
      bg: "from-blue-50 to-cyan-100",
      border: "border-blue-200",
      icon: "from-blue-500 to-cyan-600"
    },
    'pastel-teal': {
      bg: "from-teal-50 to-emerald-100",
      border: "border-teal-200",
      icon: "from-teal-500 to-emerald-600"
    },
    'pastel-mint': {
      bg: "from-emerald-50 to-green-100",
      border: "border-emerald-200",
      icon: "from-emerald-500 to-green-600"
    },
  }[color] || {
    bg: "from-blue-50 to-cyan-100",
    border: "border-blue-200",
    icon: "from-blue-500 to-cyan-600"
  };

  return (
    <div className={`bg-gradient-to-br ${colorConfig.bg} rounded-2xl p-6 border-2 ${colorConfig.border} shadow-lg hover:shadow-xl hover:scale-105 transition-all`}>
      <div className="flex items-center gap-4">
        <div className={`w-14 h-14 bg-gradient-to-br ${colorConfig.icon} rounded-xl flex items-center justify-center shadow-md text-white`}>
          {icon}
        </div>
        <div>
          <p className="text-xs text-gray-700 uppercase tracking-wide font-bold">{label}</p>
          <p className="text-3xl font-black text-gray-900 mt-1">{value}</p>
        </div>
      </div>
    </div>
  );
}

function ActionCard({ 
  title, 
  description, 
  icon, 
  link 
}: { 
  title: string; 
  description: string; 
  icon: React.ReactNode; 
  link: string;
}) {
  const gradientColors = [
    { bg: "from-blue-50 to-indigo-100", border: "border-blue-300", icon: "from-blue-500 to-indigo-600" },
    { bg: "from-purple-50 to-pink-100", border: "border-purple-300", icon: "from-purple-500 to-pink-600" },
    { bg: "from-emerald-50 to-teal-100", border: "border-emerald-300", icon: "from-emerald-500 to-teal-600" },
    { bg: "from-amber-50 to-orange-100", border: "border-amber-300", icon: "from-amber-500 to-orange-600" },
    { bg: "from-cyan-50 to-blue-100", border: "border-cyan-300", icon: "from-cyan-500 to-blue-600" },
    { bg: "from-violet-50 to-purple-100", border: "border-violet-300", icon: "from-violet-500 to-purple-600" },
    { bg: "from-rose-50 to-pink-100", border: "border-rose-300", icon: "from-rose-500 to-pink-600" },
    { bg: "from-lime-50 to-green-100", border: "border-lime-300", icon: "from-lime-500 to-green-600" },
    { bg: "from-fuchsia-50 to-pink-100", border: "border-fuchsia-300", icon: "from-fuchsia-500 to-pink-600" },
    { bg: "from-sky-50 to-cyan-100", border: "border-sky-300", icon: "from-sky-500 to-cyan-600" },
  ];
  
  // Use title hash to consistently assign colors
  const colorIndex = title.split('').reduce((acc, char) => acc + char.charCodeAt(0), 0) % gradientColors.length;
  const colorScheme = gradientColors[colorIndex];

  return (
    <Link
      to={link}
      className={`group bg-gradient-to-br ${colorScheme.bg} rounded-2xl p-6 border-2 ${colorScheme.border} shadow-lg hover:shadow-2xl transition-all duration-300 hover:scale-105`}
    >
      <div className={`w-16 h-16 bg-gradient-to-br ${colorScheme.icon} rounded-xl flex items-center justify-center mb-4 group-hover:scale-110 transition-transform shadow-md text-white`}>
        {icon}
      </div>
      <h3 className="text-lg font-bold text-gray-900 mb-2">{title}</h3>
      <p className="text-gray-700 text-sm leading-relaxed font-medium">{description}</p>
    </Link>
  );
}
