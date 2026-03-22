//src/app/admin/dashboard/page.js
'use client';

import { useAuth } from '@/app/context/AuthContext';
import { useAdmin } from '../context/AdminContext';
import { useAdminRoute } from '../hooks/useAdminRoute';
import { useState, useEffect, useMemo } from 'react';
import {
  Users,
  UserCheck,
  ShieldCheck,
  Package,
  AlertCircle,
  TrendingUp,
  Eye,
  Activity,
  ArrowRight,
  BarChart3,
  RefreshCw,
  CheckCircle,
  Clock,
} from 'lucide-react';
import Link from 'next/link';

export default function AdminDashboard() {
  // Protected route - redirects to login if not authenticated/admin
  useAdminRoute('admin');
  
  const { user } = useAuth();
  const { addNotification } = useAdmin();
  const [metrics, setMetrics] = useState(null);
  const [stats, setStats] = useState(null);
  const [recentActivities, setRecentActivities] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  useEffect(() => {
    fetchDashboardData();
  }, []);

  const fetchDashboardData = async () => {
    try {
      setRefreshing(true);
      
      // Fetch dashboard metrics from single endpoint that now includes all data
      const metricsRes = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/admin/security/dashboard?hours=24`, {
        credentials: 'include',
        headers: { 'Content-Type': 'application/json' },
      }).catch(() => null);

      // Fetch total user counts by role for stats cards
      const [usersRes, modsRes, adminsRes] = await Promise.all([
        fetch(`${process.env.NEXT_PUBLIC_API_URL}/admin/users/list?limit=100&page=1`, {
          credentials: 'include',
        }).catch(() => null),
        fetch(`${process.env.NEXT_PUBLIC_API_URL}/admin/users/list-moderators?limit=100&page=1`, {
          credentials: 'include',
        }).catch(() => null),
        fetch(`${process.env.NEXT_PUBLIC_API_URL}/admin/users/list-admins?limit=100&page=1`, {
          credentials: 'include',
        }).catch(() => null),
      ]);

      // Process metrics - now includes totalUsers, totalProducts from backend
      if (metricsRes?.ok) {
        const data = await metricsRes.json();
        const summaryData = data.data?.summary || {};
        
        setMetrics({
          totalUsers: summaryData.totalUsers || 0,
          totalProducts: summaryData.totalProducts || 0,
          criticalEvents: summaryData.criticalSecurityEvents || 0,
          recentViews: summaryData.pageViews || 0,
        });

        const activities = (data.data?.topSecurityEvents || []).slice(0, 5).map((event, idx) => ({
          id: idx + 1,
          user: 'System',
          action: event._id.replace(/_/g, ' ').toUpperCase(),
          time: `${event.count} events`,
        }));

        setRecentActivities(activities.length > 0 ? activities : getDefaultActivities());
      } else {
        setMetrics({ totalUsers: 0, totalProducts: 0, criticalEvents: 0, recentViews: 0 });
      }

      // Process user stats by role
      let statsData = { 
        users: { total: 0, active: 0 }, 
        moderators: { total: 0, active: 0 }, 
        admins: { total: 0, active: 0 } 
      };
      
      if (usersRes?.ok) {
        const data = await usersRes.json();
        const allUsers = data.data || [];
        statsData.users = {
          total: data.pagination?.total || allUsers.length,
          active: allUsers.filter(u => u.active).length
        };
      }
      
      if (modsRes?.ok) {
        const data = await modsRes.json();
        const allMods = data.data || [];
        statsData.moderators = {
          total: data.pagination?.total || allMods.length,
          active: allMods.filter(m => m.active).length
        };
      }
      
      if (adminsRes?.ok) {
        const data = await adminsRes.json();
        const allAdmins = data.data || [];
        statsData.admins = {
          total: data.pagination?.total || allAdmins.length,
          active: allAdmins.filter(a => a.active).length
        };
      }

      setStats(statsData);
      setLoading(false);
    } catch (error) {
      console.error('Dashboard error:', error);
      addNotification({
        type: 'error',
        message: 'Failed to load dashboard data',
      });
      setLoading(false);
    } finally {
      setRefreshing(false);
    }
  };

  const getDefaultActivities = () => {
    const now = new Date();
    return [
      {
        id: 1,
        user: 'System',
        action: 'LATEST DASHBOARD LOAD',
        time: new Date(now.getTime()).toLocaleTimeString()
      },
      {
        id: 2,
        user: 'System',
        action: 'USER ACTIVITY TRACKING',
        time: 'Active'
      },
      {
        id: 3,
        user: 'System',
        action: 'SECURITY MONITORING',
        time: 'Running'
      }
    ];
  };

  return (
    <div className="px-6 py-8 space-y-6">
      {/* Header with Refresh */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold text-red-50 flex items-center gap-2">
            <BarChart3 className="w-8 h-8" />
            Admin Dashboard
          </h1>
          <p className="text-xs sm:text-sm text-red-300 mt-1">Real-time system overview and management • Last updated: {new Date().toLocaleString()}</p>
        </div>
        <button
          onClick={fetchDashboardData}
          disabled={refreshing || loading}
          className="flex items-center gap-2 px-3 sm:px-4 py-2 bg-red-600 hover:bg-red-700 text-white font-medium rounded-lg transition-colors disabled:opacity-50 text-xs sm:text-sm"
        >
          <RefreshCw className={`w-4 h-4 ${refreshing || loading ? 'animate-spin' : ''}`} />
          Refresh
        </button>
      </div>

      {/* User Type Stats */}
      {loading ? (
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 sm:gap-4">
          {[1, 2, 3].map((i) => (
            <div key={i} className="bg-black/40 border border-red-700/30 rounded-xl p-4 animate-pulse">
              <div className="h-4 bg-red-700/20 rounded w-1/2 mb-4"></div>
              <div className="h-8 bg-red-700/20 rounded w-1/3 mb-2"></div>
              <div className="h-3 bg-red-700/20 rounded w-1/4"></div>
            </div>
          ))}
        </div>
      ) : stats && (
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 sm:gap-4">
          <Link
            href="/admin/users"
            className="bg-blue-600/5 border border-blue-700/40 hover:border-blue-700/50 rounded-xl p-4 transition-colors cursor-pointer group"
          >
            <div className="flex items-center justify-between mb-2">
              <h3 className="text-xs sm:text-sm font-semibold text-blue-300">Regular Users</h3>
              <Users className="w-5 h-5 text-blue-500 group-hover:scale-110 transition-transform" />
            </div>
            <p className="text-2xl sm:text-3xl font-bold text-blue-50">{stats.users.total}</p>
            <p className="text-xs text-green-400 mt-1">📊 {stats.users.active} active ({Math.round((stats.users.active / stats.users.total) * 100) || 0}%)</p>
          </Link>

          <Link
            href="/admin/moderators"
            className="bg-cyan-600/5 border border-cyan-700/40 hover:border-cyan-700/50 rounded-xl p-4 transition-colors cursor-pointer group"
          >
            <div className="flex items-center justify-between mb-2">
              <h3 className="text-xs sm:text-sm font-semibold text-cyan-300">Moderators</h3>
              <UserCheck className="w-5 h-5 text-cyan-500 group-hover:scale-110 transition-transform" />
            </div>
            <p className="text-2xl sm:text-3xl font-bold text-cyan-50">{stats.moderators.total}</p>
            <p className="text-xs text-green-400 mt-1">📊 {stats.moderators.active} active ({Math.round((stats.moderators.active / stats.moderators.total) * 100) || 0}%)</p>
          </Link>

          <Link
            href="/admin/admins"
            className="bg-purple-600/5 border border-purple-700/40 hover:border-purple-700/50 rounded-xl p-4 transition-colors cursor-pointer group"
          >
            <div className="flex items-center justify-between mb-2">
              <h3 className="text-xs sm:text-sm font-semibold text-purple-300">Administrators</h3>
              <ShieldCheck className="w-5 h-5 text-purple-500 group-hover:scale-110 transition-transform" />
            </div>
            <p className="text-2xl sm:text-3xl font-bold text-purple-50">{stats.admins.total}</p>
            <p className="text-xs text-green-400 mt-1">📊 {stats.admins.active} active ({Math.round((stats.admins.active / stats.admins.total) * 100) || 0}%)</p>
          </Link>
        </div>
      )}

      {/* Metrics Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <MetricCard
          title="Total Users"
          value={metrics?.totalUsers || stats?.users?.total || 0}
          icon={Users}
          trend={stats ? `${stats.users.active} active` : 'Loading...'}
          href="/admin/users"
          loading={loading}
        />
        <MetricCard
          title="Total Products"
          value={metrics?.totalProducts || 0}
          icon={Package}
          trend="Available"
          href="/admin/products"
          loading={loading}
        />
        <MetricCard
          title="Security Events (24h)"
          value={metrics?.criticalEvents || 0}
          icon={AlertCircle}
          isAlert={metrics?.criticalEvents > 5}
          trend={metrics?.criticalEvents > 5 ? "⚠️ Review needed" : "✓ Secure"}
          href="/admin/security"
          loading={loading}
        />
        <MetricCard
          title="Page Views (24h)"
          value={metrics?.recentViews || 0}
          icon={Eye}
          trend="Total interactions"
          loading={loading}
        />
      </div>

          {/* Content Grid */}
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            {/* Recent Activities */}
            <div className="lg:col-span-2 bg-black/40 border border-red-700/30 rounded-xl p-4 sm:p-6 hover:border-red-700/50 transition-colors">
              <div className="flex items-center justify-between mb-4">
                <h2 className="text-base sm:text-lg font-bold text-red-50 flex items-center gap-2">
                  <Activity className="w-5 h-5" />
                  Recent Activities
                </h2>
                <Link
                  href="/admin/audit-logs"
                  className="text-red-400 hover:text-red-300 text-xs sm:text-sm font-medium"
                >
                  View all →
                </Link>
              </div>

              <div className="space-y-3">
                {loading ? (
                  [1, 2, 3].map((i) => (
                    <div key={i} className="p-3 bg-red-600/5 border border-red-700/20 rounded-lg animate-pulse">
                      <div className="h-4 bg-red-700/20 rounded w-1/3 mb-2"></div>
                      <div className="h-3 bg-red-700/20 rounded w-1/4"></div>
                    </div>
                  ))
                ) : recentActivities.length > 0 ? (
                  recentActivities.map((activity) => (
                    <div
                      key={activity.id}
                      className="flex items-center justify-between p-3 bg-red-600/5 border border-red-700/20 rounded-lg hover:border-red-600/40 hover:bg-red-600/10 transition-colors"
                    >
                      <div>
                        <p className="text-sm font-semibold text-red-50">{activity.action}</p>
                        <p className="text-xs text-red-400">by {activity.user}</p>
                      </div>
                      <p className="text-xs text-red-500">{activity.time}</p>
                    </div>
                  ))
                ) : (
                  <div className="p-4 text-center text-red-400">
                    <p className="text-sm">No recent activities yet</p>
                  </div>
                )}
              </div>
            </div>

            {/* Quick Actions */}
            <div className="bg-black/40 border border-red-700/30 rounded-xl p-4 sm:p-6 hover:border-red-700/50 transition-colors">
              <h2 className="text-base sm:text-lg font-bold text-red-50 mb-4">Quick Actions</h2>
              <div className="space-y-2">
                <QuickActionButton
                  label="View All Users"
                  href="/admin/users"
                  icon={Users}
                />
                <QuickActionButton
                  label="Manage Products"
                  href="/admin/products"
                  icon={Package}
                />
                <QuickActionButton
                  label="Security Dashboard"
                  href="/admin/security"
                  icon={AlertCircle}
                />
                <QuickActionButton
                  label="Audit Logs"
                  href="/admin/audit-logs"
                  icon={Activity}
                />
              </div>
            </div>
          </div>
    </div>
  );
}

function MetricCard({ title, value, icon: Icon, trend, isAlert, href, loading }) {
  const bgColor = isAlert
    ? 'bg-red-600/5 border-red-700/40 hover:bg-red-600/10'
    : 'bg-black/40 border-red-700/30 hover:border-red-700/50';

  const content = (
    <div className={`border rounded-xl p-4 sm:p-6 transition-all ${bgColor}`}>
      <div className="flex items-start justify-between mb-4">
        <h3 className="text-xs sm:text-sm font-semibold text-red-300">{title}</h3>
        <Icon className="w-5 h-5 text-red-500 flex-shrink-0" />
      </div>
      {loading ? (
        <>
          <div className="h-8 bg-red-700/20 rounded animate-pulse mb-3 w-1/3"></div>
          <div className="h-3 bg-red-700/20 rounded animate-pulse w-1/2"></div>
        </>
      ) : (
        <>
          <p className="text-2xl sm:text-3xl font-bold text-red-50">{typeof value === 'number' ? value.toLocaleString() : value}</p>
          {trend && <p className="text-xs text-green-400 mt-3">{trend}</p>}
        </>
      )}
    </div>
  );

  return href ? <Link href={href}>{content}</Link> : content;
}

function QuickActionButton({ label, href, icon: Icon }) {
  return (
    <Link
      href={href}
      className="flex items-center justify-between p-3 sm:p-4 bg-red-600/5 border border-red-700/20 rounded-lg hover:bg-red-600/10 hover:border-red-600/40 transition-colors group"
    >
      <span className="flex items-center gap-3 min-w-0">
        <Icon className="w-4 h-4 text-red-500 flex-shrink-0" />
        <span className="text-xs sm:text-sm font-medium text-red-50 truncate">{label}</span>
      </span>
      <ArrowRight className="w-4 h-4 text-red-500 group-hover:translate-x-1 transition-transform flex-shrink-0 ml-2" />
    </Link>
  );
}