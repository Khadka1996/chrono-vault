"use client";

import { useEffect, useState, useCallback } from "react";
import { motion } from "framer-motion";
import {
  LineChart,
  Line,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
} from "recharts";
import {
  RefreshCw,
  Download,
  Activity,
  Zap,
  Server,
  Network,
  TrendingUp,
  AlertCircle,
  CheckCircle,
} from "lucide-react";

const containerVariants = {
  hidden: { opacity: 0, y: 20 },
  visible: { opacity: 1, y: 0, transition: { staggerChildren: 0.08 } },
};

const itemVariants = {
  hidden: { opacity: 0, y: 8 },
  visible: { opacity: 1, y: 0, transition: { duration: 0.4 } },
};

export default function PerformanceDashboard() {
  const [overview, setOverview] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [refreshTime, setRefreshTime] = useState(Date.now());

  const fetchData = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await fetch(`/api/perf/overview?days=1`, {
        credentials: "include",
      });

      if (res.status === 404) {
        setOverview({
          period: "1d",
          server: {
            current: {
              cpu: 0,
              memory: 0,
              memoryUsed: 0,
              memoryTotal: 0,
              load1: 0,
              uptime: 0,
              eventLoopLag: 0,
            },
            avgCpu: 0,
            maxCpu: 0,
            avgMemory: 0,
            maxMemory: 0,
            avgLoad1: 0,
            samples: 0,
            period: "1d",
          },
          network: [],
          uptime: {
            service: "backend-api",
            uptime: 100,
            downtime: 0,
            totalTime: 1440,
            incidents: [],
            period: "1d",
          },
          generatedAt: new Date().toISOString(),
        });
        return;
      }

      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const json = await res.json();
      setOverview(json.data);
      setRefreshTime(Date.now());
    } catch (err) {
      setError(err.message || "Failed to load performance data");
      setOverview({
        period: "1d",
        server: {
          current: { cpu: 0, memory: 0, load1: 0, uptime: 0, eventLoopLag: 0 },
          avgCpu: 0,
          maxCpu: 0,
          avgMemory: 0,
          maxMemory: 0,
          samples: 0,
        },
        network: [],
        uptime: { service: "backend-api", uptime: 100, incidents: [] },
      });
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  const exportCSV = useCallback(() => {
    if (!overview) return;

    const rows = [
      ["Performance Report"],
      ["Generated at", new Date(overview.generatedAt).toISOString()],
      ["Period", overview.period],
      [""],
      ["Server Metrics"],
      ["Metric", "Current", "Average", "Max"],
      ["CPU (%)", overview.server.current.cpu, overview.server.avgCpu, overview.server.maxCpu],
      ["Memory (%)", overview.server.current.memory, overview.server.avgMemory, overview.server.maxMemory],
      ["Load (1m)", overview.server.current.load1, overview.server.avgLoad1, "—"],
      ["Event Loop Lag (ms)", overview.server.current.eventLoopLag, "—", "—"],
      [""],
      ["Network Latency"],
      ["Endpoint", "Avg (ms)", "Min (ms)", "Max (ms)", "P95 (ms)", "P99 (ms)"],
      ...(overview.network || []).map((n) => [
        n.target,
        n.avgLatency,
        n.minLatency,
        n.maxLatency,
        n.p95,
        n.p99,
      ]),
      [""],
      ["Uptime"],
      ["Service", "Uptime %", "Downtime (min)", "Total Time (min)"],
      [overview.uptime.service, overview.uptime.uptime, overview.uptime.downtime, overview.uptime.totalTime],
      [""],
      ["Incidents"],
      ["Start Time", "End Time", "Duration (s)", "Reason"],
      ...(overview.uptime.incidents || []).map((inc) => [
        new Date(inc.startTime).toISOString(),
        new Date(inc.endTime).toISOString(),
        inc.duration,
        inc.reason,
      ]),
    ];

    const csv = rows
      .map((r) =>
        Array.isArray(r)
          ? r.map((c) => `"${c}"`).join(",")
          : r
      )
      .join("\n");

    const blob = new Blob([csv], { type: "text/csv" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `performance-report-${Date.now()}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  }, [overview]);

  if (loading) {
    return (
      <div className="min-h-screen bg-linear-to-br from-slate-900 via-slate-800 to-slate-900 p-6 flex items-center justify-center">
        <style>{`@keyframes rotate360{from{transform:rotate(0)}to{transform:rotate(360deg)}} .rotate-360{animation:rotate360 1.8s linear infinite}`}</style>
        <div className="text-center">
          <div className="rotate-360 mb-4 inline-block">
            <Activity className="w-12 h-12 text-blue-400" />
          </div>
          <p className="text-white text-lg">Loading performance metrics...</p>
        </div>
      </div>
    );
  }

  const serverCurrent = overview?.server?.current || {};
  const serverStats = overview?.server || {};
  const networkData = overview?.network || [];
  const uptimeData = overview?.uptime || {};
  const incidents = uptimeData.incidents || [];

  // Prepare charts data
  const cpuMemoryData = [
    {
      name: "CPU",
      current: serverCurrent.cpu,
      avg: serverStats.avgCpu,
      max: serverStats.maxCpu,
    },
    {
      name: "Memory",
      current: serverCurrent.memory,
      avg: serverStats.avgMemory,
      max: serverStats.maxMemory,
    },
  ];

  const networkChartData = networkData.map((n) => ({
    name: new URL(n.target).hostname || n.target,
    avg: n.avgLatency,
    p95: n.p95,
    p99: n.p99,
  }));

  const uptimeChartData = [
    { name: "Up", value: uptimeData.uptime, fill: "#34d399" },
    { name: "Down", value: 100 - uptimeData.uptime, fill: "#f87171" },
  ];

  const lastRefresh = new Date(refreshTime).toLocaleTimeString();

  return (
    <motion.div
      className="min-h-screen bg-linear-to-br from-slate-900 via-slate-800 to-slate-900 p-6"
      variants={containerVariants}
      initial="hidden"
      animate="visible"
    >
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <motion.div
          className="mb-8 flex items-center justify-between"
          variants={itemVariants}
        >
          <div className="flex items-center gap-3">
            <Activity className="w-8 h-8 text-blue-400" />
            <div>
              <h1 className="text-3xl font-bold text-white">Performance Dashboard</h1>
              <p className="text-slate-400 text-sm">Last updated: {lastRefresh}</p>
            </div>
          </div>
          <div className="flex gap-2">
            <button
              onClick={fetchData}
              className="flex items-center gap-2 px-4 py-2 bg-blue-600 hover:bg-blue-700 rounded-lg text-white transition"
            >
              <RefreshCw className="w-4 h-4" /> Refresh
            </button>
            <button
              onClick={exportCSV}
              className="flex items-center gap-2 px-4 py-2 bg-green-600 hover:bg-green-700 rounded-lg text-white transition"
            >
              <Download className="w-4 h-4" /> Export CSV
            </button>
          </div>
        </motion.div>

        {/* Key Metrics Cards */}
        <motion.div
          className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-8"
          variants={itemVariants}
        >
          <div className="bg-slate-800/50 border border-slate-700 rounded-lg p-6">
            <div className="flex items-center justify-between mb-2">
              <p className="text-slate-400 text-sm">CPU Usage</p>
              <Zap className="w-4 h-4 text-yellow-400" />
            </div>
            <p className="text-3xl font-bold text-white">{serverCurrent.cpu?.toFixed(1)}%</p>
            <p className="text-slate-500 text-xs mt-2">
              Avg: {serverStats.avgCpu?.toFixed(1)}% | Max: {serverStats.maxCpu?.toFixed(1)}%
            </p>
          </div>

          <div className="bg-slate-800/50 border border-slate-700 rounded-lg p-6">
            <div className="flex items-center justify-between mb-2">
              <p className="text-slate-400 text-sm">Memory Usage</p>
              <Server className="w-4 h-4 text-purple-400" />
            </div>
            <p className="text-3xl font-bold text-white">{serverCurrent.memory?.toFixed(1)}%</p>
            <p className="text-slate-500 text-xs mt-2">
              {((serverCurrent.memoryUsed || 0) / 1024 / 1024 / 1024).toFixed(2)} GB /
              {((serverCurrent.memoryTotal || 0) / 1024 / 1024 / 1024).toFixed(2)} GB
            </p>
          </div>

          <div className="bg-slate-800/50 border border-slate-700 rounded-lg p-6">
            <div className="flex items-center justify-between mb-2">
              <p className="text-slate-400 text-sm">System Uptime</p>
              <CheckCircle className="w-4 h-4 text-green-400" />
            </div>
            <p className="text-3xl font-bold text-white">
              {(serverCurrent.uptime / 3600).toFixed(0)}h
            </p>
            <p className="text-slate-500 text-xs mt-2">
              Load (1m): {serverCurrent.load1?.toFixed(2)}
            </p>
          </div>

          <div className="bg-slate-800/50 border border-slate-700 rounded-lg p-6">
            <div className="flex items-center justify-between mb-2">
              <p className="text-slate-400 text-sm">API Uptime</p>
              <TrendingUp className="w-4 h-4 text-emerald-400" />
            </div>
            <p className="text-3xl font-bold text-white">{uptimeData.uptime?.toFixed(2)}%</p>
            <p className="text-slate-500 text-xs mt-2">
              Last 24h
            </p>
          </div>
        </motion.div>

        {/* Charts Grid */}
        <motion.div
          className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-8"
          variants={itemVariants}
        >
          {/* CPU & Memory Comparison */}
          <div className="bg-slate-800/30 border border-slate-700 rounded-lg p-6">
            <h3 className="text-white text-lg font-semibold mb-4">CPU & Memory Metrics</h3>
            <ResponsiveContainer width="100%" height={300}>
              <BarChart data={cpuMemoryData}>
                <CartesianGrid strokeDasharray="3 3" stroke="#334155" />
                <XAxis dataKey="name" stroke="#94a3b8" />
                <YAxis stroke="#94a3b8" />
                <Tooltip />
                <Bar dataKey="current" name="Current" fill="#3B82F6" />
                <Bar dataKey="avg" name="Avg (24h)" fill="#60a5fa" />
                <Bar dataKey="max" name="Max (24h)" fill="#f97316" />
              </BarChart>
            </ResponsiveContainer>
          </div>

          {/* Uptime Status */}
          <div className="bg-slate-800/30 border border-slate-700 rounded-lg p-6">
            <h3 className="text-white text-lg font-semibold mb-4">API Uptime (24h)</h3>
            <div className="flex items-center justify-center" style={{ height: 300 }}>
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={uptimeChartData}
                    cx="50%"
                    cy="50%"
                    innerRadius={60}
                    outerRadius={100}
                    paddingAngle={2}
                    dataKey="value"
                  >
                    {uptimeChartData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={entry.fill} />
                    ))}
                  </Pie>
                  <Tooltip />
                </PieChart>
              </ResponsiveContainer>
            </div>
            <p className="text-center text-slate-300 text-sm mt-4">
              {uptimeData.incidents?.length || 0} incident(s) last 24h
            </p>
          </div>
        </motion.div>

        {/* Network Latency */}
        {networkChartData.length > 0 && (
          <motion.div
            className="bg-slate-800/30 border border-slate-700 rounded-lg p-6 mb-8"
            variants={itemVariants}
          >
            <h3 className="text-white text-lg font-semibold mb-4">Network Latency</h3>
            <ResponsiveContainer width="100%" height={350}>
              <BarChart data={networkChartData}>
                <CartesianGrid strokeDasharray="3 3" stroke="#334155" />
                <XAxis dataKey="name" stroke="#94a3b8" />
                <YAxis stroke="#94a3b8" label={{ value: "ms", angle: -90, position: "insideLeft" }} />
                <Tooltip />
                <Bar dataKey="avg" name="Avg (ms)" fill="#3B82F6" />
                <Bar dataKey="p95" name="P95 (ms)" fill="#f97316" />
                <Bar dataKey="p99" name="P99 (ms)" fill="#ef4444" />
              </BarChart>
            </ResponsiveContainer>
          </motion.div>
        )}

        {/* Network Details Table */}
        {networkChartData.length > 0 && (
          <motion.div
            className="bg-slate-800/30 border border-slate-700 rounded-lg p-6 mb-8"
            variants={itemVariants}
          >
            <h3 className="text-white text-lg font-semibold mb-4 flex items-center gap-2">
              <Network className="w-5 h-5 text-indigo-400" /> Network Endpoints
            </h3>
            <div className="overflow-auto max-h-96">
              <table className="w-full text-sm">
                <thead>
                  <tr className="text-slate-300 text-xs border-b border-slate-700">
                    <th className="p-3 text-left">Endpoint</th>
                    <th className="p-3 text-right">Avg (ms)</th>
                    <th className="p-3 text-right">Min (ms)</th>
                    <th className="p-3 text-right">Max (ms)</th>
                    <th className="p-3 text-right">P95 (ms)</th>
                    <th className="p-3 text-right">P99 (ms)</th>
                    <th className="p-3 text-right">Samples</th>
                  </tr>
                </thead>
                <tbody>
                  {networkData.map((n, idx) => (
                    <tr key={idx} className="odd:bg-black/20 border-b border-slate-700/50">
                      <td className="p-3">{n.target}</td>
                      <td className="p-3 text-right text-white font-semibold">
                        {n.avgLatency?.toFixed(2)}
                      </td>
                      <td className="p-3 text-right text-slate-300">
                        {n.minLatency?.toFixed(2)}
                      </td>
                      <td className="p-3 text-right text-slate-300">
                        {n.maxLatency?.toFixed(2)}
                      </td>
                      <td className="p-3 text-right text-orange-400 font-semibold">
                        {n.p95?.toFixed(2)}
                      </td>
                      <td className="p-3 text-right text-red-400 font-semibold">
                        {n.p99?.toFixed(2)}
                      </td>
                      <td className="p-3 text-right text-slate-400">
                        {n.samples}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </motion.div>
        )}

        {/* Incidents Table */}
        {incidents.length > 0 && (
          <motion.div
            className="bg-slate-800/30 border border-slate-700 rounded-lg p-6"
            variants={itemVariants}
          >
            <h3 className="text-white text-lg font-semibold mb-4 flex items-center gap-2">
              <AlertCircle className="w-5 h-5 text-red-400" /> Recent Incidents (24h)
            </h3>
            <div className="overflow-auto max-h-96">
              <table className="w-full text-sm">
                <thead>
                  <tr className="text-slate-300 text-xs border-b border-slate-700">
                    <th className="p-3 text-left">Start Time</th>
                    <th className="p-3 text-left">End Time</th>
                    <th className="p-3 text-right">Duration (s)</th>
                    <th className="p-3 text-left">Reason</th>
                  </tr>
                </thead>
                <tbody>
                  {incidents.map((inc, idx) => (
                    <tr key={idx} className="odd:bg-black/20 border-b border-slate-700/50">
                      <td className="p-3">
                        {new Date(inc.startTime).toLocaleTimeString()}
                      </td>
                      <td className="p-3">
                        {new Date(inc.endTime).toLocaleTimeString()}
                      </td>
                      <td className="p-3 text-right text-red-400 font-semibold">
                        {inc.duration?.toFixed(0)}
                      </td>
                      <td className="p-3 text-slate-300">{inc.reason || "—"}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </motion.div>
        )}

        {/* Empty State for Incidents */}
        {incidents.length === 0 && (
          <motion.div
            className="bg-slate-800/30 border border-slate-700 rounded-lg p-6"
            variants={itemVariants}
          >
            <div className="flex items-center gap-3 text-green-400">
              <CheckCircle className="w-5 h-5" />
              <p className="text-white">No incidents in the last 24 hours. System is healthy! ✓</p>
            </div>
          </motion.div>
        )}
      </div>
    </motion.div>
  );
}
