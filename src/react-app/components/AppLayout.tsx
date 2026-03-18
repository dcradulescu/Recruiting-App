import { useState, ReactNode } from 'react';
import { Link, useLocation } from 'react-router';
import { 
  LayoutDashboard, Users, FileText, Calendar, Settings, Briefcase, 
  TrendingUp, Mail, Headphones, Shield, FolderOpen, GraduationCap,
  MessageSquare, BarChart3, UserCheck, Download, Activity,
  Home, ChevronDown, ChevronRight, Menu, X, Building2, DollarSign,
  ClipboardList, Search, Zap, Database
} from 'lucide-react';

interface MenuItem {
  title: string;
  icon: ReactNode;
  path?: string;
  children?: MenuItem[];
  color: string;
}

interface MenuSection {
  title: string;
  items: MenuItem[];
  color: string;
}

const adminMenuStructure: MenuSection[] = [
  {
    title: 'Admin Portal',
    color: 'indigo',
    items: [
      {
        title: 'Dashboard',
        icon: <LayoutDashboard className="w-5 h-5" />,
        path: '/admin',
        color: 'indigo'
      },
      {
        title: 'Recruiting',
        icon: <Users className="w-5 h-5" />,
        color: 'blue',
        children: [
          { title: 'Overview', icon: <TrendingUp className="w-4 h-4" />, path: '/admin/recruiting', color: 'blue' },
          { title: 'Applications', icon: <FileText className="w-4 h-4" />, path: '/admin/applications', color: 'blue' },
          { title: 'Applicant Search', icon: <Search className="w-4 h-4" />, path: '/admin/applicant-search', color: 'blue' },
          { title: 'Pipeline', icon: <TrendingUp className="w-4 h-4" />, path: '/admin/pipeline', color: 'blue' },
          { title: 'Interviews', icon: <Calendar className="w-4 h-4" />, path: '/admin/interviews', color: 'blue' },
          { title: 'Performance Funnel', icon: <BarChart3 className="w-4 h-4" />, path: '/admin/performance', color: 'blue' },
          { title: 'Analytics', icon: <BarChart3 className="w-4 h-4" />, path: '/admin/analytics', color: 'blue' },
        ]
      },
      {
        title: 'Job Management',
        icon: <Briefcase className="w-5 h-5" />,
        color: 'cyan',
        children: [
          { title: 'Job Postings', icon: <Briefcase className="w-4 h-4" />, path: '/admin/jobs', color: 'cyan' },
          { title: 'Job Boards', icon: <Database className="w-4 h-4" />, path: '/admin/job-boards', color: 'cyan' },
          { title: 'AI Job Generator', icon: <Zap className="w-4 h-4" />, path: '/admin/ai-job-generator', color: 'cyan' },
          { title: 'Source Quality', icon: <BarChart3 className="w-4 h-4" />, path: '/admin/source-quality', color: 'cyan' },
        ]
      },
      {
        title: 'Scraping & Leads',
        icon: <Download className="w-5 h-5" />,
        color: 'emerald',
        children: [
          { title: 'Job Board Scrapers', icon: <Download className="w-4 h-4" />, path: '/admin/scraping-sources', color: 'emerald' },
          { title: 'Lead Management', icon: <Users className="w-4 h-4" />, path: '/admin/leads', color: 'emerald' },
        ]
      },
      {
        title: 'Caregivers',
        icon: <UserCheck className="w-5 h-5" />,
        path: '/admin/caregivers',
        color: 'violet'
      },
      {
        title: 'Clients',
        icon: <Building2 className="w-5 h-5" />,
        path: '/admin/clients',
        color: 'violet'
      },
      {
        title: 'Operations',
        icon: <Calendar className="w-5 h-5" />,
        color: 'purple',
        children: [
          { title: 'Scheduling', icon: <Calendar className="w-4 h-4" />, path: '/admin/scheduling', color: 'purple' },
          { title: 'Accounting', icon: <DollarSign className="w-4 h-4" />, path: '/admin/accounting', color: 'purple' },
          { title: 'Background Checks', icon: <Shield className="w-4 h-4" />, path: '/admin/background-checks', color: 'purple' },
        ]
      },
      {
        title: 'Communications',
        icon: <Mail className="w-5 h-5" />,
        color: 'pink',
        children: [
          { title: 'Communications', icon: <MessageSquare className="w-4 h-4" />, path: '/admin/communications', color: 'pink' },
          { title: 'Email Templates', icon: <Mail className="w-4 h-4" />, path: '/admin/email-templates', color: 'pink' },
          { title: 'Campaigns', icon: <TrendingUp className="w-4 h-4" />, path: '/admin/campaigns', color: 'pink' },
          { title: 'Drip Campaigns', icon: <Mail className="w-4 h-4" />, path: '/admin/drip-campaigns', color: 'pink' },
        ]
      },
      {
        title: 'Documents & Training',
        icon: <FolderOpen className="w-5 h-5" />,
        color: 'amber',
        children: [
          { title: 'Documents', icon: <FolderOpen className="w-4 h-4" />, path: '/admin/documents', color: 'amber' },
          { title: 'Training', icon: <GraduationCap className="w-4 h-4" />, path: '/admin/training', color: 'amber' },
          { title: 'Onboarding', icon: <ClipboardList className="w-4 h-4" />, path: '/admin/onboarding', color: 'amber' },
          { title: 'Offer Letters', icon: <Mail className="w-4 h-4" />, path: '/admin/offer-letters', color: 'amber' },
        ]
      },
      {
        title: 'Settings',
        icon: <Settings className="w-5 h-5" />,
        color: 'slate',
        children: [
          { title: 'Admin Settings', icon: <Settings className="w-4 h-4" />, path: '/admin/settings', color: 'slate' },
          { title: 'Form Settings', icon: <FileText className="w-4 h-4" />, path: '/admin/form-settings', color: 'slate' },
          { title: 'Integrations & APIs', icon: <Zap className="w-4 h-4" />, path: '/admin/settings', color: 'slate' },
          { title: 'Workflows', icon: <TrendingUp className="w-4 h-4" />, path: '/admin/workflows', color: 'slate' },
          { title: 'Activity Log', icon: <Activity className="w-4 h-4" />, path: '/admin/activity', color: 'slate' },
        ]
      },
      {
        title: 'Support',
        icon: <Headphones className="w-5 h-5" />,
        color: 'rose',
        children: [
          { title: 'Support Tickets', icon: <MessageSquare className="w-4 h-4" />, path: '/admin/support-tickets', color: 'rose' },
          { title: 'Knowledge Base', icon: <FolderOpen className="w-4 h-4" />, path: '/admin/knowledge-base', color: 'rose' },
        ]
      },
    ]
  }
];

