import { useState, useEffect } from 'react';
import { Link, useLocation } from 'react-router-dom';
import {
  Menu, X, Home, Users, Briefcase, Calendar, MessageSquare,
  Settings, Search, Bell, User, ChevronRight, LogOut,
  BarChart3, FileText, Workflow, Shield, GraduationCap
} from 'lucide-react';

interface NavItem {
  label: string;
  path: string;
  icon: React.ComponentType<{ className?: string }>;
  badge?: number;
  children?: NavItem[];
}

const mainNavItems: NavItem[] = [
  { label: 'Dashboard', path: '/admin', icon: Home },
  { label: 'Candidates', path: '/admin/candidates', icon: Users, badge: 45 },
  { label: 'Jobs', path: '/admin/jobs', icon: Briefcase },
  { label: 'Interviews', path: '/admin/interviews', icon: Calendar, badge: 3 },
  { label: 'Communications', path: '/admin/communications', icon: MessageSquare },
];

const secondaryNavItems: NavItem[] = [
  { 
    label: 'Recruiting', 
    path: '/admin/recruiting', 
    icon: Users,
    children: [
      { label: 'Pipeline', path: '/admin/pipeline', icon: Workflow },
      { label: 'Hiring Funnel', path: '/admin/hiring-funnel', icon: BarChart3 },
      { label: 'Drip Campaigns', path: '/admin/drip-campaigns', icon: MessageSquare },
      { label: 'Source Quality', path: '/admin/source-quality', icon: BarChart3 },
    ]
  },
  { 
    label: 'Operations', 
    path: '#', 
    icon: Settings,
    children: [
      { label: 'Documents', path: '/admin/documents', icon: FileText },
      { label: 'Background Checks', path: '/admin/background-checks', icon: Shield },
      { label: 'Training', path: '/admin/training', icon: GraduationCap },
      { label: 'Onboarding', path: '/admin/onboarding', icon: Users },
    ]
  },
  { 
    label: 'Analytics', 
    path: '/admin/analytics-hub', 
    icon: BarChart3,
    children: [
      { label: 'Analytics Hub', path: '/admin/analytics-hub', icon: BarChart3 },
      { label: 'Job Performance', path: '/admin/job-performance', icon: Briefcase },
      { label: 'Interview Analytics', path: '/admin/interviews/analytics', icon: Calendar },
    ]
  },
];

interface MobileNavigationProps {
  userRole?: 'admin' | 'recruiter' | 'candidate';
  userName?: string;
  userAvatar?: string;
}

