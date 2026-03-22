'use client';

import { useState, useRef, useEffect } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useModerator } from '../context/ModeratorContext';
import { useAuth } from '@/app/context/AuthContext';
import {
  Home,
  Users,
  LogOut,
  FileText,
  Menu,
  X,
  ChevronRight,
  Activity,
  CheckSquare2,
} from 'lucide-react';

const ModeratorSidebar = () => {
  const pathname = usePathname();
  const { sidebarCollapsed, setSidebarCollapsed } = useModerator();
  const { user, logout } = useAuth();
  const [hoveredItem, setHoveredItem] = useState(null);
  const [isMobile, setIsMobile] = useState(false);

  useEffect(() => {
    const checkMobile = () => setIsMobile(window.innerWidth < 1024);
    checkMobile();
    window.addEventListener('resize', checkMobile);
    return () => window.removeEventListener('resize', checkMobile);
  }, []);

  // Moderator menu items (only what moderators need)
  const menuItems = [
    {
      label: 'Dashboard',
      icon: <Home size={20} />,
      href: '/moderator/dashboard',
      key: 'dashboard',
    },
    {
      label: 'Tasks',
      icon: <CheckSquare2 size={20} />,
      href: '/moderator/tasks',
      key: 'tasks',
    },
    {
      label: 'Users',
      icon: <Users size={20} />,
      href: '/moderator/users',
      key: 'users',
    },
    {
      label: 'Audit Logs',
      icon: <FileText size={20} />,
      href: '/moderator/audit-logs',
      key: 'audit-logs',
    },
  ];

  const isActive = (href) => pathname === href;

  const handleLogout = async () => {
    await logout();
  };

  return (
    <aside
      className={`fixed left-0 top-0 h-screen bg-black border-r border-red-900/20 transition-all duration-500 cubic-bezier(0.4, 0, 0.2, 1) z-50 ${
        sidebarCollapsed ? 'w-20' : 'w-64'
      }`}
    >
      {/* HEADER */}
      <div className="h-20 flex items-center justify-between px-4 border-b border-red-900/20">
        {!sidebarCollapsed && (
          <h1 className="text-lg font-bold text-red-100">ModeratorHub</h1>
        )}
        <button
          onClick={() => setSidebarCollapsed(!sidebarCollapsed)}
          className="p-2 hover:bg-red-600/10 rounded-lg transition-colors text-red-200"
          aria-label="Toggle sidebar"
        >
          {sidebarCollapsed ? <Menu size={20} /> : <X size={20} />}
        </button>
      </div>

      {/* MENU ITEMS */}
      <nav className="flex-1 overflow-y-auto py-4 space-y-2 px-2">
        {menuItems.map((item) => (
          <Link key={item.key} href={item.href}>
            <div
              className={`
                flex items-center w-full px-4 py-2.5 transition-all duration-200 cursor-pointer
                group relative min-h-[40px] rounded-lg
                ${isActive(item.href)
                  ? 'bg-red-600/20 text-red-100 font-semibold border-l-2 border-red-500'
                  : 'text-red-200 hover:bg-red-600/10 hover:text-red-100'
                }
                ${sidebarCollapsed ? 'flex-col justify-center px-1 py-4' : 'px-4'}
              `}
              onMouseEnter={() => setHoveredItem(item.key)}
              onMouseLeave={() => setHoveredItem(null)}
            >
              <div className={`flex items-center w-full ${sidebarCollapsed ? 'flex-col justify-center' : 'space-x-4'}`}>
                <div className="flex-shrink-0">{item.icon}</div>
                {!sidebarCollapsed && (
                  <span className="text-sm truncate">{item.label}</span>
                )}
              </div>
            </div>
          </Link>
        ))}
      </nav>

      {/* DIVIDER */}
      <div className="border-t border-red-900/20" />

      {/* USER SECTION */}
      <div className="p-4 border-t border-red-900/20">
        {!sidebarCollapsed && (
          <div className="mb-4 p-3 bg-red-950/20 rounded-lg border border-red-900/30">
            <div className="text-xs text-red-400 mb-1">Logged in as</div>
            <div className="text-sm font-medium text-red-100 truncate">{user?.username || 'Moderator'}</div>
            <div className="text-xs text-red-500 mt-0.5">
              {user?.role?.charAt(0).toUpperCase()}{user?.role?.slice(1)}
            </div>
          </div>
        )}
        <button
          onClick={handleLogout}
          className={`
            w-full flex items-center gap-3 px-4 py-2.5 rounded-lg
            bg-red-600/20 hover:bg-red-600/30 text-red-300 hover:text-red-100
            transition-all duration-200 font-medium text-sm
            ${sidebarCollapsed ? 'justify-center' : ''}
          `}
        >
          <LogOut size={18} />
          {!sidebarCollapsed && 'Logout'}
        </button>
      </div>
    </aside>
  );
};

export default ModeratorSidebar;