const candidateMenuStructure: MenuSection[] = [
  {
    title: 'Candidate Portal',
    color: 'sky',
    items: [
      {
        title: 'My Portal',
        icon: <Home className="w-5 h-5" />,
        path: '/candidate',
        color: 'sky'
      },
      {
        title: 'Apply Now',
        icon: <FileText className="w-5 h-5" />,
        path: '/apply',
        color: 'cyan'
      },
    ]
  }
];

const colorMap: Record<string, { bg: string; text: string; hover: string }> = {
  indigo: { bg: 'bg-indigo-500/10', text: 'text-indigo-400', hover: 'hover:bg-indigo-500/20' },
  blue: { bg: 'bg-blue-500/10', text: 'text-blue-400', hover: 'hover:bg-blue-500/20' },
  cyan: { bg: 'bg-cyan-500/10', text: 'text-cyan-400', hover: 'hover:bg-cyan-500/20' },
  emerald: { bg: 'bg-emerald-500/10', text: 'text-emerald-400', hover: 'hover:bg-emerald-500/20' },
  violet: { bg: 'bg-violet-500/10', text: 'text-violet-400', hover: 'hover:bg-violet-500/20' },
  purple: { bg: 'bg-purple-500/10', text: 'text-purple-400', hover: 'hover:bg-purple-500/20' },
  pink: { bg: 'bg-pink-500/10', text: 'text-pink-400', hover: 'hover:bg-pink-500/20' },
  amber: { bg: 'bg-amber-500/10', text: 'text-amber-400', hover: 'hover:bg-amber-500/20' },
  slate: { bg: 'bg-slate-500/10', text: 'text-slate-400', hover: 'hover:bg-slate-500/20' },
  rose: { bg: 'bg-rose-500/10', text: 'text-rose-400', hover: 'hover:bg-rose-500/20' },
  sky: { bg: 'bg-sky-500/10', text: 'text-sky-400', hover: 'hover:bg-sky-500/20' },
};

