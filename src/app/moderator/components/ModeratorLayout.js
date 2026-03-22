'use client';

import { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth } from '../../context/AuthContext';
import { useModerator } from '../context/ModeratorContext';
import ModeratorSidebar from './ModeratorSidebar';
import ModeratorTopBar from './ModeratorTopBar';

export default function ModeratorLayout({ children }) {
  const { sidebarCollapsed } = useModerator();
  const { user, loading } = useAuth();
  const router = useRouter();

  // Strictly protect moderator routes
  useEffect(() => {
    if (!loading) {
      if (!user) {
        router.push('/auth/login');
        return;
      }

      const userRole = user?.role?.toLowerCase();
      if (userRole !== 'moderator' && userRole !== 'admin') {
        router.push('/dashboard');
        return;
      }
    }
  }, [user, loading, router]);

  // Show loading while checking auth
  if (loading) {
    return (
      <div className="min-h-screen bg-black flex items-center justify-center">
        <div className="text-center">
          <div className="w-12 h-12 mx-auto mb-4 border-4 border-red-900/30 border-t-red-600 rounded-full animate-spin" />
          <p className="text-red-200">Verifying access...</p>
        </div>
      </div>
    );
  }

  // Don't render if not authenticated
  if (!user) {
    return null;
  }

  return (
    <div className="min-h-screen bg-black text-red-50 font-sans selection:bg-red-600/30">
      {/* FIXED SIDEBAR */}
      <ModeratorSidebar />

      {/* MAIN CONTENT WRAPPER */}
      <div 
        className={`flex flex-col min-h-screen transition-all duration-500 cubic-bezier(0.4, 0, 0.2, 1) ${
          sidebarCollapsed ? 'ml-20' : 'ml-64'
        }`}
      >
        {/* TOP BAR - Sticky */}
        <div className="sticky top-0 z-40 bg-black/60 backdrop-blur-xl border-b border-red-900/20">
          <ModeratorTopBar />
        </div>

        {/* MAIN PAGE CONTENT */}
        <main className="flex-1 p-4 md:p-8 relative">
          <div className="max-w-7xl mx-auto">
            {children}
          </div>
        </main>
      </div>
    </div>
  );
}
