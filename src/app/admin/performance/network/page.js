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
  Legend,
  ResponsiveContainer,
} from "recharts";
import { RefreshCw, Download, Network } from "lucide-react";

const containerVariants = {
  hidden: { opacity: 0, y: 20 },
  visible: { opacity: 1, y: 0, transition: { staggerChildren: 0.08 } },
};

const itemVariants = {
  hidden: { opacity: 0, y: 8 },
  visible: { opacity: 1, y: 0, transition: { duration: 0.4 } },
};

export default function NetworkLatencyPage() {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const fetchData = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await fetch("/api/perf/network-latency?days=7", {
        credentials: "include",
      });

      if (res.status === 404) {
        setData({
          targets: [],
          period: '7d',
        });
        return;
      }

      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const json = await res.json();
      setData(json.data);
    } catch (err) {
      setError(err.message || "Failed to load latency data");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchData();
    const interval = setInterval(fetchData, 60000); // 1 minute
    return () => clearInterval(interval);
  }, [fetchData]);

  const exportCSV = () => {
    const rows = [
      ["Timestamp", "Endpoint", "Latency (ms)", "Status"],
    ];
    (data?.samples || []).forEach((sample) => {
      rows.push([
        new Date(sample.timestamp).toLocaleString(),
        sample.target || "Unknown",
        sample.latency?.toFixed(2) || "0",
        sample.success ? "Success" : "Failed",
      ]);
    });
    const csv = rows.map((r) => r.map((c) => `"${c}"`).join(",")).join("\n");
    const blob = new Blob([csv], { type: "text/csv" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "network-latency.csv";
    a.click();
    URL.revokeObjectURL(url);
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-linear-to-br from-slate-900 via-slate-800 to-slate-900 p-6 flex items-center justify-center">
        <style>{`@keyframes rotate360{from{transform:rotate(0)}to{transform:rotate(360deg)}} .rotate-360{animation:rotate360 1.8s linear infinite}`}</style>
        <div className="text-center">
          <div className="rotate-360 mb-4 inline-block">
            <Network className="w-12 h-12 text-green-400" />
          </div>
          <p className="text-white text-lg">Loading latency data...</p>
        </div>
      </div>
    );
  }

  const avgLatency = data?.targets?.length > 0 ? data.targets[0]?.avgLatency || 0 : 0;
  const maxLatency = data?.targets?.length > 0 ? data.targets[0]?.maxLatency || 0 : 0;
  const p95 = data?.targets?.length > 0 ? data.targets[0]?.p95 || 0 : 0;
  const p99 = data?.targets?.length > 0 ? data.targets[0]?.p99 || 0 : 0;
  const chartData = [];

  return (
    <motion.div
      className="min-h-screen bg-linear-to-br from-slate-900 via-slate-800 to-slate-900 p-6"
      variants={containerVariants}
      initial="hidden"
      animate="visible"
    >
      <div className="max-w-7xl mx-auto">
        <motion.div className="mb-8 flex items-center justify-between" variants={itemVariants}>
          <div className="flex items-center gap-3">
            <Network className="w-8 h-8 text-green-400" />
            <h1 className="text-3xl font-bold text-white">Network Latency</h1>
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

        {error && (
          <motion.div
            className="mb-6 p-4 bg-red-900/30 border border-red-700 rounded-lg text-red-200"
            variants={itemVariants}
          >
            {error}
          </motion.div>
        )}

        {/* Key Metrics Cards */}
        <motion.div
          className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-8"
          variants={itemVariants}
        >
          <div className="bg-slate-800/50 border border-slate-700 rounded-lg p-6">
            <p className="text-slate-400 text-sm mb-2">Avg Latency</p>
            <p className="text-3xl font-bold text-green-400">
              {avgLatency.toFixed(1)}ms
            </p>
            <p className="text-xs text-slate-400 mt-2">Average response time</p>
          </div>

          <div className="bg-slate-800/50 border border-slate-700 rounded-lg p-6">
            <p className="text-slate-400 text-sm mb-2">Max Latency</p>
            <p className="text-3xl font-bold text-red-400">
              {maxLatency.toFixed(1)}ms
            </p>
            <p className="text-xs text-slate-400 mt-2">Peak response time</p>
          </div>

          <div className="bg-slate-800/50 border border-slate-700 rounded-lg p-6">
            <p className="text-slate-400 text-sm mb-2">P95 Latency</p>
            <p className="text-3xl font-bold text-yellow-400">
              {p95.toFixed(1)}ms
            </p>
            <p className="text-xs text-slate-400 mt-2">95th percentile</p>
          </div>

          <div className="bg-slate-800/50 border border-slate-700 rounded-lg p-6">
            <p className="text-slate-400 text-sm mb-2">P99 Latency</p>
            <p className="text-3xl font-bold text-orange-400">
              {p99.toFixed(1)}ms
            </p>
            <p className="text-xs text-slate-400 mt-2">99th percentile</p>
          </div>
        </motion.div>

        {/* Latency Over Time */}
        <motion.div
          className="bg-slate-800/30 border border-slate-700 rounded-lg p-6 mb-8"
          variants={itemVariants}
        >
          <h3 className="text-white text-lg font-semibold mb-4">Latency Trend (7-day)</h3>
          <ResponsiveContainer width="100%" height={300}>
            <LineChart data={chartData}>
              <CartesianGrid strokeDasharray="3 3" stroke="#334155" />
              <XAxis
                dataKey="timestamp"
                stroke="#94a3b8"
                tick={{ fontSize: 12 }}
              />
              <YAxis stroke="#94a3b8" />
              <Tooltip />
              <Legend />
              <Line type="monotone" dataKey="latency" stroke="#10b981" name="Latency (ms)" dot={false} />
            </LineChart>
          </ResponsiveContainer>
        </motion.div>

        {/* Endpoint Statistics */}
        <motion.div
          className="bg-slate-800/30 border border-slate-700 rounded-lg p-6"
          variants={itemVariants}
        >
          <h3 className="text-white text-lg font-semibold mb-4">Endpoint Statistics</h3>
          {data?.targets && data.targets.length > 0 ? (
            <div className="overflow-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="text-slate-300 text-xs border-b border-slate-700">
                    <th className="p-3 text-left">Endpoint</th>
                    <th className="p-3 text-center">Avg Latency</th>
                    <th className="p-3 text-center">Min</th>
                    <th className="p-3 text-center">Max</th>
                    <th className="p-3 text-center">P95</th>
                    <th className="p-3 text-center">P99</th>
                    <th className="p-3 text-center">Samples</th>
                    <th className="p-3 text-center">Status</th>
                  </tr>
                </thead>
                <tbody>
                  {data.targets.map((endpoint, i) => (
                    <tr key={i} className="odd:bg-black/20 border-b border-slate-700/50">
                      <td className="p-3 text-slate-200">{endpoint.target || "Unknown"}</td>
                      <td className="p-3 text-center text-green-400">
                        {endpoint.avgLatency?.toFixed(1) || 0}ms
                      </td>
                      <td className="p-3 text-center text-slate-300">
                        {endpoint.minLatency?.toFixed(1) || 0}ms
                      </td>
                      <td className="p-3 text-center text-red-400">
                        {endpoint.maxLatency?.toFixed(1) || 0}ms
                      </td>
                      <td className="p-3 text-center text-yellow-400">
                        {endpoint.p95?.toFixed(1) || 0}ms
                      </td>
                      <td className="p-3 text-center text-orange-400">
                        {endpoint.p99?.toFixed(1) || 0}ms
                      </td>
                      <td className="p-3 text-center text-slate-300">
                        {endpoint.samples || 0}
                      </td>
                      <td className="p-3 text-center">
                        <span className="px-2 py-1 bg-green-900/30 text-green-300 text-xs rounded">
                          Online
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ) : (
            <p className="text-slate-400 text-center py-8">No endpoint data available</p>
          )}
        </motion.div>
      </div>
    </motion.div>
  );
}