function MenuItem({ 
  item, 
  depth = 0, 
  openMenus,
  setOpenMenus 
}: { 
  item: MenuItem; 
  depth?: number;
  openMenus: Set<string>;
  setOpenMenus: (menus: Set<string>) => void;
}) {
  const location = useLocation();
  const isActive = item.path === location.pathname;
  const isOpen = openMenus.has(item.title);
  const colors = colorMap[item.color] || colorMap.indigo;

  const handleToggle = () => {
    const newOpenMenus = new Set(openMenus);
    if (isOpen) {
      newOpenMenus.delete(item.title);
    } else {
      // Close all other menus at the same depth level
      newOpenMenus.forEach(menuTitle => {
        if (depth === 0 && menuTitle !== item.title) {
          newOpenMenus.delete(menuTitle);
        }
      });
      newOpenMenus.add(item.title);
    }
    setOpenMenus(newOpenMenus);
  };

  if (item.children) {
    return (
      <div>
        <button
          onClick={handleToggle}
          className={`w-full flex items-center justify-between px-4 py-2.5 text-sm font-medium rounded-lg transition-all ${
            isOpen ? `${colors.bg} ${colors.text}` : 'text-gray-300 hover:bg-white/5'
          }`}
          style={{ paddingLeft: `${(depth + 1) * 12}px` }}
        >
          <div className="flex items-center gap-3">
            <span className={colors.text}>{item.icon}</span>
            <span>{item.title}</span>
          </div>
          {isOpen ? <ChevronDown className="w-4 h-4" /> : <ChevronRight className="w-4 h-4" />}
        </button>
        {isOpen && (
          <div className="mt-1 space-y-1">
            {item.children.map((child, idx) => (
              <MenuItem 
                key={idx} 
                item={child} 
                depth={depth + 1}
                openMenus={openMenus}
                setOpenMenus={setOpenMenus}
              />
            ))}
          </div>
        )}
      </div>
    );
  }

  return (
    <Link
      to={item.path || '#'}
      className={`flex items-center gap-3 px-4 py-2.5 text-sm font-medium rounded-lg transition-all ${
        isActive
          ? `${colors.bg} ${colors.text}`
          : `text-gray-300 ${colors.hover}`
      }`}
      style={{ paddingLeft: `${(depth + 1) * 12}px` }}
    >
      <span className={isActive ? colors.text : 'text-gray-400'}>{item.icon}</span>
      <span>{item.title}</span>
    </Link>
  );
}

export default function AppLayout({ children }: { children: ReactNode }) {
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [openMenus, setOpenMenus] = useState<Set<string>>(new Set());
  const location = useLocation();
  
  // Determine which menu to show based on current route
  const isAdminRoute = location.pathname.startsWith('/admin');
  const menuStructure = isAdminRoute ? adminMenuStructure : candidateMenuStructure;

  return (
    <div className="flex h-screen bg-gray-50 overflow-hidden">
      {/* Sidebar */}
      <aside
        className={`${
          sidebarOpen ? 'w-72' : 'w-0'
        } bg-gray-900 border-r border-gray-800 transition-all duration-300 overflow-hidden flex flex-col`}
      >
        {/* Logo Header */}
        <div className="h-16 border-b border-gray-800 flex items-center justify-between px-6">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 bg-gradient-to-br from-indigo-500 to-purple-600 rounded-lg flex items-center justify-center">
              <Home className="w-5 h-5 text-white" />
            </div>
            <div>
              <h1 className="text-white font-bold text-sm">Visiting Angels</h1>
              <p className="text-gray-400 text-xs">{isAdminRoute ? 'Admin Portal' : 'Candidate Portal'}</p>
            </div>
          </div>
        </div>

        {/* Navigation */}
        <nav className="flex-1 overflow-y-auto px-3 py-4 space-y-6">
          {menuStructure.map((section: MenuSection, idx: number) => (
            <div key={idx}>
              <h3 className="px-4 mb-2 text-xs font-semibold text-gray-500 uppercase tracking-wider">
                {section.title}
              </h3>
              <div className="space-y-1">
                {section.items.map((item: MenuItem, itemIdx: number) => (
                  <MenuItem 
                    key={itemIdx} 
                    item={item}
                    openMenus={openMenus}
                    setOpenMenus={setOpenMenus}
                  />
                ))}
              </div>
            </div>
          ))}
        </nav>
      </aside>

      {/* Main Content Area */}
      <div className="flex-1 flex flex-col overflow-hidden">
        {/* Top Bar */}
        <header className="h-16 bg-white border-b border-gray-200 flex items-center justify-between px-6 shadow-sm">
          <button
            onClick={() => setSidebarOpen(!sidebarOpen)}
            className="p-2 rounded-lg hover:bg-gray-100 transition-colors"
          >
            {sidebarOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>

          <div className="flex items-center gap-4">
            <Link
              to="/"
              className="text-sm font-medium text-gray-600 hover:text-gray-900 transition-colors"
            >
              Navigation Hub
            </Link>
          </div>
        </header>

        {/* Page Content */}
        <main className="flex-1 overflow-y-auto bg-gray-50">
          {children}
        </main>
      </div>
    </div>
  );
}
