import { useState, useEffect } from "react";
import { Link, useLocation } from "react-router";
import {
  LayoutDashboard,
  Users,
  Briefcase,
  MessageSquare,
  FileText,
  Settings,
  Activity,
  TrendingUp,
  Send,
  BookOpen,
  Map,
  LogOut,
  Menu,
  X,
  Calendar,
  Award,
  Database,
  Workflow,
  Mail,
} from "lucide-react";

interface UserRole {
  user: any;
  role: string | null;
  permissions: string[];
}

interface NavItem {
  label: string;
  path: string;
  icon: any;
  roles: string[];
}

const navigationItems: NavItem[] = [
  // Admin-only navigation
  {
    label: "Admin Dashboard",
    path: "/admin",
    icon: LayoutDashboard,
    roles: ["admin"],
  },
  {
    label: "Activity & Logs",
    path: "/admin/activity",
    icon: Activity,
    roles: ["admin"],
  },
  {
    label: "Analytics",
    path: "/admin/analytics",
    icon: TrendingUp,
    roles: ["admin"],
  },
  {
    label: "API & Integrations",
    path: "/admin/integrations",
    icon: Database,
    roles: ["admin"],
  },
  {
    label: "System Settings",
    path: "/admin/settings",
    icon: Settings,
    roles: ["admin"],
  },
  {
    label: "Email Templates",
    path: "/admin/email-templates",
    icon: Mail,
    roles: ["admin"],
  },
  {
    label: "Workflows",
    path: "/admin/workflows",
    icon: Workflow,
    roles: ["admin"],
  },

  // Recruiter navigation
  {
    label: "Recruiter Dashboard",
    path: "/recruiter/dashboard",
    icon: LayoutDashboard,
    roles: ["recruiter"],
  },
  {
    label: "Candidates",
    path: "/admin/candidates",
    icon: Users,
    roles: ["admin", "recruiter"],
  },
  {
    label: "Jobs",
    path: "/admin/jobs",
    icon: Briefcase,
    roles: ["admin", "recruiter"],
  },
  {
    label: "Interviews",
    path: "/admin/interviews",
    icon: Calendar,
    roles: ["admin", "recruiter"],
  },
  {
    label: "Communications",
    path: "/recruiter/communications",
    icon: Send,
    roles: ["recruiter"],
  },
  {
    label: "Funnel View",
    path: "/recruiter/funnel",
    icon: TrendingUp,
    roles: ["recruiter"],
  },

  // Candidate navigation
  {
    label: "My Journey",
    path: "/candidate/portal",
    icon: Map,
    roles: ["candidate"],
  },
  {
    label: "About Us",
    path: "/candidate/about",
    icon: Award,
    roles: ["candidate"],
  },
  {
    label: "Knowledge Base",
    path: "/candidate/knowledge",
    icon: BookOpen,
    roles: ["candidate"],
  },
  {
    label: "Documents",
    path: "/candidate/documents",
    icon: FileText,
    roles: ["candidate"],
  },
  {
    label: "Messages",
    path: "/candidate/messages",
    icon: MessageSquare,
    roles: ["candidate"],
  },
];

export default function RoleBasedNavigation() {
  const [userRole, setUserRole] = useState<UserRole | null>(null);
  const [loading, setLoading] = useState(true);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const location = useLocation();

  useEffect(() => {
    fetchUserRole();
  }, []);

  const fetchUserRole = async () => {
    try {
      const response = await fetch("/api/auth/users/me");
      const data = await response.json();
      setUserRole(data);
      setLoading(false);
    } catch (error) {
      console.error("Error fetching user role:", error);
      setLoading(false);
    }
  };

  const handleLogout = async () => {
    try {
      await fetch("/api/auth/logout");
      window.location.href = "/";
    } catch (error) {
      console.error("Error logging out:", error);
    }
  };

  // Don't render navigation if still loading or user not authenticated
  if (loading) {
    return null;
  }

  // Don't render if user is not authenticated or has no role assigned
  if (!userRole?.user || !userRole?.role) {
    return null;
  }

  const filteredNavItems = navigationItems.filter((item) =>
    item.roles.includes(userRole.role || "")
  );

  const isActive = (path: string) => location.pathname === path;

  return (
    <>
      {/* Mobile menu button */}
      <button
        onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
        className="lg:hidden fixed top-4 left-4 z-50 p-2 bg-white rounded-lg shadow-lg border border-gray-200"
      >
        {mobileMenuOpen ? (
          <X className="w-6 h-6 text-gray-700" />
        ) : (
          <Menu className="w-6 h-6 text-gray-700" />
        )}
      </button>

      {/* Sidebar Navigation */}
      <nav
        className={`fixed top-0 left-0 h-full w-64 bg-white border-r border-gray-200 shadow-lg transform transition-transform duration-300 ease-in-out z-40 ${
          mobileMenuOpen ? "translate-x-0" : "-translate-x-full"
        } lg:translate-x-0`}
      >
        <div className="flex flex-col h-full">
          {/* Header */}
          <div className="p-6 border-b border-gray-200">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 bg-gradient-to-br from-va-blue to-va-green rounded-lg flex items-center justify-center text-white font-bold">
                VA
              </div>
              <div>
                <h1 className="text-lg font-bold text-gray-900">Visiting Angels</h1>
                <p className="text-xs text-gray-600 capitalize">{userRole.role} Portal</p>
              </div>
            </div>
          </div>

          {/* User Info */}
          <div className="p-4 border-b border-gray-200 bg-gradient-to-r from-slate-50 to-blue-50">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 bg-va-blue rounded-full flex items-center justify-center text-white font-semibold">
                {userRole.user?.name?.[0] || userRole.user?.email?.[0]?.toUpperCase() || "U"}
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-sm font-semibold text-gray-900 truncate">
                  {userRole.user?.name || userRole.user?.email}
                </p>
                <p className="text-xs text-gray-600 truncate">{userRole.user?.email}</p>
              </div>
            </div>
          </div>

          {/* Navigation Items */}
          <div className="flex-1 overflow-y-auto py-4">
            <ul className="space-y-1 px-3">
              {filteredNavItems.map((item) => {
                const Icon = item.icon;
                const active = isActive(item.path);

                return (
                  <li key={item.path}>
                    <Link
                      to={item.path}
                      onClick={() => setMobileMenuOpen(false)}
                      className={`flex items-center gap-3 px-3 py-2 rounded-lg transition-all ${
                        active
                          ? "bg-gradient-to-r from-va-blue to-va-green text-white shadow-md"
                          : "text-gray-700 hover:bg-gray-100"
                      }`}
                    >
                      <Icon className="w-5 h-5" />
                      <span className="font-medium">{item.label}</span>
                    </Link>
                  </li>
                );
              })}
            </ul>
          </div>

          {/* Logout Button */}
          <div className="p-4 border-t border-gray-200">
            <button
              onClick={handleLogout}
              className="w-full flex items-center gap-3 px-3 py-2 text-red-600 hover:bg-red-50 rounded-lg transition-colors"
            >
              <LogOut className="w-5 h-5" />
              <span className="font-medium">Logout</span>
            </button>
          </div>
        </div>
      </nav>

      {/* Overlay for mobile */}
      {mobileMenuOpen && (
        <div
          className="fixed inset-0 bg-black bg-opacity-50 z-30 lg:hidden"
          onClick={() => setMobileMenuOpen(false)}
        />
      )}
    </>
  );
}
