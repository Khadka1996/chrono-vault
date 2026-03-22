// src/app/admin/audit-logs/page.js
/**
 * ENHANCED AUDIT LOGS PAGE
 * - Shows overall totals (not just per page)
 * - Added time-series graphs for log trends
 * - Enhanced statistics with charts
 * - Real-time data visualization
 */

'use client';

import { useAuth } from '@/app/context/AuthContext';
import { useAdmin } from '../context/AdminContext';
import { useAdminRoute } from '../hooks/useAdminRoute';
import { useState, useEffect, useMemo, useCallback } from 'react';
import {
  BookOpen,
  Search,
  Filter,
  Download,
  Calendar,
  RefreshCw,
  ChevronDown,
  ChevronUp,
  AlertCircle,
  TrendingUp,
  TrendingDown,
  BarChart3,
  PieChart,
  Activity,
  Users,
  Shield,
  Clock,
} from 'lucide-react';
import { 
  LineChart, 
  Line, 
  BarChart, 
  Bar, 
  PieChart as RechartsPieChart, 
  Pie, 
  Cell, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  Legend, 
  ResponsiveContainer 
} from 'recharts';

export default function AuditLogsPage() {
  useAdminRoute('admin');
  
  const { user } = useAuth();
  const { addNotification } = useAdmin();
  const [logs, setLogs] = useState([]);
  const [filteredLogs, setFilteredLogs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  
  // Pagination state
  const [currentPage, setCurrentPage] = useState(1);
  const [limit, setLimit] = useState(50);
  const [totalLogs, setTotalLogs] = useState(0);
  const [totalPages, setTotalPages] = useState(0);
  
  // Overall statistics (not just current page)
  const [overallStats, setOverallStats] = useState({
    total: 0,
    critical: 0,
    high: 0,
    medium: 0,
    low: 0,
    today: 0,
    thisWeek: 0,
    uniqueUsers: 0,
  });

  // Time-series data for graphs
  const [timeSeriesData, setTimeSeriesData] = useState([]);
  const [severityDistribution, setSeverityDistribution] = useState([]);
  const [actionDistribution, setActionDistribution] = useState([]);
  
  // Filters
  const [searchTerm, setSearchTerm] = useState('');
  const [actionFilter, setActionFilter] = useState('all');
  const [severityFilter, setSeverityFilter] = useState('all');
  const [userFilter, setUserFilter] = useState('');
  const [dateRange, setDateRange] = useState('all');
  const [showFilters, setShowFilters] = useState(false);
  const [expandedLog, setExpandedLog] = useState(null);
  const [sortBy, setSortBy] = useState('timestamp');
  const [sortOrder, setSortOrder] = useState('desc');

  // Fetch overall statistics
  const fetchOverallStats = useCallback(async () => {
    try {
      const statsRes = await fetch(
        `${process.env.NEXT_PUBLIC_API_URL}/audit/summary?days=30`,
        {
          credentials: 'include',
          headers: { 'Content-Type': 'application/json' },
        }
      );
      
      if (statsRes.ok) {
        const statsData = await statsRes.json();
        console.log('📊 Overall Stats Response:', statsData);
        
        // Extract stats from response - backend returns stats within summary object
        if (statsData.summary) {
          setOverallStats({
            total: statsData.summary.totalEvents || 0,
            critical: statsData.summary.criticalEvents || 0,
            high: statsData.summary.highEvents || 0,
            medium: statsData.summary.mediumEvents || 0,
            low: statsData.summary.lowEvents || 0,
            today: statsData.summary.todayEvents || 0,
            thisWeek: statsData.summary.weekEvents || 0,
            uniqueUsers: statsData.summary.uniqueUsers || 0,
          });
          console.log('✅ Parsed Stats:', {
            total: statsData.summary.totalEvents,
            critical: statsData.summary.criticalEvents,
            high: statsData.summary.highEvents,
          });
        }
      } else {
        console.warn('⚠️ Stats response not ok:', statsRes.status);
      }
    } catch (error) {
      console.error('❌ Failed to fetch overall stats:', error);
      addNotification({
        type: 'error',
        message: 'Failed to load overall statistics',
      });
    }
  }, [addNotification]);

  // Fetch time-series data for graphs
  const fetchTimeSeriesData = useCallback(async () => {
    try {
      const timeSeriesRes = await fetch(
        `${process.env.NEXT_PUBLIC_API_URL}/audit/metrics?days=30`,
        {
          credentials: 'include',
          headers: { 'Content-Type': 'application/json' },
        }
      );
      
      if (timeSeriesRes.ok) {
        const metricsData = await timeSeriesRes.json();
        console.log('📈 Metrics Response:', metricsData);
        
        // The backend returns time series data in the summary.trendData
        if (metricsData.summary && metricsData.summary.trendData) {
          const formattedData = metricsData.summary.trendData.map(item => ({
            date: item._id,
            count: item.totalEvents,
            failures: item.failedEvents,
            high: item.highSeverityEvents,
            critical: item.criticalSeverityEvents,
          }));
          setTimeSeriesData(formattedData);
        }
      }
    } catch (error) {
      console.error('Failed to fetch time series:', error);
    }
  }, []);

  // Fetch initial logs and statistics
  useEffect(() => {
    fetchAuditLogs(currentPage);
    fetchOverallStats();
    fetchTimeSeriesData();
  }, [currentPage, dateRange]);

  // Apply filters when logs or filter criteria change
  useEffect(() => {
    applyFilters();
    calculateChartsData();
  }, [logs, searchTerm, actionFilter, severityFilter, userFilter, sortBy, sortOrder]);

  const fetchAuditLogs = async (pageNum = 1) => {
    try {
      setLoading(true);

      // Build URL with date range parameters
      let apiUrl = `${process.env.NEXT_PUBLIC_API_URL}/audit/logs?limit=${limit}&page=${pageNum}`;
      
      // Add date range filters if specified
      if (dateRange !== 'all') {
        const now = new Date();
        const endDate = now.toISOString();
        let startDate;
        
        if (dateRange === '24h') {
          startDate = new Date(now.getTime() - 24 * 60 * 60 * 1000).toISOString();
        } else if (dateRange === '7d') {
          startDate = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000).toISOString();
        } else if (dateRange === '30d') {
          startDate = new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000).toISOString();
        }
        
        if (startDate) {
          apiUrl += `&startDate=${startDate}&endDate=${endDate}`;
        }
      }
      
      const auditRes = await fetch(apiUrl, {
        credentials: 'include',
        headers: { 'Content-Type': 'application/json' },
      });

      if (!auditRes.ok) {
        throw new Error(`Failed to fetch audit logs: ${auditRes.status}`);
      }

      const data = await auditRes.json();
      
      console.log('🔍 Full API Response:', data);
      console.log('📊 Pagination Data:', data.pagination);
      
      // Update pagination from API response
      if (data.pagination) {
        console.log('✅ Setting pagination:', {
          page: data.pagination.page,
          total: data.pagination.total,
          pages: data.pagination.pages,
          limit: data.pagination.limit,
        });
        setCurrentPage(data.pagination.page);
        setTotalLogs(data.pagination.total);
        setTotalPages(data.pagination.pages);
      }
      
      const allLogs = data.data || [];

      // Format logs - Backend returns userId as object or _id
      const formattedLogs = allLogs.map((log) => ({
        id: log._id,
        timestamp: log.timestamp,
        user: log.user?.username || log.user || (log.userId?.username) || 'system',
        userId: log.userId?._id || log.userId,
        action: log.action || 'Unknown',
        description: log.details || log.description || '',
        severity: log.severity || 'low',
        category: log.category || 'general',
        ipAddress: log.ipAddress,
        userAgent: log.userAgent,
        metadata: log.metadata || {},
        endpoint: log.endpoint,
        method: log.method,
        statusCode: log.statusCode,
        success: log.success,
      }));

      setLogs(formattedLogs);
    } catch (error) {
      console.error('Audit logs fetch error:', error);
      addNotification({
        type: 'error',
        message: 'Failed to load audit logs',
      });
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  const applyFilters = () => {
    let result = [...logs];

    // Search filter - search across multiple fields
    if (searchTerm) {
      const term = searchTerm.toLowerCase();
      result = result.filter(log =>
        (log.user && log.user.toLowerCase().includes(term)) ||
        (log.action && log.action.toLowerCase().includes(term)) ||
        (log.description && log.description.toLowerCase().includes(term)) ||
        (log.ipAddress && log.ipAddress.includes(term)) ||
        (log.userId && log.userId.toString().includes(term))
      );
    }

    // Action filter
    if (actionFilter !== 'all') {
      result = result.filter(log =>
        log.action && log.action.toLowerCase() === actionFilter.toLowerCase()
      );
    }

    // Severity filter
    if (severityFilter !== 'all') {
      result = result.filter(log =>
        log.severity && log.severity.toLowerCase() === severityFilter.toLowerCase()
      );
    }

    // User filter
    if (userFilter) {
      result = result.filter(log =>
        log.user && log.user.toLowerCase().includes(userFilter.toLowerCase())
      );
    }

    // Sorting
    result.sort((a, b) => {
      let compareValue = 0;

      switch (sortBy) {
        case 'timestamp':
          compareValue = new Date(b.timestamp) - new Date(a.timestamp);
          break;
        case 'user':
          compareValue = (a.user || '').localeCompare(b.user || '');
          break;
        case 'action':
          compareValue = (a.action || '').localeCompare(b.action || '');
          break;
        case 'severity':
          const severityOrder = { critical: 0, high: 1, medium: 2, low: 3 };
          compareValue = (severityOrder[a.severity] || 4) - (severityOrder[b.severity] || 4);
          break;
        default:
          compareValue = 0;
      }

      return sortOrder === 'desc' ? compareValue : -compareValue;
    });

    setFilteredLogs(result);
  };

  // Calculate data for charts
  const calculateChartsData = () => {
    // Severity distribution
    const severityCounts = {
      critical: 0,
      high: 0,
      medium: 0,
      low: 0
    };
    
    logs.forEach(log => {
      if (severityCounts[log.severity] !== undefined) {
        severityCounts[log.severity]++;
      }
    });
    
    const severityData = Object.entries(severityCounts).map(([name, value]) => ({
      name: name.charAt(0).toUpperCase() + name.slice(1),
      value,
      color: getSeverityColor(name)
    }));
    
    setSeverityDistribution(severityData);
    
    // Action distribution (top 10)
    const actionCounts = {};
    logs.forEach(log => {
      actionCounts[log.action] = (actionCounts[log.action] || 0) + 1;
    });
    
    const actionData = Object.entries(actionCounts)
      .sort((a, b) => b[1] - a[1])
      .slice(0, 10)
      .map(([name, value]) => ({
        name: name.length > 20 ? name.substring(0, 20) + '...' : name,
        value
      }));
    
    setActionDistribution(actionData);
  };

  const getSeverityColor = (severity) => {
    switch (severity) {
      case 'critical': return '#dc2626';
      case 'high': return '#ea580c';
      case 'medium': return '#ca8a04';
      case 'low': return '#2563eb';
      default: return '#6b7280';
    }
  };

  // Calculate statistics from logs on current page
  const calculatePageStats = () => {
    const stats = {
      pageTotal: logs.length,
      today: 0,
      yesterday: 0,
      last7days: 0,
      last30days: 0,
    };

    const now = new Date();
    const todayStart = new Date(now.getFullYear(), now.getMonth(), now.getDate());
    const yesterdayStart = new Date(todayStart.getTime() - 24 * 60 * 60 * 1000);
    const last7DaysStart = new Date(todayStart.getTime() - 7 * 24 * 60 * 60 * 1000);
    const last30DaysStart = new Date(todayStart.getTime() - 30 * 24 * 60 * 60 * 1000);

    logs.forEach(log => {
      const logDate = new Date(log.timestamp);
      
      if (logDate >= todayStart) {
        stats.today++;
      } else if (logDate >= yesterdayStart && logDate < todayStart) {
        stats.yesterday++;
      }
      
      if (logDate >= last7DaysStart) {
        stats.last7days++;
      }
      
      if (logDate >= last30DaysStart) {
        stats.last30days++;
      }
    });

    return stats;
  };

  const pageStats = useMemo(() => calculatePageStats(), [logs]);

  const getSeverityStyles = (severity) => {
    switch (severity) {
      case 'critical':
        return 'bg-red-600/20 border-red-700/50 text-red-300';
      case 'high':
        return 'bg-orange-600/20 border-orange-700/50 text-orange-300';
      case 'medium':
        return 'bg-yellow-600/20 border-yellow-700/50 text-yellow-300';
      case 'low':
        return 'bg-blue-600/20 border-blue-700/50 text-blue-300';
      default:
        return 'bg-gray-600/20 border-gray-700/50 text-gray-300';
    }
  };

  const uniqueActions = useMemo(() => {
    return [...new Set(logs.map(l => l.action))].sort();
  }, [logs]);

  // Calculate percentage change for trends
  const calculateTrend = (current, previous) => {
    if (previous === 0) return { value: 100, direction: 'up' };
    const change = ((current - previous) / previous) * 100;
    return {
      value: Math.abs(Math.round(change)),
      direction: change >= 0 ? 'up' : 'down'
    };
  };

  // Custom tooltip for charts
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

  const AuditLogItem = ({ log, isExpanded, onToggle, getSeverityStyles }) => {
    const formattedDate = new Date(log.timestamp);
    const dateStr = formattedDate.toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: '2-digit',
    });
    const timeStr = formattedDate.toLocaleTimeString('en-US', {
      hour: '2-digit',
      minute: '2-digit',
      second: '2-digit',
      hour12: true,
    });

    return (
      <div
        className="bg-black/40 border border-red-700/30 rounded-lg overflow-hidden hover:border-red-700/60 transition-colors cursor-pointer"
        onClick={onToggle}
      >
        <div className="p-4">
          <div className="flex items-center justify-between gap-4">
            <div className="flex items-center gap-3 flex-1 min-w-0">
              {/* Severity Badge */}
              <span className={`px-3 py-1 rounded font-medium text-xs whitespace-nowrap ${getSeverityStyles(log.severity)}`}>
                {log.severity.toUpperCase()}
              </span>

              {/* Log Content */}
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2 mb-1">
                  <p className="text-red-50 font-semibold text-sm truncate">{log.action}</p>
                  {log.category && (
                    <span className="text-xs text-red-400 bg-red-900/30 px-2 py-0.5 rounded whitespace-nowrap">
                      {log.category}
                    </span>
                  )}
                </div>
                <div className="flex flex-wrap gap-2 text-xs text-red-300">
                  <span className="flex items-center gap-1">
                    <span className="font-medium">User:</span>
                    {log.user || 'system'}
                  </span>
                  <span className="text-red-500">•</span>
                  <span className="flex items-center gap-1">
                    <span className="font-medium">Time:</span>
                    <time dateTime={formattedDate.toISOString()}>
                      {dateStr} {timeStr}
                    </time>
                  </span>
                  <span className="text-red-500">•</span>
                  <span className="flex items-center gap-1">
                    <span className="font-medium">IP:</span>
                    {log.ipAddress || 'N/A'}
                  </span>
                </div>
              </div>
            </div>

            {/* Expand Icon */}
            <ChevronDown className={`w-5 h-5 text-red-400 transition-transform flex-shrink-0 ${isExpanded ? 'rotate-180' : ''}`} />
          </div>

          {/* Expanded Details */}
          {isExpanded && (
            <div className="mt-4 pt-4 border-t border-red-700/20 space-y-3">
              {/* Description */}
              {log.description && (
                <div>
                  <p className="text-xs text-red-400 font-semibold uppercase mb-1">Description</p>
                  <p className="text-sm text-red-200 bg-black/30 rounded p-2 break-words">
                    {log.description}
                  </p>
                </div>
              )}

              {/* Metadata */}
              {log.metadata && Object.keys(log.metadata).length > 0 && (
                <div>
                  <p className="text-xs text-red-400 font-semibold uppercase mb-1">Metadata</p>
                  <div className="bg-black/30 rounded p-2 text-xs text-red-300 font-mono overflow-auto max-h-40 border border-red-700/20">
                    <pre>{JSON.stringify(log.metadata, null, 2)}</pre>
                  </div>
                </div>
              )}

              {/* User Agent */}
              {log.userAgent && (
                <div>
                  <p className="text-xs text-red-400 font-semibold uppercase mb-1">User Agent</p>
                  <p className="text-xs text-red-300 bg-black/30 rounded p-2 break-words font-mono">
                    {log.userAgent}
                  </p>
                </div>
              )}

              {/* User ID */}
              {log.userId && (
                <div className="flex items-center gap-2 text-xs text-red-400">
                  <span className="font-semibold">User ID:</span>
                  <code className="bg-black/30 rounded px-2 py-1 font-mono">{log.userId}</code>
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    );
  };

  const handleExport = (format) => {
    try {
      let data;
      let filename;

      if (format === 'json') {
        data = JSON.stringify(filteredLogs, null, 2);
        filename = `audit-logs-${new Date().toISOString()}.json`;
      } else if (format === 'csv') {
        const headers = ['Timestamp', 'User', 'Action', 'Severity', 'IP Address', 'Description'];
        const rows = filteredLogs.map(log => [
          new Date(log.timestamp).toISOString(),
          log.user,
          log.action,
          log.severity,
          log.ipAddress || '-',
          log.description || '-',
        ]);
        
        const csvContent = [
          headers.join(','),
          ...rows.map(row => row.map(cell => `"${cell}"`).join(',')),
        ].join('\n');
        
        data = csvContent;
        filename = `audit-logs-${new Date().toISOString()}.csv`;
      }

      const blob = new Blob([data], { type: 'text/plain' });
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = filename;
      a.click();
      window.URL.revokeObjectURL(url);

      addNotification({
        type: 'success',
        message: `Exported ${filteredLogs.length} logs as ${format.toUpperCase()}`,
      });
    } catch (error) {
      addNotification({
        type: 'error',
        message: 'Failed to export logs',
      });
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-900 via-red-900 to-slate-900 flex items-center justify-center">
        <div className="text-center space-y-4">
          <div className="animate-spin text-red-500 text-4xl">⏳</div>
          <p className="text-red-300">Loading audit logs...</p>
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
                <BookOpen className="w-8 h-8" />
                Audit Logs
              </h1>
              <p className="text-sm text-red-300 mt-1">Comprehensive audit trail with analytics</p>
            </div>
            <button
              onClick={() => {
                setRefreshing(true);
                fetchAuditLogs(currentPage);
                fetchOverallStats();
                fetchTimeSeriesData();
              }}
              disabled={refreshing}
              className="flex items-center gap-2 px-4 py-2 bg-red-600 hover:bg-red-700 text-white font-medium rounded-lg transition-colors disabled:opacity-50"
            >
              <RefreshCw className={`w-4 h-4 ${refreshing ? 'animate-spin' : ''}`} />
              Refresh All Data
            </button>
          </div>
        </div>
      </div>

      <div className="px-6 py-8 max-w-7xl mx-auto space-y-6">
        {/* OVERALL STATISTICS SECTION */}
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-xl font-bold text-red-50 flex items-center gap-2">
              <Activity className="w-5 h-5" />
              Overall Statistics
            </h2>
            <span className="text-xs text-red-400 bg-red-900/30 px-3 py-1 rounded-full">
              Total in DB: {totalLogs.toLocaleString()}
            </span>
          </div>
          
          {/* Stats Grid */}
          <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-8 gap-3">
            {/* Total Logs */}
            <div className="bg-gradient-to-br from-red-600/20 to-red-600/10 border border-red-700/40 rounded-lg p-3 col-span-2">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-xs text-red-400 font-semibold uppercase">Total Logs</p>
                  <p className="text-2xl font-bold text-red-50 mt-1">{overallStats.total.toLocaleString()}</p>
                </div>
                <BarChart3 className="w-8 h-8 text-red-400" />
              </div>
              <div className="mt-2 text-xs text-red-300">
                <span className="flex items-center gap-1">
                  <Clock className="w-3 h-3" />
                  Today: {overallStats.today}
                </span>
              </div>
            </div>

            {/* Critical */}
            <div className="bg-gradient-to-br from-red-600/20 to-red-600/10 border border-red-700/40 rounded-lg p-3">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-xs text-red-400 font-semibold uppercase">Critical</p>
                  <p className="text-2xl font-bold text-red-50 mt-1">{overallStats.critical}</p>
                </div>
                <Shield className="w-6 h-6 text-red-400" />
              </div>
              <div className="mt-2 text-xs">
                {overallStats.critical > 0 && (
                  <span className="flex items-center gap-1 text-red-300">
                    <AlertCircle className="w-3 h-3" />
                    Requires attention
                  </span>
                )}
              </div>
            </div>

            {/* High */}
            <div className="bg-gradient-to-br from-orange-600/20 to-orange-600/10 border border-orange-700/40 rounded-lg p-3">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-xs text-orange-400 font-semibold uppercase">High</p>
                  <p className="text-2xl font-bold text-orange-50 mt-1">{overallStats.high}</p>
                </div>
                <Shield className="w-6 h-6 text-orange-400" />
              </div>
            </div>

            {/* Medium */}
            <div className="bg-gradient-to-br from-yellow-600/20 to-yellow-600/10 border border-yellow-700/40 rounded-lg p-3">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-xs text-yellow-400 font-semibold uppercase">Medium</p>
                  <p className="text-2xl font-bold text-yellow-50 mt-1">{overallStats.medium}</p>
                </div>
                <Shield className="w-6 h-6 text-yellow-400" />
              </div>
            </div>

            {/* Low */}
            <div className="bg-gradient-to-br from-blue-600/20 to-blue-600/10 border border-blue-700/40 rounded-lg p-3">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-xs text-blue-400 font-semibold uppercase">Low</p>
                  <p className="text-2xl font-bold text-blue-50 mt-1">{overallStats.low}</p>
                </div>
                <Shield className="w-6 h-6 text-blue-400" />
              </div>
            </div>

            {/* Unique Users */}
            <div className="bg-gradient-to-br from-purple-600/20 to-purple-600/10 border border-purple-700/40 rounded-lg p-3 col-span-2">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-xs text-purple-400 font-semibold uppercase">Unique Users</p>
                  <p className="text-2xl font-bold text-purple-50 mt-1">{overallStats.uniqueUsers}</p>
                </div>
                <Users className="w-8 h-8 text-purple-400" />
              </div>
              <div className="mt-2 text-xs text-purple-300">
                This week: {overallStats.thisWeek} logs
              </div>
            </div>
          </div>

          {/* GRAPHS SECTION */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 mt-6">
            {/* Time Series Chart */}
            <div className="bg-black/40 border border-red-700/30 rounded-xl p-4">
              <h3 className="text-lg font-semibold text-red-50 mb-4 flex items-center gap-2">
                <TrendingUp className="w-5 h-5" />
                Log Activity Trend (Last 30 Days)
              </h3>
              <div className="h-64">
                <ResponsiveContainer width="100%" height="100%">
                  <LineChart data={timeSeriesData.length > 0 ? timeSeriesData : [{ date: 'No data', count: 0 }]}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#374151" />
                    <XAxis 
                      dataKey="date" 
                      stroke="#9ca3af"
                      fontSize={12}
                    />
                    <YAxis 
                      stroke="#9ca3af"
                      fontSize={12}
                    />
                    <Tooltip content={<CustomTooltip />} />
                    <Legend />
                    <Line 
                      type="monotone" 
                      dataKey="count" 
                      name="Log Count"
                      stroke="#dc2626" 
                      strokeWidth={2}
                      dot={{ fill: '#dc2626', strokeWidth: 2, r: 4 }}
                      activeDot={{ r: 6, fill: '#ef4444' }}
                    />
                  </LineChart>
                </ResponsiveContainer>
              </div>
            </div>

            {/* Severity Distribution Pie Chart */}
            <div className="bg-black/40 border border-red-700/30 rounded-xl p-4">
              <h3 className="text-lg font-semibold text-red-50 mb-4 flex items-center gap-2">
                <PieChart className="w-5 h-5" />
                Severity Distribution
              </h3>
              <div className="h-64">
                <ResponsiveContainer width="100%" height="100%">
                  <RechartsPieChart>
                    <Pie
                      data={severityDistribution}
                      cx="50%"
                      cy="50%"
                      labelLine={false}
                      label={({ name, percent }) => `${name}: ${(percent * 100).toFixed(0)}%`}
                      outerRadius={80}
                      fill="#8884d8"
                      dataKey="value"
                    >
                      {severityDistribution.map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={entry.color} />
                      ))}
                    </Pie>
                    <Tooltip content={<CustomTooltip />} />
                  </RechartsPieChart>
                </ResponsiveContainer>
              </div>
              <div className="grid grid-cols-2 gap-2 mt-4">
                {severityDistribution.map((item) => (
                  <div key={item.name} className="flex items-center gap-2 text-sm">
                    <div 
                      className="w-3 h-3 rounded-full" 
                      style={{ backgroundColor: item.color }}
                    />
                    <span className="text-red-300">{item.name}:</span>
                    <span className="font-semibold text-red-50">{item.value}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>

        {/* FILTERS SECTION */}
        <div className="space-y-4">
          <div className="flex flex-col lg:flex-row gap-3">
            {/* Search */}
            <div className="flex-1 relative">
              <Search className="absolute left-4 top-3 w-5 h-5 text-red-400 pointer-events-none" />
              <input
                type="text"
                placeholder="Search logs (user, action, IP, ID)..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full pl-12 pr-4 py-3 bg-black/40 border border-red-700/30 rounded-lg text-red-50 placeholder-red-900/50 focus:outline-none focus:border-red-600"
              />
            </div>

            {/* Date Range */}
            <select
              value={dateRange}
              onChange={(e) => setDateRange(e.target.value)}
              className="px-4 py-3 bg-black/40 border border-red-700/30 rounded-lg text-red-50 focus:outline-none focus:border-red-600"
            >
              <option value="24h">Last 24h</option>
              <option value="7d">Last 7d</option>
              <option value="30d">Last 30d</option>
              <option value="all">All Time</option>
            </select>

            {/* Export Dropdown */}
            <div className="relative group">
              <button className="flex items-center gap-2 px-4 py-3 bg-red-600 hover:bg-red-700 text-white font-medium rounded-lg transition-colors">
                <Download className="w-4 h-4" />
                Export
              </button>
              <div className="hidden group-hover:block absolute right-0 mt-2 w-32 bg-black/90 border border-red-700/50 rounded-lg shadow-lg z-10">
                <button
                  onClick={() => handleExport('csv')}
                  className="w-full text-left px-4 py-2 text-red-50 hover:bg-red-600/20"
                >
                  CSV
                </button>
                <button
                  onClick={() => handleExport('json')}
                  className="w-full text-left px-4 py-2 text-red-50 hover:bg-red-600/20 border-t border-red-700/30"
                >
                  JSON
                </button>
              </div>
            </div>

            {/* Filter Toggle */}
            <button
              onClick={() => setShowFilters(!showFilters)}
              className="flex items-center gap-2 px-4 py-3 bg-red-600/20 hover:bg-red-600/30 border border-red-700/30 text-red-300 font-medium rounded-lg transition-colors"
            >
              <Filter className="w-4 h-4" />
              Filters
            </button>
          </div>

          {/* Advanced Filters */}
          {showFilters && (
            <div className="bg-black/40 border border-red-700/30 rounded-lg p-4 space-y-3">
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div>
                  <label className="text-xs text-red-400 font-semibold uppercase mb-1 block">Action</label>
                  <select
                    value={actionFilter}
                    onChange={(e) => setActionFilter(e.target.value)}
                    className="w-full px-3 py-2 bg-red-600/20 border border-red-700/30 rounded text-sm text-red-50"
                  >
                    <option value="all">All Actions</option>
                    {uniqueActions.map(action => (
                      <option key={action} value={action}>{action}</option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="text-xs text-red-400 font-semibold uppercase mb-1 block">Severity</label>
                  <select
                    value={severityFilter}
                    onChange={(e) => setSeverityFilter(e.target.value)}
                    className="w-full px-3 py-2 bg-red-600/20 border border-red-700/30 rounded text-sm text-red-50"
                  >
                    <option value="all">All Severities</option>
                    <option value="critical">Critical</option>
                    <option value="high">High</option>
                    <option value="medium">Medium</option>
                    <option value="low">Low</option>
                  </select>
                </div>

                <div>
                  <label className="text-xs text-red-400 font-semibold uppercase mb-1 block">User</label>
                  <input
                    type="text"
                    placeholder="Filter by username..."
                    value={userFilter}
                    onChange={(e) => setUserFilter(e.target.value)}
                    className="w-full px-3 py-2 bg-red-600/20 border border-red-700/30 rounded text-sm text-red-50 placeholder-red-900/50"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="text-xs text-red-400 font-semibold uppercase mb-1 block">Sort By</label>
                  <select
                    value={sortBy}
                    onChange={(e) => setSortBy(e.target.value)}
                    className="w-full px-3 py-2 bg-red-600/20 border border-red-700/30 rounded text-sm text-red-50"
                  >
                    <option value="timestamp">Timestamp</option>
                    <option value="user">User</option>
                    <option value="action">Action</option>
                    <option value="severity">Severity</option>
                  </select>
                </div>

                <div>
                  <label className="text-xs text-red-400 font-semibold uppercase mb-1 block">Order</label>
                  <select
                    value={sortOrder}
                    onChange={(e) => setSortOrder(e.target.value)}
                    className="w-full px-3 py-2 bg-red-600/20 border border-red-700/30 rounded text-sm text-red-50"
                  >
                    <option value="desc">Descending</option>
                    <option value="asc">Ascending</option>
                  </select>
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Logs List */}
        <div className="space-y-4">
          {/* Logs List */}
          {filteredLogs.length === 0 ? (
            <div className="bg-black/40 border border-red-700/30 rounded-xl p-12 text-center">
              <AlertCircle className="w-12 h-12 text-red-400/30 mx-auto mb-3" />
              <p className="text-red-300">No audit logs found</p>
            </div>
          ) : (
            <div className="space-y-2">
              <div className="text-sm text-red-300 mb-2">
                Showing {filteredLogs.length} of {totalLogs.toLocaleString()} total logs
              </div>
              {filteredLogs.map((log, idx) => (
                <AuditLogItem
                  key={log.id}
                  log={log}
                  isExpanded={expandedLog === idx}
                  onToggle={() => setExpandedLog(expandedLog === idx ? null : idx)}
                  getSeverityStyles={getSeverityStyles}
                />
              ))}
            </div>
          )}
        </div>

        {/* Footer Info & Pagination */}
        <div className="mt-6 space-y-4">
          {/* Info Row */}
          <div className="text-center text-red-300 text-sm space-y-2 bg-black/30 border border-red-700/30 rounded-lg p-4">
            <p className="font-semibold text-lg">
              📊 <span className="text-red-50">Page {currentPage} of {totalPages}</span>
            </p>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3 mt-3">
              <div className="bg-red-600/20 rounded p-2 border border-red-700/30">
                <p className="text-xs text-red-400 uppercase">Showing on Current Page</p>
                <p className="text-xl font-bold text-red-50">{filteredLogs.length} logs</p>
              </div>
              <div className="bg-red-600/20 rounded p-2 border border-red-700/30">
                <p className="text-xs text-red-400 uppercase">Total in Database</p>
                <p className="text-xl font-bold text-red-50">{totalLogs.toLocaleString()} logs</p>
              </div>
            </div>
            <p className="text-xs text-red-400 mt-2">
              {limit} logs per page • {totalPages > 1 ? `${totalPages} total pages` : '1 page'}
            </p>
          </div>

          {/* Pagination Controls */}
          {totalPages > 1 && (
            <div className="flex flex-col gap-4">
              {/* Previous/Next Buttons */}
              <div className="flex justify-center gap-3">
                <button
                  onClick={() => setCurrentPage(Math.max(1, currentPage - 1))}
                  disabled={currentPage === 1 || loading}
                  className="px-4 py-2 bg-red-600/20 border border-red-700/30 rounded text-red-50 hover:bg-red-600/30 disabled:opacity-50 disabled:cursor-not-allowed transition"
                >
                  ← Previous
                </button>

                <div className="flex items-center gap-2">
                  <span className="text-red-400 text-sm">Go to page:</span>
                  <input
                    type="number"
                    min="1"
                    max={totalPages}
                    value={currentPage}
                    onChange={(e) => {
                      const page = parseInt(e.target.value) || 1;
                      if (page >= 1 && page <= totalPages) {
                        setCurrentPage(page);
                      }
                    }}
                    disabled={loading}
                    className="w-16 px-2 py-1 bg-red-600/20 border border-red-700/30 rounded text-red-50 text-center text-sm focus:outline-none focus:border-red-700/50"
                  />
                </div>

                <button
                  onClick={() => setCurrentPage(Math.min(totalPages, currentPage + 1))}
                  disabled={currentPage === totalPages || loading}
                  className="px-4 py-2 bg-red-600/20 border border-red-700/30 rounded text-red-50 hover:bg-red-600/30 disabled:opacity-50 disabled:cursor-not-allowed transition"
                >
                  Next →
                </button>
              </div>

              {/* Page Numbers (if reasonable number of pages) */}
              {totalPages <= 20 && (
                <div className="flex justify-center gap-2 flex-wrap">
                  {Array.from({ length: totalPages }, (_, i) => i + 1).map((pageNum) => (
                    <button
                      key={pageNum}
                      onClick={() => setCurrentPage(pageNum)}
                      disabled={loading}
                      className={`px-3 py-1 rounded text-sm font-medium transition ${
                        currentPage === pageNum
                          ? 'bg-red-600 text-white border border-red-500'
                          : 'bg-red-600/20 text-red-50 border border-red-700/30 hover:bg-red-600/30'
                      } disabled:opacity-50 disabled:cursor-not-allowed`}
                    >
                      {pageNum}
                    </button>
                  ))}
                </div>
              )}

              {/* Show page dots for large page counts */}
              {totalPages > 20 && (
                <div className="text-center text-red-400 text-xs">
                  {totalPages > 50 && currentPage > 10 && (
                    <span className="mx-1">... </span>
                  )}
                  {totalPages > 50 ? `Page ${currentPage} of ${totalPages}` : ''}
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}