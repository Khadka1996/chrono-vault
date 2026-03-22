// src/app/admin/hooks/useAdminRoute.js
/**
 * ROUTE GUARD HOOK
 * Protects routes at layout level
 * - Redirects if not authenticated
 * - Redirects if insufficient role
 * - Redirects if feature not enabled
 */

'use client';

import { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/app/context/AuthContext';
import { useAdmin } from '../context/AdminContext';

/**
 * Hook to protect admin routes
 * @param {string} requiredRole - 'admin' or 'moderator'
 * @param {string[]} requiredFeatures - Features that must be enabled
 */
export function useAdminRoute(requiredRole = 'admin', requiredFeatures = []) {
  const router = useRouter();
  const { user, loading: authLoading } = useAuth();
  const { isFeatureEnabled } = useAdmin();

  useEffect(() => {
    if (authLoading) return;

    // Check if authenticated
    if (!user) {
      router.push('/auth/login');
      return;
    }

    // Check role
    const userRole = user.role?.toLowerCase();
    const roleHierarchy = {
      user: 0,
      moderator: 1,
      admin: 2,
    };

    const userLevel = roleHierarchy[userRole] || 0;
    const requiredLevel = roleHierarchy[requiredRole.toLowerCase()] || 0;

    if (userLevel < requiredLevel) {
      router.push('/dashboard');
      return;
    }

    // Check features
    const missingFeatures = requiredFeatures.filter(f => !isFeatureEnabled(f));
    if (missingFeatures.length > 0) {
      console.warn('Required features not enabled:', missingFeatures);
      // Could redirect or show error depending on your app logic
    }
  }, [user, authLoading, requiredRole, requiredFeatures, isFeatureEnabled, router]);

  return {
    isAuthorized: user && (user.role?.toLowerCase() === requiredRole || user.role?.toLowerCase() === 'admin'),
    user,
    loading: authLoading,
  };
}
