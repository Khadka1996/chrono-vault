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
  ComposedChart,
} from 'recharts';
import { Globe, TrendingUp, Users, Eye, MapPin, Calendar, AlertCircle, RefreshCw, Download } from 'lucide-react';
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
  '#6366F1',
  '#0EA5E9',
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

export default function GlobalReachPage() {
  // Initialize state from localStorage on mount
  const [stats, setStats] = useState(null);
  const [heatmapData, setHeatmapData] = useState([]);
  const [analyticsError, setAnalyticsError] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [daysFilter, setDaysFilter] = useState(30);
  const [isOnline, setIsOnline] = useState(true);
  const [retryCount, setRetryCount] = useState(0);
  const [countries, setCountries] = useState([]);
  const [countriesError, setCountriesError] = useState(null);
  const [rateLimitInfo, setRateLimitInfo] = useState(null);

  // Load countries data on component mount with retry logic
  useEffect(() => {
    const loadCountries = async () => {
      try {
        setCountriesError(null);
        const response = await fetch('/data/countries.json', { 
          cache: 'no-cache',  // Changed from force-cache to ensure fresh data
          headers: { 'Accept': 'application/json' }
        });
        
        if (!response.ok) {
          throw new Error(`Failed to load countries: ${response.status}`);
        }
        
        const data = await response.json();
        
        // Validate data structure
        if (!Array.isArray(data) || data.length === 0) {
          throw new Error('Countries data is invalid or empty');
        }
        
        // Validate first entry has required fields
        const firstEntry = data[0];
        if (!firstEntry.code || !Array.isArray(firstEntry.centroid)) {
          throw new Error('Countries data structure is invalid');
        }
        
        setCountries(data);
      } catch (error) {
        setCountriesError(error.message);
        // Set empty array but allow page to render
        setCountries([]);
      }
    };
    loadCountries();
  }, []);

  const [autoRefreshEnabled, setAutoRefreshEnabled] = useState(() => {
    if (typeof window !== 'undefined') {
      const saved = localStorage.getItem('autoRefreshEnabled');
      return saved !== null ? JSON.parse(saved) : true;
    }
    return true;
  });
  const [autoRefreshInterval, setAutoRefreshInterval] = useState(() => {
    if (typeof window !== 'undefined') {
      const saved = localStorage.getItem('autoRefreshInterval');
      return saved !== null ? parseInt(saved) : 30;
    }
    return 30;
  });
  const debouncedDaysFilter = useDebounce(daysFilter, 300);

  // Validate days parameter (1-365)
  const validateDaysParam = useCallback((days) => {
    const parsed = parseInt(days);
    if (isNaN(parsed) || parsed < 1) return 30;
    if (parsed > 365) return 365;
    return parsed;
  }, []);

  const fetchGlobalReachData = useCallback(async () => {
    if (!isOnline) {
      setError('You are currently offline. Please check your connection.');
      setLoading(false);
      return;
    }

    try {
      setLoading(true);
      setError(null);
      setAnalyticsError(null);
      const apiBase = (typeof window !== 'undefined' && process?.env?.NEXT_PUBLIC_API_URL)
        ? process.env.NEXT_PUBLIC_API_URL
        : 'http://localhost:5000';

      const validDays = validateDaysParam(daysFilter);

      // Fetch global reach data
      const controller = new AbortController();
      const timeoutId = setTimeout(() => controller.abort(), 10000);

      const url = `${apiBase}/api/analytics/global-reach?days=${validDays}`;
      const response = await fetch(url, {
        credentials: 'include',
        signal: controller.signal,
      });

      clearTimeout(timeoutId);

      // Capture rate limit info from headers
      const limitHeader = response.headers.get('x-ratelimit-limit');
      const remainingHeader = response.headers.get('x-ratelimit-remaining');
      const resetHeader = response.headers.get('x-ratelimit-reset');
      if (limitHeader && remainingHeader) {
        setRateLimitInfo({
          limit: limitHeader,
          remaining: remainingHeader,
          reset: resetHeader,
        });
      }

      if (!response.ok) {
        if (response.status === 400) {
          throw new Error('Invalid request parameters. Days must be between 1 and 365.');
        } else if (response.status === 429) {
          throw new Error('Rate limit exceeded. Too many requests. Please wait before trying again.');
        } else if (response.status === 401) {
          throw new Error('Unauthorized. Please log in again.');
        } else {
          throw new Error(`Failed to fetch global reach data (${response.status})`);
        }
      }

      const data = await response.json();
      
      // Validate response structure
      if (!data.data || typeof data.data !== 'object') {
        throw new Error('Invalid response format from server');
      }

      setStats(data.data);

      // Try to fetch heatmap data (optional enhancement)
      try {
        const heatmapUrl = `${apiBase}/api/analytics/heatmap?days=${validDays}`;
        const heatmapResponse = await fetch(heatmapUrl, {
          credentials: 'include',
          signal: controller.signal,
        });
        
        if (heatmapResponse.ok) {
          const heatmapResult = await heatmapResponse.json();
          if (heatmapResult.data && Array.isArray(heatmapResult.data)) {
            setHeatmapData(heatmapResult.data);
          }
        }
      } catch (heatmapErr) {
        console.warn('Heatmap data fetch failed (non-critical):', heatmapErr.message);
        // Don't block if heatmap fails, it's optional
      }

      setRetryCount(0);
    } catch (err) {
      if (err.name === 'AbortError') {
        setError('Request timed out. Please try again.');
      } else if (err.message.includes('Invalid request')) {
        setError(err.message);
        setAnalyticsError('Parameter validation error');
      } else if (err.message.includes('Rate limit')) {
        setError(err.message);
        setAnalyticsError('Too many requests');
      } else if (err.message.includes('Unauthorized')) {
        // Show zero data instead of error for unauthorized users
        setStats({
          totalStats: { totalViews: 0, uniqueCountries: 0, uniqueVisitors: 0, topCity: 'N/A' },
          countryStats: [],
          topCities: [],
          trendData: [],
        });
        setAnalyticsError('Please log in to view analytics');
      } else {
        setError(err.message || 'Failed to load analytics data');
      }
      console.error('Error fetching global reach:', err);
    } finally {
      setLoading(false);
    }
  }, [daysFilter, isOnline, validateDaysParam]);

  // Online/offline event listeners
  useEffect(() => {
    const handleOnline = () => {
      setIsOnline(true);
      setRetryCount(0);
      // Auto-retry when connection restored
      fetchGlobalReachData();
    };
    const handleOffline = () => setIsOnline(false);

    window.addEventListener('online', handleOnline);
    window.addEventListener('offline', handleOffline);

    return () => {
      window.removeEventListener('online', handleOnline);
      window.removeEventListener('offline', handleOffline);
    };
  }, [fetchGlobalReachData]);

  // Fetch on debounced filter change
  useEffect(() => {
    fetchGlobalReachData();
  }, [debouncedDaysFilter, fetchGlobalReachData]);

  // Real-time auto-refresh (every N seconds) when tab is visible
  useEffect(() => {
    if (!autoRefreshEnabled) return;

    const interval = setInterval(() => {
      if (document.visibilityState === 'visible') {
        fetchGlobalReachData();
      }
    }, autoRefreshInterval * 1000);

    return () => clearInterval(interval);
  }, [fetchGlobalReachData, autoRefreshEnabled, autoRefreshInterval]);

  // Screen reader announcement for data changes
  useEffect(() => {
    if (!loading && stats && typeof document !== 'undefined') {
      const announcement = `Global reach data loaded. ${stats.totalStats?.uniqueCountries || 0} countries, ${stats.totalStats?.totalViews || 0} total views`;
      const liveRegion = document.getElementById('sr-live-region');
      if (liveRegion) {
        liveRegion.textContent = announcement;
      }
    }
  }, [loading, stats]);

  // Persist auto-refresh enabled state to localStorage
  useEffect(() => {
    if (typeof window !== 'undefined') {
      localStorage.setItem('autoRefreshEnabled', JSON.stringify(autoRefreshEnabled));
    }
  }, [autoRefreshEnabled]);

  // Persist auto-refresh interval to localStorage
  useEffect(() => {
    if (typeof window !== 'undefined') {
      localStorage.setItem('autoRefreshInterval', autoRefreshInterval.toString());
    }
  }, [autoRefreshInterval]);

  const totalStats = stats?.totalStats || {};
  
  // Memoize expensive country stats processing
  const countryStats = useMemo(() => {
    return (stats?.countryStats || []).map((c) => {
      const code = (c.countryCode || '').toUpperCase();
      let display = c.country || '';
      
      // Handle "XX" or "Unknown" cases
      if (code === 'XX' || !display || display === 'Unknown') {
        display = 'Unknown Location';
      } else {
        // Try to resolve country name if not provided
        try {
          if (!display || display === code) {
            const dn = new Intl.DisplayNames(['en'], { type: 'region' });
            const resolved = dn.of(code);
            if (resolved && resolved !== code) {
              display = resolved;
            }
          }
        } catch (e) {
          // Fallback to display as-is
        }
      }
      
      if (!display) display = code === 'XX' ? 'Unknown Location' : code || 'Unknown';
      
      return {
        ...c,
        countryCode: code || 'XX',
        country: display,
      };
    });
  }, [stats?.countryStats]);

  // Memoize city processing
  const topCities = useMemo(() => {
    return (stats?.topCities || []).map((t) => {
      const code = (t.countryCode || '').toUpperCase();
      let country = t.country || '';
      
      // Handle "XX" or "Unknown" cases
      if (code === 'XX' || !country || country === 'Unknown') {
        country = 'Unknown';
      } else {
        // Try to resolve country name if not provided
        try {
          if (!country || country === code) {
            const dn = new Intl.DisplayNames(['en'], { type: 'region' });
            const resolved = dn.of(code);
            if (resolved && resolved !== code) {
              country = resolved;
            }
          }
        } catch (e) {
          // Fallback to display as-is
        }
      }
      
      if (!country) country = code === 'XX' ? 'Unknown' : code || 'Unknown';
      
      return { ...t, country, countryCode: code || 'XX' };
    });
  }, [stats?.topCities]);
  
  const trendData = stats?.trendData || [];

  // CSV export function
  const exportToCSV = useCallback((data, filename) => {
    const csv = [
      ['Country', 'Views', 'Country Code'],
      ...data.map((row) => [row.country, row.views, row.countryCode]),
    ]
      .map((row) => row.map((cell) => `"${cell}"`).join(','))
      .join('\n');

    const blob = new Blob([csv], { type: 'text/csv' });
    const url = window.URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = filename;
    link.click();
    window.URL.revokeObjectURL(url);
  }, []);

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
            <Globe className="w-12 h-12 text-blue-400" />
          </div>
          <p className="text-white text-lg">Loading global reach data...</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen bg-linear-to-br from-slate-900 via-slate-800 to-slate-900 p-6 flex items-center justify-center">
        <div className="bg-red-500/20 border border-red-500/50 rounded-lg p-8 max-w-md w-full">
          <div className="flex items-start gap-3 mb-4">
            <AlertCircle className="w-6 h-6 text-red-400 mt-1 shrink-0" />
            <div>
              <p className="font-semibold text-red-300">Error Loading Data</p>
              <p className="text-sm text-red-200 mt-2">{error}</p>
              {analyticsError && (
                <p className="text-xs text-red-300 mt-3 bg-red-900/30 px-3 py-2 rounded">
                  Type: {analyticsError}
                </p>
              )}
            </div>
          </div>
          <div className="flex gap-2 mt-6">
            <button
              onClick={fetchGlobalReachData}
              className="flex-1 px-4 py-2 bg-red-600 hover:bg-red-700 rounded-lg text-white text-sm font-medium transition-colors flex items-center justify-center gap-2"
            >
              <RefreshCw className="w-4 h-4" />
              Retry
            </button>
            <button
              onClick={() => window.location.href = '/admin/dashboard'}
              className="flex-1 px-4 py-2 bg-slate-600 hover:bg-slate-700 rounded-lg text-white text-sm font-medium transition-colors"
            >
              Back
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-linear-to-br from-slate-900 via-slate-800 to-slate-900 p-6">
      <motion.div
        className="max-w-7xl mx-auto"
        variants={containerVariants}
        initial="hidden"
        animate="visible"
      >
        {/* Header */}
        <motion.div
          className="mb-8"
          variants={itemVariants}
        >
          <div className="flex items-center gap-3 mb-2">
            <Globe className="w-8 h-8 text-blue-400" />
            <h1 className="text-4xl font-bold text-white">Global Reach Analytics</h1>
          </div>
          <div className="flex items-center justify-between">
            <p className="text-slate-400">Real-time insights into your worldwide audience reach</p>
            {rateLimitInfo && (
              <div className="text-xs text-slate-500 bg-slate-800/50 px-3 py-1 rounded">
                Rate: {rateLimitInfo.remaining}/{rateLimitInfo.limit} remaining
              </div>
            )}
          </div>
        </motion.div>

        {/* Filter Section */}
        <motion.div className="mb-8 flex gap-2 justify-between items-center flex-wrap" variants={itemVariants}>
          <div className="flex gap-2 flex-wrap">
            {[7, 30, 60, 90].map((days) => (
              <button
                key={days}
                onClick={() => {
                  const validated = validateDaysParam(days);
                  setDaysFilter(validated);
                }}
                aria-label={`View last ${days} days`}
                aria-pressed={daysFilter === days}
                className={`px-4 py-2 rounded-lg font-medium transition-all flex items-center gap-2 ${
                  daysFilter === days
                    ? 'bg-blue-600 text-white shadow-lg shadow-blue-600/50'
                    : 'bg-slate-700/50 text-slate-300 hover:bg-slate-600/50'
                }`}
              >
                <Calendar className="w-4 h-4" />
                Last {days}d
              </button>
            ))}
          </div>
          <div className="flex gap-2 items-center flex-wrap">
            {/* Manual days input with validation */}
            <div className="flex gap-1 items-center">
              <label htmlFor="custom-days" className="text-slate-400 text-sm">Custom:</label>
              <input
                id="custom-days"
                type="number"
                min="1"
                max="365"
                value={daysFilter}
                onChange={(e) => {
                  const val = Math.max(1, Math.min(365, parseInt(e.target.value) || 30));
                  setDaysFilter(val);
                }}
                className="w-20 px-2 py-1 bg-slate-700/50 border border-slate-600 rounded text-white text-sm"
                aria-label="Custom days input (1-365)"
              />
              <span className="text-slate-400 text-sm">days</span>
            </div>
            
            {/* Auto-refresh toggle */}
            <button
              onClick={() => setAutoRefreshEnabled(!autoRefreshEnabled)}
              className={`px-3 py-2 rounded-lg font-medium transition-all text-sm flex items-center gap-2 ${
                autoRefreshEnabled
                  ? 'bg-purple-600 text-white shadow-lg shadow-purple-600/50'
                  : 'bg-slate-700/50 text-slate-300 hover:bg-slate-600/50'
              }`}
              aria-label={`Auto-refresh ${autoRefreshEnabled ? 'enabled' : 'disabled'}`}
              aria-pressed={autoRefreshEnabled}
            >
              🔄 {autoRefreshEnabled ? 'ON' : 'OFF'}
            </button>
            {/* Auto-refresh interval input */}
            {autoRefreshEnabled && (
              <div className="flex gap-1 items-center">
                <label htmlFor="refresh-interval" className="text-slate-400 text-sm">Every</label>
                <input
                  id="refresh-interval"
                  type="number"
                  min="5"
                  max="300"
                  value={autoRefreshInterval}
                  onChange={(e) => setAutoRefreshInterval(Math.max(5, parseInt(e.target.value) || 30))}
                  className="w-16 px-2 py-1 bg-slate-700/50 border border-slate-600 rounded text-white text-sm"
                  aria-label="Auto-refresh interval in seconds"
                />
                <span className="text-slate-400 text-sm">sec</span>
              </div>
            )}
            {/* Export button */}
            <button
              onClick={() => exportToCSV(countryStats, 'global-reach-analytics.csv')}
              className="px-4 py-2 bg-green-600 hover:bg-green-700 rounded-lg text-white font-medium transition-colors text-sm flex items-center gap-2"
              aria-label="Export country statistics as CSV"
            >
              <Download className="w-4 h-4" />
              Export
            </button>
          </div>
        </motion.div>

        {/* Status indicator */}
        {!isOnline && (
          <motion.div className="mb-4 p-3 bg-yellow-500/20 border border-yellow-500/50 rounded-lg text-yellow-300 text-sm" variants={itemVariants}>
            ⚠️ You are offline. Data will update when connection is restored.
          </motion.div>
        )}

        {/* Diagnostic Panel */}
        {!loading && stats && countryStats.length === 0 && (
          <motion.div className="mb-4 p-4 bg-blue-500/20 border border-blue-500/50 rounded-lg text-blue-300 text-sm" variants={itemVariants}>
            <p className="font-semibold">📊 No Analytics Data</p>
            <p className="text-xs mt-2">The system is working but has no page views recorded yet.</p>
            <p className="text-xs mt-1">To see the map with data:</p>
            <ul className="text-xs mt-2 list-disc list-inside">
              <li>Visit your storefront pages to generate real page views</li>
              <li>Or run the seed script: <code className="bg-blue-900/30 px-2 py-1 rounded">node seed-global-reach-data.js</code></li>
            </ul>
          </motion.div>
        )}

        {/* Screen reader live region */}
        <div id="sr-live-region" className="sr-only" role="status" aria-live="polite" />

        {/* KPI Cards */}
        <motion.div
          className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-8"
          variants={containerVariants}
          initial="hidden"
          animate="visible"
        >
          {/* Total Views */}
          <motion.div
            className="bg-linear-to-br from-slate-800/50 to-slate-700/30 border border-slate-700/50 rounded-xl p-6 backdrop-blur"
            variants={itemVariants}
            role="region"
            aria-label="Total Views statistic"
          >
            <div className="flex items-center justify-between">
              <div>
                <p className="text-slate-400 text-sm font-medium mb-2">Total Views</p>
                <p className="text-3xl font-bold text-white" aria-live="polite">
                  {totalStats.totalViews?.toLocaleString() || 0}
                </p>
              </div>
              <Eye className="w-10 h-10 text-blue-400 opacity-20" />
            </div>
          </motion.div>

          {/* Unique Visitors */}
          <motion.div
            className="bg-linear-to-br from-slate-800/50 to-slate-700/30 border border-slate-700/50 rounded-xl p-6 backdrop-blur"
            variants={itemVariants}
            role="region"
            aria-label="Unique Visitors statistic"
          >
            <div className="flex items-center justify-between">
              <div>
                <p className="text-slate-400 text-sm font-medium mb-2">Unique Visitors</p>
                <p className="text-3xl font-bold text-white" aria-live="polite">
                  {totalStats.uniqueVisitors?.toLocaleString() || 0}
                </p>
              </div>
              <Users className="w-10 h-10 text-green-400 opacity-20" />
            </div>
          </motion.div>

          {/* Countries Reached */}
          <motion.div
            className="bg-linear-to-br from-slate-800/50 to-slate-700/30 border border-slate-700/50 rounded-xl p-6 backdrop-blur"
            variants={itemVariants}
            role="region"
            aria-label="Countries Reached statistic"
          >
            <div className="flex items-center justify-between">
              <div>
                <p className="text-slate-400 text-sm font-medium mb-2">Countries</p>
                <p className="text-3xl font-bold text-white" aria-live="polite">
                  {totalStats.uniqueCountries || 0}
                </p>
              </div>
              <MapPin className="w-10 h-10 text-purple-400 opacity-20" />
            </div>
          </motion.div>

          {/* Avg Views Per Day */}
          <motion.div
            className="bg-linear-to-br from-slate-800/50 to-slate-700/30 border border-slate-700/50 rounded-xl p-6 backdrop-blur"
            variants={itemVariants}
            role="region"
            aria-label="Average Daily Views statistic"
          >
            <div className="flex items-center justify-between">
              <div>
                <p className="text-slate-400 text-sm font-medium mb-2">Avg Daily Views</p>
                <p className="text-3xl font-bold text-white" aria-live="polite">
                  {Math.round((totalStats.totalViews || 0) / daysFilter).toLocaleString()}
                </p>
              </div>
              <TrendingUp className="w-10 h-10 text-orange-400 opacity-20" />
            </div>
          </motion.div>
        </motion.div>

        {/* Charts Grid */}
        <motion.div
          className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-8"
          variants={containerVariants}
          initial="hidden"
          animate="visible"
        >
          {/* Trend Chart */}
          {trendData.length > 0 && (
            <motion.div
              className="bg-linear-to-br from-slate-800/50 to-slate-700/30 border border-slate-700/50 rounded-xl p-6 backdrop-blur"
              variants={itemVariants}
            >
              <h3 className="text-white font-bold text-lg mb-4">Views Trend</h3>
              <ResponsiveContainer width="100%" height={300}>
                <ComposedChart data={trendData}>
                  <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.1)" />
                  <XAxis dataKey="date" stroke="rgba(255,255,255,0.5)" />
                  <YAxis stroke="rgba(255,255,255,0.5)" />
                  <Tooltip
                    contentStyle={{
                      backgroundColor: 'rgba(15, 23, 42, 0.95)',
                      border: '1px solid rgba(255,255,255,0.1)',
                      borderRadius: '8px',
                    }}
                    labelStyle={{ color: '#fff' }}
                  />
                  <Line
                    type="monotone"
                    dataKey="views"
                    stroke="#3B82F6"
                    strokeWidth={2}
                    dot={{ fill: '#3B82F6', r: 4 }}
                  />
                </ComposedChart>
              </ResponsiveContainer>
            </motion.div>
          )}

          {/* Top Countries Pie */}
          {countryStats.length > 0 && (
            <motion.div
              className="bg-linear-to-br from-slate-800/50 to-slate-700/30 border border-slate-700/50 rounded-xl p-6 backdrop-blur"
              variants={itemVariants}
            >
              <h3 className="text-white font-bold text-lg mb-4">Top Countries</h3>
              <ResponsiveContainer width="100%" height={300}>
                <PieChart>
                  <Pie
                    data={countryStats.slice(0, 5)}
                    cx="50%"
                    cy="50%"
                    labelLine={false}
                    label={({ country, views }) => `${country}: ${views}`}
                    outerRadius={80}
                    fill="#8884d8"
                    dataKey="views"
                  >
                    {countryStats.slice(0, 5).map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                    ))}
                  </Pie>
                  <Tooltip
                    contentStyle={{
                      backgroundColor: 'rgba(15, 23, 42, 0.95)',
                      border: '1px solid rgba(255,255,255,0.1)',
                      borderRadius: '8px',
                    }}
                    labelStyle={{ color: '#fff' }}
                  />
                </PieChart>
              </ResponsiveContainer>
            </motion.div>
          )}
        </motion.div>

        {/* Top Countries Bar Chart */}
        {countryStats.length > 0 && (
          <motion.div
            className="bg-linear-to-br from-slate-800/50 to-slate-700/30 border border-slate-700/50 rounded-xl p-6 backdrop-blur mb-8"
            variants={itemVariants}
          >
            <h3 className="text-white font-bold text-lg mb-4">Views by Country</h3>
            {/* World map + dots (simple equirectangular projection) */}
            <div className="w-full mb-6">
              <h4 className="text-slate-300 text-sm mb-2">📍 Interactive World Map</h4>
              {countriesError && (
                <div className="mb-3 p-3 bg-yellow-500/20 border border-yellow-500/50 rounded text-yellow-300 text-xs">
                  ⚠️ Countries data error: {countriesError}
                </div>
              )}
              {!loading && countries.length === 0 && (
                <div className="mb-3 p-3 bg-red-500/20 border border-red-500/50 rounded text-red-300 text-xs">
                  ❌ Countries data failed to load. Check browser console.
                </div>
              )}
              {loading && (
                <div className="mb-3 p-3 bg-blue-500/20 border border-blue-500/50 rounded text-blue-300 text-xs">
                  🔄 Loading analytics data... (countries: {countries.length}, stats: {countryStats.length})
                </div>
              )}
              {countries.length > 0 ? (
                <div className="relative w-full rounded-lg overflow-hidden" style={{ height: 400 }}>
                  <svg viewBox="-180 -90 360 180" preserveAspectRatio="xMidYMid meet" className="w-full h-full block bg-linear-to-b from-slate-800 to-slate-900">
                    <defs>
                      <filter id="glow">
                        <feGaussianBlur stdDeviation="2" result="coloredBlur"/>
                        <feMerge>
                          <feMergeNode in="coloredBlur"/>
                          <feMergeNode in="SourceGraphic"/>
                        </feMerge>
                      </filter>
                    </defs>
                    <rect x="-180" y="-90" width="360" height="180" fill="rgba(15,23,42,0.4)" />
                    {/* graticule */}
                    {[...Array(11)].map((_, i) => (
                      <line key={`lat-${i}`} x1={-180} x2={180} y1={-90 + i * 18} y2={-90 + i * 18} stroke="rgba(255,255,255,0.05)" strokeWidth="0.5" />
                    ))}
                    {[...Array(13)].map((_, i) => (
                      <line key={`lon-${i}`} y1={-90} y2={90} x1={-180 + i * 30} x2={-180 + i * 30} stroke="rgba(255,255,255,0.05)" strokeWidth="0.5" />
                    ))}
                    {/* country dots - show all available countries, not just top 50 */}
                    {countryStats.length > 0 ? (
                      countryStats.map((ct, idx) => {
                        const code = (ct.countryCode || 'XX').toUpperCase();
                        const countryData = countries.find(c => c && c.code && c.code.toUpperCase() === code);
                        if (!countryData || !countryData.centroid || !Array.isArray(countryData.centroid)) {
                          return null;
                        }
                        const [lon, lat] = countryData.centroid;
                        if (typeof lon !== 'number' || typeof lat !== 'number') {
                          return null;
                        }
                        const radius = Math.max(5, Math.min(18, Math.log10((ct.views || 1) + 1) * 5));
                        return (
                          <g key={`dot-${idx}`}>
                            <circle
                              cx={lon}
                              cy={-lat}
                              r={radius}
                              fill={COLORS[idx % COLORS.length]}
                              opacity={0.85}
                              stroke="#fff"
                              strokeWidth="1.5"
                              filter="url(#glow)"
                              style={{ cursor: 'pointer', transition: 'all 0.2s' }}
                              onMouseEnter={(e) => {
                                e.target.setAttribute('r', radius * 1.3);
                                e.target.setAttribute('opacity', '1');
                                const el = document.getElementById('gv-tooltip');
                                if (el) {
                                  el.style.display = 'block';
                                  el.textContent = `${ct.country} — ${ct.views.toLocaleString()} views`;
                                  el.style.left = (e.clientX + 12) + 'px';
                                  el.style.top = (e.clientY + 12) + 'px';
                                }
                              }}
                              onMouseLeave={(e) => {
                                e.target.setAttribute('r', radius);
                                e.target.setAttribute('opacity', '0.85');
                                const el = document.getElementById('gv-tooltip');
                                if (el) el.style.display = 'none';
                              }}
                            />
                            <text x={lon + (radius + 3)} y={-lat - (radius + 2)} fontSize={5} fill="#fff" fontWeight="bold" style={{ pointerEvents: 'none', textShadow: '0 2px 4px rgba(0,0,0,0.8)' }}>{code}</text>
                          </g>
                        );
                      })
                    ) : (
                      <text x="0" y="0" textAnchor="middle" fill="rgba(255,255,255,0.5)" fontSize="14">
                        No analytics data yet - seed data or wait for real visitors
                      </text>
                    )}
                  </svg>
                  <div id="gv-tooltip" style={{ position: 'fixed', pointerEvents: 'none', display: 'none', background: 'rgba(2,6,23,0.95)', color: '#fff', padding: '8px 12px', borderRadius: 8, fontSize: 13, border: '1px solid rgba(255,255,255,0.2)', zIndex: 50 }} />
                </div>
              ) : (
                <div className="w-full rounded-lg bg-slate-700/30 border border-slate-600/50 p-8 text-center">
                  <p className="text-slate-400 text-sm">Initializing map...</p>
                  <p className="text-slate-500 text-xs mt-1">Status: Countries {countries.length > 0 ? '✅ loaded' : '⏳ loading'}</p>
                  <p className="text-slate-600 text-xs mt-2">If stuck: Hard refresh browser (Ctrl+Shift+R)</p>
                </div>
              )}
              {/* Unmapped countries list */}
              <div className="mt-3 text-sm text-slate-300">
                <p className="text-slate-400 text-xs mb-1">Other countries (no centroid data available):</p>
                <div className="flex flex-wrap gap-2">
                  {countryStats.filter((c) => {
                    const code = (c.countryCode || 'XX').toUpperCase();
                    const countryData = countries.find(ct => ct && ct.code && ct.code.toUpperCase() === code);
                    return !countryData || !countryData.centroid || !Array.isArray(countryData.centroid);
                  }).slice(0, 20).map((c, i) => (
                    <span key={`um-${i}`} className="px-3 py-1 bg-slate-700/30 rounded-full">{c.country} — {c.views.toLocaleString()}</span>
                  ))}
                </div>
              </div>
            </div>
            <ResponsiveContainer width="100%" height={400}>
              <BarChart data={countryStats.slice(0, 15)}>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.1)" />
                <XAxis dataKey="country" stroke="rgba(255,255,255,0.5)" />
                <YAxis stroke="rgba(255,255,255,0.5)" />
                <Tooltip
                  contentStyle={{
                    backgroundColor: 'rgba(15, 23, 42, 0.95)',
                    border: '1px solid rgba(255,255,255,0.1)',
                    borderRadius: '8px',
                  }}
                  labelStyle={{ color: '#fff' }}
                  formatter={(value) => value.toLocaleString()}
                />
                <Bar dataKey="views" fill="#3B82F6" radius={[8, 8, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </motion.div>
        )}

        {/* Top Cities Table */}
        {topCities.length > 0 && (
          <motion.div
            className="bg-linear-to-br from-slate-800/50 to-slate-700/30 border border-slate-700/50 rounded-xl p-6 backdrop-blur"
            variants={itemVariants}
          >
            <h3 className="text-white font-bold text-lg mb-4">Top Cities</h3>
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead>
                  <tr className="border-b border-slate-700/50">
                    <th className="text-left py-3 px-4 text-slate-400 font-medium">City</th>
                    <th className="text-left py-3 px-4 text-slate-400 font-medium">Country</th>
                    <th className="text-right py-3 px-4 text-slate-400 font-medium">Views</th>
                  </tr>
                </thead>
                <tbody>
                  {topCities.map((city, idx) => (
                    <tr
                      key={idx}
                      className="border-b border-slate-700/30 hover:bg-slate-700/20 transition-colors"
                    >
                      <td className="py-3 px-4 text-white font-medium">{city.city}</td>
                      <td className="py-3 px-4 text-slate-400">{city.country}</td>
                      <td className="py-3 px-4 text-right">
                        <span className="px-3 py-1 bg-blue-500/20 text-blue-300 rounded-lg font-medium">
                          {city.views.toLocaleString()}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </motion.div>
        )}

        {/* Empty State */}
        {!countryStats.length && !trendData.length && (
          <motion.div
            className="text-center py-12"
            variants={itemVariants}
          >
            <Globe className="w-16 h-16 text-slate-600 mx-auto mb-4" />
            <p className="text-slate-400 text-lg">No data available for this period</p>
            <p className="text-slate-500 text-sm mt-2">
              Analytics data will appear once users start visiting your platform
            </p>
          </motion.div>
        )}
      </motion.div>
    </div>
  );
}
