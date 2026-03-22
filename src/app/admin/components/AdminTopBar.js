'use client';

import { useState, useMemo, useEffect, useRef } from 'react';
import { usePathname, useRouter } from 'next/navigation';
import { useAuth } from '@/app/context/AuthContext';
import { useAdmin } from '../context/AdminContext';
import { adminAPI } from '@/app/utils/api';
import { Search, X, ChevronRight, Bell, Settings, User, LogOut, Home, Users, Package, ShoppingCart, Globe, BarChart2, Shield, Activity } from 'lucide-react';

const AdminTopBar = () => {
  const pathname = usePathname();
  const router = useRouter();
  const { user, logout } = useAuth();
  const { notifications, removeNotification, clearNotifications } = useAdmin();
  
  const [searchQuery, setSearchQuery] = useState('');
  const [showUserMenu, setShowUserMenu] = useState(false);
  const [showNotifications, setShowNotifications] = useState(false);
  const [clearingNotifications, setClearingNotifications] = useState(false);
  const userMenuRef = useRef(null);
  const notificationsRef = useRef(null);

  // Close menus when clicking outside
  useEffect(() => {
    const handleClickOutside = (event) => {
      if (userMenuRef.current && !userMenuRef.current.contains(event.target)) {
        setShowUserMenu(false);
      }
      if (notificationsRef.current && !notificationsRef.current.contains(event.target)) {
        setShowNotifications(false);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  // Handle clearing all notifications (both local and backend)
  const handleClearAll = async () => {
    try {
      setClearingNotifications(true);
      
      // Call backend to clear all notifications
      const response = await adminAPI.clearAllAdminNotifications();
      
      if (response.success) {
        console.log('✅ Cleared all notifications:', response.message);
        // Also clear from local state
        clearNotifications();
        setShowNotifications(false);
      } else {
        console.error('Failed to clear notifications:', response.message);
      }
    } catch (error) {
      console.error('Error clearing notifications:', error);
    } finally {
      setClearingNotifications(false);
    }
  };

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
    if (pathname === '/admin/dashboard') return <Home size={20} />;
    if (pathname.includes('/users')) return <Users size={20} />;
    if (pathname.includes('/products')) return <Package size={20} />;
    if (pathname.includes('/orders')) return <ShoppingCart size={20} />;
    if (pathname.includes('/global')) return <Globe size={20} />;
    if (pathname.includes('/settings')) return <Settings size={20} />;
    return <Activity size={20} />;
  };

  const getUserInitials = (name) => name ? name.split(' ').map(n => n[0]).join('').toUpperCase() : 'A';

  return (
    <header className="h-20 flex items-center justify-between px-4 bg-black/80 backdrop-blur-xl border-b border-red-900/20">
      {/* Left: Page Title with Icon */}
        

        {/* Breadcrumbs */}
        {breadcrumbs.length > 0 && (
          <div className="hidden lg:flex items-center space-x-2 ml-4 pl-4 border-l border-red-900/20">
            <ChevronRight className="text-red-900 w-4 h-4" />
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
     

      {/* Right: Actions */}
      <div className="flex items-center space-x-4">
        {/* Search */}
        <div className="relative hidden lg:block">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-red-500/50 w-4 h-4" />
          <input 
            type="text"
            placeholder="Search admin..."
            className="bg-red-950/10 border border-red-900/30 rounded-full py-2 pl-10 pr-4 text-sm text-red-100 focus:outline-none focus:border-red-600/50 w-64 transition-all"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
          />
          {searchQuery && (
            <button 
              onClick={() => setSearchQuery('')}
              className="absolute right-3 top-1/2 -translate-y-1/2 p-0.5 hover:bg-red-600/10 rounded-full"
            >
              <X size={14} className="text-red-400" />
            </button>
          )}
        </div>

        {/* Notifications */}
        <div className="relative" ref={notificationsRef}>
          <button 
            onClick={() => setShowNotifications(!showNotifications)}
            className="relative p-2.5 rounded-xl bg-red-950/10 border border-red-900/20 text-red-400 hover:text-red-100 hover:bg-red-600/10 transition-colors"
          >
            <Bell size={20} />
            {notifications.length > 0 && (
              <span className="absolute top-1 right-1 w-5 h-5 bg-red-500 rounded-full border-2 border-black flex items-center justify-center text-xs font-bold text-white">
                {notifications.length > 9 ? '9+' : notifications.length}
              </span>
            )}
          </button>

          {showNotifications && (
            <div className="absolute right-0 mt-2 w-80 bg-black border border-red-900/40 rounded-xl shadow-2xl z-[100] max-h-[500px] overflow-hidden flex flex-col animate-in fade-in zoom-in-95 duration-200">
              {/* Header */}
              <div className="px-4 py-3 border-b border-red-900/20 bg-black/80 backdrop-blur-xl flex items-center justify-between flex-shrink-0">
                <h3 className="font-bold text-red-100">Notifications</h3>
                {notifications.length > 0 && (
                  <button
                    onClick={handleClearAll}
                    disabled={clearingNotifications}
                    className="text-xs text-red-500 hover:text-red-300 font-medium transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    {clearingNotifications ? 'Clearing...' : 'Clear All'}
                  </button>
                )}
              </div>

              {/* Notifications List - Scrollable */}
              {notifications.length > 0 ? (
                <div className="overflow-y-auto flex-1 divide-y divide-red-900/20">
                  {notifications.map((notification) => {
                    const bgColorClass = 
                      notification.type === 'success' ? 'hover:bg-green-900/20' :
                      notification.type === 'error' ? 'hover:bg-red-900/20' :
                      notification.type === 'warning' ? 'hover:bg-yellow-900/20' :
                      'hover:bg-blue-900/20';
                    
                    const textColor =
                      notification.type === 'success' ? 'text-green-400' :
                      notification.type === 'error' ? 'text-red-400' :
                      notification.type === 'warning' ? 'text-yellow-400' :
                      'text-blue-400';
                    
                    const iconBg =
                      notification.type === 'success' ? 'bg-green-600/20' :
                      notification.type === 'error' ? 'bg-red-600/20' :
                      notification.type === 'warning' ? 'bg-yellow-600/20' :
                      'bg-blue-600/20';

                    const icon = 
                      notification.type === 'success' ? '✓' :
                      notification.type === 'error' ? '✕' :
                      notification.type === 'warning' ? '⚠' : 'ℹ';

                    return (
                      <div 
                        key={notification.id} 
                        className={`p-3 flex items-start gap-3 ${bgColorClass} transition-colors group ${notification.link ? 'cursor-pointer' : ''}`}
                        onClick={() => {
                          if (notification.link) {
                            setShowNotifications(false);
                            router.push(notification.link);
                          }
                        }}
                      >
                        <div className={`w-8 h-8 rounded-full ${iconBg} flex items-center justify-center text-sm font-bold flex-shrink-0 ${textColor}`}>
                          {icon}
                        </div>
                        <div className="flex-1 min-w-0">
                          <p className="text-sm text-red-100 leading-snug break-words">
                            {notification.message}
                          </p>
                          <p className="text-xs text-red-600/60 mt-1">
                            just now
                          </p>
                        </div>
                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                            removeNotification(notification.id);
                          }}
                          className="p-1 opacity-0 group-hover:opacity-100 hover:bg-red-600/20 rounded text-red-400 hover:text-red-300 flex-shrink-0 transition-all"
                        >
                          <X size={14} />
                        </button>
                      </div>
                    );
                  })}
                </div>
              ) : (
                <div className="p-8 text-center text-red-600 flex-1 flex flex-col items-center justify-center">
                  <Bell size={32} className="mb-2 opacity-40" />
                  <p className="text-sm">No notifications yet</p>
                </div>
              )}
              
              {/* Footer - View All */}
              {notifications.length > 0 && (
                <div className="px-4 py-2.5 border-t border-red-900/20 bg-black/80 backdrop-blur-xl text-center flex-shrink-0">
                  <button 
                    onClick={() => {
                      router.push('/admin/notifications');
                      setShowNotifications(false);
                    }}
                    className="text-sm text-red-500 hover:text-red-300 font-medium transition-colors"
                  >
                    View All Notifications
                  </button>
                </div>
              )}
            </div>
          )}
        </div>

        {/* User Dropdown */}
        <div className="relative" ref={userMenuRef}>
          <button 
            onClick={() => setShowUserMenu(!showUserMenu)}
            className="flex items-center space-x-3 p-1 pr-3 rounded-full bg-red-950/20 border border-red-900/30 hover:border-red-600/50 transition-all"
          >
            <div className="w-8 h-8 rounded-full bg-gradient-to-tr from-red-600 to-red-800 flex items-center justify-center text-xs font-bold text-white">
              {getUserInitials(user?.username)}
            </div>
            <span className="text-sm font-medium text-red-100 hidden sm:block">{user?.username || 'Admin'}</span>
          </button>

          {showUserMenu && (
            <div className="absolute right-0 mt-3 w-56 bg-black border border-red-900/40 rounded-2xl shadow-2xl z-[100] p-2 animate-in fade-in zoom-in-95 duration-200">
              {/* User Info */}
              <div className="px-4 py-3 border-b border-red-900/20 mb-1">
                <div className="flex items-center space-x-3 mb-2">
                  <div className="w-10 h-10 rounded-full bg-gradient-to-tr from-red-600 to-red-800 flex items-center justify-center text-sm font-bold text-white">
                    {getUserInitials(user?.username)}
                  </div>
                  <div>
                    <p className="text-sm font-medium text-red-100">{user?.username || 'Admin'}</p>
                    <p className="text-xs text-red-500 font-medium uppercase">Super Admin</p>
                  </div>
                </div>
                <p className="text-xs text-red-500 font-bold uppercase tracking-widest">Active Session</p>
                <p className="text-sm text-red-300 truncate">{user?.email || 'admin@chronovault.com'}</p>
              </div>
              
              {/* Menu Items */}
              <div className="space-y-1">
                <button className="w-full flex items-center space-x-3 px-4 py-2.5 text-sm text-gray-400 hover:text-red-100 hover:bg-red-600/10 rounded-xl transition-all">
                  <User size={16} />
                  <span>Your Profile</span>
                </button>
                <button className="w-full flex items-center space-x-3 px-4 py-2.5 text-sm text-gray-400 hover:text-red-100 hover:bg-red-600/10 rounded-xl transition-all">
                  <Settings size={16} />
                  <span>Account Settings</span>
                </button>
                <button className="w-full flex items-center space-x-3 px-4 py-2.5 text-sm text-gray-400 hover:text-red-100 hover:bg-red-600/10 rounded-xl transition-all">
                  <Shield size={16} />
                  <span>Security</span>
                </button>
              </div>
              
              {/* Logout */}
              <div className="mt-2 pt-2 border-t border-red-900/20">
                <button 
                  onClick={logout}
                  className="w-full flex items-center space-x-3 px-4 py-2.5 text-sm text-red-500 hover:bg-red-500/10 rounded-xl transition-all"
                >
                  <LogOut size={16} />
                  <span>Sign Out</span>
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </header>
  );
};

export default AdminTopBar;