//app/admin/transactions/page.js
'use client';

import { useState, useEffect, useCallback, useMemo } from 'react';
import Link from 'next/link';
import { ArrowRight, Zap, AlertCircle, CheckCircle, X, Copy, Filter } from 'lucide-react';

const AdminTransactionsPage = () => {
  const [transactions, setTransactions] = useState([]);
  const [page, setPage] = useState(1);
  const [limit] = useState(20);
  const [total, setTotal] = useState(0);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('all'); // 'all', 'confirmed', 'completed'
  const [refundingId, setRefundingId] = useState(null);
  const [showRefundModal, setShowRefundModal] = useState(false);
  const [selectedTxId, setSelectedTxId] = useState(null);
  const [refundReason, setRefundReason] = useState('');
  const [copiedId, setCopiedId] = useState(null);

  const fetchTransactions = useCallback(async (p = 1) => {
    setLoading(true);
    setError(null);
    try {
      // Fetch all orders and filter for confirmed/completed based on status
      const res = await fetch(`/api/admin/orders?page=${p}&limit=${limit}`, {
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
      });
      if (res.ok) {
        const json = await res.json().catch(() => null);
        let data = (json && json.data) || json || [];
        
        // Map backend statuses to transaction types
        // Confirmed: payment_confirmed status
        // Completed: delivered status
        if (Array.isArray(data)) {
          data = data.map(order => ({
            ...order,
            transactionType: order.status === 'payment_confirmed' ? 'confirmed' : 
                            order.status === 'delivered' ? 'completed' :
                            order.status === 'refunded' ? 'refunded' : 'other'
          }));
        }
        
        const pagination = json && json.pagination;
        setTransactions(Array.isArray(data) ? data : []);
        if (pagination && typeof pagination.total === 'number') setTotal(pagination.total);
        else setTotal(Array.isArray(data) ? data.length : 0);
      } else {
        throw new Error('API unavailable');
      }
    } catch (err) {
      setError('Failed to fetch transactions. Using mock data.');
      // Use mock data on error
      const mockTx = generateMockTransactions();
      setTransactions(mockTx.slice((p - 1) * limit, p * limit));
      setTotal(mockTx.length);
    } finally {
      setLoading(false);
    }
  }, [limit]);

  const generateMockTransactions = () => [
    { _id: 'ORD001', orderId: 'ORD-2026-0001', user: { username: 'john_doe', email: 'john@example.com' }, total: 15999, currency: 'NPR', status: 'payment_confirmed', transactionType: 'confirmed', paymentMethod: 'eSewa', createdAt: '2026-02-01T10:30:00Z' },
    { _id: 'ORD002', orderId: 'ORD-2026-0002', user: { username: 'jane_smith', email: 'jane@example.com' }, total: 25999, currency: 'NPR', status: 'delivered', transactionType: 'completed', paymentMethod: 'Khalti', createdAt: '2026-02-01T11:45:00Z' },
    { _id: 'ORD003', orderId: 'ORD-2026-0003', user: { username: 'mike_wilson', email: 'mike@example.com' }, total: 8999, currency: 'NPR', status: 'refunded', transactionType: 'refunded', paymentMethod: 'Bank Transfer', createdAt: '2026-01-31T15:20:00Z' },
    { _id: 'ORD004', orderId: 'ORD-2026-0004', user: { username: 'sarah_khan', email: 'sarah@example.com' }, total: 19999, currency: 'NPR', status: 'payment_confirmed', transactionType: 'confirmed', paymentMethod: 'eSewa', createdAt: '2026-02-02T08:10:00Z' },
    { _id: 'ORD005', orderId: 'ORD-2026-0005', user: { username: 'alex_cooper', email: 'alex@example.com' }, total: 12599, currency: 'NPR', status: 'delivered', transactionType: 'completed', paymentMethod: 'Khalti', createdAt: '2026-02-02T13:55:00Z' },
    { _id: 'ORD006', orderId: 'ORD-2026-0006', user: { username: 'emma_davis', email: 'emma@example.com' }, total: 32999, currency: 'NPR', status: 'delivered', transactionType: 'completed', paymentMethod: 'Bank Transfer', createdAt: '2026-02-02T14:30:00Z' },
    { _id: 'ORD007', orderId: 'ORD-2026-0007', user: { username: 'david_miller', email: 'david@example.com' }, total: 17599, currency: 'NPR', status: 'payment_confirmed', transactionType: 'confirmed', paymentMethod: 'eSewa', createdAt: '2026-02-01T16:00:00Z' },
    { _id: 'ORD008', orderId: 'ORD-2026-0008', user: { username: 'lisa_brown', email: 'lisa@example.com' }, total: 21899, currency: 'NPR', status: 'delivered', transactionType: 'completed', paymentMethod: 'Khalti', createdAt: '2026-02-02T09:20:00Z' },
  ];

  useEffect(() => {
    fetchTransactions(page);
  }, [fetchTransactions, page]);

  const handleRefund = async (orderId) => {
    setRefundingId(orderId);
    try {
      const res = await fetch(`/api/admin/orders/${orderId}/status`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify({ status: 'refunded', notes: refundReason || 'Refund processed by admin' }),
      });
      if (!res.ok) {
        const text = await res.text().catch(() => null);
        throw new Error(text || `Status ${res.status}`);
      }
      // Update local state to change transactionType to refunded
      setTransactions(prev => prev.map(t => t._id === orderId ? { ...t, status: 'refunded', transactionType: 'refunded' } : t));
      setShowRefundModal(false);
      setRefundReason('');
      alert('✨ Refund processed successfully!');
    } catch (err) {
      alert('Failed to process refund: ' + (err?.message || String(err)));
    } finally {
      setRefundingId(null);
    }
  };

  const filteredTransactions = useMemo(() => {
    let filtered = transactions;
    
    // Filter by transaction type (confirmed/completed)
    if (statusFilter !== 'all') {
      filtered = filtered.filter(t => t.transactionType === statusFilter);
    }
    
    // Filter by search term
    if (searchTerm) {
      const term = searchTerm.toLowerCase();
      filtered = filtered.filter(t => 
        (t.orderId && t.orderId.toLowerCase().includes(term)) ||
        (t.user && (t.user.username || t.user.email || '').toLowerCase().includes(term)) ||
        String(t.total).includes(term)
      );
    }
    
    return filtered;
  }, [transactions, searchTerm, statusFilter]);

  const totalAmount = useMemo(() => {
    // All transactions are in NPR
    return filteredTransactions.reduce((sum, t) => {
      return sum + (t.total || 0);
    }, 0);
  }, [filteredTransactions]);

  const confirmedCount = useMemo(() => {
    return transactions.filter(t => t.transactionType === 'confirmed').length;
  }, [transactions]);

  const completedCount = useMemo(() => {
    return transactions.filter(t => t.transactionType === 'completed').length;
  }, [transactions]);

  const refundedCount = useMemo(() => {
    return transactions.filter(t => t.transactionType === 'refunded').length;
  }, [transactions]);

  const getCurrencySymbol = (currency) => {
    // Always use Nepali Rupees
    return 'Rs.';
  };

  const totalPages = Math.max(1, Math.ceil((total || transactions.length) / limit));

  const copyOrderId = (orderId) => {
    navigator.clipboard.writeText(orderId);
    setCopiedId(orderId);
    setTimeout(() => setCopiedId(null), 2000);
  };

  return (
    <div className="p-6 bg-gradient-to-br from-black via-red-950/10 to-black min-h-screen">
      {/* HEADER */}
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-red-100 mb-2">Transactions</h1>
        <p className="text-red-400">Manage orders and process refunds</p>
      </div>

      {/* TOP STATS CARDS */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-6">
        <div className="bg-gradient-to-br from-red-900/40 to-red-800/20 border border-red-700/50 rounded-lg p-4 backdrop-blur">
          <p className="text-red-300/70 text-sm uppercase tracking-wider mb-1">Total Transactions</p>
          <p className="text-2xl font-bold text-red-100">{total || transactions.length}</p>
        </div>
        <div className="bg-gradient-to-br from-green-900/40 to-green-800/20 border border-green-700/50 rounded-lg p-4 backdrop-blur">
          <p className="text-green-300/70 text-sm uppercase tracking-wider mb-1">Confirmed</p>
          <p className="text-2xl font-bold text-green-100">{confirmedCount}</p>
        </div>
        <div className="bg-gradient-to-br from-blue-900/40 to-blue-800/20 border border-blue-700/50 rounded-lg p-4 backdrop-blur">
          <p className="text-blue-300/70 text-sm uppercase tracking-wider mb-1">Completed</p>
          <p className="text-2xl font-bold text-blue-100">{completedCount}</p>
        </div>
        <div className="bg-gradient-to-br from-yellow-900/40 to-yellow-800/20 border border-yellow-700/50 rounded-lg p-4 backdrop-blur">
          <p className="text-yellow-300/70 text-sm uppercase tracking-wider mb-1">Total (Rs.)</p>
          <p className="text-2xl font-bold text-yellow-100">Rs. {totalAmount.toFixed(0)}</p>
        </div>
      </div>

      {/* SEARCH & FILTERS */}
      <div className="mb-6 space-y-3">
        <input
          type="text"
          placeholder="Search by Order ID, User, or Amount..."
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          className="w-full px-4 py-2 bg-black/50 border border-red-900/30 rounded-lg text-red-100 placeholder-red-700/50 focus:outline-none focus:border-red-600"
        />
        <div className="flex flex-wrap gap-2">
          <button
            onClick={() => setStatusFilter('all')}
            className={`flex items-center gap-2 px-4 py-2 rounded-lg font-medium transition-all ${
              statusFilter === 'all'
                ? 'bg-red-600 text-white border border-red-500'
                : 'bg-red-900/20 text-red-200 border border-red-700/50 hover:bg-red-900/30'
            }`}
          >
            <Filter size={16} />
            All Transactions
          </button>
          <button
            onClick={() => setStatusFilter('confirmed')}
            className={`flex items-center gap-2 px-4 py-2 rounded-lg font-medium transition-all ${
              statusFilter === 'confirmed'
                ? 'bg-green-600 text-white border border-green-500'
                : 'bg-green-900/20 text-green-200 border border-green-700/50 hover:bg-green-900/30'
            }`}
          >
            <CheckCircle size={16} />
            Confirmed ({confirmedCount})
          </button>
          <button
            onClick={() => setStatusFilter('completed')}
            className={`flex items-center gap-2 px-4 py-2 rounded-lg font-medium transition-all ${
              statusFilter === 'completed'
                ? 'bg-blue-600 text-white border border-blue-500'
                : 'bg-blue-900/20 text-blue-200 border border-blue-700/50 hover:bg-blue-900/30'
            }`}
          >
            <CheckCircle size={16} />
            Completed ({completedCount})
          </button>
          <button
            onClick={() => setStatusFilter('refunded')}
            className={`flex items-center gap-2 px-4 py-2 rounded-lg font-medium transition-all ${
              statusFilter === 'refunded'
                ? 'bg-yellow-600 text-white border border-yellow-500'
                : 'bg-yellow-900/20 text-yellow-200 border border-yellow-700/50 hover:bg-yellow-900/30'
            }`}
          >
            <Zap size={16} />
            Refunded ({refundedCount})
          </button>
        </div>
      </div>

      {/* ERROR MESSAGE */}
      {error && (
        <div className="mb-4 p-4 bg-yellow-900/20 border border-yellow-700/30 text-yellow-300 rounded-lg flex items-start gap-3">
          <AlertCircle size={20} className="mt-0.5 flex-shrink-0" />
          <div>{error}</div>
        </div>
      )}

      {/* TABLE */}
      <div className="bg-black/30 border border-red-900/20 rounded-lg overflow-hidden">
        <table className="w-full text-sm">
          <thead className="bg-red-900/20 text-red-300 text-left border-b border-red-900/20">
            <tr>
              <th className="px-4 py-3 font-semibold">S.No</th>
              <th className="px-4 py-3 font-semibold">Order ID</th>
              <th className="px-4 py-3 font-semibold">User</th>
              <th className="px-4 py-3 font-semibold">Amount</th>
              <th className="px-4 py-3 font-semibold">Status</th>
              <th className="px-4 py-3 font-semibold">Payment</th>
              <th className="px-4 py-3 font-semibold">Date</th>
              <th className="px-4 py-3 font-semibold text-right">Actions</th>
            </tr>
          </thead>
          <tbody>
            {loading ? (
              <tr><td colSpan="8" className="p-6 text-center text-red-400">⏳ Loading...</td></tr>
            ) : filteredTransactions.length === 0 ? (
              <tr><td colSpan="8" className="p-6 text-center text-red-400">📭 No transactions found.</td></tr>
            ) : (
              filteredTransactions.map((t, idx) => (
                <tr key={t._id || t.id} className="border-t border-red-900/10 hover:bg-red-900/10 transition-colors">
                  <td className="px-4 py-3 text-red-200 font-medium">{((page - 1) * limit) + idx + 1}</td>
                  <td className="px-4 py-3 text-red-200 font-mono text-xs">
                    <div className="flex items-center gap-2">
                      {t.orderId || t._id || t.id}
                      <button
                        onClick={() => copyOrderId(t.orderId || t._id || t.id)}
                        className="p-1 hover:bg-red-800/30 rounded transition-colors"
                        title="Copy Order ID"
                      >
                        {copiedId === (t.orderId || t._id || t.id) ? (
                          <CheckCircle size={14} className="text-green-400" />
                        ) : (
                          <Copy size={14} className="text-red-400 hover:text-red-200" />
                        )}
                      </button>
                    </div>
                  </td>
                  <td className="px-4 py-3 text-red-200">{(t.user && (t.user.username || t.user.email)) || t.userId || '-'}</td>
                  <td className="px-4 py-3 text-green-300 font-bold">{getCurrencySymbol(t.currency || 'NPR')} {t.total ? t.total.toFixed(0) : '0'}</td>
                  <td className="px-4 py-3">
                    <span className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-bold border ${
                      t.transactionType === 'confirmed' ? 'bg-green-900/30 text-green-300 border-green-700/50' :
                      t.transactionType === 'completed' ? 'bg-blue-900/30 text-blue-300 border-blue-700/50' :
                      t.transactionType === 'refunded' ? 'bg-yellow-900/30 text-yellow-300 border-yellow-700/50' :
                      'bg-red-900/30 text-red-300 border-red-700/50'
                    }`}>
                      {t.transactionType === 'confirmed' && <CheckCircle size={12} />}
                      {t.transactionType === 'completed' && <CheckCircle size={12} />}
                      {t.transactionType === 'refunded' && <Zap size={12} />}
                      {t.transactionType === 'confirmed' ? 'Confirmed' : 
                       t.transactionType === 'completed' ? 'Completed' :
                       t.transactionType === 'refunded' ? 'Refunded' : 'Other'}
                    </span>
                  </td>
                  <td className="px-4 py-3 text-red-300 text-xs">{t.paymentMethod || '-'}</td>
                  <td className="px-4 py-3 text-red-400 text-xs">{t.createdAt ? new Date(t.createdAt).toLocaleDateString() : '-'}</td>
                  <td className="px-4 py-3 text-right">
                    <div className="flex items-center justify-end gap-1.5">
                      <Link href={`/admin/transactions/${t._id || t.id}`} className="text-xs px-2.5 py-1.5 bg-red-800/30 hover:bg-red-800/50 rounded text-red-200 transition-colors flex items-center gap-1">
                        <span>View</span>
                        <ArrowRight size={12} />
                      </Link>
                      {t.transactionType !== 'refunded' && t.transactionType !== 'other' && (
                        <button onClick={() => { setSelectedTxId(t._id || t.id); setShowRefundModal(true); }} className="text-xs px-2.5 py-1.5 bg-gradient-to-r from-red-600/40 to-red-700/40 hover:from-red-600/60 hover:to-red-700/60 rounded text-red-200 transition-all font-bold" disabled={refundingId === (t._id || t.id)}>
                          {refundingId === (t._id || t.id) ? '⏳' : '💰 Refund'}
                        </button>
                      )}
                    </div>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      {/* PAGINATION */}
      <div className="mt-4 flex items-center justify-between">
        <div className="text-sm text-red-400">Page {page} of {totalPages} • Showing {filteredTransactions.length} transactions</div>
        <div className="flex items-center gap-2">
          <button disabled={page <= 1} onClick={() => setPage((p) => Math.max(1, p - 1))} className="px-4 py-1.5 bg-red-900/30 hover:bg-red-900/50 rounded text-red-200 disabled:opacity-40 disabled:cursor-not-allowed transition-colors font-medium">← Prev</button>
          <button disabled={page >= totalPages} onClick={() => setPage((p) => Math.min(totalPages, p + 1))} className="px-4 py-1.5 bg-red-900/30 hover:bg-red-900/50 rounded text-red-200 disabled:opacity-40 disabled:cursor-not-allowed transition-colors font-medium">Next →</button>
        </div>
      </div>

      {/* REFUND MODAL */}
      {showRefundModal && (
        <div className="fixed inset-0 bg-black/70 flex items-center justify-center z-50 p-4">
          <div className="bg-gradient-to-br from-red-950 to-black border border-red-900/50 rounded-xl max-w-md w-full p-6 shadow-2xl animate-in zoom-in-95 duration-300">
            <div className="flex items-start justify-between mb-4">
              <div className="flex items-center gap-3">
                <div className="w-12 h-12 rounded-full bg-red-900/30 flex items-center justify-center">
                  <Zap size={24} className="text-red-400" />
                </div>
                <div>
                  <h2 className="text-xl font-bold text-red-100">Process Refund</h2>
                  <p className="text-red-400 text-sm">⚠️ This action cannot be undone</p>
                </div>
              </div>
              <button onClick={() => { setShowRefundModal(false); setRefundReason(''); }} className="text-red-400 hover:text-red-200 transition-colors">
                <X size={20} />
              </button>
            </div>

            <div className="bg-red-900/10 border border-red-900/30 rounded-lg p-4 mb-4">
              <p className="text-red-300 text-sm">Order ID: <span className="font-mono font-bold">{selectedTxId}</span></p>
            </div>

            <label className="block mb-4">
              <p className="text-red-200 text-sm font-semibold mb-2">Refund Reason (Optional)</p>
              <textarea
                value={refundReason}
                onChange={(e) => setRefundReason(e.target.value)}
                placeholder="Customer requested refund, product damaged, etc."
                className="w-full px-3 py-2 bg-black/50 border border-red-900/30 rounded text-red-100 placeholder-red-700/50 focus:outline-none focus:border-red-600 text-sm resize-none"
                rows="3"
              />
            </label>

            <div className="flex gap-3">
              <button
                onClick={() => { setShowRefundModal(false); setRefundReason(''); }}
                className="flex-1 px-4 py-2 bg-red-900/20 hover:bg-red-900/30 rounded-lg text-red-200 transition-colors font-medium"
              >
                Cancel
              </button>
              <button
                onClick={() => handleRefund(selectedTxId)}
                disabled={refundingId === selectedTxId}
                className="flex-1 px-4 py-2 bg-gradient-to-r from-red-600 to-red-700 hover:from-red-500 hover:to-red-600 disabled:opacity-50 rounded-lg text-white font-bold transition-all"
              >
                {refundingId === selectedTxId ? '⏳ Processing...' : '✓ Confirm Refund'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default AdminTransactionsPage;
