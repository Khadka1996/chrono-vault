'use client';

import { useState, useEffect, useCallback, useMemo } from 'react';
import { useDebounce } from '../../hooks/useDebounce';
import {
  BarChart,
  Bar,
  LineChart,
  Line,
  PieChart,
  Pie,
  Cell,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
} from 'recharts';
import { 
  Activity, 
  TrendingUp, 
  AlertCircle, 
  Zap, 
  Clock, 
  BarChart3,
  RefreshCw,
  Download,
  Eye,
  CheckCircle,
  XCircle,
  Filter
} from 'lucide-react';
import { motion } from 'framer-motion';

const COLORS = [
  '#3B82F6',
  '#10B981',
  '#F59E0B',
  '#EF4444',
  '#8B5CF6',
  '#EC4899',
  '#14B8A6',
  '#F97316',
];

const containerVariants = {
  hidden: { opacity: 0, y: 20 },
  visible: {
    opacity: 1,
    y: 0,
    transition: { staggerChildren: 0.1, delayChildren: 0.2 },
  },
};

const itemVariants = {
  hidden: { opacity: 0, y: 10 },
  visible: { opacity: 1, y: 0, transition: { duration: 0.5 } },
};

export default function GlobalRoutesPage() {
  const [routeMetrics, setRouteMetrics] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [daysFilter, setDaysFilter] = useState(30);
  const [sortBy, setSortBy] = useState('requests'); // requests, avgTime, errorRate
  const [selectedRoute, setSelectedRoute] = useState(null);
  const [autoRefresh, setAutoRefresh] = useState(false);
  const [autoRefreshInterval, setAutoRefreshInterval] = useState(30);
  const [currentPage, setCurrentPage] = useState(1);
  const [pageSize, setPageSize] = useState(20);
  const [pagination, setPagination] = useState(null);

  const apiBase = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000';
  const debouncedDaysFilter = useDebounce(daysFilter, 500);

  // Fetch route metrics
  const fetchRouteMetrics = useCallback(async (page = 1) => {
    try {
      setLoading(true);
      setError(null);

      const response = await fetch(`${apiBase}/audit/metrics?limit=${pageSize}&page=${page}`, {
        credentials: 'include',
      });

      if (!response.ok) {
        if (response.status === 401) {
          // Show zero data for unauthorized
          setRouteMetrics({
            totalRequests: 0,
            totalErrors: 0,
            avgResponseTime: 0,
            topRoutes: [],
            errorDistribution: [],
            responseTimeDistribution: [],
          });
          return;
        }
        throw new Error(`Failed to fetch route metrics: ${response.status}`);
      }

      const data = await response.json();
      
      // Process metrics data from backend topEndpoints
      const topRoutes = (data.metrics?.topEndpoints || []).slice(0, 10).map((route) => {
        const requests = route.count || 0;  // Backend uses 'count' for requests
        const errorRateDecimal = route.errorRate || 0;  // Backend gives 0-1 decimal
        const errorRate = (errorRateDecimal * 100).toFixed(2);  // Convert to percentage
        const errors = Math.round(requests * errorRateDecimal);  // Calculate error count
        
        return {
          ...route,
          path: route.endpoint || route.path || 'Unknown Route',
          requests,
          avgTime: Math.round(route.avgResponseTime || 0),
          errorRate: parseFloat(errorRate),
          errors,
          status: route.statusCode || route.status || 200,
        };
      });

      const totalRequests = topRoutes.reduce((sum, r) => sum + r.requests, 0);
      const totalErrors = topRoutes.reduce((sum, r) => sum + r.errors, 0);
      const avgResponseTime = topRoutes.length > 0
        ? (topRoutes.reduce((sum, r) => sum + r.avgTime, 0) / topRoutes.length).toFixed(2)
        : 0;

      setRouteMetrics({
        totalRequests,
        totalErrors,
        avgResponseTime,
        topRoutes,
        errorDistribution: topRoutes
          .filter(r => r.errors > 0)
          .map((r) => ({
            name: r.path.length > 25 ? r.path.substring(0, 22) + '...' : r.path,
            value: r.errors,
            path: r.path,
            fullPath: r.path,
          })),
        responseTimeDistribution: topRoutes.map((r) => ({
          path: r.path.length > 15 ? r.path.substring(0, 12) + '...' : r.path,
          avgTime: r.avgTime,
        })),
      });

      // Set pagination info
      if (data.metrics?.pagination) {
        setPagination(data.metrics.pagination);
        setCurrentPage(page);
      }
    } catch (err) {
      console.error('Error fetching route metrics:', err);
      setError(err.message || 'Failed to load route metrics');
    } finally {
      setLoading(false);
    }
  }, [apiBase, pageSize]);

  // Initial fetch and page change
  useEffect(() => {
    fetchRouteMetrics(currentPage);
  }, [debouncedDaysFilter, currentPage, fetchRouteMetrics]);

  // Auto-refresh
  useEffect(() => {
    if (!autoRefresh) return;
    const interval = setInterval(() => {
      fetchRouteMetrics(currentPage);
    }, autoRefreshInterval * 1000);
    return () => clearInterval(interval);
  }, [autoRefresh, autoRefreshInterval, currentPage, fetchRouteMetrics]);

  // Sort routes
  const sortedRoutes = useMemo(() => {
    if (!routeMetrics?.topRoutes) return [];
    const routes = [...routeMetrics.topRoutes];
    
    switch (sortBy) {
      case 'avgTime':
        return routes.sort((a, b) => b.avgTime - a.avgTime);
      case 'errorRate':
        return routes.sort((a, b) => b.errorRate - a.errorRate);
      case 'requests':
      default:
        return routes.sort((a, b) => b.requests - a.requests);
    }
  }, [routeMetrics?.topRoutes, sortBy]);

  // CSV export
  const exportToCSV = useCallback(() => {
    if (!sortedRoutes.length) return;
    
    const csv = [
      ['Route', 'Requests', 'Avg Response Time (ms)', 'Error Rate', 'Status Code'],
      ...sortedRoutes.map((r) => [
        r.path,
        r.requests,
        r.avgTime,
        r.errorRate,
        r.status,
      ]),
    ]
      .map((row) => row.map((cell) => `"${cell}"`).join(','))
      .join('\n');

    const blob = new Blob([csv], { type: 'text/csv' });
    const url = window.URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = 'route-analysis.csv';
    link.click();
    window.URL.revokeObjectURL(url);
  }, [sortedRoutes]);

  if (loading) {
    return (
      <div className="min-h-screen bg-linear-to-br from-slate-900 via-slate-800 to-slate-900 p-6 flex items-center justify-center">
        <style>{`
          @keyframes rotate360 {
            from { transform: rotate(0deg); }
            to { transform: rotate(360deg); }
          }
          .rotate-360 {
            animation: rotate360 2s linear infinite;
          }
        `}</style>
        <div className="text-center">
          <div className="rotate-360 mb-4 inline-block">
            <Activity className="w-12 h-12 text-blue-400" />
          </div>
          <p className="text-white text-lg">Loading route analytics...</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen bg-linear-to-br from-slate-900 via-slate-800 to-slate-900 p-6 flex items-center justify-center">
        <div className="bg-red-500/20 border border-red-500/50 rounded-lg p-8 max-w-md w-full">
          <div className="flex items-start gap-3">
            <AlertCircle className="w-6 h-6 text-red-400 mt-1 shrink-0" />
            <div>
              <p className="font-semibold text-red-300">Error Loading Data</p>
              <p className="text-sm text-red-200 mt-2">{error}</p>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <motion.div
      className="min-h-screen bg-linear-to-br from-slate-900 via-slate-800 to-slate-900 p-6"
      variants={containerVariants}
      initial="hidden"
      animate="visible"
    >
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <motion.div className="mb-8" variants={itemVariants}>
          <div className="flex items-center justify-between mb-6">
            <div className="flex items-center gap-3">
              <Activity className="w-8 h-8 text-blue-400" />
              <h1 className="text-4xl font-bold text-white">Route Analytics</h1>
            </div>
            <div className="flex gap-2">
              <button
                onClick={fetchRouteMetrics}
                className="flex items-center gap-2 px-4 py-2 bg-blue-600 hover:bg-blue-700 rounded-lg text-white transition"
              >
                <RefreshCw className="w-4 h-4" />
                Refresh
              </button>
              <button
                onClick={exportToCSV}
                className="flex items-center gap-2 px-4 py-2 bg-green-600 hover:bg-green-700 rounded-lg text-white transition"
              >
                <Download className="w-4 h-4" />
                Export CSV
              </button>
            </div>
          </div>
        </motion.div>

        {/* Metrics Cards */}
        <motion.div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-8" variants={itemVariants}>
          <div className="bg-slate-800/50 border border-slate-700 rounded-lg p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-slate-400 text-sm mb-1">Total Requests</p>
                <p className="text-3xl font-bold text-white">
                  {routeMetrics?.totalRequests || 0}
                </p>
              </div>
              <Eye className="w-8 h-8 text-blue-400" />
            </div>
          </div>

          <div className="bg-slate-800/50 border border-slate-700 rounded-lg p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-slate-400 text-sm mb-1">Avg Response Time</p>
                <p className="text-3xl font-bold text-white">
                  {routeMetrics?.avgResponseTime || 0}
                  <span className="text-sm text-slate-400">ms</span>
                </p>
              </div>
              <Clock className="w-8 h-8 text-yellow-400" />
            </div>
          </div>

          <div className="bg-slate-800/50 border border-slate-700 rounded-lg p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-slate-400 text-sm mb-1">Total Errors</p>
                <p className="text-3xl font-bold text-white">
                  {routeMetrics?.totalErrors || 0}
                </p>
              </div>
              <XCircle className="w-8 h-8 text-red-400" />
            </div>
          </div>

          <div className="bg-slate-800/50 border border-slate-700 rounded-lg p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-slate-400 text-sm mb-1">Unique Routes</p>
                <p className="text-3xl font-bold text-white">
                  {routeMetrics?.topRoutes?.length || 0}
                </p>
              </div>
              <BarChart3 className="w-8 h-8 text-purple-400" />
            </div>
          </div>
        </motion.div>

        {/* Charts */}
        <motion.div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-8" variants={itemVariants}>
          {/* Response Time Chart */}
          <div className="bg-slate-800/30 border border-slate-700 rounded-lg p-6">
            <h3 className="text-white text-lg font-semibold mb-4">Response Times by Route</h3>
            <ResponsiveContainer width="100%" height={300}>
              <BarChart data={routeMetrics?.responseTimeDistribution || []}>
                <CartesianGrid strokeDasharray="3 3" stroke="#334155" />
                <XAxis dataKey="path" stroke="#94a3b8" />
                <YAxis stroke="#94a3b8" />
                <Tooltip 
                  contentStyle={{ backgroundColor: '#1e293b', border: '1px solid #475569' }}
                  labelStyle={{ color: '#fff' }}
                />
                <Bar dataKey="avgTime" fill="#3B82F6" />
              </BarChart>
            </ResponsiveContainer>
          </div>

          {/* Error Distribution */}
          <div className="bg-slate-800/30 border border-slate-700 rounded-lg p-6">
            <h3 className="text-white text-lg font-semibold mb-4">Error Distribution</h3>
            <ResponsiveContainer width="100%" height={300}>
              <PieChart>
                <Pie
                  data={routeMetrics?.errorDistribution || []}
                  cx="50%"
                  cy="50%"
                  labelLine={false}
                  label={({ name, value }) => `${name}: ${value}`}
                  outerRadius={100}
                  fill="#8884d8"
                  dataKey="value"
                >
                  {COLORS.map((color, index) => (
                    <Cell key={`cell-${index}`} fill={color} />
                  ))}
                </Pie>
                <Tooltip 
                  contentStyle={{ backgroundColor: '#1e293b', border: '1px solid #475569' }}
                  labelStyle={{ color: '#fff' }}
                />
              </PieChart>
            </ResponsiveContainer>
          </div>
        </motion.div>

        {/* Controls */}
        <motion.div className="flex flex-wrap gap-4 mb-6" variants={itemVariants}>
          <div className="flex items-center gap-2">
            <Filter className="w-4 h-4 text-slate-400" />
            <label className="text-slate-300 text-sm">Sort by:</label>
            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value)}
              className="px-3 py-1 bg-slate-700 border border-slate-600 rounded text-white text-sm"
            >
              <option value="requests">Total Requests</option>
              <option value="avgTime">Avg Response Time</option>
              <option value="errorRate">Error Rate</option>
            </select>
          </div>

          <div className="flex items-center gap-2">
            <input
              type="checkbox"
              id="autoRefresh"
              checked={autoRefresh}
              onChange={(e) => setAutoRefresh(e.target.checked)}
              className="rounded"
            />
            <label htmlFor="autoRefresh" className="text-slate-300 text-sm">
              Auto-refresh every {autoRefreshInterval}s
            </label>
            {autoRefresh && (
              <input
                type="number"
                min="10"
                max="300"
                value={autoRefreshInterval}
                onChange={(e) => setAutoRefreshInterval(parseInt(e.target.value))}
                className="w-12 px-2 py-1 bg-slate-700 border border-slate-600 rounded text-white text-sm"
              />
            )}
          </div>
        </motion.div>

        {/* Pagination Controls */}
        {pagination && (
          <motion.div className="flex items-center justify-between mb-6 bg-slate-800/30 border border-slate-700 rounded-lg p-4" variants={itemVariants}>
            <div className="text-slate-300 text-sm">
              Showing page <span className="font-semibold text-white">{pagination.currentPage}</span> of{' '}
              <span className="font-semibold text-white">{pagination.totalPages}</span> ({pagination.totalEndpoints} total endpoints)
            </div>
            <div className="flex items-center gap-2">
              <button
                onClick={() => setCurrentPage(1)}
                disabled={currentPage === 1}
                className="px-3 py-1 bg-slate-700 hover:bg-slate-600 disabled:opacity-50 disabled:cursor-not-allowed rounded text-white text-sm transition"
              >
                ⟨⟨ First
              </button>
              <button
                onClick={() => setCurrentPage(currentPage - 1)}
                disabled={currentPage === 1}
                className="px-3 py-1 bg-slate-700 hover:bg-slate-600 disabled:opacity-50 disabled:cursor-not-allowed rounded text-white text-sm transition"
              >
                ⟨ Prev
              </button>

              {/* Page Number Buttons */}
              <div className="flex gap-1">
                {Array.from({ length: Math.min(5, pagination.totalPages) }, (_, i) => {
                  let pageNum;
                  if (pagination.totalPages <= 5) {
                    pageNum = i + 1;
                  } else if (currentPage <= 3) {
                    pageNum = i + 1;
                  } else if (currentPage >= pagination.totalPages - 2) {
                    pageNum = pagination.totalPages - 4 + i;
                  } else {
                    pageNum = currentPage - 2 + i;
                  }

                  return (
                    <button
                      key={pageNum}
                      onClick={() => setCurrentPage(pageNum)}
                      className={`px-3 py-1 rounded text-sm transition ${
                        currentPage === pageNum
                          ? 'bg-blue-600 text-white'
                          : 'bg-slate-700 hover:bg-slate-600 text-slate-300'
                      }`}
                    >
                      {pageNum}
                    </button>
                  );
                })}
              </div>

              <button
                onClick={() => setCurrentPage(currentPage + 1)}
                disabled={!pagination.hasMore}
                className="px-3 py-1 bg-slate-700 hover:bg-slate-600 disabled:opacity-50 disabled:cursor-not-allowed rounded text-white text-sm transition"
              >
                Next ⟩
              </button>
              <button
                onClick={() => setCurrentPage(pagination.totalPages)}
                disabled={currentPage === pagination.totalPages}
                className="px-3 py-1 bg-slate-700 hover:bg-slate-600 disabled:opacity-50 disabled:cursor-not-allowed rounded text-white text-sm transition"
              >
                Last ⟩⟩
              </button>
            </div>
          </motion.div>
        )}

        {/* Routes Table */}
        <motion.div className="bg-slate-800/30 border border-slate-700 rounded-lg overflow-hidden" variants={itemVariants}>
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="bg-slate-700/50 border-b border-slate-600">
                <tr>
                  <th className="px-6 py-3 text-left text-sm font-semibold text-slate-300">Route</th>
                  <th className="px-6 py-3 text-left text-sm font-semibold text-slate-300">Requests</th>
                  <th className="px-6 py-3 text-left text-sm font-semibold text-slate-300">Avg Response (ms)</th>
                  <th className="px-6 py-3 text-left text-sm font-semibold text-slate-300">Error Rate</th>
                  <th className="px-6 py-3 text-left text-sm font-semibold text-slate-300">Status Code</th>
                  <th className="px-6 py-3 text-left text-sm font-semibold text-slate-300">Health</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-700">
                {sortedRoutes.map((route, idx) => (
                  <tr
                    key={idx}
                    className="hover:bg-slate-700/20 transition cursor-pointer"
                    onClick={() => setSelectedRoute(route)}
                  >
                    <td className="px-6 py-3 text-sm text-slate-200 font-mono">{route.path}</td>
                    <td className="px-6 py-3 text-sm text-slate-300">{route.requests}</td>
                    <td className="px-6 py-3 text-sm text-slate-300">{route.avgTime.toFixed(2)}</td>
                    <td className="px-6 py-3 text-sm text-slate-300">{route.errorRate.toFixed(2)}%</td>
                    <td className="px-6 py-3 text-sm">
                      <span className={`px-2 py-1 rounded text-xs font-semibold ${
                        route.status >= 200 && route.status < 300 ? 'bg-green-500/20 text-green-300' :
                        route.status >= 400 && route.status < 500 ? 'bg-yellow-500/20 text-yellow-300' :
                        'bg-red-500/20 text-red-300'
                      }`}>
                        {route.status}
                      </span>
                    </td>
                    <td className="px-6 py-3 text-sm">
                      {route.errors === 0 ? (
                        <CheckCircle className="w-5 h-5 text-green-400" />
                      ) : (
                        <AlertCircle className="w-5 h-5 text-red-400" />
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </motion.div>

        {/* Route Details Modal */}
        {selectedRoute && (
          <motion.div
            className="fixed inset-0 bg-black/50 flex items-center justify-center p-4 z-50"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            onClick={() => setSelectedRoute(null)}
          >
            <motion.div
              className="bg-slate-800 border border-slate-700 rounded-lg p-6 max-w-md w-full"
              initial={{ scale: 0.9 }}
              animate={{ scale: 1 }}
              onClick={(e) => e.stopPropagation()}
            >
              <h3 className="text-white text-lg font-semibold mb-4">Route Details</h3>
              <div className="space-y-3 text-slate-300">
                <div>
                  <p className="text-xs text-slate-400 mb-1">Route</p>
                  <p className="font-mono text-sm break-all">{selectedRoute.path}</p>
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <p className="text-xs text-slate-400 mb-1">Requests</p>
                    <p className="text-lg font-bold text-blue-400">{selectedRoute.requests}</p>
                  </div>
                  <div>
                    <p className="text-xs text-slate-400 mb-1">Avg Response</p>
                    <p className="text-lg font-bold text-yellow-400">{selectedRoute.avgTime.toFixed(2)}ms</p>
                  </div>
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <p className="text-xs text-slate-400 mb-1">Error Rate</p>
                    <p className="text-lg font-bold text-red-400">{selectedRoute.errorRate.toFixed(2)}%</p>
                  </div>
                  <div>
                    <p className="text-xs text-slate-400 mb-1">Total Errors</p>
                    <p className="text-lg font-bold text-orange-400">{selectedRoute.errors}</p>
                  </div>
                </div>
                <div className="mt-4 pt-4 border-t border-slate-700">
                  <p className="text-xs text-slate-400 mb-1">Status Code</p>
                  <p className="text-lg font-bold text-purple-400">{selectedRoute.status}</p>
                </div>
              </div>
              <button
                onClick={() => setSelectedRoute(null)}
                className="mt-6 w-full px-4 py-2 bg-blue-600 hover:bg-blue-700 rounded-lg text-white font-semibold transition"
              >
                Close
              </button>
            </motion.div>
          </motion.div>
        )}
      </div>
    </motion.div>
  );
}
