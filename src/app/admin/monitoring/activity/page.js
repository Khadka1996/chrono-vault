// src/app/admin/monitoring/activity/page.js
/**
 * ACTIVITY MONITORING DASHBOARD
 * - User activity tracking
 * - Action distribution and frequency
 * - Severity level distribution
 * - Time-based activity patterns
 * - Geographic distribution
 * - Most active users
 */

'use client';

import { useAuth } from '@/app/context/AuthContext';
import { useAdmin } from '../../context/AdminContext';
import { useAdminRoute } from '../../hooks/useAdminRoute';
import { useState, useEffect, useMemo, useCallback } from 'react';
import {
  Activity,
  TrendingUp,
  AlertCircle,
  Clock,
  BarChart3,
  LineChart as LineChartIcon,
  Shield,
  User,
  Users,
  CheckCircle,
  AlertTriangle,
  RefreshCw,
  Filter,
  Search,
  Globe,
} from 'lucide-react';
import {
  BarChart,
  Bar,
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
} from 'recharts';

export default function ActivityMonitoringPage() {
  useAdminRoute('admin');
  
  const { user } = useAuth();
  const { addNotification } = useAdmin();
  const [activityData, setActivityData] = useState([]);
  const [filteredActivity, setFilteredActivity] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  
  // Statistics
  const [stats, setStats] = useState({
    totalEvents: 0,
    failedEvents: 0,
    successRate: 0,
    avgResponseTime: 0,
    criticalCount: 0,
    highCount: 0,
    uniqueUsers: 0,
  });

  // Charts data
  const [activityTimeline, setActivityTimeline] = useState([]);
  const [actionDistribution, setActionDistribution] = useState([]);
  const [severityDistribution, setSeverityDistribution] = useState([]);
  const [userActivity, setUserActivity] = useState([]);
  const [geolocationData, setGeolocationData] = useState([]);
  
  // Filters
  const [searchTerm, setSearchTerm] = useState('');
  const [severityFilter, setSeverityFilter] = useState('all');
  const [timeRange, setTimeRange] = useState('24h');
  const [sortBy, setSortBy] = useState('timestamp');
  const [sortOrder, setSortOrder] = useState('desc');
  const [expandedActivity, setExpandedActivity] = useState(null);
  const [pageNum, setPageNum] = useState(1);
  const itemsPerPage = 10;

  // Fetch activity metrics
  const fetchActivityMetrics = useCallback(async () => {
    try {
      setLoading(true);

      const hours = timeRange === '24h' ? 24 : timeRange === '7d' ? 168 : 720;
      
      const url = new URL(`${process.env.NEXT_PUBLIC_API_URL}/audit/metrics`);
      url.searchParams.append('hours', hours.toString());
      
      console.log('🚀 Fetching activity metrics from:', url.toString());
      
      const res = await fetch(url.toString(), {
        method: 'GET',
        credentials: 'include',
        headers: { 
          'Content-Type': 'application/json',
          'Accept': 'application/json',
        },
      });

      if (!res.ok) {
        const errorText = await res.text();
        console.error('❌ Error response body:', errorText);
        throw new Error(`Failed to fetch activity metrics: ${res.status} ${res.statusText}`);
      }

      const data = await res.json();
      console.log('📊 Activity Metrics Response:', data);

      if (!data.metrics) {
        console.warn('⚠️ No metrics data in response');
        addNotification({
          type: 'warning',
          message: 'No activity data available',
        });
        setActivityData([]);
        setLoading(false);
        return;
      }

      // Extract activity data from metrics
      const metrics = data.metrics;

      // Set overall stats
      setStats({
        totalEvents: metrics.totalEvents || 0,
        failedEvents: metrics.failedEvents || 0,
        successRate: metrics.successRate || 0,
        avgResponseTime: metrics.avgResponseTime || 0,
        criticalCount: 0, // Will be calculated from distribution
        highCount: 0, // Will be calculated from distribution
        uniqueUsers: metrics.uniqueUsers || 0,
      });

      // Process action distribution
      const actionDist = metrics.actionDistribution || [];
      setActionDistribution(actionDist.slice(0, 10));

      // Process severity distribution
      const severityDist = metrics.severityDistribution || [];
      const severityData = severityDist.map(item => ({
        name: item._id || 'Unknown',
        value: item.count || 0,
        color: getSeverityColor(item._id),
      }));
      setSeverityDistribution(severityData);

      // Calculate critical and high counts
      const criticalItem = severityDist.find(s => s._id === 'CRITICAL');
      const highItem = severityDist.find(s => s._id === 'HIGH');
      
      setStats(prev => ({
        ...prev,
        criticalCount: criticalItem?.count || 0,
        highCount: highItem?.count || 0,
      }));

      // Process activity timeline
      const timeline = metrics.hourlyActivity || [];
      setActivityTimeline(timeline);

      // Process user activity
      const userAct = metrics.userActivityStats || [];
      const formattedUsers = userAct.map(u => ({
        userId: u.userId,
        username: u.username || 'Unknown',
        email: u.email || 'N/A',
        activityCount: u.activityCount || 0,
        lastActivity: u.lastActivity ? new Date(u.lastActivity).toLocaleString() : 'N/A',
      }));
      setUserActivity(formattedUsers);

      // Process geolocation data
      const geoloc = metrics.geolocationStats || [];
      setGeolocationData(geoloc.slice(0, 10));

      // Format activity records for display
      const activityRecords = actionDist.map((action, idx) => ({
        id: `${action._id}-${idx}`,
        action: action._id || 'Unknown',
        count: action.count || 0,
        percentage: ((action.count / metrics.totalEvents) * 100).toFixed(2),
      }));

      setActivityData(activityRecords);
      setPageNum(1);
    } catch (error) {
      console.error('❌ Error fetching activity metrics:', error);
      addNotification({
        type: 'error',
        message: 'Failed to load activity metrics: ' + (error.message || 'Unknown error'),
      });
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, [timeRange, addNotification]);

  useEffect(() => {
    fetchActivityMetrics();
  }, [fetchActivityMetrics]);

  useEffect(() => {
    applyFilters();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [activityData, searchTerm, severityFilter, sortBy, sortOrder]);

  const getSeverityColor = (severity) => {
    const colors = {
      CRITICAL: '#dc2626',
      HIGH: '#ea580c',
      MEDIUM: '#f59e0b',
      LOW: '#84cc16',
    };
    return colors[severity] || '#6b7280';
  };

  const getSeverityBgColor = (severity) => {
    const colors = {
      CRITICAL: 'bg-red-900/30 border-red-700/50',
      HIGH: 'bg-orange-900/30 border-orange-700/50',
      MEDIUM: 'bg-yellow-900/30 border-yellow-700/50',
      LOW: 'bg-green-900/30 border-green-700/50',
    };
    return colors[severity] || 'bg-gray-900/30 border-gray-700/50';
  };

  const applyFilters = () => {
    let result = [...activityData];

    // Search filter
    if (searchTerm) {
      const term = searchTerm.toLowerCase();
      result = result.filter(activity =>
        activity.action.toLowerCase().includes(term)
      );
    }

    // Sorting
    result.sort((a, b) => {
      let compareValue = 0;

      switch (sortBy) {
        case 'count':
          compareValue = a.count - b.count;
          break;
        case 'action':
          compareValue = a.action.localeCompare(b.action);
          break;
        default:
          compareValue = 0;
      }

      return sortOrder === 'desc' ? -compareValue : compareValue;
    });

    setFilteredActivity(result);
    setPageNum(1);
  };

  const paginatedActivity = useMemo(() => {
    const start = (pageNum - 1) * itemsPerPage;
    return filteredActivity.slice(start, start + itemsPerPage);
  }, [filteredActivity, pageNum]);

  const totalPages = Math.ceil(filteredActivity.length / itemsPerPage);

  const CustomTooltip = ({ active, payload, label }) => {
    if (active && payload && payload.length) {
      return (
        <div className="bg-black/90 border border-red-700/50 rounded-lg p-3 shadow-lg">
          <p className="text-sm font-medium text-red-50">{label}</p>
          {payload.map((entry, index) => (
            <p key={index} className="text-xs" style={{ color: entry.color }}>
              {entry.name}: {entry.value}
            </p>
          ))}
        </div>
      );
    }
    return null;
  };

  const ActivityItem = ({ activity, isExpanded, onToggle }) => (
    <div
      className={`border transition-all cursor-pointer ${
        isExpanded
          ? 'bg-red-900/20 border-red-600'
          : 'bg-black/40 border-red-700/30 hover:border-red-600/50'
      } rounded-lg p-4`}
      onClick={onToggle}
    >
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-4 flex-1">
          <Activity className="w-5 h-5 text-red-400 flex-shrink-0" />
          <div className="flex-1 min-w-0">
            <h3 className="font-semibold text-red-50 truncate">{activity.action}</h3>
            <p className="text-xs text-red-400 mt-1">
              {activity.count} occurrences ({activity.percentage}%)
            </p>
          </div>
        </div>
        <div className="text-right ml-4">
          <p className="text-lg font-bold text-red-400">{activity.count}</p>
        </div>
      </div>

      {isExpanded && (
        <div className="mt-4 pt-4 border-t border-red-700/30 space-y-2">
          <div className="grid grid-cols-2 gap-2 text-sm">
            <div>
              <p className="text-red-400 text-xs">Action Type</p>
              <p className="text-red-50 font-mono text-sm">{activity.action}</p>
            </div>
            <div>
              <p className="text-red-400 text-xs">Total Occurrences</p>
              <p className="text-red-50 font-bold text-lg">{activity.count}</p>
            </div>
            <div className="col-span-2">
              <p className="text-red-400 text-xs">Percentage of Total Activity</p>
              <p className="text-red-50">{activity.percentage}%</p>
            </div>
          </div>
        </div>
      )}
    </div>
  );

  return (
    <div className="min-h-screen bg-gradient-to-b from-black via-black to-red-950/20 py-8 px-6">
      <div className="max-w-7xl mx-auto space-y-8">
        {/* HEADER */}
        <div className="space-y-2">
          <div className="flex items-center gap-3">
            <Activity className="w-8 h-8 text-red-500" />
            <h1 className="text-4xl font-bold text-red-50">Activity Monitoring</h1>
          </div>
          <p className="text-red-300">Track user actions, severity levels, and activity patterns</p>
        </div>

        {/* CONTROLS */}
        <div className="flex flex-wrap items-center gap-4">
          <div className="flex items-center gap-2 bg-black/40 border border-red-700/30 rounded-lg px-4 py-2">
            <Search className="w-4 h-4 text-red-400" />
            <input
              type="text"
              placeholder="Search activity..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="bg-transparent text-red-50 text-sm outline-none placeholder-red-600"
            />
          </div>

          <select
            value={timeRange}
            onChange={(e) => setTimeRange(e.target.value)}
            className="bg-black/40 border border-red-700/30 rounded-lg px-4 py-2 text-red-50 text-sm outline-none"
          >
            <option value="24h">Last 24 hours</option>
            <option value="7d">Last 7 days</option>
            <option value="30d">Last 30 days</option>
          </select>

          <button
            onClick={() => fetchActivityMetrics()}
            disabled={refreshing}
            className="flex items-center gap-2 px-4 py-2 bg-red-700 hover:bg-red-600 disabled:opacity-50 text-white rounded-lg transition-colors"
          >
            <RefreshCw className={`w-4 h-4 ${refreshing ? 'animate-spin' : ''}`} />
            Refresh
          </button>
        </div>

        {/* STATISTICS CARDS */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          <div className="bg-black/40 border border-red-700/30 rounded-lg p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-red-400 text-sm font-medium">Total Events</p>
                <p className="text-3xl font-bold text-red-50 mt-2">{stats.totalEvents.toLocaleString()}</p>
              </div>
              <Activity className="w-8 h-8 text-red-600/40" />
            </div>
          </div>

          <div className="bg-black/40 border border-red-700/30 rounded-lg p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-red-400 text-sm font-medium">Success Rate</p>
                <p className="text-3xl font-bold text-red-50 mt-2">{stats.successRate}%</p>
              </div>
              <CheckCircle className="w-8 h-8 text-green-600/40" />
            </div>
          </div>

          <div className="bg-black/40 border border-red-700/30 rounded-lg p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-red-400 text-sm font-medium">Critical Events</p>
                <p className="text-3xl font-bold text-red-50 mt-2">{stats.criticalCount}</p>
              </div>
              <AlertTriangle className="w-8 h-8 text-red-600/40" />
            </div>
          </div>

          <div className="bg-black/40 border border-red-700/30 rounded-lg p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-red-400 text-sm font-medium">Unique Users</p>
                <p className="text-3xl font-bold text-red-50 mt-2">{stats.uniqueUsers}</p>
              </div>
              <Users className="w-8 h-8 text-blue-600/40" />
            </div>
          </div>
        </div>

        {loading ? (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
            <div className="bg-black/40 border border-red-700/30 rounded-xl p-8 animate-pulse">
              <div className="h-64 bg-red-900/20 rounded-lg"></div>
            </div>
            <div className="bg-black/40 border border-red-700/30 rounded-xl p-8 animate-pulse">
              <div className="h-64 bg-red-900/20 rounded-lg"></div>
            </div>
          </div>
        ) : (
          <>
            {/* CHARTS */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
              {/* Activity Timeline */}
              {activityTimeline.length > 0 && (
                <div className="bg-black/40 border border-red-700/30 rounded-xl p-6">
                  <h2 className="text-xl font-bold text-red-50 mb-4 flex items-center gap-2">
                    <LineChartIcon className="w-5 h-5" />
                    Activity Timeline
                  </h2>
                  <ResponsiveContainer width="100%" height={300}>
                    <LineChart data={activityTimeline}>
                      <CartesianGrid strokeDasharray="3 3" stroke="#7f1d1d" />
                      <XAxis stroke="#fecaca" />
                      <YAxis stroke="#fecaca" />
                      <Tooltip content={<CustomTooltip />} />
                      <Legend />
                      <Line
                        type="monotone"
                        dataKey="count"
                        stroke="#ef4444"
                        dot={{ fill: '#dc2626', r: 4 }}
                        activeDot={{ r: 6 }}
                        name="Total"
                      />
                      <Line
                        type="monotone"
                        dataKey="failedCount"
                        stroke="#f59e0b"
                        dot={{ fill: '#d97706', r: 4 }}
                        activeDot={{ r: 6 }}
                        name="Failed"
                      />
                    </LineChart>
                  </ResponsiveContainer>
                </div>
              )}

              {/* Severity Distribution */}
              {severityDistribution.length > 0 && (
                <div className="bg-black/40 border border-red-700/30 rounded-xl p-6">
                  <h2 className="text-xl font-bold text-red-50 mb-4 flex items-center gap-2">
                    <AlertTriangle className="w-5 h-5" />
                    Severity Distribution
                  </h2>
                  <ResponsiveContainer width="100%" height={300}>
                    <PieChart>
                      <Pie
                        data={severityDistribution}
                        cx="50%"
                        cy="50%"
                        labelLine={false}
                        label={({ name, value }) => `${name}: ${value}`}
                        outerRadius={100}
                        fill="#ef4444"
                        dataKey="value"
                      >
                        {severityDistribution.map((entry, index) => (
                          <Cell key={`cell-${index}`} fill={entry.color} />
                        ))}
                      </Pie>
                      <Tooltip content={<CustomTooltip />} />
                    </PieChart>
                  </ResponsiveContainer>
                </div>
              )}

              {/* Top Actions */}
              {actionDistribution.length > 0 && (
                <div className="bg-black/40 border border-red-700/30 rounded-xl p-6">
                  <h2 className="text-xl font-bold text-red-50 mb-4 flex items-center gap-2">
                    <BarChart3 className="w-5 h-5" />
                    Top Actions
                  </h2>
                  <ResponsiveContainer width="100%" height={300}>
                    <BarChart data={actionDistribution.slice(0, 8)}>
                      <CartesianGrid strokeDasharray="3 3" stroke="#7f1d1d" />
                      <XAxis
                        dataKey="_id"
                        stroke="#fecaca"
                        angle={-45}
                        textAnchor="end"
                        height={80}
                      />
                      <YAxis stroke="#fecaca" />
                      <Tooltip content={<CustomTooltip />} />
                      <Bar dataKey="count" fill="#ef4444" name="Occurrences" />
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              )}

              {/* Most Active Users */}
              {userActivity.length > 0 && (
                <div className="bg-black/40 border border-red-700/30 rounded-xl p-6">
                  <h2 className="text-xl font-bold text-red-50 mb-4 flex items-center gap-2">
                    <User className="w-5 h-5" />
                    Most Active Users
                  </h2>
                  <div className="space-y-3 max-h-80 overflow-y-auto">
                    {userActivity.slice(0, 10).map((user, idx) => (
                      <div key={user.userId || idx} className="bg-black/40 rounded-lg p-3 border border-red-700/20">
                        <div className="flex justify-between items-start">
                          <div>
                            <p className="text-red-50 font-medium text-sm">{user.username}</p>
                            <p className="text-red-400 text-xs">{user.email}</p>
                          </div>
                          <p className="text-red-50 font-bold text-lg">{user.activityCount}</p>
                        </div>
                        <p className="text-red-400 text-xs mt-2">Last: {user.lastActivity}</p>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>

            {/* Activity List */}
            <div className="space-y-4">
              <h2 className="text-xl font-bold text-red-50 flex items-center gap-2">
                <Activity className="w-5 h-5" />
                Activity Actions ({filteredActivity.length})
              </h2>

              {filteredActivity.length === 0 ? (
                <div className="bg-black/40 border border-red-700/30 rounded-xl p-12 text-center">
                  <AlertCircle className="w-12 h-12 text-red-400/30 mx-auto mb-3" />
                  <p className="text-red-300">No activities found</p>
                </div>
              ) : (
                <div className="space-y-2">
                  {paginatedActivity.map((activity, idx) => (
                    <ActivityItem
                      key={activity.id}
                      activity={activity}
                      isExpanded={expandedActivity === idx}
                      onToggle={() => setExpandedActivity(expandedActivity === idx ? null : idx)}
                    />
                  ))}
                </div>
              )}

              {/* Pagination */}
              {totalPages > 1 && (
                <div className="flex items-center justify-center gap-2 mt-6">
                  <button
                    onClick={() => setPageNum(Math.max(1, pageNum - 1))}
                    disabled={pageNum === 1}
                    className="px-4 py-2 bg-red-700 hover:bg-red-600 disabled:opacity-50 text-white rounded-lg transition-colors"
                  >
                    Previous
                  </button>

                  <div className="flex gap-1">
                    {Array.from({ length: totalPages }, (_, i) => i + 1)
                      .filter(p => Math.abs(p - pageNum) <= 1 || p === 1 || p === totalPages)
                      .map((p, idx, arr) => (
                        <div key={p}>
                          {idx > 0 && arr[idx - 1] !== p - 1 && <span className="px-2 text-red-400">...</span>}
                          <button
                            onClick={() => setPageNum(p)}
                            className={`px-3 py-2 rounded-lg transition-colors ${
                              p === pageNum
                                ? 'bg-red-600 text-white font-bold'
                                : 'bg-red-700/40 text-red-50 hover:bg-red-700/60'
                            }`}
                          >
                            {p}
                          </button>
                        </div>
                      ))}
                  </div>

                  <button
                    onClick={() => setPageNum(Math.min(totalPages, pageNum + 1))}
                    disabled={pageNum === totalPages}
                    className="px-4 py-2 bg-red-700 hover:bg-red-600 disabled:opacity-50 text-white rounded-lg transition-colors"
                  >
                    Next
                  </button>
                </div>
              )}

              <div className="text-center text-red-300 text-sm bg-black/30 border border-red-700/30 rounded-lg p-4">
                <p className="font-semibold text-lg text-red-50">
                  📊 Showing {paginatedActivity.length} of {filteredActivity.length} activities
                </p>
                <p className="text-xs text-red-400 mt-2">
                  Page {pageNum} of {totalPages} • Time range: {timeRange === '24h' ? 'Last 24 hours' : timeRange === '7d' ? 'Last 7 days' : 'Last 30 days'}
                </p>
              </div>
            </div>
          </>
        )}
      </div>
    </div>
  );
}
