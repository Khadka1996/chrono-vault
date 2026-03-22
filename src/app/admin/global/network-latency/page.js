"use client";

import { useEffect, useState, useCallback } from "react";
import { motion } from "framer-motion";
import {
  BarChart,
  Bar,
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from "recharts";
import { RefreshCw, Download, Wifi } from "lucide-react";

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
        setData({ period: "7d", targets: [] });
        return;
      }

      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const json = await res.json();
      setData(json.data);
    } catch (err) {
      setError(err.message || "Failed to load network latency");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchData();
    const interval = setInterval(fetchData, 60000);
    return () => clearInterval(interval);
  }, [fetchData]);

  const exportCSV = () => {
    const rows = [["Target", "Avg (ms)", "Min (ms)", "Max (ms)", "p95 (ms)", "p99 (ms)", "Samples"]];
    (data?.targets || []).forEach((t) => {
      rows.push([t.target, t.avgLatency, t.minLatency, t.maxLatency, t.p95, t.p99, t.samples]);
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
            <Wifi className="w-12 h-12 text-blue-400" />
          </div>
          <p className="text-white text-lg">Loading network latency...</p>
        </div>
      </div>
    );
  }

  const hasData = data?.targets && data.targets.length > 0;
  const avgLatencies = (data?.targets || []).map((t) => ({
    name: new URL(t.target).hostname,
    avg: t.avgLatency,
    p95: t.p95,
  }));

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
            <Wifi className="w-8 h-8 text-green-400" />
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
        {hasData && (
          <motion.div
            className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-8"
            variants={itemVariants}
          >
            <div className="bg-slate-800/50 border border-slate-700 rounded-lg p-6">
              <p className="text-slate-400 text-sm mb-2">Avg Latency</p>
              <p className="text-3xl font-bold text-white">
                {(data.targets[0]?.avgLatency || 0).toFixed(1)}ms
              </p>
              <p className="text-xs text-slate-400 mt-2">Min: {data.targets[0]?.minLatency || 0}ms</p>
            </div>

            <div className="bg-slate-800/50 border border-slate-700 rounded-lg p-6">
              <p className="text-slate-400 text-sm mb-2">Max Latency</p>
              <p className="text-3xl font-bold text-white">
                {(data.targets[0]?.maxLatency || 0).toFixed(0)}ms
              </p>
              <p className="text-xs text-slate-400 mt-2">
                p95: {data.targets[0]?.p95 || 0}ms
              </p>
            </div>

            <div className="bg-slate-800/50 border border-slate-700 rounded-lg p-6">
              <p className="text-slate-400 text-sm mb-2">p99 Latency</p>
              <p className="text-3xl font-bold text-white">
                {(data.targets[0]?.p99 || 0).toFixed(0)}ms
              </p>
              <p className="text-xs text-slate-400 mt-2">
                Samples: {data.targets[0]?.samples || 0}
              </p>
            </div>

            <div className="bg-slate-800/50 border border-slate-700 rounded-lg p-6">
              <p className="text-slate-400 text-sm mb-2">Endpoints Monitored</p>
              <p className="text-3xl font-bold text-white">{data.targets.length}</p>
              <p className="text-xs text-slate-400 mt-2">Total targets</p>
            </div>
          </motion.div>
        )}

        {/* Latency Comparison Chart */}
        {hasData && avgLatencies.length > 0 && (
          <motion.div
            className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-8"
            variants={itemVariants}
          >
            <div className="bg-slate-800/30 border border-slate-700 rounded-lg p-6">
              <h3 className="text-white text-lg font-semibold mb-4">
                Average vs p95 Latency by Endpoint
              </h3>
              <ResponsiveContainer width="100%" height={280}>
                <BarChart data={avgLatencies}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#334155" />
                  <XAxis dataKey="name" stroke="#94a3b8" />
                  <YAxis stroke="#94a3b8" />
                  <Tooltip />
                  <Bar dataKey="avg" fill="#3b82f6" name="Avg (ms)" />
                  <Bar dataKey="p95" fill="#f97316" name="p95 (ms)" />
                </BarChart>
              </ResponsiveContainer>
            </div>

            <div className="bg-slate-800/30 border border-slate-700 rounded-lg p-6">
              <h3 className="text-white text-lg font-semibold mb-4">Latency Range (7d)</h3>
              <ResponsiveContainer width="100%" height={280}>
                <BarChart
                  data={data.targets.map((t) => ({
                    name: new URL(t.target).hostname,
                    min: t.minLatency,
                    max: t.maxLatency,
                    range: t.maxLatency - t.minLatency,
                  }))}
                >
                  <CartesianGrid strokeDasharray="3 3" stroke="#334155" />
                  <XAxis dataKey="name" stroke="#94a3b8" />
                  <YAxis stroke="#94a3b8" />
                  <Tooltip />
                  <Bar dataKey="min" fill="#34d399" name="Min (ms)" stackId="a" />
                  <Bar dataKey="range" fill="#f87171" name="Range (ms)" stackId="a" />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </motion.div>
        )}

        {/* Detailed Table */}
        <motion.div
          className="bg-slate-800/30 border border-slate-700 rounded-lg p-6"
          variants={itemVariants}
        >
          <h3 className="text-white text-lg font-semibold mb-4">
            Network Endpoints ({data?.targets?.length || 0})
          </h3>

          {hasData ? (
            <div className="overflow-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="text-slate-300 text-xs border-b border-slate-700">
                    <th className="p-3 text-left">Endpoint</th>
                    <th className="p-3">Avg (ms)</th>
                    <th className="p-3">Min (ms)</th>
                    <th className="p-3">Max (ms)</th>
                    <th className="p-3">p95 (ms)</th>
                    <th className="p-3">p99 (ms)</th>
                    <th className="p-3">Samples</th>
                    <th className="p-3">Status</th>
                  </tr>
                </thead>
                <tbody>
                  {data.targets.map((target, i) => (
                    <tr key={i} className="odd:bg-black/20 border-b border-slate-700/50">
                      <td className="p-3 text-slate-200 max-w-sm truncate">{target.target}</td>
                      <td className="p-3 text-center">{target.avgLatency.toFixed(1)}</td>
                      <td className="p-3 text-center">{target.minLatency}</td>
                      <td className="p-3 text-center">{target.maxLatency}</td>
                      <td className="p-3 text-center text-orange-400">{target.p95}</td>
                      <td className="p-3 text-center text-red-400">{target.p99}</td>
                      <td className="p-3 text-center">{target.samples}</td>
                      <td className="p-3 text-center">
                        <span className="px-2 py-1 bg-green-900/30 text-green-300 text-xs rounded">
                          ✓ OK
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ) : (
            <div className="p-6 text-center text-slate-400">No latency data available</div>
          )}
        </motion.div>
      </div>
    </motion.div>
  );
}
