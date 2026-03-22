"use client";

import { useEffect, useState, useCallback, useMemo } from "react";
import { motion } from "framer-motion";
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  CartesianGrid,
} from "recharts";
import { RefreshCw, Download, Globe } from "lucide-react";

const containerVariants = {
  hidden: { opacity: 0, y: 20 },
  visible: { opacity: 1, y: 0, transition: { staggerChildren: 0.08 } },
};

const itemVariants = {
  hidden: { opacity: 0, y: 8 },
  visible: { opacity: 1, y: 0, transition: { duration: 0.4 } },
};

export default function Page() {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const apiBase = process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000";

  const fetchData = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await fetch(`${apiBase}/api/analytics/market-stats?days=30`, {
        credentials: "include",
      });
      if (res.status === 404) {
        setData({ period: "30d", totalRevenue: 0, totalTax: 0, totalIncome: 0, totalOrders: 0, totalCustomers: 0, totalMarkets: 0, marketStats: [] });
        return;
      }
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const json = await res.json();
      setData(json.data);
    } catch (err) {
      setError(err.message || "Failed to load market stats");
    } finally {
      setLoading(false);
    }
  }, [apiBase]);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  const markets = useMemo(() => data?.marketStats || [], [data]);

  const exportCSV = useCallback(() => {
    const rows = [["Country", "Revenue", "Tax", "Income", "Orders", "Unique Customers"]];
    markets.forEach((m) => rows.push([
      m.country || m.countryCode || "Unknown",
      m.totalRevenue || m.totalSales || 0,
      m.totalTax || 0,
      m.totalIncome || 0,
      m.orderCount || 0,
      m.uniqueCustomers || 0
    ]));
    const blob = new Blob([csv], { type: "text/csv" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url; a.download = "market-stats.csv"; a.click(); URL.revokeObjectURL(url);
  }, [markets]);

  if (loading) {
    return (
      <div className="min-h-screen bg-linear-to-br from-slate-900 via-slate-800 to-slate-900 p-6 flex items-center justify-center">
        <style>{`@keyframes rotate360{from{transform:rotate(0)}to{transform:rotate(360deg)}} .rotate-360{animation:rotate360 1.8s linear infinite}`}</style>
        <div className="text-center">
          <div className="rotate-360 mb-4 inline-block"><Globe className="w-12 h-12 text-blue-400" /></div>
          <p className="text-white text-lg">Loading market analytics...</p>
        </div>
      </div>
    );
  }

  return (
    <motion.div className="min-h-screen bg-linear-to-br from-slate-900 via-slate-800 to-slate-900 p-6" variants={containerVariants} initial="hidden" animate="visible">
      <div className="max-w-7xl mx-auto">
        <motion.div className="mb-6 flex items-center justify-between" variants={itemVariants}>
          <div className="flex items-center gap-3">
            <Globe className="w-8 h-8 text-blue-400" />
            <h1 className="text-3xl font-bold text-white">Market Analytics</h1>
          </div>
          <div className="flex gap-2">
            <button onClick={fetchData} className="flex items-center gap-2 px-4 py-2 bg-blue-600 hover:bg-blue-700 rounded-lg text-white">
              <RefreshCw className="w-4 h-4" /> Refresh
            </button>
            <button onClick={exportCSV} className="flex items-center gap-2 px-4 py-2 bg-green-600 hover:bg-green-700 rounded-lg text-white">
              <Download className="w-4 h-4" /> Export CSV
            </button>
          </div>
        </motion.div>

        <motion.div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-8" variants={itemVariants}>
          <div className="bg-slate-800/50 border border-slate-700 rounded-lg p-6">
            <p className="text-slate-400 text-sm mb-1">Total Revenue</p>
            <p className="text-3xl font-bold text-white">{(data?.totalRevenue || 0).toLocaleString()}</p>
          </div>
          <div className="bg-slate-800/50 border border-slate-700 rounded-lg p-6">
            <p className="text-slate-400 text-sm mb-1">Total Tax Collected</p>
            <p className="text-3xl font-bold text-white">{(data?.totalTax || 0).toLocaleString()}</p>
          </div>
          <div className="bg-slate-800/50 border border-slate-700 rounded-lg p-6">
            <p className="text-slate-400 text-sm mb-1">Net Income</p>
            <p className="text-3xl font-bold text-white">{(data?.totalIncome || 0).toLocaleString()}</p>
          </div>
          <div className="bg-slate-800/50 border border-slate-700 rounded-lg p-6">
            <p className="text-slate-400 text-sm mb-1">Avg Order Value</p>
            <p className="text-3xl font-bold text-white">{(data?.avgRevenuePerMarket || 0).toLocaleString()}</p>
          </div>
          <div className="bg-slate-800/50 border border-slate-700 rounded-lg p-6">
            <p className="text-slate-400 text-sm mb-1">Total Orders</p>
            <p className="text-3xl font-bold text-white">{data?.totalOrders || 0}</p>
          </div>
          <div className="bg-slate-800/50 border border-slate-700 rounded-lg p-6">
            <p className="text-slate-400 text-sm mb-1">Markets</p>
            <p className="text-3xl font-bold text-white">{data?.totalMarkets || 0}</p>
          </div>
        </motion.div>

        <motion.div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-8" variants={itemVariants}>
          <div className="bg-slate-800/30 border border-slate-700 rounded-lg p-6">
            <h3 className="text-white text-lg font-semibold mb-4">Revenue by Market</h3>
            <ResponsiveContainer width="100%" height={300}>
              <BarChart data={markets.map((m) => ({ name: m.countryCode || m.country || 'Unknown', revenue: m.totalRevenue || m.totalSales || 0 }))}>
                <CartesianGrid strokeDasharray="3 3" stroke="#334155" />
                <XAxis dataKey="name" stroke="#94a3b8" />
                <YAxis stroke="#94a3b8" />
                <Tooltip />
                <Bar dataKey="revenue" fill="#3B82F6" />
              </BarChart>
            </ResponsiveContainer>
          </div>

          <div className="bg-slate-800/30 border border-slate-700 rounded-lg p-6">
            <h3 className="text-white text-lg font-semibold mb-4">Top Markets</h3>
            <div className="overflow-auto max-h-96">
              <table className="w-full text-sm">
                <thead>
                  <tr className="text-slate-300 text-xs border-b border-slate-700">
                    <th className="p-2">Country</th>
                    <th className="p-2">Revenue</th>
                    <th className="p-2">Tax</th>
                    <th className="p-2">Income</th>
                    <th className="p-2">Orders</th>
                    <th className="p-2">Customers</th>
                  </tr>
                </thead>
                <tbody>
                  {markets.map((m) => (
                    <tr key={(m.countryCode || m.country) + String(m.totalRevenue)} className="odd:bg-black/20">
                      <td className="p-2">{m.country || m.countryCode || 'Unknown'}</td>
                      <td className="p-2">{(m.totalRevenue || m.totalSales || 0).toLocaleString()}</td>
                      <td className="p-2">{(m.totalTax || 0).toLocaleString()}</td>
                      <td className="p-2">{(m.totalIncome || 0).toLocaleString()}</td>
                      <td className="p-2">{m.orderCount || 0}</td>
                      <td className="p-2">{m.uniqueCustomers || 0}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </motion.div>
      </div>
    </motion.div>
  );
}