export default function MobileNavigation({ 
  userRole = 'admin',
  userName = 'Admin User',
  userAvatar 
}: MobileNavigationProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [expandedItems, setExpandedItems] = useState<string[]>([]);
  const location = useLocation();

  // Close menu on route change
  useEffect(() => {
    setIsOpen(false);
  }, [location.pathname]);

  // Prevent scroll when menu is open
  useEffect(() => {
    if (isOpen) {
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = '';
    }
    return () => {
      document.body.style.overflow = '';
    };
  }, [isOpen]);

  const toggleExpanded = (label: string) => {
    setExpandedItems(prev => 
      prev.includes(label) 
        ? prev.filter(i => i !== label)
        : [...prev, label]
    );
  };

  const isActive = (path: string) => {
    if (path === '/admin') return location.pathname === '/admin';
    return location.pathname.startsWith(path);
  };

  return (
    <>
      {/* Mobile Header Bar */}
      <div className="lg:hidden fixed top-0 left-0 right-0 z-40 bg-slate-900/95 backdrop-blur-sm border-b border-slate-700/50">
        <div className="flex items-center justify-between px-4 py-3">
          <button
            onClick={() => setIsOpen(true)}
            className="p-2 -ml-2 text-slate-400 hover:text-white transition-colors"
            aria-label="Open menu"
          >
            <Menu className="w-6 h-6" />
          </button>

          <Link to="/admin" className="text-lg font-bold text-white">
            CareHire
          </Link>

          <div className="flex items-center gap-2">
            <Link to="/search" className="p-2 text-slate-400 hover:text-white transition-colors">
              <Search className="w-5 h-5" />
            </Link>
            <button className="p-2 text-slate-400 hover:text-white transition-colors relative">
              <Bell className="w-5 h-5" />
              <span className="absolute top-1 right-1 w-2 h-2 bg-red-500 rounded-full" />
            </button>
          </div>
        </div>
      </div>

      {/* Mobile Menu Overlay */}
      {isOpen && (
        <div 
          className="lg:hidden fixed inset-0 bg-black/60 z-50"
          onClick={() => setIsOpen(false)}
        />
      )}

      {/* Mobile Slide-out Menu */}
      <div className={`lg:hidden fixed inset-y-0 left-0 w-80 max-w-[85vw] bg-slate-900 z-50 transform transition-transform duration-300 ease-out ${
        isOpen ? 'translate-x-0' : '-translate-x-full'
      }`}>
        <div className="flex flex-col h-full">
          {/* Menu Header */}
          <div className="flex items-center justify-between p-4 border-b border-slate-700/50">
            <div className="flex items-center gap-3">
              {userAvatar ? (
                <img src={userAvatar} alt="" className="w-10 h-10 rounded-full" />
              ) : (
                <div className="w-10 h-10 bg-cyan-500/20 rounded-full flex items-center justify-center">
                  <User className="w-5 h-5 text-cyan-400" />
                </div>
              )}
              <div>
                <p className="text-white font-medium">{userName}</p>
                <p className="text-xs text-slate-400 capitalize">{userRole}</p>
              </div>
            </div>
            <button
              onClick={() => setIsOpen(false)}
              className="p-2 text-slate-400 hover:text-white transition-colors"
              aria-label="Close menu"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          {/* Quick Actions */}
          <div className="p-4 border-b border-slate-700/50">
            <div className="grid grid-cols-2 gap-2">
              <Link
                to="/search"
                className="flex items-center gap-2 p-3 bg-slate-800/50 rounded-lg text-slate-300 hover:text-white hover:bg-slate-700/50 transition-colors"
              >
                <Search className="w-4 h-4 text-cyan-400" />
                <span className="text-sm">Search</span>
              </Link>
              <Link
                to="/admin/notifications"
                className="flex items-center gap-2 p-3 bg-slate-800/50 rounded-lg text-slate-300 hover:text-white hover:bg-slate-700/50 transition-colors"
              >
                <Bell className="w-4 h-4 text-cyan-400" />
                <span className="text-sm">Alerts</span>
              </Link>
            </div>
          </div>

          {/* Main Navigation */}
          <div className="flex-1 overflow-y-auto py-4">
            {/* Primary Nav Items */}
            <div className="px-4 mb-6">
              <p className="text-xs font-medium text-slate-500 uppercase tracking-wider mb-2">Main</p>
              <nav className="space-y-1">
                {mainNavItems.map(item => (
                  <Link
                    key={item.path}
                    to={item.path}
                    className={`flex items-center justify-between px-3 py-2.5 rounded-lg transition-colors ${
                      isActive(item.path)
                        ? 'bg-cyan-500/20 text-cyan-400'
                        : 'text-slate-300 hover:bg-slate-800/50 hover:text-white'
                    }`}
                  >
                    <div className="flex items-center gap-3">
                      <item.icon className="w-5 h-5" />
                      <span>{item.label}</span>
                    </div>
                    {item.badge && (
                      <span className="px-2 py-0.5 bg-cyan-500/20 text-cyan-400 text-xs rounded-full">
                        {item.badge}
                      </span>
                    )}
                  </Link>
                ))}
              </nav>
            </div>

            {/* Secondary Nav Items with Expandable Sections */}
            <div className="px-4">
              <p className="text-xs font-medium text-slate-500 uppercase tracking-wider mb-2">Sections</p>
              <nav className="space-y-1">
                {secondaryNavItems.map(item => (
                  <div key={item.label}>
                    <button
                      onClick={() => item.children && toggleExpanded(item.label)}
                      className={`w-full flex items-center justify-between px-3 py-2.5 rounded-lg transition-colors ${
                        expandedItems.includes(item.label)
                          ? 'bg-slate-800/50 text-white'
                          : 'text-slate-300 hover:bg-slate-800/50 hover:text-white'
                      }`}
                    >
                      <div className="flex items-center gap-3">
                        <item.icon className="w-5 h-5" />
                        <span>{item.label}</span>
                      </div>
                      {item.children && (
                        <ChevronRight className={`w-4 h-4 transition-transform ${
                          expandedItems.includes(item.label) ? 'rotate-90' : ''
                        }`} />
                      )}
                    </button>
                    {item.children && expandedItems.includes(item.label) && (
                      <div className="mt-1 ml-4 pl-4 border-l border-slate-700/50 space-y-1">
                        {item.children.map(child => (
                          <Link
                            key={child.path}
                            to={child.path}
                            className={`flex items-center gap-3 px-3 py-2 rounded-lg text-sm transition-colors ${
                              isActive(child.path)
                                ? 'bg-cyan-500/20 text-cyan-400'
                                : 'text-slate-400 hover:bg-slate-800/50 hover:text-white'
                            }`}
                          >
                            <child.icon className="w-4 h-4" />
                            <span>{child.label}</span>
                          </Link>
                        ))}
                      </div>
                    )}
                  </div>
                ))}
              </nav>
            </div>
          </div>

          {/* Menu Footer */}
          <div className="p-4 border-t border-slate-700/50">
            <Link
              to="/admin/settings"
              className="flex items-center gap-3 px-3 py-2.5 text-slate-300 hover:text-white transition-colors"
            >
              <Settings className="w-5 h-5" />
              <span>Settings</span>
            </Link>
            <button className="w-full flex items-center gap-3 px-3 py-2.5 text-slate-400 hover:text-red-400 transition-colors">
              <LogOut className="w-5 h-5" />
              <span>Sign Out</span>
            </button>
          </div>
        </div>
      </div>

      {/* Bottom Tab Bar for Mobile */}
      <div className="lg:hidden fixed bottom-0 left-0 right-0 z-40 bg-slate-900/95 backdrop-blur-sm border-t border-slate-700/50 safe-area-pb">
        <nav className="flex items-center justify-around py-2">
          {mainNavItems.slice(0, 5).map(item => (
            <Link
              key={item.path}
              to={item.path}
              className={`flex flex-col items-center gap-1 px-3 py-2 rounded-lg transition-colors ${
                isActive(item.path)
                  ? 'text-cyan-400'
                  : 'text-slate-400 hover:text-white'
              }`}
            >
              <div className="relative">
                <item.icon className="w-5 h-5" />
                {item.badge && (
                  <span className="absolute -top-1 -right-1 w-4 h-4 bg-cyan-500 text-[10px] text-white rounded-full flex items-center justify-center">
                    {item.badge > 9 ? '9+' : item.badge}
                  </span>
                )}
              </div>
              <span className="text-[10px]">{item.label}</span>
            </Link>
          ))}
        </nav>
      </div>
    </>
  );
}

