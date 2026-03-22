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
} from "recharts";
import { RefreshCw, Download, Server } from "lucide-react";

const containerVariants = {
  hidden: { opacity: 0, y: 20 },
  visible: { opacity: 1, y: 0, transition: { staggerChildren: 0.08 } },
};

const itemVariants = {
  hidden: { opacity: 0, y: 8 },
  visible: { opacity: 1, y: 0, transition: { duration: 0.4 } },
};

export default function ServerMetricsPage() {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const fetchData = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await fetch("/api/perf/server-metrics?days=7", {
        credentials: "include",
      });

      if (res.status === 404) {
        setData({
          period: "7d",
          current: { cpu: 0, memory: 0, load1: 0, uptime: 0, eventLoopLag: 0 },
          avgCpu: 0,
          maxCpu: 0,
          avgMemory: 0,
          maxMemory: 0,
          avgLoad1: 0,
          samples: 0,
        });
        return;
      }

      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const json = await res.json();
      setData(json.data);
    } catch (err) {
      setError(err.message || "Failed to load server metrics");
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
    const rows = [
      ["Metric", "Current", "Average", "Max"],
      ["CPU (%)", data?.current?.cpu || 0, data?.avgCpu || 0, data?.maxCpu || 0],
      [
        "Memory (%)",
        data?.current?.memory || 0,
        data?.avgMemory || 0,
        data?.maxMemory || 0,
      ],
      ["Load (1m)", data?.current?.load1 || 0, data?.avgLoad1 || 0, "-"],
      ["Event Loop Lag (ms)", data?.current?.eventLoopLag || 0, "-", "-"],
    ];

    const csv = rows.map((r) => r.map((c) => `"${c}"`).join(",")).join("\n");
    const blob = new Blob([csv], { type: "text/csv" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "server-metrics.csv";
    a.click();
    URL.revokeObjectURL(url);
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-linear-to-br from-slate-900 via-slate-800 to-slate-900 p-6 flex items-center justify-center">
        <style>{`@keyframes rotate360{from{transform:rotate(0)}to{transform:rotate(360deg)}} .rotate-360{animation:rotate360 1.8s linear infinite}`}</style>
        <div className="text-center">
          <div className="rotate-360 mb-4 inline-block">
            <Server className="w-12 h-12 text-blue-400" />
          </div>
          <p className="text-white text-lg">Loading server metrics...</p>
        </div>
      </div>
    );
  }

  const chartData = [
    {
      name: "CPU",
      value: data?.avgCpu || 0,
      max: data?.maxCpu || 0,
    },
    {
      name: "Memory",
      value: data?.avgMemory || 0,
      max: data?.maxMemory || 0,
    },
  ];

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
            <Server className="w-8 h-8 text-blue-400" />
            <h1 className="text-3xl font-bold text-white">Server Metrics</h1>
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
          className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-8"
          variants={itemVariants}
        >
          <div className="bg-slate-800/50 border border-slate-700 rounded-lg p-6">
            <p className="text-slate-400 text-sm mb-2">Current CPU</p>
            <p className="text-3xl font-bold text-white">
              {(data?.current?.cpu || 0).toFixed(1)}%
            </p>
            <p className="text-xs text-slate-400 mt-2">
              Avg: {(data?.avgCpu || 0).toFixed(1)}% | Max: {(data?.maxCpu || 0).toFixed(1)}%
            </p>
          </div>

          <div className="bg-slate-800/50 border border-slate-700 rounded-lg p-6">
            <p className="text-slate-400 text-sm mb-2">Current Memory</p>
            <p className="text-3xl font-bold text-white">
              {(data?.current?.memory || 0).toFixed(1)}%
            </p>
            <p className="text-xs text-slate-400 mt-2">
              Avg: {(data?.avgMemory || 0).toFixed(1)}% | Max: {(data?.maxMemory || 0).toFixed(1)}%
            </p>
          </div>

          <div className="bg-slate-800/50 border border-slate-700 rounded-lg p-6">
            <p className="text-slate-400 text-sm mb-2">Load Average (1m)</p>
            <p className="text-3xl font-bold text-white">
              {(data?.current?.load1 || 0).toFixed(2)}
            </p>
            <p className="text-xs text-slate-400 mt-2">
              Avg: {(data?.avgLoad1 || 0).toFixed(2)}
            </p>
          </div>

          <div className="bg-slate-800/50 border border-slate-700 rounded-lg p-6">
            <p className="text-slate-400 text-sm mb-2">Event Loop Lag</p>
            <p className="text-3xl font-bold text-white">
              {(data?.current?.eventLoopLag || 0).toFixed(1)}ms
            </p>
            <p className="text-xs text-slate-400 mt-2">
              Uptime: {Math.floor((data?.current?.uptime || 0) / 3600)}h
            </p>
          </div>
        </motion.div>

        {/* CPU vs Memory Comparison */}
        <motion.div
          className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-8"
          variants={itemVariants}
        >
          <div className="bg-slate-800/30 border border-slate-700 rounded-lg p-6">
            <h3 className="text-white text-lg font-semibold mb-4">
              CPU Usage (7d Average vs Max)
            </h3>
            <ResponsiveContainer width="100%" height={280}>
              <BarChart
                data={[
                  { name: "Average", value: data?.avgCpu || 0 },
                  { name: "Maximum", value: data?.maxCpu || 0 },
                ]}
              >
                <CartesianGrid strokeDasharray="3 3" stroke="#334155" />
                <XAxis dataKey="name" stroke="#94a3b8" />
                <YAxis stroke="#94a3b8" domain={[0, 100]} />
                <Tooltip />
                <Bar dataKey="value" fill="#f97316" />
              </BarChart>
            </ResponsiveContainer>
          </div>

          <div className="bg-slate-800/30 border border-slate-700 rounded-lg p-6">
            <h3 className="text-white text-lg font-semibold mb-4">
              Memory Usage (7d Average vs Max)
            </h3>
            <ResponsiveContainer width="100%" height={280}>
              <BarChart
                data={[
                  { name: "Average", value: data?.avgMemory || 0 },
                  { name: "Maximum", value: data?.maxMemory || 0 },
                ]}
              >
                <CartesianGrid strokeDasharray="3 3" stroke="#334155" />
                <XAxis dataKey="name" stroke="#94a3b8" />
                <YAxis stroke="#94a3b8" domain={[0, 100]} />
                <Tooltip />
                <Bar dataKey="value" fill="#3b82f6" />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </motion.div>

        {/* Summary Table */}
        <motion.div
          className="bg-slate-800/30 border border-slate-700 rounded-lg p-6"
          variants={itemVariants}
        >
          <h3 className="text-white text-lg font-semibold mb-4">Metrics Summary (7 days)</h3>
          <div className="overflow-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="text-slate-300 text-xs border-b border-slate-700">
                  <th className="p-3 text-left">Metric</th>
                  <th className="p-3">Current</th>
                  <th className="p-3">Average</th>
                  <th className="p-3">Maximum</th>
                  <th className="p-3">Samples</th>
                </tr>
              </thead>
              <tbody>
                <tr className="odd:bg-black/20 border-b border-slate-700/50">
                  <td className="p-3 font-semibold">CPU Usage (%)</td>
                  <td className="p-3 text-center">{(data?.current?.cpu || 0).toFixed(2)}%</td>
                  <td className="p-3 text-center">{(data?.avgCpu || 0).toFixed(2)}%</td>
                  <td className="p-3 text-center">{(data?.maxCpu || 0).toFixed(2)}%</td>
                  <td className="p-3 text-center">{data?.samples || 0}</td>
                </tr>
                <tr className="odd:bg-black/20 border-b border-slate-700/50">
                  <td className="p-3 font-semibold">Memory Usage (%)</td>
                  <td className="p-3 text-center">
                    {(data?.current?.memory || 0).toFixed(2)}%
                  </td>
                  <td className="p-3 text-center">{(data?.avgMemory || 0).toFixed(2)}%</td>
                  <td className="p-3 text-center">{(data?.maxMemory || 0).toFixed(2)}%</td>
                  <td className="p-3 text-center">{data?.samples || 0}</td>
                </tr>
                <tr className="odd:bg-black/20 border-b border-slate-700/50">
                  <td className="p-3 font-semibold">Load Average (1m)</td>
                  <td className="p-3 text-center">{(data?.current?.load1 || 0).toFixed(2)}</td>
                  <td className="p-3 text-center">{(data?.avgLoad1 || 0).toFixed(2)}</td>
                  <td className="p-3 text-center">-</td>
                  <td className="p-3 text-center">{data?.samples || 0}</td>
                </tr>
                <tr className="odd:bg-black/20">
                  <td className="p-3 font-semibold">Event Loop Lag (ms)</td>
                  <td className="p-3 text-center">
                    {(data?.current?.eventLoopLag || 0).toFixed(1)}ms
                  </td>
                  <td className="p-3 text-center">-</td>
                  <td className="p-3 text-center">-</td>
                  <td className="p-3 text-center">{data?.samples || 0}</td>
                </tr>
              </tbody>
            </table>
          </div>
        </motion.div>
      </div>
    </motion.div>
  );
}
