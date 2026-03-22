'use client';

import { useEffect, useState, useCallback } from 'react';
import { motion } from 'framer-motion';
import { ResponsiveContainer, BarChart, Bar, XAxis, YAxis, Tooltip, CartesianGrid } from 'recharts';
import { RefreshCw, Download } from 'lucide-react';

const containerVariants = { hidden: { opacity: 0, y: 12 }, visible: { opacity: 1, y: 0 } };

export default function Page() {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const apiBase = process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000";

  const fetchData = useCallback(async () => {
    setLoading(true); setError(null);
    try {
      const res = await fetch(`${apiBase}/api/analytics/market-engagement?days=30`, { credentials: "include" });
      if (res.status === 404) {
        setData({ engagementByMarket: [] });
        return;
      }
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const json = await res.json();
      setData(json.data);
    } catch (err) {
      setError(err.message || "Failed to fetch engagement data");
    } finally { setLoading(false); }
  }, [apiBase]);

  useEffect(() => { fetchData(); }, [fetchData]);

  const exportCSV = () => {
    const rows = [["Market", "Signups", "Purchases", "ConversionPct"]];
    (data?.engagementByMarket || []).forEach((m) => rows.push([m.market || 'Unknown', m.signups || 0, m.purchases || 0, m.conversionRate || 0]));
    const csv = rows.map(r => r.map(c => `"${c}"`).join(",")).join("\n");
    const blob = new Blob([csv], { type: "text/csv" }); const url = URL.createObjectURL(blob); const a = document.createElement('a'); a.href = url; a.download = 'market-engagement.csv'; a.click(); URL.revokeObjectURL(url);
  };

  if (loading) return (
    <div className="min-h-screen bg-linear-to-br from-slate-900 via-slate-800 to-slate-900 p-6 flex items-center justify-center">
      <div className="text-white">Loading engagement metrics…</div>
    </div>
  );

  return (
    <motion.div className="min-h-screen bg-linear-to-br from-slate-900 via-slate-800 to-slate-900 p-6" variants={containerVariants} initial="hidden" animate="visible">
      <div className="max-w-7xl mx-auto">
        <div className="mb-6 flex items-center justify-between">
          <h1 className="text-3xl font-bold text-white">User Engagement by Market</h1>
          <div className="flex gap-2">
            <button onClick={fetchData} className="px-4 py-2 bg-blue-600 rounded text-white flex items-center gap-2"><RefreshCw className="w-4 h-4" /> Refresh</button>
            <button onClick={exportCSV} className="px-4 py-2 bg-green-600 rounded text-white flex items-center gap-2"><Download className="w-4 h-4" /> Export</button>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-8">
          <div className="bg-slate-800/30 border border-slate-700 rounded-lg p-6">
            <h3 className="text-white text-lg font-semibold mb-4">Conversion % by Market</h3>
            <ResponsiveContainer width="100%" height={300}>
              <BarChart data={(data?.engagementByMarket || []).map(m => ({ name: m.market || 'Unknown', conversion: m.conversionRate || 0 }))}>
                <CartesianGrid strokeDasharray="3 3" stroke="#374151" />
                <XAxis dataKey="name" stroke="#94a3b8" />
                <YAxis stroke="#94a3b8" />
                <Tooltip />
                <Bar dataKey="conversion" fill="#f97316" />
              </BarChart>
            </ResponsiveContainer>
          </div>

          <div className="bg-slate-800/30 border border-slate-700 rounded-lg p-6">
            <h3 className="text-white text-lg font-semibold mb-4">Engagement Details</h3>
            <div className="overflow-auto max-h-96">
              <table className="w-full text-sm">
                <thead>
                  <tr className="text-slate-300 text-xs border-b border-slate-700">
                    <th className="p-2">Market</th>
                    <th className="p-2">Signups</th>
                    <th className="p-2">Purchases</th>
                    <th className="p-2">Conversion %</th>
                  </tr>
                </thead>
                <tbody>
                  {(data?.engagementByMarket || []).map((m) => (
                    <tr key={m.market} className="odd:bg-black/20">
                      <td className="p-2">{m.market}</td>
                      <td className="p-2">{m.signups || 0}</td>
                      <td className="p-2">{m.purchases || 0}</td>
                      <td className="p-2">{((m.purchases || 0) / Math.max(1, (m.signups || 0)) * 100).toFixed(2)}%</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      </div>
    </motion.div>
  );
}
