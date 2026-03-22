'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/app/context/AuthContext';
import { orderAPI } from '@/lib/api';
import { LoadingSkeleton } from '@/components/LoadingSkeleton';
import { formatCurrency } from '@/lib/currency';
import { Package, Calendar, ChevronLeft, ChevronRight, ArrowUpDown, Filter, Clock, CheckCircle2, AlertCircle, Truck, Search, X } from 'lucide-react';

const statusConfig = {
  pending: { color: 'slate', icon: Clock, label: 'Pending', bgColor: 'bg-slate-500/10', textColor: 'text-slate-400', borderColor: 'border-slate-500/30' },
  awaiting_payment: { color: 'amber', icon: AlertCircle, label: 'Awaiting Payment', bgColor: 'bg-amber-500/10', textColor: 'text-amber-400', borderColor: 'border-amber-500/30' },
  payment_initiated: { color: 'blue', icon: Clock, label: 'Payment Initiated', bgColor: 'bg-blue-500/10', textColor: 'text-blue-400', borderColor: 'border-blue-500/30' },
  payment_processing: { color: 'blue', icon: Clock, label: 'Processing Payment', bgColor: 'bg-blue-500/10', textColor: 'text-blue-400', borderColor: 'border-blue-500/30' },
  payment_pending: { color: 'amber', icon: Clock, label: 'Payment Pending', bgColor: 'bg-amber-500/10', textColor: 'text-amber-400', borderColor: 'border-amber-500/30' },
  payment_failed: { color: 'red', icon: AlertCircle, label: 'Payment Failed', bgColor: 'bg-red-500/10', textColor: 'text-red-400', borderColor: 'border-red-500/30' },
  payment_confirmed: { color: 'green', icon: CheckCircle2, label: 'Payment Confirmed', bgColor: 'bg-green-500/10', textColor: 'text-green-400', borderColor: 'border-green-500/30' },
  processing: { color: 'blue', icon: Clock, label: 'Processing', bgColor: 'bg-blue-500/10', textColor: 'text-blue-400', borderColor: 'border-blue-500/30' },
  shipped: { color: 'purple', icon: Truck, label: 'Shipped', bgColor: 'bg-purple-500/10', textColor: 'text-purple-400', borderColor: 'border-purple-500/30' },
  delivered: { color: 'green', icon: CheckCircle2, label: 'Delivered', bgColor: 'bg-green-500/10', textColor: 'text-green-400', borderColor: 'border-green-500/30' },
  cancelled: { color: 'red', icon: AlertCircle, label: 'Cancelled', bgColor: 'bg-red-500/10', textColor: 'text-red-400', borderColor: 'border-red-500/30' },
  refunded: { color: 'orange', icon: AlertCircle, label: 'Refunded', bgColor: 'bg-orange-500/10', textColor: 'text-orange-400', borderColor: 'border-orange-500/30' },
};

const allStatuses = [
  'pending', 'awaiting_payment', 'payment_initiated', 'payment_processing',
  'payment_pending', 'payment_failed', 'payment_confirmed', 'processing',
  'shipped', 'delivered', 'cancelled', 'refunded'
];

const ITEMS_PER_PAGE = 10;

