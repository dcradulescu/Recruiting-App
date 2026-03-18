import { Bell, Search, User, LogOut } from 'lucide-react';
import { useState } from 'react';

interface HeaderProps {
  title: string;
  subtitle?: string;
}

export default function Header({ title, subtitle }: HeaderProps) {
  const [showProfileMenu, setShowProfileMenu] = useState(false);

  return (
    <header className="bg-background-card border-b border-border shadow-soft">
      <div className="flex items-center justify-between px-8 py-4">
        {/* Title */}
        <div>
          <h1 className="text-[28px] font-semibold text-text-primary">{title}</h1>
          {subtitle && <p className="text-sm text-text-secondary mt-1">{subtitle}</p>}
        </div>

        {/* Actions */}
        <div className="flex items-center space-x-4">
          {/* Search */}
          <div className="relative">
            <input
              type="text"
              placeholder="Search..."
              className="w-64 pl-10 pr-4 py-2 text-sm border border-border bg-white rounded-input focus:outline-none focus:ring-2 focus:ring-pastel-blue text-text-primary placeholder:text-text-muted"
            />
            <Search className="absolute left-3 top-2.5 w-4 h-4 text-text-muted" />
          </div>

          {/* Notifications */}
          <button className="relative p-2 text-text-secondary hover:bg-background-secondary rounded-button transition-colors">
            <Bell className="w-5 h-5" />
            <span className="absolute top-1 right-1 w-2 h-2 bg-button-danger rounded-full"></span>
          </button>

          {/* Profile */}
          <div className="relative">
            <button
              onClick={() => setShowProfileMenu(!showProfileMenu)}
              className="flex items-center space-x-3 p-2 hover:bg-background-secondary rounded-button transition-colors"
            >
              <div className="w-8 h-8 bg-frame-gradient rounded-icon flex items-center justify-center shadow-soft">
                <User className="w-4 h-4 text-text-primary" />
              </div>
              <div className="text-left hidden md:block">
                <p className="text-sm font-medium text-text-primary">Admin User</p>
                <p className="text-xs text-text-secondary">Administrator</p>
              </div>
            </button>

            {showProfileMenu && (
              <div className="absolute right-0 mt-2 w-48 bg-background-card rounded-panel shadow-hover border border-border py-1 z-50">
                <button className="w-full px-4 py-2 text-sm text-left text-text-primary hover:bg-background-secondary flex items-center space-x-2">
                  <User className="w-4 h-4" />
                  <span>Profile</span>
                </button>
                <button className="w-full px-4 py-2 text-sm text-left text-text-primary hover:bg-background-secondary flex items-center space-x-2">
                  <LogOut className="w-4 h-4" />
                  <span>Logout</span>
                </button>
              </div>
            )}
          </div>
        </div>
      </div>
    </header>
  );
}
