// src/app/admin/auctions/page.js
/**
 * AUCTIONS MANAGEMENT PAGE
 * List all auctions with status tracking
 * - Active, scheduled, and ended auctions
 * - View auction details and bid history
 * - Cancel auctions
 * - Approve auction winners
 */

'use client';

import { useAuth } from '@/app/context/AuthContext';
import { useAdmin } from '../context/AdminContext';
import { useAdminRoute } from '../hooks/useAdminRoute';
import { useState, useEffect, useCallback } from 'react';
import {
  Gavel,
  Search,
  Eye,
  Clock,
  CheckCircle,
  XCircle,
  Zap,
  TrendingUp,
  Trash2,
} from 'lucide-react';
import AuctionModal from '../components/AuctionModal';

export default function AuctionsPage() {
  // Protected route - redirects to login if not authenticated/admin
  useAdminRoute('admin');
  
  const { user } = useAuth();
  const { openModal, addNotification } = useAdmin();
  const [auctions, setAuctions] = useState([]);
  const [filteredAuctions, setFilteredAuctions] = useState([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [loading, setLoading] = useState(true);
  const [page, setPage] = useState(1);
  const [limit, setLimit] = useState(20);
  const [totalPages, setTotalPages] = useState(1);
  const [stats, setStats] = useState({
    total: 0,
    live: 0,
    scheduled: 0,
    ended: 0,
    totalBids: 0,
  });
  const [showAuctionModal, setShowAuctionModal] = useState(false);
  const [selectedProductForAuction, setSelectedProductForAuction] = useState(null);

  
  useEffect(() => {
    if (!searchTerm) {
      setFilteredAuctions(auctions);
    } else {
      const term = searchTerm.toLowerCase();
      setFilteredAuctions(
        auctions.filter((a) =>
          a.product?.title?.toLowerCase().includes(term) ||
          a._id?.toLowerCase().includes(term)
        )
      );
    }
  }, [searchTerm, auctions]);

  useEffect(() => {
    if (statusFilter === 'all') {
      setFilteredAuctions(auctions);
    } else {
      setFilteredAuctions(auctions.filter((a) => a.auction?.status === statusFilter));
    }
  }, [statusFilter, auctions]);

  const fetchAuctions = useCallback(async (pageArg) => {
    try {
      setLoading(true);
      const p = pageArg || page;
      const params = new URLSearchParams({
        page: p,
        limit: limit,
      });

      const response = await fetch(
        `/api/admin/auctions?${params.toString()}`,
        {
          method: 'GET',
          credentials: 'include',
          headers: {
            'Content-Type': 'application/json'
          }
        }
      );

      if (!response.ok) {
        throw new Error(`Failed to fetch auctions: ${response.status}`);
      }

      const data = await response.json();
      const fetchedAuctions = data.data || [];
      
      setAuctions(fetchedAuctions);

      // Calculate stats
      const live = fetchedAuctions.filter(a => a.auction?.status === 'live').length;
      const scheduled = fetchedAuctions.filter(a => a.auction?.status === 'scheduled').length;
      const ended = fetchedAuctions.filter(a => a.auction?.status === 'ended').length;
      const totalBids = fetchedAuctions.reduce((sum, a) => sum + (a.auction?.bidsCount || 0), 0);
      
      setStats({
        total: fetchedAuctions.length,
        live,
        scheduled,
        ended,
        totalBids,
      });

      if (data.pagination) {
        setPage(data.pagination.page || p);
        setLimit(data.pagination.limit || limit);
        setTotalPages(data.pagination.pages || 1);
      }
    } catch (error) {
      console.error('Fetch auctions error:', error);
      addNotification({
        type: 'error',
        message: 'Failed to load auctions',
      });
    } finally {
      setLoading(false);
    }
  }, [page, limit, addNotification]);

  // initial load and polling - placed after fetchAuctions so callback exists
  useEffect(() => {
    fetchAuctions(1);
  }, [fetchAuctions]);

  useEffect(() => {
    const interval = setInterval(() => fetchAuctions(page), 15000); // Refresh every 15s
    return () => clearInterval(interval);
  }, [fetchAuctions, page]);

  const handleReauction = (auction) => {
    // Open AuctionModal in re-auction mode
    setSelectedProductForAuction(auction);
    setShowAuctionModal(true);
  };

  const handlePrevPage = () => {
    if (page > 1) {
      const np = page - 1;
      setPage(np);
      fetchAuctions(np);
    }
  };

  const handleNextPage = () => {
    if (page < totalPages) {
      const np = page + 1;
      setPage(np);
      fetchAuctions(np);
    }
  };

  const handleEndAuction = async (auctionId) => {
    if (!window.confirm('End this auction now?')) return;
    
    try {
      const resp = await fetch(`/api/admin/${auctionId}/end`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
      });
      
      if (!resp.ok) throw new Error('Failed to end auction');
      
      addNotification({
        type: 'success',
        message: 'Auction ended successfully',
      });
      fetchAuctions();
    } catch (err) {
      console.error('Error ending auction:', err);
      addNotification({
        type: 'error',
        message: err.message,
      });
    }
  };

  const handleDisableAuction = async (productId) => {
    if (!window.confirm('Disable this auction?')) return;
    
    try {
      const resp = await fetch(`/api/admin/${productId}/disable`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
      });
      
      if (!resp.ok) throw new Error('Failed to disable auction');
      
      addNotification({
        type: 'success',
        message: 'Auction disabled successfully',
      });
      fetchAuctions();
    } catch (err) {
      console.error('Error disabling auction:', err);
      addNotification({
        type: 'error',
        message: err.message,
      });
    }
  }

  const handleDeleteAuction = async (productId) => {
    if (!window.confirm('Delete this auction permanently? This action cannot be undone.')) return;
    
    try {
      const resp = await fetch(`/api/admin/${productId}`, {
        method: 'DELETE',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
      });
      
      if (!resp.ok) throw new Error('Failed to delete auction');
      
      addNotification({
        type: 'success',
        message: 'Auction deleted permanently',
      });
      fetchAuctions();
    } catch (err) {
      console.error('Error deleting auction:', err);
      addNotification({
        type: 'error',
        message: err.message,
      });
    }
  }

  // Auction modal success handler
  const onAuctionSuccess = () => {
    setShowAuctionModal(false);
    setSelectedProductForAuction(null);
    fetchAuctions(page);
    addNotification({ type: 'success', message: 'Auction scheduled' });
  };

  const getStatusColor = (status) => {
    switch (status) {
      case 'scheduled':
        return 'bg-blue-600/20 border border-blue-700/50 text-blue-300';
      case 'live':
        return 'bg-green-600/20 border border-green-700/50 text-green-300';
      case 'ended':
        return 'bg-gray-600/20 border border-gray-700/50 text-gray-300';
      case 'cancelled':
        return 'bg-red-600/20 border border-red-700/50 text-red-300';
      default:
        return 'bg-red-600/20 border border-red-700/50 text-red-300';
    }
  };

  const getStatusIcon = (status) => {
    switch (status) {
      case 'scheduled':
        return <Clock className="w-4 h-4" />;
      case 'live':
        return <Zap className="w-4 h-4 animate-pulse" />;
      case 'ended':
        return <CheckCircle className="w-4 h-4" />;
      case 'cancelled':
        return <XCircle className="w-4 h-4" />;
      default:
        return null;
    }
  };

  const formatPrice = (amount, currency = 'USD') => {
    const symbols = { USD: '$', EUR: '€', GBP: '£', NPR: 'Rs' };
    return `${symbols[currency] || '$'}${(amount || 0).toFixed(2)}`;
  };

  const formatDate = (date) => {
    return new Date(date).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  return (
    <div className="px-6 py-8 space-y-6">
      {/* Header Section */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 mb-6">
        <div>
          <h1 className="text-3xl font-bold text-red-50 flex items-center gap-2">
            <Gavel className="w-8 h-8" />
            Auction Management
          </h1>
          <p className="text-red-300 mt-1 text-sm sm:text-base">Manage all product auctions and bids</p>
        </div>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-4 mb-6">
        <div className="bg-black/40 border border-red-700/30 rounded-lg p-4">
          <p className="text-red-400 text-xs uppercase font-semibold">Total</p>
          <p className="text-2xl font-bold text-red-50 mt-2">{stats.total}</p>
        </div>
        
        <div className="bg-green-900/20 border border-green-700/50 rounded-lg p-4 relative overflow-hidden">
          <div className="absolute inset-0 animate-pulse bg-green-600/5" />
          <div className="relative">
            <p className="text-green-400 text-xs uppercase font-semibold flex items-center gap-1">
              <Zap size={14} className="animate-pulse" />
              Live
            </p>
            <p className="text-2xl font-bold text-green-300 mt-2">{stats.live}</p>
          </div>
        </div>
        
        <div className="bg-blue-900/20 border border-blue-700/50 rounded-lg p-4">
          <p className="text-blue-400 text-xs uppercase font-semibold">Scheduled</p>
          <p className="text-2xl font-bold text-blue-300 mt-2">{stats.scheduled}</p>
        </div>
        
        <div className="bg-gray-900/20 border border-gray-700/50 rounded-lg p-4">
          <p className="text-gray-400 text-xs uppercase font-semibold">Ended</p>
          <p className="text-2xl font-bold text-gray-300 mt-2">{stats.ended}</p>
        </div>
        
        <div className="bg-purple-900/20 border border-purple-700/50 rounded-lg p-4">
          <p className="text-purple-400 text-xs uppercase font-semibold">Total Bids</p>
          <p className="text-2xl font-bold text-purple-300 mt-2">{stats.totalBids}</p>
        </div>
      </div>

      {/* Search Bar & Filters */}
      <div className="flex flex-col sm:flex-row gap-4">
        <div className="flex-1 relative">
          <Search className="absolute left-4 top-3 w-5 h-5 text-red-400 pointer-events-none" />
          <input
            type="text"
            placeholder="Search by product or auction ID..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full pl-12 pr-4 py-3 bg-black/40 border border-red-700/30 rounded-lg text-red-50 placeholder-red-500 focus:outline-none focus:border-red-600 transition-colors"
          />
        </div>

        <select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
          className="px-4 py-3 bg-black/40 border border-red-700/30 rounded-lg text-red-50 focus:outline-none focus:border-red-600 transition-colors"
        >
          <option value="all">All Auctions</option>
          <option value="scheduled">Scheduled</option>
          <option value="live">Live</option>
          <option value="ended">Ended</option>
          <option value="cancelled">Cancelled</option>
        </select>
      </div>

      {/* Auctions Table */}
      <div className="bg-black/40 border border-red-700/30 rounded-xl overflow-hidden">
        {loading ? (
          <div className="p-12 text-center text-red-300">Loading auctions...</div>
        ) : filteredAuctions.length === 0 ? (
          <div className="p-12 text-center">
            <Gavel size={48} className="text-slate-600 mx-auto mb-4" />
            <p className="text-red-300 text-lg mb-4">No auctions found.</p>
            <p className="text-slate-400 mb-6 text-sm">
              Create your first auction by going to the Products page and clicking the ⚡ button on any product.
            </p>
            <a
              href="/admin/products"
              className="inline-block px-6 py-2 bg-red-600 hover:bg-red-700 text-white rounded-lg font-semibold transition-colors"
            >
              Go to Products
            </a>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead className="bg-red-600/10 border-b border-red-700/30">
                <tr>
                  <th className="px-6 py-4 text-left text-red-200 font-semibold">Product</th>
                  <th className="px-6 py-4 text-left text-red-200 font-semibold">Status</th>
                  <th className="px-6 py-4 text-left text-red-200 font-semibold">Start Price</th>
                  <th className="px-6 py-4 text-left text-red-200 font-semibold">Bids</th>
                  <th className="px-6 py-4 text-left text-red-200 font-semibold">End Date</th>
                  <th className="px-6 py-4 text-left text-red-200 font-semibold">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-red-700/30">
                {filteredAuctions.map((auction) => (
                  <tr key={auction._id} className={`hover:bg-red-600/5 transition-colors ${
                    auction.auction?.status === 'live' ? 'bg-green-900/10' : ''
                  }`}>
                    <td className="px-6 py-4">
                      <div>
                        <p className="text-red-50 font-medium">{auction.product?.title}</p>
                        <p className="text-xs text-red-400">{auction._id?.substring(0, 12)}...</p>
                      </div>
                    </td>
                    <td className="px-6 py-4">
                      <span className={`inline-flex items-center gap-1 px-3 py-1 rounded-full text-xs font-semibold ${getStatusColor(auction.auction?.status)}`}>
                        {getStatusIcon(auction.auction?.status)}
                        {auction.auction?.status}
                      </span>
                    </td>
                    <td className="px-6 py-4 text-red-50 font-semibold">
                      {formatPrice(auction.auction?.startPrice, auction.product?.currency)}
                    </td>
                    <td className="px-6 py-4 text-red-200">
                      {auction.auction?.bidsCount || 0} bids
                    </td>
                    <td className="px-6 py-4 text-red-200 text-sm">
                      {formatDate(auction.auction?.endTime)}
                    </td>
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-2">
                        {auction.auction?.status === 'live' && (
                          <button
                            onClick={() => handleEndAuction(auction._id)}
                            className="px-3 py-1 bg-orange-600/20 text-orange-400 border border-orange-500/30 rounded text-xs font-semibold hover:bg-orange-600/30 transition-colors"
                          >
                            End Now
                          </button>
                        )}
                        {auction.auction?.status === 'ended' && (
                          <button
                            onClick={() => handleReauction(auction)}
                            className="px-3 py-1 bg-blue-600/20 text-blue-300 border border-blue-500/30 rounded text-xs font-semibold hover:bg-blue-600/30 transition-colors"
                          >
                            Re-auction
                          </button>
                        )}
                        {auction.auction?.status !== 'ended' && (
                          <button
                            onClick={() => handleDisableAuction(auction._id)}
                            className="px-3 py-1 bg-red-600/20 text-red-400 border border-red-500/30 rounded text-xs font-semibold hover:bg-red-600/30 transition-colors"
                          >
                            Disable
                          </button>
                        )}
                        <button
                          onClick={() => handleDeleteAuction(auction._id)}
                          className="px-3 py-1 bg-red-800/20 text-red-500 border border-red-600/30 rounded text-xs font-semibold hover:bg-red-800/30 transition-colors flex items-center gap-1"
                          title="Delete auction permanently"
                        >
                          <Trash2 size={14} /> Delete
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
        {/* Auction Modal */}
        {showAuctionModal && selectedProductForAuction && (
          <AuctionModal
            product={selectedProductForAuction}
            onClose={() => { setShowAuctionModal(false); setSelectedProductForAuction(null); }}
            onSuccess={onAuctionSuccess}
          />
        )}
      <div className="flex items-center justify-between mt-4 px-1">
        <div className="text-sm text-red-300">Page {page} of {totalPages}</div>
        <div className="flex items-center gap-2">
          <button onClick={handlePrevPage} className="px-3 py-1 bg-black/30 border rounded text-red-200" disabled={page<=1}>Prev</button>
          <button onClick={handleNextPage} className="px-3 py-1 bg-black/30 border rounded text-red-200" disabled={page>=totalPages}>Next</button>
        </div>
      </div>
    </div>
  );
}