export default function OrdersPage() {
  const router = useRouter();
  const { isLoggedIn, loading: authLoading } = useAuth();
  const [orders, setOrders] = useState([]);
  const [totalOrders, setTotalOrders] = useState(0);
  const [loading, setLoading] = useState(true);
  const [pageLoading, setPageLoading] = useState(false);
  const [currentPage, setCurrentPage] = useState(1);
  const [sortBy, setSortBy] = useState('date-desc');
  const [filterStatus, setFilterStatus] = useState('all');
  const [searchQuery, setSearchQuery] = useState('');

  // Check authentication and redirect if needed
  useEffect(() => {
    if (!authLoading && !isLoggedIn) {
      router.push('/auth/login');
    }
  }, [isLoggedIn, authLoading, router]);

  useEffect(() => {
    if (!isLoggedIn || authLoading) return;

    const fetchOrders = async () => {
      setPageLoading(true);
      try {
        const params = {
          page: currentPage,
          limit: ITEMS_PER_PAGE,
        };
        if (filterStatus !== 'all') {
          params.status = filterStatus;
        }

        const response = await orderAPI.list(params);
        const data = response.data || response || [];
        
        if (response.pagination) {
          setOrders(data);
          setTotalOrders(response.pagination.total);
        } else {
          setOrders(data);
          setTotalOrders(data.length);
        }
      } catch (err) {
        console.error('Failed to fetch orders:', err);
        setOrders([]);
        setTotalOrders(0);
      } finally {
        setPageLoading(false);
        setLoading(false);
      }
    };
    fetchOrders();
  }, [currentPage, filterStatus, isLoggedIn, authLoading]);

  const sortedOrders = [...orders].sort((a, b) => {
    if (sortBy === 'date-desc') {
      return new Date(b.createdAt) - new Date(a.createdAt);
    } else if (sortBy === 'date-asc') {
      return new Date(a.createdAt) - new Date(b.createdAt);
    } else if (sortBy === 'amount-desc') {
      return (b.total || 0) - (a.total || 0);
    } else if (sortBy === 'amount-asc') {
      return (a.total || 0) - (b.total || 0);
    }
    return 0;
  });

  const filteredOrders = sortedOrders.filter(order =>
    !searchQuery || 
    order.orderId?.toLowerCase().includes(searchQuery.toLowerCase()) ||
    order._id?.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const totalPages = Math.ceil(totalOrders / ITEMS_PER_PAGE);

  const handlePreviousPage = () => {
    if (currentPage > 1) {
      setCurrentPage(currentPage - 1);
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };

  const handleNextPage = () => {
    if (currentPage < totalPages) {
      setCurrentPage(currentPage + 1);
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };

  const handleFilterChange = (status) => {
    setFilterStatus(status);
    setCurrentPage(1);
  };

  const stats = {
    total: totalOrders,
    active: sortedOrders.filter(o => 
      o.status !== 'delivered' && o.status !== 'cancelled' && o.status !== 'refunded'
    ).length,
    delivered: sortedOrders.filter(o => o.status === 'delivered').length,
    totalSpent: sortedOrders.reduce((sum, o) => sum + (o.total || 0), 0),
  };

  if (authLoading || loading) return <LoadingSkeleton count={5} variant="list" />;

  return (
    <div className="min-h-screen bg-amber-950">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Not Logged In (should redirect, but show backup UI) */}
        {!isLoggedIn ? (
          <div className="text-center py-20">
            <div className="inline-flex items-center justify-center w-16 h-16 bg-amber-900/20 rounded-2xl mb-6">
              <AlertCircle size={32} className="text-amber-600" />
            </div>
            <h2 className="text-2xl font-bold text-white mb-2">Sign In Required</h2>
            <p className="text-amber-400 mb-8 max-w-md mx-auto">
              You need to be logged in to view your orders
            </p>
            <Link href="/auth/login" className="inline-block px-8 py-3 bg-gradient-to-r from-blue-600 to-blue-500 hover:from-blue-500 hover:to-blue-400 text-white font-semibold rounded-lg transition-all shadow-lg shadow-blue-500/20">
              Sign In
            </Link>
          </div>
        ) : (
          <>
            {totalOrders === 0 && !pageLoading ? (
              <div className="text-center py-20">
                <div className="inline-flex items-center justify-center w-16 h-16 bg-amber-900/20 rounded-2xl mb-6">
                  <Package size={32} className="text-amber-600" />
                </div>
                <h2 className="text-2xl font-bold text-white mb-2">
                  {filterStatus !== 'all' ? 'No orders with this status' : 'No orders yet'}
                </h2>
                <p className="text-amber-400 mb-8 max-w-md mx-auto">
                  {filterStatus !== 'all' ? 'Try adjusting your filters' : 'Start shopping and your orders will appear here'}
                </p>
                <Link href="/products" className="inline-block px-8 py-3 bg-gradient-to-r from-blue-600 to-blue-500 hover:from-blue-500 hover:to-blue-400 text-white font-semibold rounded-lg transition-all shadow-lg shadow-blue-500/20">
                  Start Shopping
                </Link>
              </div>
            ) : (
              <>
                {/* Search & Controls */}
                <div className="mb-6 space-y-4">
                  {/* Search Bar */}
                  <div className="relative">
                    <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-amber-600" size={20} />
                    <input
                      type="text"
                      placeholder="Search by order ID..."
                      value={searchQuery}
                      onChange={(e) => setSearchQuery(e.target.value)}
                      className="w-full pl-10 pr-4 py-2.5 bg-amber-900/20 border border-amber-700/50 rounded-lg text-white placeholder-amber-600 focus:outline-none focus:border-amber-500/50 focus:ring-2 focus:ring-amber-500/20 transition-all"
                    />
                  </div>

                  {/* Filter & Sort Controls */}
                  <div className="flex flex-col sm:flex-row gap-3 items-stretch sm:items-center">
                    <div className="flex items-center gap-2 flex-1">
                      <Filter size={18} className="text-amber-600" />
                      <select
                        value={filterStatus}
                        onChange={(e) => handleFilterChange(e.target.value)}
                        className="flex-1 px-4 py-2.5 bg-amber-900/20 border border-amber-700/50 rounded-lg text-white text-sm focus:outline-none focus:border-amber-500/50 transition-colors"
                      >
                        <option value="all">All Statuses</option>
                        {allStatuses.map((status) => (
                          <option key={status} value={status}>
                            {status.toUpperCase().replace(/_/g, ' ')}
                          </option>
                        ))}
                      </select>
                    </div>

                    <div className="flex items-center gap-2 flex-1">
                      <ArrowUpDown size={18} className="text-amber-600" />
                      <select
                        value={sortBy}
                        onChange={(e) => setSortBy(e.target.value)}
                        className="flex-1 px-4 py-2.5 bg-amber-900/20 border border-amber-700/50 rounded-lg text-white text-sm focus:outline-none focus:border-amber-500/50 transition-colors"
                      >
                        <option value="date-desc">Newest First</option>
                        <option value="date-asc">Oldest First</option>
                        <option value="amount-desc">Highest Amount</option>
                        <option value="amount-asc">Lowest Amount</option>
                      </select>
                    </div>

                    {(filterStatus !== 'all' || searchQuery) && (
                      <button
                        onClick={() => {
                          handleFilterChange('all');
                          setSearchQuery('');
                        }}
                        className="px-4 py-2.5 bg-slate-800/50 border border-red-500/30 text-red-400 hover:bg-red-500/10 rounded-lg text-sm font-medium transition-all flex items-center gap-2 whitespace-nowrap"
                      >
                        <X size={16} />
                        Clear Filters
                      </button>
                    )}
                  </div>
                </div>

                {/* Orders Table */}
                <div className={`overflow-x-auto ${pageLoading ? 'opacity-60 pointer-events-none' : ''}`}>
                  <div className="inline-block min-w-full">
                    {/* Table Header */}
                    <div className="hidden lg:grid grid-cols-12 gap-4 px-6 py-4 bg-amber-900/20 border border-amber-700/50 rounded-t-lg sticky top-0">
                      <div className="col-span-3">
                        <p className="text-xs font-semibold text-slate-400 uppercase tracking-wider">Order ID</p>
                      </div>
                      <div className="col-span-2">
                        <p className="text-xs font-semibold text-slate-400 uppercase tracking-wider">Date</p>
                      </div>
                      <div className="col-span-2">
                        <p className="text-xs font-semibold text-slate-400 uppercase tracking-wider">Items</p>
                      </div>
                      <div className="col-span-2">
                        <p className="text-xs font-semibold text-slate-400 uppercase tracking-wider">Amount</p>
                      </div>
                      <div className="col-span-3">
                        <p className="text-xs font-semibold text-slate-400 uppercase tracking-wider">Status</p>
                      </div>
                    </div>

                    {/* Table Rows */}
                    {filteredOrders.length === 0 ? (
                      <div className="text-center py-12 bg-amber-900/20 border border-amber-700/50 rounded-lg w-full">
                        <Package size={40} className="mx-auto text-amber-700 mb-4" />
                        <p className="text-slate-400 font-medium">No orders found</p>
                      </div>
                    ) : (
                      <div className="space-y-2">
                        {filteredOrders.map((order) => {
                          const statusInfo = statusConfig[order.status] || statusConfig.pending;
                          const StatusIcon = statusInfo.icon;
                          
                          return (
                            <Link
                              key={order._id}
                              href={`/orders/${order._id}`}
                              className="hidden lg:grid grid-cols-12 gap-4 px-6 py-4 bg-amber-900/20 border border-amber-700/50 hover:border-amber-600 hover:bg-amber-900/30 transition-all rounded-lg group items-center"
                            >
                              {/* Order ID */}
                              <div className="col-span-3 min-w-0">
                                <p className="text-sm font-semibold text-white truncate group-hover:text-amber-400 transition-colors">
                                  {order.orderId || `${order._id.slice(0, 8)}...`}
                                </p>
                              </div>

                              {/* Date */}
                              <div className="col-span-2">
                                <p className="text-sm text-amber-100">
                                  {new Date(order.createdAt).toLocaleDateString('en-US', {
                                    month: 'short',
                                    day: 'numeric',
                                    year: 'numeric'
                                  })}
                                </p>
                              </div>

                              {/* Items */}
                              <div className="col-span-2">
                                <p className="text-sm text-amber-100">
                                  {order.items?.length || 0} items
                                </p>
                              </div>

                              {/* Amount */}
                              <div className="col-span-2">
                                <p className="text-sm font-bold bg-gradient-to-r from-amber-400 to-amber-300 bg-clip-text text-transparent">
                                  {formatCurrency(order.total || 0)}
                                </p>
                              </div>

                              {/* Status */}
                              <div className="col-span-3 flex items-center gap-2">
                                <div className={`p-1.5 rounded-md flex-shrink-0 ${statusInfo.bgColor}`}>
                                  <StatusIcon size={16} className={statusInfo.textColor} />
                                </div>
                                <span className={`inline-flex items-center text-xs font-semibold px-2.5 py-1 rounded-full border ${statusInfo.bgColor} ${statusInfo.textColor} ${statusInfo.borderColor} whitespace-nowrap`}>
                                  {statusInfo.label}
                                </span>
                              </div>
                            </Link>
                          );
                        })}
                      </div>
                    )}

                    {/* Mobile Card View */}
                    <div className="lg:hidden space-y-3 mt-4">
                      {filteredOrders.length === 0 ? (
                        <div className="text-center py-12 bg-amber-900/20 border border-amber-700/50 rounded-lg">
                          <Package size={40} className="mx-auto text-amber-700 mb-4" />
                          <p className="text-slate-400 font-medium">No orders found</p>
                        </div>
                      ) : (
                        filteredOrders.map((order) => {
                          const statusInfo = statusConfig[order.status] || statusConfig.pending;
                          const StatusIcon = statusInfo.icon;
                          
                          return (
                            <Link
                              key={order._id}
                              href={`/orders/${order._id}`}
                              className={`block p-4 bg-amber-900/20 border ${statusInfo.borderColor} rounded-lg hover:border-amber-600 hover:bg-amber-900/30 transition-all`}
                            >
                              <div className="flex items-start justify-between gap-3 mb-3">
                                <div className="flex-1 min-w-0">
                                  <p className="text-sm font-semibold text-white truncate mb-1">
                                    {order.orderId || `${order._id.slice(0, 8)}...`}
                                  </p>
                                  <div className="flex items-center gap-2">
                                    <div className={`p-1 rounded flex-shrink-0 ${statusInfo.bgColor}`}>
                                      <StatusIcon size={14} className={statusInfo.textColor} />
                                    </div>
                                    <span className={`inline-flex text-xs font-semibold px-2 py-0.5 rounded border ${statusInfo.bgColor} ${statusInfo.textColor} ${statusInfo.borderColor}`}>
                                      {statusInfo.label}
                                    </span>
                                  </div>
                                </div>
                                <div className="text-right flex-shrink-0">
                                  <p className="text-lg font-bold text-amber-400">
                                    {formatCurrency(order.total || 0)}
                                  </p>
                                </div>
                              </div>
                              <div className="flex items-center justify-between text-xs text-amber-600 border-t border-amber-700/50 pt-3">
                                <span>{new Date(order.createdAt).toLocaleDateString()}</span>
                                <span>{order.items?.length || 0} items</span>
                              </div>
                            </Link>
                          );
                        })
                      )}
                    </div>
                  </div>
                </div>

                {/* Pagination */}
                {totalPages > 1 && (
                  <div className="mt-8 flex flex-col sm:flex-row items-center justify-between gap-6 pt-6 border-t border-slate-700/50">
                    <div className="text-xs text-amber-600 font-medium">
                      Showing <span className="text-white">{Math.min((currentPage - 1) * ITEMS_PER_PAGE + 1, totalOrders)}</span> to <span className="text-white">{Math.min(currentPage * ITEMS_PER_PAGE, totalOrders)}</span> of <span className="text-white">{totalOrders}</span>
                    </div>
                    
                    <div className="flex items-center gap-2 flex-wrap justify-center">
                      <button
                        onClick={handlePreviousPage}
                        disabled={currentPage === 1 || pageLoading}
                        className="p-2 rounded-lg border border-amber-700/50 text-amber-600 hover:bg-amber-900/20 hover:border-amber-600 disabled:opacity-50 disabled:cursor-not-allowed transition-colors flex items-center gap-1.5 group"
                      >
                        <ChevronLeft size={16} className="group-hover:text-amber-400 transition-colors" />
                        <span className="hidden sm:inline text-xs font-medium">Prev</span>
                      </button>

                      <div className="flex items-center gap-1">
                        {Array.from({ length: Math.min(totalPages, 5) }, (_, i) => {
                          let page;
                          if (totalPages <= 5) {
                            page = i + 1;
                          } else if (currentPage <= 3) {
                            page = i + 1;
                          } else if (currentPage >= totalPages - 2) {
                            page = totalPages - 4 + i;
                          } else {
                            page = currentPage - 2 + i;
                          }
                          return (
                            <button
                              key={page}
                              onClick={() => {
                                setCurrentPage(page);
                                window.scrollTo({ top: 0, behavior: 'smooth' });
                              }}
                              disabled={pageLoading}
                              className={`w-8 h-8 rounded-lg text-xs font-semibold transition-all disabled:opacity-50 ${
                                currentPage === page
                                  ? 'bg-gradient-to-r from-amber-600 to-amber-500 text-white'
                                  : 'border border-amber-700/50 text-amber-600 hover:border-amber-600 hover:bg-amber-900/20'
                              }`}
                            >
                              {page}
                            </button>
                          );
                        })}
                      </div>

                      <button
                        onClick={handleNextPage}
                        disabled={currentPage === totalPages || pageLoading}
                        className="p-2 rounded-lg border border-amber-700/50 text-amber-600 hover:bg-amber-900/20 hover:border-amber-600 disabled:opacity-50 disabled:cursor-not-allowed transition-colors flex items-center gap-1.5 group"
                      >
                        <span className="hidden sm:inline text-xs font-medium">Next</span>
                        <ChevronRight size={16} className="group-hover:text-amber-400 transition-colors" />
                      </button>
                    </div>
                  </div>
                )}

                {pageLoading && (
                  <div className="mt-6 flex items-center justify-center">
                    <div className="relative">
                      <div className="h-8 w-8 rounded-full border-2 border-amber-700/50 border-t-amber-500 animate-spin"></div>
                    </div>
                  </div>
                )}
              </>
            )}
          </>
        )}
      </div>
    </div>
  );
}