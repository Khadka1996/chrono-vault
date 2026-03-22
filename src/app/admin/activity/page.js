// src/app/admin/activity/page.js
/**
 * ACTIVITY LOG PAGE
 * Comprehensive audit trail of all admin actions
 * - Real-time activity monitoring
 * - Filter by action type, user, date range
 * - Severity indicators
 * - Export functionality
 * - Search capabilities
 */

'use client';

import { useAuth } from '@/app/context/AuthContext';
import { useAdmin } from '../context/AdminContext';
import { useAdminRoute } from '../hooks/useAdminRoute';
import { useState, useEffect, useMemo } from 'react';
import {
  Activity,
  Search,
  Filter,
  RefreshCw,
  Download,
  AlertCircle,
  CheckCircle,
  Clock,
  ChevronDown,
  ChevronUp,
  Calendar,
  User,
  Zap,
  LogOut,
  Lock,
  Unlock,
  UserX,
  Key,
  ShieldCheck,
  MoreVertical,
} from 'lucide-react';

export default function ActivityPage() {
  useAdminRoute('admin');
  
  const { user: currentUser } = useAuth();
  const { addNotification } = useAdmin();
  const [activities, setActivities] = useState([]);
  const [filteredActivities, setFilteredActivities] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  // Filters
  const [searchTerm, setSearchTerm] = useState('');
  const [actionFilter, setActionFilter] = useState('all');
  const [severityFilter, setSeverityFilter] = useState('all');
  const [dateRange, setDateRange] = useState('24h'); // 24h, 7d, 30d, all
  const [showFilters, setShowFilters] = useState(false);
  const [expandedActivity, setExpandedActivity] = useState(null);

  useEffect(() => {
    fetchActivities();
  }, [dateRange]);

  useEffect(() => {
    applyFilters();
  }, [activities, searchTerm, actionFilter, severityFilter]);

  const fetchActivities = async () => {
    try {
      setLoading(true);
      
      let limit = 100;
      if (dateRange === '24h') limit = 100;
      else if (dateRange === '7d') limit = 200;
      else if (dateRange === '30d') limit = 500;
      else limit = 1000;

      const response = await fetch(
        `${process.env.NEXT_PUBLIC_API_URL}/audit/timeline?limit=${limit}`,
        {
          credentials: 'include',
          headers: {
            'Content-Type': 'application/json',
          },
        }
      );

      if (!response.ok) {
        throw new Error('Failed to fetch activities');
      }

      const data = await response.json();
      const auditLog = data.auditLog || [];

      // Filter by date range
      const now = new Date();
      let filteredByDate = auditLog;

      if (dateRange !== 'all') {
        const hours = dateRange === '24h' ? 24 : dateRange === '7d' ? 168 : dateRange === '30d' ? 720 : 0;
        const cutoffTime = new Date(now.getTime() - hours * 60 * 60 * 1000);
        filteredByDate = auditLog.filter(a => new Date(a.timestamp) >= cutoffTime);
      }

      setActivities(filteredByDate);
    } catch (error) {
      console.error('Activity fetch error:', error);
      addNotification({
        type: 'error',
        message: 'Failed to load activities',
      });
    } finally {
      setLoading(false);
    }
  };

  const applyFilters = () => {
    let result = [...activities];

    // Search filter
    if (searchTerm) {
      result = result.filter(activity =>
        activity.action?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        activity.description?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        activity.userId?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        activity.ipAddress?.includes(searchTerm)
      );
    }

    // Action filter
    if (actionFilter !== 'all') {
      result = result.filter(activity =>
        activity.action?.toLowerCase() === actionFilter.toLowerCase()
      );
    }

    // Severity filter
    if (severityFilter !== 'all') {
      result = result.filter(activity =>
        activity.severity?.toLowerCase() === severityFilter.toLowerCase()
      );
    }

    setFilteredActivities(result);
  };

  const stats = useMemo(() => {
    const total = activities.length;
    const critical = activities.filter(a => a.severity === 'critical').length;
    const high = activities.filter(a => a.severity === 'high').length;
    const medium = activities.filter(a => a.severity === 'medium').length;
    const low = activities.filter(a => a.severity === 'low').length;

    return { total, critical, high, medium, low };
  }, [activities]);

  const getActivityIcon = (action) => {
    switch(action?.toLowerCase()) {
      case 'login':
        return <Zap className="w-4 h-4" />;
      case 'logout':
        return <LogOut className="w-4 h-4" />;
      case 'lock':
        return <Lock className="w-4 h-4" />;
      case 'unlock':
        return <Unlock className="w-4 h-4" />;
      case 'delete':
        return <UserX className="w-4 h-4" />;
      case 'permission_grant':
        return <Key className="w-4 h-4" />;
      case 'permission_revoke':
        return <Key className="w-4 h-4" />;
      case 'role_change':
        return <ShieldCheck className="w-4 h-4" />;
      default:
        return <Activity className="w-4 h-4" />;
    }
  };

  const getActivityColor = (severity) => {
    switch(severity?.toLowerCase()) {
      case 'critical':
        return 'bg-red-600/20 border-red-700/30 text-red-300';
      case 'high':
        return 'bg-orange-600/20 border-orange-700/30 text-orange-300';
      case 'medium':
        return 'bg-yellow-600/20 border-yellow-700/30 text-yellow-300';
      case 'low':
        return 'bg-green-600/20 border-green-700/30 text-green-300';
      default:
        return 'bg-blue-600/20 border-blue-700/30 text-blue-300';
    }
  };

  const uniqueActions = useMemo(() => {
    return [...new Set(activities.map(a => a.action))].sort();
  }, [activities]);

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-900 via-red-900 to-slate-900 flex items-center justify-center">
        <div className="text-center space-y-4">
          <div className="animate-spin text-red-500 text-4xl">⏳</div>
          <p className="text-red-300">Loading activities...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-red-900 to-slate-900">
      {/* Header */}
      <div className="sticky top-0 z-30 bg-black/80 backdrop-blur-xl border-b border-red-700/20">
        <div className="px-6 py-4 max-w-7xl mx-auto">
          <div className="flex items-center justify-between gap-4">
            <div>
              <h1 className="text-3xl font-bold text-red-50 flex items-center gap-2">
                <Activity className="w-8 h-8" />
                Activity Log
              </h1>
              <p className="text-sm text-red-300 mt-1">All admin actions and events</p>
            </div>
            <button
              onClick={fetchActivities}
              disabled={refreshing}
              className="flex items-center gap-2 px-4 py-2 bg-red-600 hover:bg-red-700 text-white font-medium rounded-lg transition-colors disabled:opacity-50"
            >
              <RefreshCw className={`w-4 h-4 ${refreshing ? 'animate-spin' : ''}`} />
              Refresh
            </button>
          </div>
        </div>
      </div>

      {/* Statistics */}
      <div className="px-6 py-6 max-w-7xl mx-auto">
        <div className="grid grid-cols-2 sm:grid-cols-5 gap-3">
          <div className="bg-gradient-to-br from-red-600/20 to-red-600/10 border border-red-700/40 rounded-lg p-3">
            <p className="text-xs text-red-400 font-semibold uppercase">Total</p>
            <p className="text-2xl font-bold text-red-50 mt-1">{stats.total}</p>
          </div>

          <div className="bg-gradient-to-br from-red-600/20 to-red-600/10 border border-red-700/40 rounded-lg p-3">
            <p className="text-xs text-red-400 font-semibold uppercase">Critical</p>
            <p className="text-2xl font-bold text-red-50 mt-1">{stats.critical}</p>
          </div>

          <div className="bg-gradient-to-br from-orange-600/20 to-orange-600/10 border border-orange-700/40 rounded-lg p-3">
            <p className="text-xs text-orange-400 font-semibold uppercase">High</p>
            <p className="text-2xl font-bold text-orange-50 mt-1">{stats.high}</p>
          </div>

          <div className="bg-gradient-to-br from-yellow-600/20 to-yellow-600/10 border border-yellow-700/40 rounded-lg p-3">
            <p className="text-xs text-yellow-400 font-semibold uppercase">Medium</p>
            <p className="text-2xl font-bold text-yellow-50 mt-1">{stats.medium}</p>
          </div>

          <div className="bg-gradient-to-br from-green-600/20 to-green-600/10 border border-green-700/40 rounded-lg p-3">
            <p className="text-xs text-green-400 font-semibold uppercase">Low</p>
            <p className="text-2xl font-bold text-green-50 mt-1">{stats.low}</p>
          </div>
        </div>
      </div>

      {/* Controls */}
      <div className="px-6 max-w-7xl mx-auto space-y-4">
        <div className="flex flex-col gap-4 lg:flex-row">
          {/* Search */}
          <div className="flex-1 flex items-center gap-3 bg-black/40 border border-red-700/30 rounded-lg px-4 py-3 hover:border-red-700/50 transition-colors">
            <Search className="w-5 h-5 text-red-400 flex-shrink-0" />
            <input
              type="text"
              placeholder="Search by action, user, or IP address..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="bg-transparent border-none outline-none flex-1 text-sm text-red-50 placeholder-red-400"
            />
            {searchTerm && (
              <button
                onClick={() => setSearchTerm('')}
                className="text-red-400 hover:text-red-300"
              >
                ✕
              </button>
            )}
          </div>

          {/* Date Range */}
          <select
            value={dateRange}
            onChange={(e) => setDateRange(e.target.value)}
            className="px-4 py-3 bg-red-600/20 border border-red-700/30 text-red-50 font-medium rounded-lg transition-colors"
          >
            <option value="24h">Last 24 Hours</option>
            <option value="7d">Last 7 Days</option>
            <option value="30d">Last 30 Days</option>
            <option value="all">All Time</option>
          </select>

          {/* Filter Button */}
          <button
            onClick={() => setShowFilters(!showFilters)}
            className="flex items-center gap-2 px-4 py-3 bg-red-600/20 hover:bg-red-600/30 border border-red-700/30 text-red-300 font-medium rounded-lg transition-colors"
          >
            <Filter className="w-4 h-4" />
            Filters
          </button>
        </div>

        {/* Filters Panel */}
        {showFilters && (
          <div className="bg-black/40 border border-red-700/30 rounded-lg p-4 space-y-3">
            <div className="grid grid-cols-2 gap-3">
              <select
                value={actionFilter}
                onChange={(e) => setActionFilter(e.target.value)}
                className="px-3 py-2 bg-red-600/20 border border-red-700/30 rounded text-sm text-red-50"
              >
                <option value="all">All Actions</option>
                {uniqueActions.map(action => (
                  <option key={action} value={action}>{action}</option>
                ))}
              </select>

              <select
                value={severityFilter}
                onChange={(e) => setSeverityFilter(e.target.value)}
                className="px-3 py-2 bg-red-600/20 border border-red-700/30 rounded text-sm text-red-50"
              >
                <option value="all">All Severities</option>
                <option value="critical">Critical</option>
                <option value="high">High</option>
                <option value="medium">Medium</option>
                <option value="low">Low</option>
              </select>
            </div>
          </div>
        )}
      </div>

      {/* Activity List */}
      <div className="px-6 py-6 max-w-7xl mx-auto space-y-3">
        {filteredActivities.length === 0 ? (
          <div className="bg-black/40 border border-red-700/30 rounded-xl p-12 text-center">
            <AlertCircle className="w-12 h-12 text-red-400/30 mx-auto mb-3" />
            <p className="text-red-300">No activities found</p>
          </div>
        ) : (
          filteredActivities.map((activity, idx) => (
            <div
              key={idx}
              className={`${getActivityColor(activity.severity)} border rounded-lg overflow-hidden`}
            >
              {/* Row */}
              <div className="px-4 py-3 flex items-center justify-between">
                <div className="flex-1 min-w-0 flex items-start gap-3">
                  <div className="flex-shrink-0 mt-1">
                    {getActivityIcon(activity.action)}
                  </div>
                  <div className="min-w-0 flex-1">
                    <h3 className="font-semibold text-sm capitalize">{activity.action}</h3>
                    <p className="text-xs opacity-80">{activity.description || 'Activity logged'}</p>
                    <div className="flex items-center gap-3 mt-1 text-xs opacity-70 flex-wrap">
                      {activity.userId && <span>User: {activity.userId}</span>}
                      {activity.ipAddress && <span>IP: {activity.ipAddress}</span>}
                    </div>
                  </div>
                </div>

                <div className="flex-shrink-0 ml-4 text-right">
                  <span className="text-xs font-semibold opacity-80 block">
                    {activity.timestamp ? new Date(activity.timestamp).toLocaleDateString() : '-'}
                  </span>
                  <span className="text-xs opacity-70 block">
                    {activity.timestamp ? new Date(activity.timestamp).toLocaleTimeString() : '-'}
                  </span>
                </div>

                <button
                  onClick={() => setExpandedActivity(expandedActivity === idx ? null : idx)}
                  className="flex-shrink-0 ml-2 p-2 hover:bg-black/20 rounded transition-colors"
                >
                  {expandedActivity === idx ? (
                    <ChevronUp className="w-4 h-4" />
                  ) : (
                    <ChevronDown className="w-4 h-4" />
                  )}
                </button>
              </div>

              {/* Expanded Details */}
              {expandedActivity === idx && (
                <div className="border-t border-current/30 bg-black/20 px-4 py-3 space-y-2 text-xs">
                  <div className="grid grid-cols-2 gap-2">
                    {activity.severity && (
                      <div>
                        <p className="font-semibold opacity-80">Severity</p>
                        <p className="capitalize">{activity.severity}</p>
                      </div>
                    )}
                    {activity.userId && (
                      <div>
                        <p className="font-semibold opacity-80">User ID</p>
                        <code className="bg-black/40 px-2 py-1 rounded break-all">{activity.userId}</code>
                      </div>
                    )}
                    {activity.ipAddress && (
                      <div>
                        <p className="font-semibold opacity-80">IP Address</p>
                        <p>{activity.ipAddress}</p>
                      </div>
                    )}
                    {activity.userAgent && (
                      <div>
                        <p className="font-semibold opacity-80">User Agent</p>
                        <p className="break-all">{activity.userAgent}</p>
                      </div>
                    )}
                  </div>
                  {activity.metadata && (
                    <div>
                      <p className="font-semibold opacity-80 mb-1">Metadata</p>
                      <pre className="bg-black/40 px-2 py-1 rounded overflow-auto text-xs">
                        {JSON.stringify(activity.metadata, null, 2)}
                      </pre>
                    </div>
                  )}
                </div>
              )}
            </div>
          ))
        )}
      </div>
    </div>
  );
}