// Hook to detect mobile viewport
export function useIsMobile() {
  const [isMobile, setIsMobile] = useState(false);

  useEffect(() => {
    const checkMobile = () => setIsMobile(window.innerWidth < 1024);
    checkMobile();
    window.addEventListener('resize', checkMobile);
    return () => window.removeEventListener('resize', checkMobile);
  }, []);

  return isMobile;
}

// Responsive container component
export function ResponsiveContainer({ 
  children,
  className = '' 
}: { 
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <div className={`
      px-4 sm:px-6 lg:px-8
      pt-16 pb-20 lg:pt-0 lg:pb-0
      ${className}
    `}>
      {children}
    </div>
  );
}

// Card grid that adapts to screen size
export function ResponsiveCardGrid({ 
  children,
  columns = { sm: 1, md: 2, lg: 3, xl: 4 }
}: { 
  children: React.ReactNode;
  columns?: { sm?: number; md?: number; lg?: number; xl?: number };
}) {
  return (
    <div className={`
      grid gap-4
      grid-cols-${columns.sm || 1}
      md:grid-cols-${columns.md || 2}
      lg:grid-cols-${columns.lg || 3}
      xl:grid-cols-${columns.xl || 4}
    `}>
      {children}
    </div>
  );
}

// Touch-friendly button sizes
export function MobileButton({
  children,
  onClick,
  variant = 'primary',
  size = 'md',
  fullWidth = false,
  className = '',
  ...props
}: {
  children: React.ReactNode;
  onClick?: () => void;
  variant?: 'primary' | 'secondary' | 'ghost' | 'danger';
  size?: 'sm' | 'md' | 'lg';
  fullWidth?: boolean;
  className?: string;
  [key: string]: unknown;
}) {
  const baseStyles = 'font-medium rounded-lg transition-colors focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-offset-slate-900 active:scale-[0.98]';
  
  const variants = {
    primary: 'bg-cyan-600 text-white hover:bg-cyan-700 focus:ring-cyan-500',
    secondary: 'bg-slate-700 text-white hover:bg-slate-600 focus:ring-slate-500',
    ghost: 'bg-transparent text-slate-300 hover:bg-slate-800 focus:ring-slate-500',
    danger: 'bg-red-600 text-white hover:bg-red-700 focus:ring-red-500',
  };

  const sizes = {
    sm: 'px-3 py-1.5 text-sm min-h-[32px]',
    md: 'px-4 py-2.5 text-sm min-h-[44px]', // 44px is recommended touch target
    lg: 'px-6 py-3 text-base min-h-[52px]',
  };

  return (
    <button
      onClick={onClick}
      className={`
        ${baseStyles}
        ${variants[variant]}
        ${sizes[size]}
        ${fullWidth ? 'w-full' : ''}
        ${className}
      `}
      {...props}
    >
      {children}
    </button>
  );
}

