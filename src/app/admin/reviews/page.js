// src/app/admin/reviews/page.js
'use client';

import { useAdmin } from '../context/AdminContext';
import { useAdminRoute } from '../hooks/useAdminRoute';
import { useState, useEffect, useCallback } from 'react';
import { Star, Eye, CheckCircle, XCircle, Search } from 'lucide-react';

export default function ReviewsPage() {
  useAdminRoute('admin');
  const { addNotification } = useAdmin();
  const [reviews, setReviews] = useState([]);
  const [filtered, setFiltered] = useState([]);
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(true);
  const [page, setPage] = useState(1);
  const [limit] = useState(20);
  const [totalPages, setTotalPages] = useState(1);
  const [selected, setSelected] = useState(null);

  const fetchReviews = useCallback(async (pArg) => {
    try {
      setLoading(true);
      const p = pArg || page;
      const params = new URLSearchParams({ page: p, limit });
      const resp = await fetch(`/api/admin/reviews?${params.toString()}`, { credentials: 'include' });
      let json;
      try { json = await resp.json(); } catch (e) { const text = await resp.text().catch(()=>'' ); throw new Error(text||resp.statusText); }
      if (!resp.ok) throw new Error(json?.message || 'Failed to fetch reviews');

      // Backend returns { status: 'success', data: { reviews, pagination } }
      const payload = json.data || json;
      const reviewsArray = (payload && payload.reviews) || payload || [];

      // Normalize populated fields: userId -> user, productId -> product
      const normalized = reviewsArray.map(r => ({
        ...r,
        user: r.user || r.userId || null,
        product: r.product || r.productId || null
      }));

      setReviews(normalized);
      setFiltered(normalized);
      if (payload && payload.pagination) {
        setPage(payload.pagination.page || p);
        setTotalPages(payload.pagination.pages || 1);
      }
    } catch (err) {
      console.error('Fetch reviews error', err);
      addNotification({ type: 'error', message: err.message || 'Failed to load reviews' });
    } finally { setLoading(false); }
  }, [page, limit, addNotification]);

  useEffect(() => { fetchReviews(1); }, [fetchReviews]);

  useEffect(() => {
    if (!search) return setFiltered(reviews);
    const term = search.toLowerCase();
    setFiltered(reviews.filter(r => {
      const idMatch = r._id && String(r._id).toLowerCase().includes(term);
      const productMatch = (r.product && (r.product.title || r.product.name) || '').toLowerCase().includes(term);
      const userEmail = (r.user && (r.user.email || r.userId?.email) ) || '';
      const userMatch = userEmail.toLowerCase().includes(term);
      return idMatch || productMatch || userMatch;
    }));
  }, [search, reviews]);

  const handleModerate = async (reviewId, action, reason='') => {
    try {
      const resp = await fetch(`/api/admin/reviews/${reviewId}/${action}`, {
        method: 'PATCH',
        credentials: 'include',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ moderatorNotes: reason })
      });
      const data = await resp.json().catch(()=>null);
      if (!resp.ok) throw new Error(data?.message || 'Failed to moderate review');
      addNotification({ type: 'success', message: `Review ${action}ed` });
      fetchReviews(page);
    } catch (err) {
      console.error('Moderation error', err);
      addNotification({ type: 'error', message: err.message });
    }
  };

  const prev = () => { if (page>1) { const np=page-1; setPage(np); fetchReviews(np); } };
  const next = () => { if (page<totalPages) { const np=page+1; setPage(np); fetchReviews(np); } };

  return (
    <div className="px-6 py-8 space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-red-50 flex items-center gap-2"><Star /> Reviews</h1>
          <p className="text-red-300 text-sm">Moderate and manage product reviews</p>
        </div>
      </div>

      <div className="flex gap-4">
        <div className="flex-1 relative">
          <Search className="absolute left-3 top-3 w-4 h-4 text-red-400" />
          <input className="w-full pl-10 pr-3 py-2 bg-black/40 border border-red-700/30 rounded text-red-50" placeholder="Search by review id, product, or email" value={search} onChange={(e)=>setSearch(e.target.value)} />
        </div>
      </div>

      <div className="bg-black/40 border border-red-700/30 rounded-xl overflow-hidden">
        {loading ? (
          <div className="p-8 text-center text-red-300">Loading reviews...</div>
        ) : filtered.length===0 ? (
          <div className="p-8 text-center text-red-300">No reviews found.</div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead className="bg-red-600/10 border-b border-red-700/30">
                <tr>
                  <th className="px-6 py-3 text-left text-red-200">Review</th>
                  <th className="px-6 py-3 text-left text-red-200">Product</th>
                  <th className="px-6 py-3 text-left text-red-200">User</th>
                  <th className="px-6 py-3 text-left text-red-200">Rating</th>
                  <th className="px-6 py-3 text-left text-red-200">Status</th>
                  <th className="px-6 py-3 text-left text-red-200">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-red-700/30">
                {filtered.map((r)=> (
                  <tr key={r._id} className="hover:bg-red-600/5">
                    <td className="px-6 py-3 text-xs text-red-200">{r._id}</td>
                    <td className="px-6 py-3 text-red-50">{r.product?.title}</td>
                    <td className="px-6 py-3 text-red-200">{r.user?.email}</td>
                    <td className="px-6 py-3 text-yellow-300">{r.rating} / 5</td>
                    <td className="px-6 py-3 text-red-200">{r.status || 'pending'}</td>
                    <td className="px-6 py-3">
                      <div className="flex gap-2">
                        <button onClick={()=>setSelected(r)} className="px-2 py-1 bg-black/20 border rounded text-sm text-red-200">View</button>
                        <button onClick={()=>handleModerate(r._id,'approve')} className="px-2 py-1 bg-green-600/20 border rounded text-sm text-green-300">Approve</button>
                        <button onClick={()=>handleModerate(r._id,'reject')} className="px-2 py-1 bg-red-600/20 border rounded text-sm text-red-300">Reject</button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      <div className="flex items-center justify-between mt-4 px-1">
        <div className="text-sm text-red-300">Page {page} of {totalPages}</div>
        <div className="flex items-center gap-2">
          <button onClick={prev} disabled={page<=1} className="px-3 py-1 bg-black/30 border rounded text-red-200">Prev</button>
          <button onClick={next} disabled={page>=totalPages} className="px-3 py-1 bg-black/30 border rounded text-red-200">Next</button>
        </div>
      </div>

      {selected && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-slate-900 border border-slate-700 rounded-lg max-w-lg w-full p-6">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-lg font-bold text-white">Review {selected._id}</h3>
              <button onClick={()=>setSelected(null)} className="text-slate-400">✕</button>
            </div>
            <p className="text-slate-300 mb-2">Product: <span className="text-white">{selected.product?.title}</span></p>
            <p className="text-slate-300 mb-2">User: <span className="text-white">{selected.user?.email}</span></p>
            <p className="text-slate-300 mb-2">Rating: <span className="text-yellow-300">{selected.rating}</span></p>
            <p className="text-slate-300 mb-4">Comment:</p>
            <div className="bg-slate-800 p-3 rounded text-slate-200 text-sm">{selected.comment}</div>
            <div className="flex gap-3 mt-4">
              <button onClick={()=>handleModerate(selected._id,'approve')} className="flex-1 px-4 py-2 bg-green-600 text-white rounded">Approve</button>
              <button onClick={()=>handleModerate(selected._id,'reject')} className="flex-1 px-4 py-2 bg-red-600 text-white rounded">Reject</button>
              <button onClick={()=>setSelected(null)} className="flex-1 px-4 py-2 bg-slate-700 text-white rounded">Close</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
