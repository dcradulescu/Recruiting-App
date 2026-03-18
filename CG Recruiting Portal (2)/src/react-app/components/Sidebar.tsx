import { Link, useLocation } from 'react-router';
import { 
  Users, 
  UserCheck, 
  Calendar, 
  Clock, 
  FileText, 
  DollarSign, 
  BarChart3,
  Settings,
  Home,
  Briefcase
} from 'lucide-react';

const navigation = [
  { name: 'Dashboard', href: '/dashboard', icon: Home },
  { name: 'Caregivers', href: '/caregivers', icon: Users },
  { name: 'Clients', href: '/clients', icon: UserCheck },
  { name: 'Employees', href: '/employees', icon: Briefcase },
  { name: 'Scheduling', href: '/scheduling', icon: Calendar },
  { name: 'Time Tracking', href: '/time-tracking', icon: Clock },
  { name: 'Forms', href: '/forms', icon: FileText },
  { name: 'Billing', href: '/billing', icon: DollarSign },
  { name: 'Reports', href: '/reports', icon: BarChart3 },
  { name: 'Settings', href: '/settings', icon: Settings },
];

export default function Sidebar() {
  const location = useLocation();

  return (
    <div className="flex flex-col w-64 bg-gradient-to-b from-va-blue via-va-blue-accent to-va-dark-footer border-r border-slate-700/50 shadow-2xl">
      {/* Logo */}
      <div className="flex items-center justify-center h-20 px-6 border-b border-slate-700/50 bg-gradient-to-r from-va-green/10 to-pastel-green/10">
        <div className="flex items-center space-x-3">
          <div className="w-10 h-10 bg-gradient-to-br from-va-blue to-va-green rounded-xl flex items-center justify-center shadow-lg">
            <Users className="w-6 h-6 text-white" />
          </div>
          <div>
            <h1 className="text-xl font-bold text-white">Visiting Angels</h1>
            <p className="text-xs text-slate-400">Care Management</p>
          </div>
        </div>
      </div>

      {/* Navigation */}
      <nav className="flex-1 px-3 py-6 space-y-1 overflow-y-auto">
        {navigation.map((item) => {
          const isActive = location.pathname === item.href || 
                          (item.href !== '/' && location.pathname.startsWith(item.href));
          const Icon = item.icon;
          
          return (
            <Link
              key={item.name}
              to={item.href}
              className={`
                flex items-center px-4 py-3 text-sm font-medium rounded-lg transition-all duration-200
                ${isActive
                  ? 'bg-gradient-to-r from-va-blue to-va-green text-white shadow-lg shadow-va-blue/30'
                  : 'text-slate-300 hover:bg-slate-800/50 hover:text-white'
                }
              `}
            >
              <Icon className={`w-5 h-5 mr-3 ${isActive ? 'text-white' : 'text-slate-400'}`} />
              {item.name}
            </Link>
          );
        })}
      </nav>

      {/* Footer */}
      <div className="p-4 border-t border-slate-700/50">
        <div className="px-3 py-2 bg-slate-800/50 rounded-lg">
          <p className="text-xs text-slate-400 text-center">
            © 2026 Visiting Angels
          </p>
        </div>
      </div>
    </div>
  );
}
