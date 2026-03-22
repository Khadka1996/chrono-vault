// src/app/admin/security/page.js
/**
 * SECURITY DASHBOARD
 * Comprehensive security monitoring and threat detection
 * - Real-time security metrics
 * - Threat analysis and patterns
 * - Failed login attempts
 * - System security status
 * - Audit event timeline
 * - Advanced threat detection
 */

'use client';

import { useAuth } from '@/app/context/AuthContext';
import { useAdmin } from '../context/AdminContext';
import { useAdminRoute } from '../hooks/useAdminRoute';
import { useState, useEffect, useMemo } from 'react';
import {
  Shield,
  AlertTriangle,
  Lock,
  Activity,
  TrendingUp,
  Calendar,
  RefreshCw,
  AlertCircle,
  CheckCircle,
  Zap,
  BarChart3,
  Eye,
  Server,
  Clock,
  Database,
  Filter,
  Search,
  ChevronDown,
  ChevronUp,
} from 'lucide-react';

export default function SecurityPage() {
  // Protected route - redirects to login if not authenticated/admin
  useAdminRoute('admin');
  
  const { user } = useAuth();
  const { addNotification } = useAdmin();
  const [securityData, setSecurityData] = useState(null);
  const [systemStatus, setSystemStatus] = useState(null);
  const [auditEvents, setAuditEvents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [timeRange, setTimeRange] = useState('24h');
  const [threatFilter, setThreatFilter] = useState('all');
  const [expandedEvent, setExpandedEvent] = useState(null);

  useEffect(() => {
    fetchAllSecurityData();
  }, [timeRange]);

  const fetchAllSecurityData = async () => {
    try {
      setRefreshing(true);
      
      // Fetch security dashboard data
      const dashboardRes = await fetch(
        `${process.env.NEXT_PUBLIC_API_URL}/admin/security/dashboard?hours=${timeRange === '24h' ? 24 : timeRange === '7d' ? 168 : 720}`,
        {
          credentials: 'include',
          headers: {
            'Content-Type': 'application/json',
          },
        }
      ).catch(() => null);

      // Fetch system status
      const statusRes = await fetch(
        `${process.env.NEXT_PUBLIC_API_URL}/admin/system/status`,
        {
          credentials: 'include',
          headers: {
            'Content-Type': 'application/json',
          },
        }
      ).catch(() => null);

      // Fetch audit metrics
      const metricsRes = await fetch(
        `${process.env.NEXT_PUBLIC_API_URL}/audit/metrics`,
        {
          credentials: 'include',
          headers: {
            'Content-Type': 'application/json',
          },
        }
      ).catch(() => null);

      // Process dashboard data
      if (dashboardRes?.ok) {
        const data = await dashboardRes.json();
        const summary = data.data?.summary || {};

        setSecurityData({
          summary: {
            criticalEvents: summary.criticalSecurityEvents || 0,
            failedLoginAttempts: summary.failedAuthAttempts || 0,
            lockedUsers: summary.lockedUsers || 0,
            totalEvents: data.data?.topSecurityEvents?.reduce((sum, e) => sum + e.count, 0) || 0,
            suspiciousActivities: summary.suspiciousActivities || 0,
            blockedIPs: summary.blockedIPs || 0,
          },
          eventBreakdown: data.data?.topSecurityEvents?.map((event) => ({
            name: event._id.replace(/_/g, ' ').toUpperCase(),
            count: event.count,
            icon: 'Activity',
          })) || [],
          activityTrend: data.data?.activityTrend || [],
        });

        // Extract audit events
        const events = data.data?.auditEvents || [];
        setAuditEvents(events);
      }

      // Process system status
      if (statusRes?.ok) {
        const data = await statusRes.json();
        setSystemStatus(data.data || {});
      }
    } catch (error) {
      console.error('Security data fetch error:', error);
      addNotification({
        type: 'error',
        message: 'Failed to load security data',
      });
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  const filteredEvents = useMemo(() => {
    let result = [...auditEvents];
    
    if (threatFilter !== 'all') {
      result = result.filter(event => 
        event.severity?.toLowerCase() === threatFilter.toLowerCase()
      );
    }
    
    return result;
  }, [auditEvents, threatFilter]);

  const threatSummary = useMemo(() => {
    if (!auditEvents.length) return { critical: 0, high: 0, medium: 0, low: 0 };
    
    return {
      critical: auditEvents.filter(e => e.severity === 'critical').length,
      high: auditEvents.filter(e => e.severity === 'high').length,
      medium: auditEvents.filter(e => e.severity === 'medium').length,
      low: auditEvents.filter(e => e.severity === 'low').length,
    };
  }, [auditEvents]);

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-900 via-red-900 to-slate-900 flex items-center justify-center">
        <div className="text-center space-y-4">
          <div className="animate-spin text-red-500 text-4xl">⏳</div>
          <p className="text-red-300">Loading security data...</p>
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
                <Shield className="w-8 h-8" />
                Security Dashboard
              </h1>
              <p className="text-sm text-red-300 mt-1">Real-time threat detection and monitoring</p>
            </div>
            <button
              onClick={fetchAllSecurityData}
              disabled={refreshing}
              className="flex items-center gap-2 px-4 py-2 bg-red-600 hover:bg-red-700 text-white font-medium rounded-lg transition-colors disabled:opacity-50"
            >
              <RefreshCw className={`w-4 h-4 ${refreshing ? 'animate-spin' : ''}`} />
              Refresh
            </button>
          </div>
        </div>
      </div>

      <div className="px-6 py-8 max-w-7xl mx-auto space-y-6">
        {/* Time Range Selector */}
        <div className="flex gap-2">
          {['24h', '7d', '30d'].map(range => (
            <button
              key={range}
              onClick={() => setTimeRange(range)}
              className={`px-4 py-2 rounded-lg font-medium transition-colors ${
                timeRange === range
                  ? 'bg-red-600 text-white'
                  : 'bg-red-600/20 text-red-300 hover:bg-red-600/30'
              }`}
            >
              {range === '24h' ? 'Last 24h' : range === '7d' ? 'Last 7d' : 'Last 30d'}
            </button>
          ))}
        </div>

        {/* Summary Cards */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <SecurityCard
            title="Critical Events"
            value={securityData?.summary.criticalEvents || 0}
            icon={AlertTriangle}
            color="red"
            isAlert
          />
          <SecurityCard
            title="Failed Logins"
            value={securityData?.summary.failedLoginAttempts || 0}
            icon={Lock}
            color="orange"
          />
          <SecurityCard
            title="Locked Users"
            value={securityData?.summary.lockedUsers || 0}
            icon={Lock}
            color="yellow"
          />
          <SecurityCard
            title="Suspicious Activities"
            value={securityData?.summary.suspiciousActivities || 0}
            icon={AlertCircle}
            color="red"
          />
        </div>

        {/* System Status */}
        {systemStatus && (
          <div className="bg-black/40 border border-red-700/30 rounded-xl p-6">
            <h2 className="text-lg font-semibold text-red-50 mb-4 flex items-center gap-2">
              <Server className="w-5 h-5" />
              System Status
            </h2>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
              <StatusItem
                label="API Status"
                value={systemStatus.apiStatus || 'Unknown'}
                status={systemStatus.apiStatus === 'operational' ? 'healthy' : 'warning'}
              />
              <StatusItem
                label="Database"
                value={systemStatus.databaseStatus || 'Unknown'}
                status={systemStatus.databaseStatus === 'connected' ? 'healthy' : 'warning'}
              />
              <StatusItem
                label="Uptime"
                value={systemStatus.uptime || '-'}
                status="info"
              />
              <StatusItem
                label="Blocked IPs"
                value={securityData?.summary.blockedIPs || 0}
                status={securityData?.summary.blockedIPs > 0 ? 'warning' : 'healthy'}
              />
            </div>
          </div>
        )}

        {/* Threat Distribution */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Event Breakdown */}
          <div className="bg-black/40 border border-red-700/30 rounded-xl p-6">
            <h2 className="text-lg font-semibold text-red-50 mb-4 flex items-center gap-2">
              <BarChart3 className="w-5 h-5" />
              Event Breakdown
            </h2>
            <div className="space-y-3">
              {securityData?.eventBreakdown.slice(0, 6).map((event, idx) => (
                <div
                  key={idx}
                  className="flex items-center justify-between p-3 bg-red-600/5 border border-red-700/20 rounded-lg hover:bg-red-600/10 hover:border-red-700/40 transition-colors"
                >
                  <span className="text-red-200 text-sm truncate">{event.name}</span>
                  <span className="px-2 py-1 bg-red-600/20 rounded text-red-300 text-xs font-semibold ml-2 flex-shrink-0">
                    {event.count}
                  </span>
                </div>
              ))}
            </div>
          </div>

          {/* Threat Distribution */}
          <div className="bg-black/40 border border-red-700/30 rounded-xl p-6">
            <h2 className="text-lg font-semibold text-red-50 mb-4">Threat Distribution</h2>
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-red-300 flex items-center gap-2">
                  <div className="w-2 h-2 bg-red-500 rounded-full" />
                  Critical
                </span>
                <span className="font-bold text-red-50">{threatSummary.critical}</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-orange-300 flex items-center gap-2">
                  <div className="w-2 h-2 bg-orange-500 rounded-full" />
                  High
                </span>
                <span className="font-bold text-orange-50">{threatSummary.high}</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-yellow-300 flex items-center gap-2">
                  <div className="w-2 h-2 bg-yellow-500 rounded-full" />
                  Medium
                </span>
                <span className="font-bold text-yellow-50">{threatSummary.medium}</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-green-300 flex items-center gap-2">
                  <div className="w-2 h-2 bg-green-500 rounded-full" />
                  Low
                </span>
                <span className="font-bold text-green-50">{threatSummary.low}</span>
              </div>
            </div>
          </div>

          {/* Quick Stats */}
          <div className="bg-black/40 border border-red-700/30 rounded-xl p-6">
            <h2 className="text-lg font-semibold text-red-50 mb-4">Quick Stats</h2>
            <div className="space-y-3">
              <div>
                <p className="text-xs text-red-400 uppercase font-semibold">Total Events</p>
                <p className="text-3xl font-bold text-red-50 mt-1">{securityData?.summary.totalEvents || 0}</p>
              </div>
              <div className="pt-3 border-t border-red-700/30">
                <p className="text-xs text-red-400 uppercase font-semibold">Health Status</p>
                <p className="text-sm text-green-400 mt-1 flex items-center gap-1">
                  <CheckCircle className="w-4 h-4" />
                  Operational
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* Audit Events */}
        <div className="bg-black/40 border border-red-700/30 rounded-xl p-6">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-lg font-semibold text-red-50 flex items-center gap-2">
              <Activity className="w-5 h-5" />
              Security Events
            </h2>
            <select
              value={threatFilter}
              onChange={(e) => setThreatFilter(e.target.value)}
              className="px-3 py-1 bg-red-600/20 border border-red-700/30 rounded text-sm text-red-50"
            >
              <option value="all">All Threats</option>
              <option value="critical">Critical</option>
              <option value="high">High</option>
              <option value="medium">Medium</option>
              <option value="low">Low</option>
            </select>
          </div>

          {filteredEvents.length === 0 ? (
            <p className="text-red-300 text-center py-8">No security events found</p>
          ) : (
            <div className="space-y-2 max-h-96 overflow-y-auto">
              {filteredEvents.map((event, idx) => (
                <SecurityEventItem
                  key={idx}
                  event={event}
                  isExpanded={expandedEvent === idx}
                  onToggle={() => setExpandedEvent(expandedEvent === idx ? null : idx)}
                />
              ))}
            </div>
          )}
        </div>

        {/* Security Recommendations */}
        <div className="bg-blue-600/10 border border-blue-700/30 rounded-xl p-6">
          <h3 className="text-lg font-bold text-blue-50 mb-3">Security Recommendations</h3>
          <ul className="space-y-2 text-blue-200 text-sm">
            <li>✓ Review and investigate {threatSummary.critical} critical security events</li>
            <li>✓ Monitor {securityData?.summary.failedLoginAttempts || 0} failed login attempts for brute force patterns</li>
            <li>✓ Check {securityData?.summary.lockedUsers || 0} locked user accounts for legitimate access issues</li>
            <li>✓ Regular security audits recommended weekly</li>
            <li>✓ Keep rate limiting active to prevent abuse</li>
          </ul>
        </div>
      </div>
    </div>
  );
}

function SecurityCard({ title, value, icon: Icon, color, isAlert }) {
  const colorMap = {
    red: 'bg-red-600/10 border-red-700/30 hover:border-red-700/50',
    orange: 'bg-orange-600/10 border-orange-700/30 hover:border-orange-700/50',
    yellow: 'bg-yellow-600/10 border-yellow-700/30 hover:border-yellow-700/50',
    blue: 'bg-blue-600/10 border-blue-700/30 hover:border-blue-700/50',
  };

  const textColorMap = {
    red: 'text-red-300',
    orange: 'text-orange-300',
    yellow: 'text-yellow-300',
    blue: 'text-blue-300',
  };

  const iconColorMap = {
    red: 'text-red-500',
    orange: 'text-orange-500',
    yellow: 'text-yellow-500',
    blue: 'text-blue-500',
  };

  return (
    <div className={`border rounded-xl p-6 transition-colors ${colorMap[color]}`}>
      <div className="flex items-start justify-between mb-4">
        <h3 className={`text-sm font-semibold ${textColorMap[color]}`}>{title}</h3>
        <Icon className={`w-5 h-5 ${iconColorMap[color]}`} />
      </div>
      <p className="text-3xl font-bold text-red-50">{value}</p>
      {isAlert && <p className="text-xs text-red-400 mt-2">⚠️ Requires attention</p>}
    </div>
  );
}

function StatusItem({ label, value, status }) {
  const statusColorMap = {
    healthy: 'text-green-400 bg-green-600/20',
    warning: 'text-yellow-400 bg-yellow-600/20',
    critical: 'text-red-400 bg-red-600/20',
    info: 'text-blue-400 bg-blue-600/20',
  };

  return (
    <div className="p-3 bg-red-600/5 border border-red-700/20 rounded-lg">
      <p className="text-xs text-red-400 font-semibold uppercase">{label}</p>
      <p className={`text-sm font-semibold mt-1 ${statusColorMap[status]}`}>{value}</p>
    </div>
  );
}

function SecurityEventItem({ event, isExpanded, onToggle }) {
  const severityColorMap = {
    critical: 'bg-red-600/20 border-red-700/50 text-red-300',
    high: 'bg-orange-600/20 border-orange-700/50 text-orange-300',
    medium: 'bg-yellow-600/20 border-yellow-700/50 text-yellow-300',
    low: 'bg-green-600/20 border-green-700/50 text-green-300',
  };

  const severityIconMap = {
    critical: '🔴',
    high: '🟠',
    medium: '🟡',
    low: '🟢',
  };

  return (
    <div className={`border rounded-lg p-3 ${severityColorMap[event.severity] || severityColorMap.low}`}>
      <button
        onClick={onToggle}
        className="w-full flex items-center justify-between"
      >
        <div className="flex-1 text-left flex items-start gap-3">
          <span className="text-lg flex-shrink-0">{severityIconMap[event.severity]}</span>
          <div className="min-w-0 flex-1">
            <p className="text-sm font-semibold capitalize truncate">{event.action}</p>
            <p className="text-xs opacity-75 truncate">{event.description || 'Security event'}</p>
          </div>
        </div>
        <div className="flex items-center gap-2 flex-shrink-0 ml-2">
          <span className="text-xs opacity-80">{event.timestamp ? new Date(event.timestamp).toLocaleTimeString() : '-'}</span>
          {isExpanded ? (
            <ChevronUp className="w-4 h-4" />
          ) : (
            <ChevronDown className="w-4 h-4" />
          )}
        </div>
      </button>

      {isExpanded && (
        <div className="mt-3 pt-3 border-t border-current/30 space-y-2 text-xs">
          {event.userId && <p><strong>User ID:</strong> {event.userId}</p>}
          {event.ipAddress && <p><strong>IP Address:</strong> {event.ipAddress}</p>}
          {event.userAgent && <p><strong>User Agent:</strong> {event.userAgent}</p>}
          {event.metadata && (
            <div>
              <strong>Metadata:</strong>
              <pre className="bg-black/20 p-2 rounded mt-1 overflow-auto text-xs">
                {JSON.stringify(event.metadata, null, 2)}
              </pre>
            </div>
          )}
        </div>
      )}
    </div>
  );
}

function EventItem({ event }) {
  const typeStyles = {
    critical: 'bg-red-600/20 border-red-700/50 text-red-300',
    warning: 'bg-yellow-600/20 border-yellow-700/50 text-yellow-300',
    info: 'bg-blue-600/20 border-blue-700/50 text-blue-300',
  };

  return (
    <div className={`p-3 border rounded-lg ${typeStyles[event.type] || typeStyles.info}`}>
      <div className="flex items-start justify-between">
        <div className="flex-1">
          <p className="text-sm font-medium">{event.action}</p>
          <p className="text-xs opacity-75 mt-1">{event.user}</p>
        </div>
        <p className="text-xs opacity-60">{event.time}</p>
      </div>
    </div>
  );
}
