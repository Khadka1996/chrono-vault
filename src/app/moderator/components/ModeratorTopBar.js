'use client';

import { useState, useMemo, useEffect, useRef } from 'react';
import { usePathname, useRouter } from 'next/navigation';
import { useAuth } from '@/app/context/AuthContext';
import { useModerator } from '../context/ModeratorContext';
import { Search, ChevronRight, User, LogOut, Home, Users, FileText, Menu, CheckSquare2 } from 'lucide-react';

const ModeratorTopBar = () => {
  const pathname = usePathname();
  const router = useRouter();
  const { user, logout } = useAuth();
  const { sidebarCollapsed } = useModerator();
  
  const [searchQuery, setSearchQuery] = useState('');
  const [showUserMenu, setShowUserMenu] = useState(false);
  const userMenuRef = useRef(null);

  // Close menu when clicking outside
  useEffect(() => {
    const handleClickOutside = (event) => {
      if (userMenuRef.current && !userMenuRef.current.contains(event.target)) {
        setShowUserMenu(false);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const breadcrumbs = useMemo(() => {
    const paths = pathname.split('/').filter(Boolean);
    return paths.slice(1).map((path, i) => ({
      name: path.replace(/-/g, ' ').replace(/\b\w/g, l => l.toUpperCase()),
      href: '/' + paths.slice(0, i + 2).join('/'),
      isLast: i === paths.length - 2
    }));
  }, [pathname]);

  const getPageTitle = () => {
    const paths = pathname.split('/').filter(Boolean);
    if (paths.length < 2) return 'Dashboard';
    
    const lastPath = paths[paths.length - 1];
    return lastPath.replace(/-/g, ' ').replace(/\b\w/g, l => l.toUpperCase());
  };

  const getPageIcon = () => {
    if (pathname === '/moderator/dashboard') return <Home size={20} />;
    if (pathname.includes('/tasks')) return <CheckSquare2 size={20} />;
    if (pathname.includes('/users')) return <Users size={20} />;
    if (pathname.includes('/audit-logs')) return <FileText size={20} />;
    return <Menu size={20} />;
  };

  return (
    <header className="h-20 flex items-center justify-between px-4 md:px-8 bg-black/80 backdrop-blur-xl border-b border-red-900/20">
      {/* Left: Page Title with Icon */}
      <div className="flex items-center gap-3 min-w-0">
        <div className="text-red-400">{getPageIcon()}</div>
        <h1 className="text-lg md:text-xl font-bold text-red-100 truncate">
          {getPageTitle()}
        </h1>

        {/* Breadcrumbs */}
        {breadcrumbs.length > 0 && (
          <div className="hidden lg:flex items-center space-x-2 ml-4 pl-4 border-l border-red-900/20">
            <nav className="flex items-center space-x-2">
              {breadcrumbs.slice(0, 2).map((bc, i) => (
                <div key={i} className="flex items-center space-x-2">
                  <span className={`text-sm whitespace-nowrap ${bc.isLast ? 'text-red-100 font-medium' : 'text-red-900'}`}>
                    {bc.name}
                  </span>
                  {!bc.isLast && <ChevronRight className="text-red-900 w-3 h-3" />}
                </div>
              ))}
            </nav>
          </div>
        )}
      </div>

      {/* Right: Actions */}
      <div className="flex items-center space-x-4 ml-4">
        {/* Search */}
        <div className="relative hidden lg:block">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-red-500/50 w-4 h-4" />
          <input 
            type="text"
            placeholder="Search..."
            className="bg-red-950/10 border border-red-900/30 rounded-full py-2 pl-10 pr-4 text-sm text-red-100 placeholder-red-900/50 focus:outline-none focus:border-red-600/50 w-48 transition-all"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
          />
        </div>

        {/* User Menu */}
        <div className="relative" ref={userMenuRef}>
          <button
            onClick={() => setShowUserMenu(!showUserMenu)}
            className="flex items-center gap-2 px-4 py-2 rounded-lg bg-red-950/20 border border-red-900/30 hover:bg-red-950/40 transition-colors text-red-100"
          >
            <User size={18} />
            <span className="hidden sm:inline text-sm truncate max-w-[150px]">
              {user?.username || 'User'}
            </span>
          </button>

          {/* User Menu Dropdown */}
          {showUserMenu && (
            <div className="absolute right-0 mt-2 w-48 bg-black border border-red-900/30 rounded-lg shadow-xl z-50">
              <div className="p-4 border-b border-red-900/20">
                <div className="text-xs text-red-400 mb-1">Logged in as</div>
                <div className="text-sm font-medium text-red-100">{user?.username}</div>
                <div className="text-xs text-red-500 mt-1">
                  {user?.role?.charAt(0).toUpperCase()}{user?.role?.slice(1)}
                </div>
              </div>

              <button
                onClick={async () => {
                  setShowUserMenu(false);
                  await logout();
                }}
                className="w-full flex items-center gap-2 px-4 py-3 text-red-300 hover:text-red-100 hover:bg-red-600/10 transition-colors text-sm"
              >
                <LogOut size={16} />
                Logout
              </button>
            </div>
          )}
        </div>
      </div>
    </header>
  );
};

export default ModeratorTopBar;
