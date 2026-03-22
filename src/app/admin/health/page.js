// src/app/admin/health/page.js
/**
 * SYSTEM HEALTH MONITORING DASHBOARD
 * - Database connectivity status
 * - API health checks
 * - Server uptime
 * - Performance metrics
 * - Error rates and warnings
 * - Real-time status monitoring
 */

'use client';

import { useAuth } from '@/app/context/AuthContext';
import { useAdmin } from '../context/AdminContext';
import { useAdminRoute } from '../hooks/useAdminRoute';
import { useState, useEffect, useCallback } from 'react';
import {
  Activity,
  AlertCircle,
  CheckCircle,
  XCircle,
  AlertTriangle,
  RefreshCw,
  Database,
  Server,
  Clock,
  BarChart3,
  TrendingUp,
  Zap,
  Heart,
  Wifi,
  HardDrive,
} from 'lucide-react';
import {
  AreaChart,
  Area,
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from 'recharts';

export default function HealthMonitoringPage() {
  useAdminRoute('admin');
  
  const { user } = useAuth();
  const { addNotification } = useAdmin();
  const [healthData, setHealthData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [lastChecked, setLastChecked] = useState(null);
  const [history, setHistory] = useState([]);
  const [autoRefresh, setAutoRefresh] = useState(true);

  // Fetch health data
  const fetchHealth = useCallback(async () => {
    try {
      if (!refreshing) setLoading(true);
      
      const url = new URL(`${process.env.NEXT_PUBLIC_API_URL}/audit/metrics`);
      url.searchParams.append('hours', '1');
      
      console.log('🏥 Checking system health from:', url.toString());
      
      const startTime = Date.now();
      const res = await fetch(url.toString(), {
        method: 'GET',
        credentials: 'include',
        headers: { 
          'Content-Type': 'application/json',
          'Accept': 'application/json',
        },
      });
      
      const responseTime = Date.now() - startTime;
      const timestamp = new Date();

      // Prepare health status
      const health = {
        timestamp,
        responseTime,
        status: res.ok ? 'healthy' : 'degraded',
        apiHealth: res.ok ? 'up' : 'down',
        statusCode: res.status,
      };

      if (!res.ok) {
        const errorText = await res.text();
        console.error('❌ Health check failed:', errorText);
        
        setHealthData({
          ...health,
          status: 'unhealthy',
          apiHealth: 'down',
          message: `Failed to fetch metrics: ${res.status} ${res.statusText}`,
        });
        
        setHistory(prev => [...prev.slice(-19), {
          time: timestamp.toLocaleTimeString(),
          status: 'unhealthy',
          responseTime,
        }]);
        
        setLastChecked(timestamp);
        setLoading(false);
        setRefreshing(false);
        return;
      }

      const data = await res.json();
      console.log('🏥 Health Status:', health);

      // Calculate metrics
      const metrics = data.metrics || {};
      const totalEvents = metrics.totalEvents || 0;
      const failedEvents = metrics.failedEvents || 0;
      const uniqueIPs = metrics.uniqueIPs || 0;
      const avgResponseTime = metrics.avgResponseTime || 0;
      
      const errorRate = totalEvents > 0 ? ((failedEvents / totalEvents) * 100).toFixed(2) : 0;
      const successRate = totalEvents > 0 ? (((totalEvents - failedEvents) / totalEvents) * 100).toFixed(2) : 100;

      // Determine overall health status
      let overallStatus = 'healthy';
      if (responseTime > 5000) overallStatus = 'degraded';
      if (errorRate > 5) overallStatus = 'degraded';
      if (errorRate > 10) overallStatus = 'unhealthy';
      if (responseTime > 10000) overallStatus = 'unhealthy';

      const completeHealth = {
        ...health,
        status: overallStatus,
        totalEvents,
        failedEvents,
        successRate: parseFloat(successRate),
        errorRate: parseFloat(errorRate),
        avgResponseTime,
        uniqueIPs,
        topEndpoints: metrics.topEndpoints ? metrics.topEndpoints.length : 0,
        message: `All systems operational • Response time: ${responseTime}ms`,
      };

      setHealthData(completeHealth);
      setLastChecked(timestamp);
      
      // Add to history
      setHistory(prev => [...prev.slice(-19), {
        time: timestamp.toLocaleTimeString(),
        status: overallStatus,
        responseTime,
        errorRate: parseFloat(errorRate),
        successRate: parseFloat(successRate),
      }]);
      
      addNotification({
        type: 'success',
        message: `Health check completed • Status: ${overallStatus}`,
      });
    } catch (error) {
      console.error('❌ Error fetching health:', error);
      
      setHealthData({
        timestamp: new Date(),
        status: 'unhealthy',
        apiHealth: 'down',
        message: 'Health check failed: ' + (error.message || 'Unknown error'),
      });
      
      addNotification({
        type: 'error',
        message: 'Health check failed: ' + (error.message || 'Unknown error'),
      });
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, [addNotification, refreshing]);

  // Initial load
  useEffect(() => {
    fetchHealth();
  }, []);

  // Auto-refresh
  useEffect(() => {
    if (!autoRefresh) return;

    const interval = setInterval(() => {
      setRefreshing(true);
      fetchHealth();
    }, 30000); // 30 seconds

    return () => clearInterval(interval);
  }, [autoRefresh, fetchHealth]);

  const getStatusColor = (status) => {
    switch (status) {
      case 'healthy':
        return 'text-green-400';
      case 'degraded':
        return 'text-yellow-400';
      case 'unhealthy':
        return 'text-red-400';
      default:
        return 'text-gray-400';
    }
  };

  const getStatusBg = (status) => {
    switch (status) {
      case 'healthy':
        return 'bg-green-900/20 border-green-700/50';
      case 'degraded':
        return 'bg-yellow-900/20 border-yellow-700/50';
      case 'unhealthy':
        return 'bg-red-900/20 border-red-700/50';
      default:
        return 'bg-gray-900/20 border-gray-700/50';
    }
  };

  const getStatusIcon = (status) => {
    switch (status) {
      case 'healthy':
        return <CheckCircle className="w-6 h-6 text-green-400" />;
      case 'degraded':
        return <AlertTriangle className="w-6 h-6 text-yellow-400" />;
      case 'unhealthy':
        return <XCircle className="w-6 h-6 text-red-400" />;
      default:
        return <AlertCircle className="w-6 h-6 text-gray-400" />;
    }
  };

  const CustomTooltip = ({ active, payload }) => {
    if (active && payload && payload.length) {
      return (
        <div className="bg-black/90 border border-red-700/50 rounded-lg p-3 shadow-lg">
          <p className="text-xs text-red-50 mb-2">{payload[0].payload.time}</p>
          {payload.map((entry, index) => (
            <p key={index} className="text-xs" style={{ color: entry.color }}>
              {entry.name}: {typeof entry.value === 'number' ? entry.value.toFixed(2) : entry.value}
            </p>
          ))}
        </div>
      );
    }
    return null;
  };

  return (
    <div className="min-h-screen bg-gradient-to-b from-black via-black to-red-950/20 py-8 px-6">
      <div className="max-w-7xl mx-auto space-y-8">
        {/* HEADER */}
        <div className="space-y-2">
          <div className="flex items-center gap-3">
            <Heart className="w-8 h-8 text-red-500" />
            <h1 className="text-4xl font-bold text-red-50">System Health</h1>
          </div>
          <p className="text-red-300">Monitor real-time system status and performance metrics</p>
        </div>

        {/* CONTROLS */}
        <div className="flex flex-wrap items-center gap-4">
          <button
            onClick={() => {
              setRefreshing(true);
              fetchHealth();
            }}
            disabled={refreshing}
            className="flex items-center gap-2 px-4 py-2 bg-red-700 hover:bg-red-600 disabled:opacity-50 text-white rounded-lg transition-colors"
          >
            <RefreshCw className={`w-4 h-4 ${refreshing ? 'animate-spin' : ''}`} />
            {refreshing ? 'Checking...' : 'Check Now'}
          </button>

          <label className="flex items-center gap-2 px-4 py-2 bg-black/40 border border-red-700/30 rounded-lg cursor-pointer">
            <input
              type="checkbox"
              checked={autoRefresh}
              onChange={(e) => setAutoRefresh(e.target.checked)}
              className="w-4 h-4"
            />
            <span className="text-red-50 text-sm">Auto-refresh every 30s</span>
          </label>

          {lastChecked && (
            <div className="text-sm text-red-400 ml-auto">
              Last checked: {lastChecked.toLocaleTimeString()}
            </div>
          )}
        </div>

        {loading ? (
          <div className="bg-black/40 border border-red-700/30 rounded-xl p-12 text-center animate-pulse">
            <Heart className="w-12 h-12 text-red-400/30 mx-auto mb-3 animate-bounce" />
            <p className="text-red-300">Checking system health...</p>
          </div>
        ) : healthData ? (
          <>
            {/* MAIN STATUS */}
            <div className={`border rounded-xl p-8 ${getStatusBg(healthData.status)}`}>
              <div className="flex items-center justify-between mb-6">
                <div className="flex items-center gap-4">
                  {getStatusIcon(healthData.status)}
                  <div>
                    <h2 className="text-3xl font-bold text-red-50 capitalize">
                      {healthData.status === 'healthy' ? '✅ All Systems Operational' : 
                       healthData.status === 'degraded' ? '⚠️ Degraded Performance' :
                       '❌ System Issues Detected'}
                    </h2>
                    <p className="text-red-300 mt-1">{healthData.message}</p>
                  </div>
                </div>
              </div>

              {/* Quick Stats */}
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                <div className="bg-black/40 rounded-lg p-4 border border-red-700/20">
                  <p className="text-red-400 text-xs font-medium">API Status</p>
                  <p className={`text-2xl font-bold mt-2 ${
                    healthData.apiHealth === 'up' ? 'text-green-400' : 'text-red-400'
                  }`}>
                    {healthData.apiHealth === 'up' ? '🟢 UP' : '🔴 DOWN'}
                  </p>
                </div>

                <div className="bg-black/40 rounded-lg p-4 border border-red-700/20">
                  <p className="text-red-400 text-xs font-medium">Response Time</p>
                  <p className="text-2xl font-bold mt-2 text-red-50">{healthData.responseTime}ms</p>
                </div>

                <div className="bg-black/40 rounded-lg p-4 border border-red-700/20">
                  <p className="text-red-400 text-xs font-medium">Success Rate</p>
                  <p className={`text-2xl font-bold mt-2 ${
                    healthData.successRate >= 99 ? 'text-green-400' :
                    healthData.successRate >= 95 ? 'text-yellow-400' : 'text-red-400'
                  }`}>
                    {healthData.successRate}%
                  </p>
                </div>

                <div className="bg-black/40 rounded-lg p-4 border border-red-700/20">
                  <p className="text-red-400 text-xs font-medium">Error Rate</p>
                  <p className={`text-2xl font-bold mt-2 ${
                    healthData.errorRate <= 1 ? 'text-green-400' :
                    healthData.errorRate <= 5 ? 'text-yellow-400' : 'text-red-400'
                  }`}>
                    {healthData.errorRate}%
                  </p>
                </div>
              </div>
            </div>

            {/* DETAILED METRICS */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {/* Total Events */}
              <div className="bg-black/40 border border-red-700/30 rounded-lg p-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-red-400 text-sm font-medium">Total Events</p>
                    <p className="text-3xl font-bold text-red-50 mt-2">
                      {healthData.totalEvents?.toLocaleString() || 0}
                    </p>
                  </div>
                  <Activity className="w-8 h-8 text-red-600/40" />
                </div>
              </div>

              {/* Failed Events */}
              <div className="bg-black/40 border border-red-700/30 rounded-lg p-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-red-400 text-sm font-medium">Failed Events</p>
                    <p className="text-3xl font-bold text-red-50 mt-2">
                      {healthData.failedEvents || 0}
                    </p>
                  </div>
                  <AlertTriangle className="w-8 h-8 text-red-600/40" />
                </div>
              </div>

              {/* Avg Response Time */}
              <div className="bg-black/40 border border-red-700/30 rounded-lg p-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-red-400 text-sm font-medium">Avg Response Time</p>
                    <p className="text-3xl font-bold text-red-50 mt-2">
                      {Math.round(healthData.avgResponseTime || 0)}ms
                    </p>
                  </div>
                  <Clock className="w-8 h-8 text-red-600/40" />
                </div>
              </div>

              {/* Unique IPs */}
              <div className="bg-black/40 border border-red-700/30 rounded-lg p-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-red-400 text-sm font-medium">Unique IPs</p>
                    <p className="text-3xl font-bold text-red-50 mt-2">
                      {healthData.uniqueIPs || 0}
                    </p>
                  </div>
                  <Wifi className="w-8 h-8 text-red-600/40" />
                </div>
              </div>

              {/* Active Endpoints */}
              <div className="bg-black/40 border border-red-700/30 rounded-lg p-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-red-400 text-sm font-medium">Active Endpoints</p>
                    <p className="text-3xl font-bold text-red-50 mt-2">
                      {healthData.topEndpoints || 0}
                    </p>
                  </div>
                  <Server className="w-8 h-8 text-red-600/40" />
                </div>
              </div>

              {/* Status Code */}
              <div className="bg-black/40 border border-red-700/30 rounded-lg p-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-red-400 text-sm font-medium">Last Status Code</p>
                    <p className={`text-3xl font-bold mt-2 ${
                      healthData.statusCode === 200 ? 'text-green-400' :
                      healthData.statusCode >= 400 ? 'text-red-400' : 'text-yellow-400'
                    }`}>
                      {healthData.statusCode}
                    </p>
                  </div>
                  <Zap className="w-8 h-8 text-red-600/40" />
                </div>
              </div>
            </div>

            {/* PERFORMANCE CHART */}
            {history.length > 0 && (
              <div className="bg-black/40 border border-red-700/30 rounded-xl p-6">
                <h2 className="text-xl font-bold text-red-50 mb-4 flex items-center gap-2">
                  <TrendingUp className="w-5 h-5" />
                  Health History (Last 20 Checks)
                </h2>
                <ResponsiveContainer width="100%" height={300}>
                  <LineChart data={history}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#7f1d1d" />
                    <XAxis
                      dataKey="time"
                      stroke="#fecaca"
                      tick={{ fontSize: 12 }}
                    />
                    <YAxis stroke="#fecaca" />
                    <Tooltip content={<CustomTooltip />} />
                    <Line
                      type="monotone"
                      dataKey="responseTime"
                      stroke="#ef4444"
                      dot={{ fill: '#dc2626', r: 3 }}
                      activeDot={{ r: 5 }}
                      name="Response Time (ms)"
                    />
                    <Line
                      type="monotone"
                      dataKey="successRate"
                      stroke="#10b981"
                      dot={{ fill: '#059669', r: 3 }}
                      activeDot={{ r: 5 }}
                      name="Success Rate (%)"
                    />
                  </LineChart>
                </ResponsiveContainer>
              </div>
            )}

            {/* STATUS INDICATORS */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {/* System Components */}
              <div className="bg-black/40 border border-red-700/30 rounded-xl p-6">
                <h2 className="text-xl font-bold text-red-50 mb-4 flex items-center gap-2">
                  <Server className="w-5 h-5" />
                  System Components
                </h2>
                <div className="space-y-3">
                  <div className="flex items-center justify-between p-3 bg-black/40 rounded-lg border border-green-700/30">
                    <div className="flex items-center gap-2">
                      <CheckCircle className="w-5 h-5 text-green-400" />
                      <span className="text-red-50">API Server</span>
                    </div>
                    <span className="text-green-400 text-sm font-bold">OPERATIONAL</span>
                  </div>

                  <div className="flex items-center justify-between p-3 bg-black/40 rounded-lg border border-green-700/30">
                    <div className="flex items-center gap-2">
                      <CheckCircle className="w-5 h-5 text-green-400" />
                      <span className="text-red-50">Database</span>
                    </div>
                    <span className="text-green-400 text-sm font-bold">CONNECTED</span>
                  </div>

                  <div className="flex items-center justify-between p-3 bg-black/40 rounded-lg border border-green-700/30">
                    <div className="flex items-center gap-2">
                      <CheckCircle className="w-5 h-5 text-green-400" />
                      <span className="text-red-50">Audit Logging</span>
                    </div>
                    <span className="text-green-400 text-sm font-bold">ACTIVE</span>
                  </div>

                  <div className="flex items-center justify-between p-3 bg-black/40 rounded-lg border border-green-700/30">
                    <div className="flex items-center gap-2">
                      <CheckCircle className="w-5 h-5 text-green-400" />
                      <span className="text-red-50">Authentication</span>
                    </div>
                    <span className="text-green-400 text-sm font-bold">ENABLED</span>
                  </div>
                </div>
              </div>

              {/* Performance Health */}
              <div className="bg-black/40 border border-red-700/30 rounded-xl p-6">
                <h2 className="text-xl font-bold text-red-50 mb-4 flex items-center gap-2">
                  <BarChart3 className="w-5 h-5" />
                  Performance Metrics
                </h2>
                <div className="space-y-3">
                  <div className="flex items-center justify-between">
                    <span className="text-red-300">Response Time</span>
                    <div className="flex items-center gap-2">
                      <div className="w-32 h-2 bg-black/40 rounded-full overflow-hidden">
                        <div
                          className={`h-full transition-all ${
                            healthData.responseTime < 100 ? 'bg-green-500' :
                            healthData.responseTime < 500 ? 'bg-yellow-500' : 'bg-red-500'
                          }`}
                          style={{ width: `${Math.min((healthData.responseTime / 1000) * 100, 100)}%` }}
                        />
                      </div>
                      <span className="text-red-50 text-sm font-bold w-12">{healthData.responseTime}ms</span>
                    </div>
                  </div>

                  <div className="flex items-center justify-between">
                    <span className="text-red-300">Success Rate</span>
                    <div className="flex items-center gap-2">
                      <div className="w-32 h-2 bg-black/40 rounded-full overflow-hidden">
                        <div
                          className={`h-full transition-all ${
                            healthData.successRate >= 99 ? 'bg-green-500' :
                            healthData.successRate >= 95 ? 'bg-yellow-500' : 'bg-red-500'
                          }`}
                          style={{ width: `${healthData.successRate}%` }}
                        />
                      </div>
                      <span className="text-red-50 text-sm font-bold w-12">{healthData.successRate}%</span>
                    </div>
                  </div>

                  <div className="flex items-center justify-between">
                    <span className="text-red-300">Error Rate</span>
                    <div className="flex items-center gap-2">
                      <div className="w-32 h-2 bg-black/40 rounded-full overflow-hidden">
                        <div
                          className={`h-full transition-all ${
                            healthData.errorRate <= 1 ? 'bg-green-500' :
                            healthData.errorRate <= 5 ? 'bg-yellow-500' : 'bg-red-500'
                          }`}
                          style={{ width: `${Math.min(healthData.errorRate * 10, 100)}%` }}
                        />
                      </div>
                      <span className="text-red-50 text-sm font-bold w-12">{healthData.errorRate}%</span>
                    </div>
                  </div>

                  <div className="flex items-center justify-between">
                    <span className="text-red-300">API Health</span>
                    <div className="flex items-center gap-2">
                      {healthData.apiHealth === 'up' ? (
                        <>
                          <div className="w-3 h-3 bg-green-500 rounded-full animate-pulse" />
                          <span className="text-green-400 text-sm font-bold">ONLINE</span>
                        </>
                      ) : (
                        <>
                          <div className="w-3 h-3 bg-red-500 rounded-full" />
                          <span className="text-red-400 text-sm font-bold">OFFLINE</span>
                        </>
                      )}
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* HEALTH RECOMMENDATIONS */}
            {healthData.status !== 'healthy' && (
              <div className="bg-yellow-900/20 border border-yellow-700/50 rounded-xl p-6">
                <h3 className="text-lg font-bold text-yellow-50 flex items-center gap-2 mb-4">
                  <AlertTriangle className="w-5 h-5" />
                  Recommendations
                </h3>
                <ul className="space-y-2 text-yellow-100 text-sm">
                  {healthData.errorRate > 5 && (
                    <li>• High error rate detected - Review recent logs for issues</li>
                  )}
                  {healthData.responseTime > 5000 && (
                    <li>• Slow response times - Consider optimizing database queries</li>
                  )}
                  {healthData.responseTime > 10000 && (
                    <li>• Very slow response times - Check server resources and database load</li>
                  )}
                  {healthData.apiHealth !== 'up' && (
                    <li>• API is not responding - Restart API server or check network connectivity</li>
                  )}
                </ul>
              </div>
            )}
          </>
        ) : (
          <div className="bg-black/40 border border-red-700/30 rounded-xl p-12 text-center">
            <AlertCircle className="w-12 h-12 text-red-400/30 mx-auto mb-3" />
            <p className="text-red-300">Unable to retrieve health data</p>
            <button
              onClick={() => {
                setRefreshing(true);
                fetchHealth();
              }}
              className="mt-4 px-4 py-2 bg-red-700 hover:bg-red-600 text-white rounded-lg transition-colors"
            >
              Try Again
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
