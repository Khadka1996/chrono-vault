'use client';

import { useEffect, useState, useCallback } from 'react';
import { motion } from 'framer-motion';
import { PieChart, Pie, Cell, ResponsiveContainer } from 'recharts';
import { RefreshCw, Download, Box } from 'lucide-react';

const containerVariants = { hidden: { opacity: 0, y: 16 }, visible: { opacity: 1, y: 0 } };

export default function Page() {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const apiBase = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000';

  const fetchData = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await fetch(`${apiBase}/api/analytics/market-products?days=30`, { credentials: 'include' });
      if (res.status === 404) {
        setData({ productsByMarket: [] });
        return;
      }
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const json = await res.json();
      setData(json.data);
    } catch (err) {
      setError(err.message || 'Failed to fetch product analytics');
    } finally {
      setLoading(false);
    }
  }, [apiBase]);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  const exportCSV = () => {
    const rows = [['Market', 'Product', 'Units Sold', 'Revenue']];
    (data?.productsByMarket || []).forEach((m) => {
      (m.topProducts || []).forEach((p) =>
        rows.push([m.market || 'Unknown', p.name || '', p.unitsSold || 0, p.revenue || 0])
      );
    });
    const csv = rows.map((r) => r.map((c) => `"${c}"`).join(',')).join('\n');
    const blob = new Blob([csv], { type: 'text/csv' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'market-products.csv';
    a.click();
    URL.revokeObjectURL(url);
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-linear-to-br from-slate-900 via-slate-800 to-slate-900 p-6 flex items-center justify-center">
        <div className="text-white">Loading product analytics…</div>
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
        <div className="mb-6 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <Box className="w-8 h-8 text-indigo-400" />
            <h1 className="text-3xl font-bold text-white">Product Distribution by Market</h1>
          </div>
          <div className="flex gap-2">
            <button
              onClick={fetchData}
              className="px-4 py-2 bg-blue-600 rounded text-white flex items-center gap-2"
            >
              <RefreshCw className="w-4 h-4" />
              Refresh
            </button>
            <button
              onClick={exportCSV}
              className="px-4 py-2 bg-green-600 rounded text-white flex items-center gap-2"
            >
              <Download className="w-4 h-4" />
              Export
            </button>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {(data?.productsByMarket || []).length === 0 ? (
            <div className="bg-slate-800/30 border border-slate-700 rounded-lg p-6 text-white">
              No product data available for the selected period.
            </div>
          ) : (
            (data.productsByMarket || []).map((m) => (
              <div key={m.market} className="bg-slate-800/30 border border-slate-700 rounded-lg p-6">
                <h3 className="text-white font-semibold mb-3">{m.market}</h3>
                <div style={{ height: 180 }}>
                  <ResponsiveContainer width="100%" height="100%">
                    <PieChart>
                      <Pie
                        data={m.topProducts || []}
                        dataKey="unitsSold"
                        nameKey="name"
                        outerRadius={70}
                        innerRadius={28}
                      >
                        {(m.topProducts || []).map((p, i) => (
                          <Cell
                            key={p._id || i}
                            fill={['#60a5fa', '#34d399', '#f97316', '#f43f5e'][i % 4]}
                          />
                        ))}
                      </Pie>
                    </PieChart>
                  </ResponsiveContainer>
                </div>
                <div className="mt-3 text-sm text-slate-300">
                  <div>
                    <strong>Top Seller:</strong> {m.topProducts?.[0]?.name || '—'}
                  </div>
                  <div className="text-xs text-slate-400">
                    Total SKUs: {(m.topProducts || []).length}
                  </div>
                </div>
              </div>
            ))
          )}
        </div>
      </div>
    </motion.div>
  );
}