// Swipeable card for mobile interactions
export function SwipeableCard({
  children,
  onSwipeLeft,
  onSwipeRight,
  leftAction,
  rightAction,
}: {
  children: React.ReactNode;
  onSwipeLeft?: () => void;
  onSwipeRight?: () => void;
  leftAction?: { label: string; color: string };
  rightAction?: { label: string; color: string };
}) {
  const [startX, setStartX] = useState(0);
  const [currentX, setCurrentX] = useState(0);
  const [isSwiping, setIsSwiping] = useState(false);

  const handleTouchStart = (e: React.TouchEvent) => {
    setStartX(e.touches[0].clientX);
    setIsSwiping(true);
  };

  const handleTouchMove = (e: React.TouchEvent) => {
    if (!isSwiping) return;
    const diff = e.touches[0].clientX - startX;
    setCurrentX(Math.max(-100, Math.min(100, diff)));
  };

  const handleTouchEnd = () => {
    if (currentX < -50 && onSwipeLeft) {
      onSwipeLeft();
    } else if (currentX > 50 && onSwipeRight) {
      onSwipeRight();
    }
    setCurrentX(0);
    setIsSwiping(false);
  };

  return (
    <div className="relative overflow-hidden rounded-xl">
      {/* Action backgrounds */}
      <div className="absolute inset-y-0 left-0 w-24 bg-green-600 flex items-center justify-center">
        {rightAction && <span className="text-white text-sm font-medium">{rightAction.label}</span>}
      </div>
      <div className="absolute inset-y-0 right-0 w-24 bg-red-600 flex items-center justify-center">
        {leftAction && <span className="text-white text-sm font-medium">{leftAction.label}</span>}
      </div>
      
      {/* Card content */}
      <div
        onTouchStart={handleTouchStart}
        onTouchMove={handleTouchMove}
        onTouchEnd={handleTouchEnd}
        style={{ transform: `translateX(${currentX}px)` }}
        className="relative bg-slate-800 transition-transform"
      >
        {children}
      </div>
    </div>
  );
}

// Pull to refresh component
export function PullToRefresh({
  children,
  onRefresh,
  isRefreshing,
}: {
  children: React.ReactNode;
  onRefresh: () => Promise<void>;
  isRefreshing: boolean;
}) {
  const [pullDistance, setPullDistance] = useState(0);
  const [isPulling, setIsPulling] = useState(false);
  const threshold = 80;

  const handleTouchStart = () => {
    if (window.scrollY === 0) {
      setIsPulling(true);
    }
  };

  const handleTouchMove = (e: React.TouchEvent) => {
    if (!isPulling) return;
    const touch = e.touches[0];
    const distance = Math.min(touch.clientY - 100, 150);
    if (distance > 0) {
      setPullDistance(distance);
    }
  };

  const handleTouchEnd = async () => {
    if (pullDistance > threshold) {
      await onRefresh();
    }
    setPullDistance(0);
    setIsPulling(false);
  };

  return (
    <div
      onTouchStart={handleTouchStart}
      onTouchMove={handleTouchMove}
      onTouchEnd={handleTouchEnd}
    >
      {/* Pull indicator */}
      <div 
        className="flex items-center justify-center overflow-hidden transition-all"
        style={{ height: pullDistance }}
      >
        <div className={`${isRefreshing || pullDistance > threshold ? 'animate-spin' : ''}`}>
          <svg className="w-6 h-6 text-cyan-400" fill="none" viewBox="0 0 24 24">
            <circle cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="2" opacity="0.2" />
            <path d="M12 2a10 10 0 0 1 10 10" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
          </svg>
        </div>
      </div>
      {children}
    </div>
  );
}
