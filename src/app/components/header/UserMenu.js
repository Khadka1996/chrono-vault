// coincollection/src/app/components/header/UserMenu.js
'use client';

import { User, LogIn, UserPlus, Settings, LogOut, Star, ChevronRight, Coins, History, Award } from 'lucide-react';
import { useState, useEffect, useRef } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useAuth } from '../../context/AuthContext';

export default function UserMenu() {
  const [open, setOpen] = useState(false);
  const { user, isLoggedIn, logout, loading } = useAuth();
  const menuRef = useRef(null);
  const pathname = usePathname();

  // Toggle menu
  const toggleMenu = () => {
    setOpen(prev => !prev);
  };

  // Close menu
  const closeMenu = () => {
    setOpen(false);
  };

  // Handle click outside
  useEffect(() => {
    const handleClickOutside = (event) => {
      if (menuRef.current && !menuRef.current.contains(event.target)) {
        closeMenu();
      }
    };

    if (open) {
      document.addEventListener('mousedown', handleClickOutside);
      // Prevent body scroll but preserve position
      const scrollY = window.scrollY;
      document.body.style.position = 'fixed';
      document.body.style.top = `-${scrollY}px`;
      document.body.style.left = '0';
      document.body.style.right = '0';
      document.body.style.overflow = 'hidden';
    }

    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
      // Restore scroll
      if (open) {
        const scrollY = document.body.style.top;
        document.body.style.position = '';
        document.body.style.top = '';
        document.body.style.left = '';
        document.body.style.right = '';
        document.body.style.overflow = '';
        window.scrollTo(0, parseInt(scrollY || '0') * -1);
      }
    };
  }, [open]);

  // Handle Escape key
  useEffect(() => {
    const handleEscape = (event) => {
      if (event.key === 'Escape' && open) {
        closeMenu();
      }
    };

    if (open) {
      document.addEventListener('keydown', handleEscape);
      return () => document.removeEventListener('keydown', handleEscape);
    }
  }, [open]);

  // Close menu on route change
  useEffect(() => {
    closeMenu();
  }, [pathname]);

  // Handle logout
  const handleLogout = async () => {
    await logout();
    closeMenu();
  };

  // Loading state
  if (loading) {
    return (
      <div className="p-2">
        <div className="w-10 h-10 rounded-full bg-amber-300/20 animate-pulse" />
      </div>
    );
  }

  // Menu items for logged in users - Only items available in backend
  const loggedInMenuItems = [];

  // Bottom menu items - Only items available in backend
  const bottomMenuItems = [
    { icon: <Settings size={18} />, label: 'Settings', href: '/settings', color: 'bg-gray-50 text-gray-600' },
  ];

  // Guest menu items
  const guestMenuItems = [
    { icon: <Star size={18} />, label: 'Featured', href: '/collections/featured', color: 'bg-amber-50 text-amber-600' },
    { icon: <Coins size={18} />, label: 'Gold Coins', href: '/category/gold', color: 'bg-yellow-50 text-yellow-600' },
    { icon: <History size={18} />, label: 'Recently Viewed', href: '/recent', color: 'bg-blue-50 text-blue-600' },
    { icon: <Award size={18} />, label: 'Top Collections', href: '/collections/top', color: 'bg-emerald-50 text-emerald-600' },
  ];

  return (
    <div ref={menuRef} className="relative">
      {/* User Menu Button */}
      <button
        onClick={toggleMenu}
        className="p-2 rounded-lg hover:bg-gray-100 transition-colors relative min-w-[44px] min-h-[44px] flex items-center justify-center"
        aria-label="User menu"
        aria-haspopup="menu"
        aria-expanded={open}
      >
        <div className="relative">
          {/* Profile Image or First Letter */}
          <div className="w-9 h-9 rounded-full flex items-center justify-center bg-gradient-to-br from-amber-400 to-amber-600 text-white font-bold text-sm overflow-hidden">
            {user?.avatar ? (
              <img 
                src={user.avatar} 
                alt="Profile" 
                className="w-full h-full object-cover"
              />
            ) : (
              <span>{(user?.fullName || user?.username || 'U')[0].toUpperCase()}</span>
            )}
          </div>
          
          {/* Online indicator for logged in users */}
          {isLoggedIn && (
            <div className="absolute -bottom-1 -right-1 w-3 h-3 bg-green-500 rounded-full border-2 border-white shadow-sm"></div>
          )}
        </div>
      </button>

      {/* Dropdown Menu */}
      {open && (
        <div className="fixed md:absolute inset-0 md:inset-auto md:right-0 md:top-full md:mt-2 md:w-80 bg-white z-50 md:rounded-xl md:shadow-2xl md:border md:border-gray-200">
          {/* Mobile Header */}
          <div className="flex items-center justify-between p-4 border-b border-gray-200 md:hidden bg-white">
            <h2 className="text-lg font-semibold text-gray-900">Account</h2>
            <button
              onClick={closeMenu}
              className="p-2 hover:bg-gray-100 rounded-lg"
              aria-label="Close menu"
            >
              <svg className="w-5 h-5 text-gray-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
              </svg>
            </button>
          </div>

          {/* Scrollable Content */}
          <div className="h-[calc(100vh-60px)] md:h-auto md:max-h-[80vh] overflow-y-auto">
            {isLoggedIn ? (
              // Logged In State
              <>
                {/* User Profile Header */}
                <div className="p-5 border-b border-gray-100">
                  <div className="flex items-center space-x-4">
                    <div className="relative">
                      <div className="w-14 h-14 rounded-full bg-gradient-to-br from-amber-400 to-amber-600 flex items-center justify-center text-xl font-bold text-white overflow-hidden">
                        {user?.avatar ? (
                          <img 
                            src={user.avatar} 
                            alt="Profile" 
                            className="w-full h-full object-cover"
                          />
                        ) : (
                          <span>{(user?.fullName || user?.username || 'U')[0].toUpperCase()}</span>
                        )}
                      </div>
                      <div className="absolute -bottom-1 -right-1 w-5 h-5 bg-green-500 rounded-full border-2 border-white"></div>
                    </div>
                    <div className="flex-1 min-w-0">
                      <h3 className="font-bold text-gray-900 text-lg truncate">{user?.fullName || user?.username || 'User'}</h3>
                      <p className="text-sm text-gray-600 truncate mt-0.5">{user?.email}</p>
                      <div className="flex items-center gap-2 mt-3">
                        <span className="text-xs bg-gray-100 text-gray-800 px-3 py-1 rounded-full font-medium capitalize">
                          {user?.role || 'User'}
                        </span>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Quick Stats */}
                <div className="px-5 py-4 border-b border-gray-100">
                  <div className="grid grid-cols-3 gap-4 text-center">
                    <div>
                      <div className="text-xl font-bold text-gray-900">{user?.collections || 0}</div>
                      <div className="text-xs text-gray-500 mt-1">Collection</div>
                    </div>
                    <div>
                      <div className="text-xl font-bold text-gray-900">{user?.wishlist || 0}</div>
                      <div className="text-xs text-gray-500 mt-1">Wishlist</div>
                    </div>
                    <div>
                      <div className="text-xl font-bold text-gray-900">{user?.orders || 0}</div>
                      <div className="text-xs text-gray-500 mt-1">Orders</div>
                    </div>
                  </div>
                </div>

                {/* Scrollable Menu Items */}
                <div className="py-2">
                  {loggedInMenuItems.map((item) => (
                    <Link
                      key={item.label}
                      href={item.href}
                      onClick={closeMenu}
                      className="flex items-center justify-between px-5 py-3 hover:bg-gray-50 transition-colors active:bg-gray-100"
                    >
                      <div className="flex items-center space-x-3">
                        <div className={`p-2 rounded-lg ${item.color}`}>
                          {item.icon}
                        </div>
                        <span className="font-medium text-gray-900">
                          {item.label}
                        </span>
                      </div>
                      <div className="flex items-center gap-2">
                        {item.badge > 0 && (
                          <span className="px-2 py-1 text-xs bg-gray-100 text-gray-800 rounded-full min-w-[24px] text-center font-medium">
                            {item.badge}
                          </span>
                        )}
                        <ChevronRight size={16} className="text-gray-400" />
                      </div>
                    </Link>
                  ))}
                </div>

                {/* Bottom Menu Items */}
                <div className="border-t border-gray-100 py-2">
                  <Link
                    href="/profile"
                    onClick={closeMenu}
                    className="flex items-center justify-between px-5 py-3 hover:bg-gray-50 transition-colors active:bg-gray-100"
                  >
                    <div className="flex items-center space-x-3">
                      <div className="p-2 rounded-lg bg-blue-50 text-blue-600">
                        <User size={18} />
                      </div>
                      <span className="font-medium text-gray-900">My Profile</span>
                    </div>
                    <ChevronRight size={16} className="text-gray-400" />
                  </Link>
                  <Link
                    href="/settings"
                    onClick={closeMenu}
                    className="flex items-center justify-between px-5 py-3 hover:bg-gray-50 transition-colors active:bg-gray-100"
                  >
                    <div className="flex items-center space-x-3">
                      <div className="p-2 rounded-lg bg-gray-100 text-gray-600">
                        <Settings size={18} />
                      </div>
                      <span className="font-medium text-gray-900">Settings</span>
                    </div>
                    <ChevronRight size={16} className="text-gray-400" />
                  </Link>
                </div>

                {/* Logout Button */}
                <div className="p-5 border-t border-gray-100 bg-gray-50">
                  <button
                    onClick={handleLogout}
                    className="w-full flex items-center justify-center gap-3 px-4 py-3 border border-gray-300 hover:bg-white rounded-lg font-medium text-gray-700 transition-colors active:bg-gray-100"
                  >
                    <LogOut size={18} className="text-gray-600" />
                    Sign Out
                  </button>
                </div>
              </>
            ) : (
              // Guest State
              <div className="p-5">
                <div className="text-center mb-6">
                  <div className="w-16 h-16 mx-auto mb-4 rounded-full bg-amber-600 flex items-center justify-center">
                    <User size={28} className="text-white" />
                  </div>
                  <h3 className="text-lg font-semibold text-gray-900 mb-2">
                    Welcome, Collector
                  </h3>
                  <p className="text-gray-600 text-sm">
                    Sign in to track your collection and wishlist
                  </p>
                </div>

                <div className="space-y-3 mb-6">
                  <Link
                    href="/auth/login"
                    onClick={closeMenu}
                    className="block w-full py-3.5 bg-gradient-to-r from-amber-500 to-amber-600 hover:from-amber-600 hover:to-amber-700 text-white rounded-lg font-semibold transition-colors text-center flex items-center justify-center gap-2 active:from-amber-700 active:to-amber-800 shadow-md"
                  >
                    <LogIn size={18} />
                    Sign In
                  </Link>

                  <div className="relative py-3">
                    <div className="absolute inset-0 flex items-center">
                      <div className="w-full border-t border-gray-200"></div>
                    </div>
                    <div className="relative flex justify-center text-xs">
                      <span className="px-3 bg-white text-gray-500">New collector?</span>
                    </div>
                  </div>

                  <Link
                    href="/auth/register"
                    onClick={closeMenu}
                    className="block w-full py-3.5 border-2 border-amber-600 hover:bg-amber-50 text-amber-700 rounded-lg font-semibold transition-colors text-center flex items-center justify-center gap-2 active:bg-amber-100"
                  >
                    <UserPlus size={18} />
                    Create Account
                  </Link>
                </div>

                {/* Guest Quick Links */}
                <div className="pt-4 border-t border-gray-100">
                  <p className="text-xs font-medium text-gray-500 mb-3">Quick Access</p>
                  <div className="grid grid-cols-2 gap-2">
                    {guestMenuItems.map((item) => (
                      <Link
                        key={item.label}
                        href={item.href}
                        onClick={closeMenu}
                        className="p-3 text-center hover:bg-gray-50 rounded-lg transition-colors active:bg-gray-100"
                      >
                        <div className={`p-2 rounded-lg ${item.color} inline-flex mb-2`}>
                          {item.icon}
                        </div>
                        <p className="text-xs font-medium text-gray-700">
                          {item.label}
                        </p>
                      </Link>
                    ))}
                  </div>

                  <div className="mt-4 text-center">
                    <Link
                      href="/collection/guest"
                      onClick={closeMenu}
                      className="text-sm text-gray-600 hover:text-gray-900 transition-colors inline-flex items-center gap-1 active:text-black"
                    >
                      Browse as guest
                      <ChevronRight size={14} />
                    </Link>
                  </div>
                </div>
              </div>
            )}
          </div>

          {/* Mobile Bottom Safe Area */}
          <div className="md:hidden h-6 bg-white"></div>
        </div>
      )}
    </div>
  );
}