// src/app/admin/monitoring/routes/page.js
/**
 * ROUTES MONITORING DASHBOARD
 * - Shows most accessed routes
 * - Route performance metrics
 * - Error rates and response times
 * - Authentication requirements
 * - Access patterns and trends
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
  Zap,
  Clock,
  BarChart3,
  LineChart as LineChartIcon,
  Shield,
  Eye,
  CheckCircle,
  XCircle,
  RefreshCw,
  Filter,
  Download,
  Search,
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

export default function RoutesMonitoringPage() {
  useAdminRoute('admin');
  
  const { user } = useAuth();
  const { addNotification } = useAdmin();
  const [routes, setRoutes] = useState([]);
  const [filteredRoutes, setFilteredRoutes] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  
  // Pagination state
  const [pagination, setPagination] = useState({
    currentPage: 1,
    pageSize: 20,
    totalEndpoints: 0,
    totalPages: 1,
    hasMore: false,
  });
  
  // Statistics
  const [stats, setStats] = useState({
    totalRequests: 0,
    successRate: 0,
    avgResponseTime: 0,
    topRoute: null,
    errorCount: 0,
  });

  // Charts data
  const [routePerformance, setRoutePerformance] = useState([]);
  const [methodDistribution, setMethodDistribution] = useState([]);
  const [statusDistribution, setStatusDistribution] = useState([]);
  
  // Filters
  const [searchTerm, setSearchTerm] = useState('');
  const [methodFilter, setMethodFilter] = useState('all');
  const [timeRange, setTimeRange] = useState('24h');
  const [sortBy, setSortBy] = useState('requests');
  const [sortOrder, setSortOrder] = useState('desc');
  const [expandedRoute, setExpandedRoute] = useState(null);

  // Test API connectivity
  const testAPI = useCallback(async () => {
    try {
      const res = await fetch(
        `${process.env.NEXT_PUBLIC_API_URL}/audit/test`,
        {
          credentials: 'include',
          headers: { 'Content-Type': 'application/json' },
        }
      );
      const data = await res.json();
      console.log('✅ Test API Response:', data);
      addNotification({
        type: 'success',
        message: 'API connection test successful!',
      });
    } catch (error) {
      console.error('❌ Test API Error:', error);
      addNotification({
        type: 'error',
        message: 'API connection test failed: ' + error.message,
      });
    }
  }, [addNotification]);

  // Fetch route metrics
  const fetchRouteMetrics = useCallback(async (pageNum = 1) => {
    try {
      setLoading(true);

      const hours = timeRange === '24h' ? 24 : timeRange === '7d' ? 168 : 720;
      
      const url = new URL(`${process.env.NEXT_PUBLIC_API_URL}/audit/metrics`);
      url.searchParams.append('hours', hours.toString());
      url.searchParams.append('page', pageNum.toString());
      url.searchParams.append('limit', '20');
      
      console.log('🚀 Fetching metrics from:', url.toString());
      
      const res = await fetch(url.toString(), {
        method: 'GET',
        credentials: 'include',
        headers: { 
          'Content-Type': 'application/json',
          'Accept': 'application/json',
        },
      });

      console.log('📊 Response status:', res.status);
      console.log('📊 Response headers:', Object.fromEntries(res.headers));
      
      if (!res.ok) {
        const errorText = await res.text();
        console.error('❌ Error response body:', errorText);
        throw new Error(`Failed to fetch route metrics: ${res.status} ${res.statusText}`);
      }

      const data = await res.json();
      console.log('📊 Route Metrics Response:', data);

      // Check if we have metrics data from backend
      if (!data.metrics) {
        console.warn('⚠️ No metrics data in response:', data);
        addNotification({
          type: 'warning',
          message: 'No metrics data available. Endpoints may not have been called yet.',
        });
        setRoutes([]);
        setPagination({
          currentPage: 1,
          pageSize: 20,
          totalEndpoints: 0,
          totalPages: 1,
          hasMore: false,
        });
        setStats({
          totalRequests: 0,
          successRate: 0,
          avgResponseTime: 0,
          topRoute: null,
          errorCount: 0,
        });
        setRoutePerformance([]);
        setMethodDistribution([]);
        setStatusDistribution([]);
        setLoading(false);
        return;
      }

      const topEndpoints = data.metrics.topEndpoints || [];
      
      if (!topEndpoints || topEndpoints.length === 0) {
        console.warn('⚠️ No endpoints in metrics data');
        addNotification({
          type: 'info',
          message: 'No route data available yet. Waiting for API requests...',
        });
        setRoutes([]);
        setPagination({
          currentPage: 1,
          pageSize: 20,
          totalEndpoints: 0,
          totalPages: 1,
          hasMore: false,
        });
        setStats({
          totalRequests: 0,
          successRate: 0,
          avgResponseTime: 0,
          topRoute: null,
          errorCount: 0,
        });
        setRoutePerformance([]);
        setMethodDistribution([]);
        setStatusDistribution([]);
        setLoading(false);
        return;
      }
      
      // Update pagination info
      if (data.metrics.pagination) {
        setPagination(data.metrics.pagination);
        console.log('📊 Pagination:', data.metrics.pagination);
      }
      
      // Format routes data
      const formattedRoutes = topEndpoints.map((route) => ({
        id: route._id || route.endpoint,
        endpoint: route._id || route.endpoint,
        requests: route.count || 0,
        successRate: ((1 - (route.errorRate || 0)) * 100).toFixed(2),
        avgResponseTime: Math.round(route.avgResponseTime || 0),
        errors: Math.round((route.errorRate || 0) * route.count),
        errorRate: (route.errorRate || 0).toFixed(2),
        method: route.method || 'GET',
        statusCode: route.statusCode || 200,
        auth: route.requiresAuth !== false, // Default to true if not specified
      }));

      setRoutes(formattedRoutes);

      // Calculate overall stats
      const totalRequests = formattedRoutes.reduce((sum, r) => sum + r.requests, 0);
      const totalErrors = formattedRoutes.reduce((sum, r) => sum + r.errors, 0);
      const avgResponseTime = Math.round(
        formattedRoutes.reduce((sum, r) => sum + r.avgResponseTime, 0) / formattedRoutes.length
      );
      const successRate = totalRequests > 0 ? ((totalRequests - totalErrors) / totalRequests * 100).toFixed(2) : 0;

      setStats({
        totalRequests,
        successRate,
        avgResponseTime,
        topRoute: formattedRoutes[0],
        errorCount: totalErrors,
      });

      // Prepare chart data
      const topRoutes = formattedRoutes.slice(0, 8).map(r => ({
        name: r.endpoint.length > 30 ? r.endpoint.substring(0, 27) + '...' : r.endpoint,
        requests: r.requests,
        errors: r.errors,
        responseTime: r.avgResponseTime,
      }));
      setRoutePerformance(topRoutes);

      // Method distribution
      const methodCounts = {};
      formattedRoutes.forEach(route => {
        const method = route.method || 'GET';
        methodCounts[method] = (methodCounts[method] || 0) + route.requests;
      });
      
      const methodData = Object.entries(methodCounts).map(([method, count]) => ({
        name: method,
        value: count,
        color: getMethodColor(method),
      }));
      setMethodDistribution(methodData);

      // Status distribution
      const statusCounts = {};
      formattedRoutes.forEach(route => {
        const status = route.statusCode >= 400 ? 'error' : 'success';
        statusCounts[status] = (statusCounts[status] || 0) + route.requests;
      });
      
      const statusData = [
        { name: 'Success', value: statusCounts.success || 0, color: '#10b981' },
        { name: 'Error', value: statusCounts.error || 0, color: '#ef4444' },
      ];
      setStatusDistribution(statusData);
    } catch (error) {
      console.error('❌ Error fetching route metrics:', error);
      addNotification({
        type: 'error',
        message: 'Failed to load route metrics: ' + (error.message || 'Unknown error'),
      });
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, [timeRange, addNotification]);

  useEffect(() => {
    fetchRouteMetrics();
  }, [fetchRouteMetrics]);

  useEffect(() => {
    applyFilters();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [routes, searchTerm, methodFilter, sortBy, sortOrder]);

  const getMethodColor = (method) => {
    const colors = {
      GET: '#3b82f6',
      POST: '#10b981',
      PUT: '#f59e0b',
      PATCH: '#8b5cf6',
      DELETE: '#ef4444',
      OPTIONS: '#6b7280',
      HEAD: '#9ca3af',
    };
    return colors[method] || '#6b7280';
  };

  const applyFilters = () => {
    let result = [...routes];

    // Search filter
    if (searchTerm) {
      const term = searchTerm.toLowerCase();
      result = result.filter(route =>
        route.endpoint.toLowerCase().includes(term)
      );
    }

    // Method filter
    if (methodFilter !== 'all') {
      result = result.filter(route => route.method === methodFilter);
    }

    // Sorting
    result.sort((a, b) => {
      let compareValue = 0;

      switch (sortBy) {
        case 'requests':
          compareValue = a.requests - b.requests;
          break;
        case 'errors':
          compareValue = a.errors - b.errors;
          break;
        case 'responseTime':
          compareValue = a.avgResponseTime - b.avgResponseTime;
          break;
        case 'endpoint':
          compareValue = a.endpoint.localeCompare(b.endpoint);
          break;
        default:
          compareValue = 0;
      }

      return sortOrder === 'desc' ? -compareValue : compareValue;
    });

    setFilteredRoutes(result);
  };

  const getMethods = useMemo(() => {
    return [...new Set(routes.map(r => r.method))].sort();
  }, [routes]);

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

  const RouteItem = ({ route, isExpanded, onToggle }) => {
    const isError = route.statusCode >= 400;
    const successColor = isError ? 'text-red-400' : 'text-green-400';
    
    return (
      <div
        className="bg-black/40 border border-red-700/30 rounded-lg overflow-hidden hover:border-red-700/60 transition-colors cursor-pointer"
        onClick={onToggle}
      >
        <div className="p-4">
          <div className="flex items-center justify-between gap-4">
            <div className="flex items-center gap-3 flex-1 min-w-0">
              {/* Method Badge */}
              <span
                className="px-3 py-1 rounded font-bold text-xs whitespace-nowrap text-white"
                style={{ backgroundColor: getMethodColor(route.method) }}
              >
                {route.method}
              </span>

              {/* Route Info */}
              <div className="flex-1 min-w-0">
                <p className="text-red-50 font-mono text-sm truncate font-semibold">{route.endpoint}</p>
                <div className="flex flex-wrap gap-2 text-xs text-red-300 mt-1">
                  <span className="flex items-center gap-1">
                    <Eye className="w-3 h-3" />
                    {route.requests.toLocaleString()} requests
                  </span>
                  <span className="text-red-500">•</span>
                  <span className={`flex items-center gap-1 ${successColor}`}>
                    <CheckCircle className="w-3 h-3" />
                    {route.successRate}% success
                  </span>
                  {route.errors > 0 && (
                    <>
                      <span className="text-red-500">•</span>
                      <span className="flex items-center gap-1 text-red-400">
                        <XCircle className="w-3 h-3" />
                        {route.errors} errors
                      </span>
                    </>
                  )}
                </div>
              </div>
            </div>

            {/* Stats */}
            <div className="text-right flex-shrink-0">
              <div className="flex items-center gap-3">
                <div>
                  <p className="text-xs text-red-400 font-semibold uppercase">Response Time</p>
                  <p className="text-lg font-bold text-red-50">{route.avgResponseTime}ms</p>
                </div>
                {route.auth && (
                  <Shield className="w-5 h-5 text-red-400" title="Authentication Required" />
                )}
              </div>
            </div>
          </div>

          {/* Expanded Details */}
          {isExpanded && (
            <div className="mt-4 pt-4 border-t border-red-700/20 space-y-3">
              <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
                <div className="bg-red-600/20 rounded p-2 border border-red-700/20">
                  <p className="text-xs text-red-400 font-semibold uppercase">Status Code</p>
                  <p className={`text-lg font-bold ${isError ? 'text-red-400' : 'text-green-400'}`}>
                    {route.statusCode}
                  </p>
                </div>
                <div className="bg-red-600/20 rounded p-2 border border-red-700/20">
                  <p className="text-xs text-red-400 font-semibold uppercase">Error Rate</p>
                  <p className="text-lg font-bold text-red-50">
                    {(route.errorRate * 100).toFixed(2)}%
                  </p>
                </div>
                <div className="bg-red-600/20 rounded p-2 border border-red-700/20">
                  <p className="text-xs text-red-400 font-semibold uppercase">Auth Required</p>
                  <p className="text-lg font-bold text-red-50">
                    {route.auth ? '✓ Yes' : '✗ No'}
                  </p>
                </div>
                <div className="bg-red-600/20 rounded p-2 border border-red-700/20">
                  <p className="text-xs text-red-400 font-semibold uppercase">Total Errors</p>
                  <p className="text-lg font-bold text-red-50">{route.errors}</p>
                </div>
              </div>

              {/* Detailed Metrics */}
              <div className="bg-black/30 rounded p-3 border border-red-700/20">
                <p className="text-xs text-red-400 font-semibold uppercase mb-2">Metrics</p>
                <div className="space-y-1 text-xs text-red-300">
                  <div className="flex justify-between">
                    <span>Total Requests:</span>
                    <span className="font-mono font-semibold">{route.requests.toLocaleString()}</span>
                  </div>
                  <div className="flex justify-between">
                    <span>Successful:</span>
                    <span className="font-mono font-semibold text-green-400">
                      {Math.round(route.requests * (1 - route.errorRate)).toLocaleString()}
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span>Failed:</span>
                    <span className="font-mono font-semibold text-red-400">{route.errors}</span>
                  </div>
                  <div className="flex justify-between">
                    <span>Avg Response Time:</span>
                    <span className="font-mono font-semibold">{route.avgResponseTime}ms</span>
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    );
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-900 via-red-900 to-slate-900 flex items-center justify-center">
        <div className="text-center space-y-4">
          <div className="animate-spin text-red-500 text-4xl">⚙️</div>
          <p className="text-red-300">Loading route metrics...</p>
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
                <LineChartIcon className="w-8 h-8" />
                Routes Monitoring
              </h1>
              <p className="text-sm text-red-300 mt-1">Track API route usage and performance</p>
            </div>
            <button
              onClick={() => {
                setRefreshing(true);
                fetchRouteMetrics();
              }}
              disabled={refreshing}
              className="flex items-center gap-2 px-4 py-2 bg-red-600 hover:bg-red-700 text-white font-medium rounded-lg transition-colors disabled:opacity-50"
            >
              <RefreshCw className={`w-4 h-4 ${refreshing ? 'animate-spin' : ''}`} />
              Refresh
            </button>
            <button
              onClick={testAPI}
              className="flex items-center gap-2 px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white font-medium rounded-lg transition-colors"
              title="Test API connectivity"
            >
              🧪 Test API
            </button>
          </div>
        </div>
      </div>

      <div className="px-6 py-8 max-w-7xl mx-auto space-y-6">
        {/* OVERALL STATISTICS */}
        <div className="space-y-4">
          <h2 className="text-xl font-bold text-red-50 flex items-center gap-2">
            <Activity className="w-5 h-5" />
            Overall Statistics
          </h2>

          <div className="grid grid-cols-2 md:grid-cols-5 gap-3">
            {/* Total Requests */}
            <div className="bg-gradient-to-br from-red-600/20 to-red-600/10 border border-red-700/40 rounded-lg p-3">
              <p className="text-xs text-red-400 font-semibold uppercase">Total Requests</p>
              <p className="text-2xl font-bold text-red-50 mt-1">{stats.totalRequests.toLocaleString()}</p>
              <p className="text-xs text-red-300 mt-1">across all routes</p>
            </div>

            {/* Success Rate */}
            <div className="bg-gradient-to-br from-green-600/20 to-green-600/10 border border-green-700/40 rounded-lg p-3">
              <p className="text-xs text-green-400 font-semibold uppercase">Success Rate</p>
              <p className="text-2xl font-bold text-green-50 mt-1">{stats.successRate}%</p>
              <p className="text-xs text-green-300 mt-1">overall success</p>
            </div>

            {/* Avg Response Time */}
            <div className="bg-gradient-to-br from-blue-600/20 to-blue-600/10 border border-blue-700/40 rounded-lg p-3">
              <p className="text-xs text-blue-400 font-semibold uppercase">Avg Response</p>
              <p className="text-2xl font-bold text-blue-50 mt-1">{stats.avgResponseTime}ms</p>
              <p className="text-xs text-blue-300 mt-1">average latency</p>
            </div>

            {/* Total Errors */}
            <div className="bg-gradient-to-br from-orange-600/20 to-orange-600/10 border border-orange-700/40 rounded-lg p-3">
              <p className="text-xs text-orange-400 font-semibold uppercase">Total Errors</p>
              <p className="text-2xl font-bold text-orange-50 mt-1">{stats.errorCount}</p>
              <p className="text-xs text-orange-300 mt-1">failed requests</p>
            </div>

            {/* Top Route */}
            <div className="bg-gradient-to-br from-purple-600/20 to-purple-600/10 border border-purple-700/40 rounded-lg p-3">
              <p className="text-xs text-purple-400 font-semibold uppercase">Top Route</p>
              <p className="text-sm font-bold text-purple-50 mt-1 truncate" title={stats.topRoute?.endpoint}>
                {stats.topRoute?.endpoint ? (
                  stats.topRoute.endpoint.length > 20 ? stats.topRoute.endpoint.substring(0, 17) + '...' : stats.topRoute.endpoint
                ) : 'N/A'}
              </p>
              <p className="text-xs text-purple-300 mt-1">{stats.topRoute?.requests || 0} requests</p>
            </div>
          </div>
        </div>

        {/* CHARTS SECTION */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
          {/* Route Performance */}
          <div className="bg-black/40 border border-red-700/30 rounded-xl p-4">
            <h3 className="text-lg font-semibold text-red-50 mb-4 flex items-center gap-2">
              <BarChart3 className="w-5 h-5" />
              Top Routes by Requests
            </h3>
            <div className="h-64">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={routePerformance}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#374151" />
                  <XAxis dataKey="name" stroke="#9ca3af" fontSize={11} angle={-45} textAnchor="end" height={100} />
                  <YAxis stroke="#9ca3af" fontSize={12} />
                  <Tooltip content={<CustomTooltip />} />
                  <Legend />
                  <Bar dataKey="requests" fill="#dc2626" name="Requests" />
                  <Bar dataKey="errors" fill="#ef4444" name="Errors" />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>

          {/* Method Distribution */}
          <div className="bg-black/40 border border-red-700/30 rounded-xl p-4">
            <h3 className="text-lg font-semibold text-red-50 mb-4 flex items-center gap-2">
              <TrendingUp className="w-5 h-5" />
              HTTP Methods Distribution
            </h3>
            <div className="h-64">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={methodDistribution}
                    cx="50%"
                    cy="50%"
                    labelLine={false}
                    label={({ name, percent }) => `${name}: ${(percent * 100).toFixed(0)}%`}
                    outerRadius={80}
                    fill="#8884d8"
                    dataKey="value"
                  >
                    {methodDistribution.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={entry.color} />
                    ))}
                  </Pie>
                  <Tooltip content={<CustomTooltip />} />
                </PieChart>
              </ResponsiveContainer>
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
                placeholder="Search routes..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full pl-12 pr-4 py-3 bg-black/40 border border-red-700/30 rounded-lg text-red-50 placeholder-red-900/50 focus:outline-none focus:border-red-600"
              />
            </div>

            {/* Time Range */}
            <select
              value={timeRange}
              onChange={(e) => setTimeRange(e.target.value)}
              className="px-4 py-3 bg-black/40 border border-red-700/30 rounded-lg text-red-50 focus:outline-none focus:border-red-600"
            >
              <option value="24h">Last 24 Hours</option>
              <option value="7d">Last 7 Days</option>
              <option value="30d">Last 30 Days</option>
            </select>

            {/* Method Filter */}
            <select
              value={methodFilter}
              onChange={(e) => setMethodFilter(e.target.value)}
              className="px-4 py-3 bg-black/40 border border-red-700/30 rounded-lg text-red-50 focus:outline-none focus:border-red-600"
            >
              <option value="all">All Methods</option>
              {getMethods.map(method => (
                <option key={method} value={method}>{method}</option>
              ))}
            </select>

            {/* Sort By */}
            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value)}
              className="px-4 py-3 bg-black/40 border border-red-700/30 rounded-lg text-red-50 focus:outline-none focus:border-red-600"
            >
              <option value="requests">Sort by Requests</option>
              <option value="errors">Sort by Errors</option>
              <option value="responseTime">Sort by Response Time</option>
              <option value="endpoint">Sort by Endpoint</option>
            </select>

            {/* Sort Order */}
            <button
              onClick={() => setSortOrder(sortOrder === 'desc' ? 'asc' : 'desc')}
              className="px-4 py-3 bg-red-600/20 hover:bg-red-600/30 border border-red-700/30 text-red-300 font-medium rounded-lg transition-colors"
              title={`Sort ${sortOrder === 'desc' ? 'ascending' : 'descending'}`}
            >
              {sortOrder === 'desc' ? '↓ Desc' : '↑ Asc'}
            </button>
          </div>
        </div>

        {/* ROUTES LIST */}
        <div className="space-y-4">
          <h2 className="text-xl font-bold text-red-50 flex items-center gap-2">
            <Zap className="w-5 h-5" />
            API Routes ({filteredRoutes.length})
          </h2>

          {filteredRoutes.length === 0 ? (
            <div className="bg-black/40 border border-red-700/30 rounded-xl p-12 text-center">
              <AlertCircle className="w-12 h-12 text-red-400/30 mx-auto mb-3" />
              <p className="text-red-300">No routes found matching filters</p>
            </div>
          ) : (
            <div className="space-y-2">
              {filteredRoutes.map((route, idx) => (
                <RouteItem
                  key={route.id}
                  route={route}
                  isExpanded={expandedRoute === idx}
                  onToggle={() => setExpandedRoute(expandedRoute === idx ? null : idx)}
                />
              ))}
            </div>
          )}
        </div>

        {/* FOOTER INFO WITH PAGINATION */}
        <div className="mt-6 space-y-4">
          <div className="text-center text-red-300 text-sm bg-black/30 border border-red-700/30 rounded-lg p-4">
            <p className="font-semibold text-lg text-red-50">
              📊 Showing {filteredRoutes.length} of {routes.length} routes
            </p>
            <p className="text-xs text-red-400 mt-1">
              Time range: {timeRange === '24h' ? 'Last 24 hours' : timeRange === '7d' ? 'Last 7 days' : 'Last 30 days'}
            </p>
            <p className="text-xs text-red-400 mt-1">
              Page {pagination.currentPage} of {pagination.totalPages} • Total endpoints: {pagination.totalEndpoints}
            </p>
          </div>

          {/* Pagination Controls */}
          {pagination.totalPages > 1 && (
            <div className="flex items-center justify-center gap-4 bg-black/30 border border-red-700/30 rounded-lg p-4">
              <button
                onClick={() => {
                  if (pagination.currentPage > 1) {
                    setPagination(prev => ({ ...prev, currentPage: prev.currentPage - 1 }));
                    fetchRouteMetrics(pagination.currentPage - 1);
                    window.scrollTo({ top: 0, behavior: 'smooth' });
                  }
                }}
                disabled={pagination.currentPage === 1}
                className="px-4 py-2 bg-red-700 hover:bg-red-600 disabled:bg-red-900/50 disabled:opacity-50 disabled:cursor-not-allowed text-white rounded-lg transition-colors flex items-center gap-2"
              >
                ← Previous
              </button>

              <div className="flex items-center gap-2">
                {Array.from({ length: Math.min(pagination.totalPages, 5) }, (_, i) => {
                  const pageNum = pagination.currentPage <= 3 
                    ? i + 1 
                    : pagination.currentPage > pagination.totalPages - 3
                    ? pagination.totalPages - 4 + i
                    : pagination.currentPage - 2 + i;
                  
                  if (pageNum < 1 || pageNum > pagination.totalPages) return null;
                  
                  return (
                    <button
                      key={pageNum}
                      onClick={() => {
                        setPagination(prev => ({ ...prev, currentPage: pageNum }));
                        fetchRouteMetrics(pageNum);
                        window.scrollTo({ top: 0, behavior: 'smooth' });
                      }}
                      className={`px-3 py-2 rounded-lg transition-colors ${
                        pageNum === pagination.currentPage
                          ? 'bg-red-600 text-white font-bold'
                          : 'bg-red-700/40 text-red-50 hover:bg-red-700/60'
                      }`}
                    >
                      {pageNum}
                    </button>
                  );
                })}
              </div>

              <button
                onClick={() => {
                  if (pagination.currentPage < pagination.totalPages) {
                    setPagination(prev => ({ ...prev, currentPage: prev.currentPage + 1 }));
                    fetchRouteMetrics(pagination.currentPage + 1);
                    window.scrollTo({ top: 0, behavior: 'smooth' });
                  }
                }}
                disabled={pagination.currentPage === pagination.totalPages || !pagination.hasMore}
                className="px-4 py-2 bg-red-700 hover:bg-red-600 disabled:bg-red-900/50 disabled:opacity-50 disabled:cursor-not-allowed text-white rounded-lg transition-colors flex items-center gap-2"
              >
                Next →
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
