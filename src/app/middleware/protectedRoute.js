//src/app/middleware/protectedRoute.js
'use client';

import { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/app/context/AuthContext';

/**
 * HOC to protect routes and redirect based on user role
 * Admins and Moderators -> /dashboard
 * Regular users -> /profile
 */
export function withProtectedRoute(Component, requiredRole = null) {
  return function ProtectedRoute(props) {
    const router = useRouter();
    const { user, isLoggedIn, loading } = useAuth();

    useEffect(() => {
      if (loading) return;

      // Not logged in - redirect to login
      if (!isLoggedIn) {
        router.push('/auth/login');
        return;
      }

      // Role-based redirect
      const userRole = user?.role?.toLowerCase() || 'user';
      
      if (requiredRole) {
        const requiredRoles = Array.isArray(requiredRole) ? requiredRole : [requiredRole];
        if (!requiredRoles.includes(userRole)) {
          // User doesn't have required role
          router.push('/');
          return;
        }
      }
    }, [isLoggedIn, loading, user, router]);

    if (loading) {
      return (
        <div className="min-h-screen bg-gradient-to-br from-amber-900 via-amber-800 to-amber-950 flex items-center justify-center">
          <div className="text-center">
            <div className="animate-spin rounded-full h-16 w-16 border-b-2 border-amber-300 mx-auto mb-4"></div>
            <p className="text-amber-100">Loading...</p>
          </div>
        </div>
      );
    }

    if (!isLoggedIn) {
      return null;
    }

    return <Component {...props} />;
  };
}
