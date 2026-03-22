// src/app/admin/orders/page.js
/**
 * ORDERS MANAGEMENT PAGE - IMPROVED VERSION
 * Simplified stats - only Total Orders, Pending, Confirmed, Shipped
 * Better UI with copy ID functionality
 */

'use client';

import { useAuth } from '@/app/context/AuthContext';
import { useAdmin } from '../context/AdminContext';
import { useAdminRoute } from '../hooks/useAdminRoute';
import { useState, useEffect, useCallback } from 'react';
import { useRouter } from 'next/navigation';
import {
  Package,
  Search,
  ChevronDown,
  Eye,
  Filter,
  Clock,
  CheckCircle,
  XCircle,
  RefreshCw,
  MapPin,
  Mail,
  Phone,
  Truck,
  CreditCard,
  Download,
  Printer,
  TrendingUp,
  AlertCircle,
  Copy,
  Check,
  FileText,
  Calendar,
  User,
} from 'lucide-react';

export default function OrdersPage() {
  // Protected route - redirects to login if not authenticated/admin
  useAdminRoute('admin');
  
  const { user } = useAuth();
  const { addNotification } = useAdmin();
  const [orders, setOrders] = useState([]);
  const [filteredOrders, setFilteredOrders] = useState([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [timeRange, setTimeRange] = useState('all'); // NEW: time range filter
  const [loading, setLoading] = useState(true);
  const [page, setPage] = useState(1);
  const [limit, setLimit] = useState(20);
  const [totalPages, setTotalPages] = useState(1);
  const [stats, setStats] = useState({
    total: 0,
    pending: 0,
    confirmed: 0,  // Renamed from payment_confirmed for clarity
    shipped: 0,
  });
  const [copiedId, setCopiedId] = useState(null);
  const [showExportOptions, setShowExportOptions] = useState(false);

  // Fetch orders from admin API
  const fetchOrders = useCallback(async (pageArg) => {
    try {
      setLoading(true);
      const p = pageArg || page;
      const params = new URLSearchParams({
        page: p,
        limit: limit,
      });

      if (statusFilter !== 'all') {
        params.append('status', statusFilter);
      }

      // NEW: Add time range parameter if not 'all'
      if (timeRange !== 'all') {
        params.append('timeRange', timeRange);
      }

      const response = await fetch(
        `/api/admin/orders?${params.toString()}`,
        {
          method: 'GET',
          credentials: 'include',
          headers: {
            'Content-Type': 'application/json'
          }
        }
      );

      let data;
      try {
        data = await response.json();
      } catch (jsonErr) {
        const text = await response.text().catch(() => '');
        throw new Error(`Failed to parse orders response: ${text || response.statusText}`);
      }

      if (!response.ok) {
        const msg = data?.message || data?.error || `Failed to fetch orders: ${response.status}`;
        throw new Error(msg);
      }
      const fetchedOrders = data.data || [];
      
      setOrders(fetchedOrders);
      setFilteredOrders(fetchedOrders);

      // Calculate simplified stats - only 4 stats as requested
      const stats = {
        total: data.pagination?.total || 0,
        pending: fetchedOrders.filter(o => o.status === 'pending').length,
        confirmed: fetchedOrders.filter(o => o.status === 'payment_confirmed').length,
        shipped: fetchedOrders.filter(o => o.status === 'shipped').length,
      };
      
      setStats(stats);

      if (data.pagination) {
        setPage(data.pagination.page || p);
        setLimit(data.pagination.limit || limit);
        setTotalPages(data.pagination.pages || 1);
      }
    } catch (error) {
      console.error('Fetch orders error:', error);
      addNotification({
        type: 'error',
        message: 'Failed to load orders',
      });
    } finally {
      setLoading(false);
    }
  }, [page, limit, statusFilter, timeRange, addNotification]);

  // Initial load and polling
  useEffect(() => {
    fetchOrders(1);
  }, [fetchOrders]);

  useEffect(() => {
    const interval = setInterval(() => fetchOrders(page), 20000); // Refresh every 20s
    return () => clearInterval(interval);
  }, [fetchOrders, page]);

  // Search and filter logic
  useEffect(() => {
    if (!searchTerm) {
      setFilteredOrders(orders);
    } else {
      const term = searchTerm.toLowerCase();
      setFilteredOrders(
        orders.filter((o) =>
          o.orderId?.toLowerCase().includes(term) ||
          o.user?.email?.toLowerCase().includes(term) ||
          (o.user?.fullName || o.user?.username || '').toLowerCase().includes(term)
        )
      );
    }
  }, [searchTerm, orders]);

  const handlePrevPage = () => {
    if (page > 1) {
      const np = page - 1;
      setPage(np);
      fetchOrders(np);
    }
  };

  const handleNextPage = () => {
    if (page < totalPages) {
      const np = page + 1;
      setPage(np);
      fetchOrders(np);
    }
  };

  const router = useRouter();

  const openOrderDetail = (order) => {
    const id = order._id || order.orderId;
    if (!id) return;
    // Navigate to the dedicated admin order detail page
    router.push(`/admin/orders/${id}`);
  };

  const copyOrderId = (orderId) => {
    navigator.clipboard.writeText(orderId);
    setCopiedId(orderId);
    addNotification({
      type: 'success',
      message: 'Order ID copied to clipboard',
    });
    
    // Reset copy icon after 2 seconds
    setTimeout(() => setCopiedId(null), 2000);
  };

  const getStatusColor = (status) => {
    switch (status) {
      case 'pending':
        return 'bg-yellow-600/20 border border-yellow-700/50 text-yellow-300';
      case 'payment_initiated':
      case 'payment_processing':
        return 'bg-blue-600/20 border border-blue-700/50 text-blue-300';
      case 'payment_confirmed':
        return 'bg-cyan-600/20 border border-cyan-700/50 text-cyan-300';
      case 'processing':
        return 'bg-purple-600/20 border border-purple-700/50 text-purple-300';
      case 'shipped':
        return 'bg-green-600/20 border border-green-700/50 text-green-300';
      case 'delivered':
        return 'bg-emerald-600/20 border border-emerald-700/50 text-emerald-300';
      case 'cancelled':
        return 'bg-red-600/20 border border-red-700/50 text-red-300';
      case 'refunded':
        return 'bg-gray-600/20 border border-gray-700/50 text-gray-300';
      default:
        return 'bg-slate-600/20 border border-slate-700/50 text-slate-300';
    }
  };

  const getStatusIcon = (status) => {
    switch (status) {
      case 'pending':
        return <Clock className="w-4 h-4" />;
      case 'payment_initiated':
      case 'payment_processing':
        return <CreditCard className="w-4 h-4" />;
      case 'payment_confirmed':
        return <CheckCircle className="w-4 h-4" />;
      case 'processing':
        return <RefreshCw className="w-4 h-4" />;
      case 'shipped':
        return <Truck className="w-4 h-4" />;
      case 'delivered':
        return <CheckCircle className="w-4 h-4" />;
      case 'cancelled':
        return <XCircle className="w-4 h-4" />;
      case 'refunded':
        return <RefreshCw className="w-4 h-4" />;
      default:
        return null;
    }
  };

  const formatPrice = (amount, currency = 'USD') => {
    const symbols = { USD: '$', EUR: '€', GBP: '£', NPR: 'Rs' };
    return `${symbols[currency] || '$'}${(amount || 0).toFixed(2)}`;
  };

  const formatDate = (date) => {
    if (!date) return 'N/A';
    return new Date(date).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
    });
  };

  const formatDateTime = (date) => {
    if (!date) return 'N/A';
    return new Date(date).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  // Convert a timeRange value into ISO startDate/endDate
  const getDateRangeFromTimeRange = (range) => {
    const now = new Date();
    let start = null;
    let end = now;

    switch ((range || '').toLowerCase()) {
      case 'today':
        start = new Date(now.getFullYear(), now.getMonth(), now.getDate());
        break;
      case 'week':
        start = new Date();
        start.setDate(now.getDate() - 7);
        break;
      case 'month':
        start = new Date();
        start.setMonth(now.getMonth() - 1);
        break;
      case 'year':
        start = new Date();
        start.setFullYear(now.getFullYear() - 1);
        break;
      default:
        start = null;
    }

    return {
      startDate: start ? start.toISOString() : null,
      endDate: end ? end.toISOString() : null,
    };
  };

  const handleExportCSV = async () => {
    try {
      setShowExportOptions(false);
      const params = new URLSearchParams();
      if (statusFilter !== 'all') params.append('status', statusFilter);
      // Add date range if set
      if (timeRange && timeRange !== 'all') {
        const { startDate, endDate } = getDateRangeFromTimeRange(timeRange);
        if (startDate) params.append('startDate', startDate);
        if (endDate) params.append('endDate', endDate);
      }
      
      const response = await fetch(
        `/api/admin/orders/export/csv?${params.toString()}`,
        {
          method: 'GET',
          credentials: 'include'
        }
      );

      if (!response.ok) throw new Error('Failed to export orders');

      const blob = await response.blob();
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `orders-export-${Date.now()}.csv`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      window.URL.revokeObjectURL(url);

      addNotification({
        type: 'success',
        message: 'Orders exported as CSV',
      });
    } catch (error) {
      console.error('Export error:', error);
      addNotification({
        type: 'error',
        message: 'Failed to export orders',
      });
    }
  };

  const handlePrintOrders = async () => {
    try {
      setShowExportOptions(false);
      const params = new URLSearchParams();
      if (statusFilter !== 'all') params.append('status', statusFilter);
      if (timeRange && timeRange !== 'all') {
        const { startDate, endDate } = getDateRangeFromTimeRange(timeRange);
        if (startDate) params.append('startDate', startDate);
        if (endDate) params.append('endDate', endDate);
      }

      const url = `/api/orders/admin/print?${params.toString()}`;
      window.open(url, '_blank');
    } catch (error) {
      console.error('Print error:', error);
      addNotification({
        type: 'error',
        message: 'Failed to open print view',
      });
    }
  };

  const handleExportPDF = async () => {
    try {
      setShowExportOptions(false);
      const params = new URLSearchParams();
      if (statusFilter !== 'all') params.append('status', statusFilter);
      if (timeRange && timeRange !== 'all') {
        const { startDate, endDate } = getDateRangeFromTimeRange(timeRange);
        if (startDate) params.append('startDate', startDate);
        if (endDate) params.append('endDate', endDate);
      }

      // Correct backend endpoint
      const response = await fetch(
        `/api/orders/admin/export/pdf?${params.toString()}`,
        {
          method: 'GET',
          credentials: 'include'
        }
      );

      if (!response.ok) throw new Error('Failed to export orders');

      const blob = await response.blob();
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `orders-export-${Date.now()}.pdf`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      window.URL.revokeObjectURL(url);

      addNotification({
        type: 'success',
        message: 'Orders exported to PDF successfully',
      });
    } catch (error) {
      console.error('PDF export error:', error);
      addNotification({
        type: 'error',
        message: 'Failed to export orders as PDF',
      });
    }
  };

  const handleRefresh = async () => {
    setLoading(true);
    await fetchOrders(page);
  };

  return (
    <div className="px-4 sm:px-6 py-6 space-y-6">
      {/* Header Section */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold text-red-50 flex items-center gap-2">
            <Package className="w-6 h-6 sm:w-8 sm:h-8" />
            Orders
          </h1>
          <p className="text-red-300 mt-1 text-sm">Manage and track all customer orders</p>
        </div>
        <div className="flex gap-2 flex-wrap">
          <button
            onClick={handleRefresh}
            disabled={loading}
            className="inline-flex items-center gap-2 px-3 sm:px-4 py-2 bg-blue-600/20 text-blue-300 border border-blue-500/30 rounded-lg text-sm font-semibold hover:bg-blue-600/30 transition-colors disabled:opacity-50"
          >
            <RefreshCw size={16} className={loading ? 'animate-spin' : ''} />
            Refresh
          </button>
          
          {/* Export Dropdown */}
          <div className="relative">
            <button
              onClick={() => setShowExportOptions(!showExportOptions)}
              className="inline-flex items-center gap-2 px-3 sm:px-4 py-2 bg-green-600/20 text-green-300 border border-green-500/30 rounded-lg text-sm font-semibold hover:bg-green-600/30 transition-colors"
            >
              <Download size={16} />
              Export
              <ChevronDown size={14} className="ml-1" />
            </button>
            
            {showExportOptions && (
              <div className="absolute right-0 top-full mt-1 bg-slate-900 border border-slate-700 rounded-lg shadow-lg z-10 min-w-[180px]">
                <button
                  onClick={handleExportCSV}
                  className="w-full px-4 py-2 text-sm text-left text-slate-200 hover:bg-slate-800 flex items-center gap-2"
                >
                  <FileText size={14} />
                  Export as CSV
                </button>
                <button
                  onClick={handlePrintOrders}
                  className="w-full px-4 py-2 text-sm text-left text-slate-200 hover:bg-slate-800 flex items-center gap-2"
                >
                  <Printer size={14} />
                  Print Orders
                </button>
                {/* Export as PDF removed per request */}
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Simplified Stats Grid - Only 4 stats as requested */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 sm:gap-4">
        {/* Total Orders */}
        <div className="bg-black/40 border border-red-700/30 rounded-lg p-4">
          <div className="flex items-center gap-3">
            <div className="p-2 bg-red-600/20 rounded-lg">
              <Package className="w-5 h-5 text-red-400" />
            </div>
            <div>
              <p className="text-red-300 text-xs uppercase font-semibold">Total Orders</p>
              <p className="text-xl sm:text-2xl font-bold text-red-50 mt-1">{stats.total}</p>
            </div>
          </div>
        </div>
        
        {/* Pending */}
        <div className="bg-yellow-900/20 border border-yellow-700/50 rounded-lg p-4">
          <div className="flex items-center gap-3">
            <div className="p-2 bg-yellow-600/20 rounded-lg">
              <Clock className="w-5 h-5 text-yellow-400" />
            </div>
            <div>
              <p className="text-yellow-400 text-xs uppercase font-semibold">Pending</p>
              <p className="text-xl sm:text-2xl font-bold text-yellow-300 mt-1">{stats.pending}</p>
            </div>
          </div>
        </div>
        
        {/* Confirmed */}
        <div className="bg-cyan-900/20 border border-cyan-700/50 rounded-lg p-4">
          <div className="flex items-center gap-3">
            <div className="p-2 bg-cyan-600/20 rounded-lg">
              <CheckCircle className="w-5 h-5 text-cyan-400" />
            </div>
            <div>
              <p className="text-cyan-400 text-xs uppercase font-semibold">Confirmed</p>
              <p className="text-xl sm:text-2xl font-bold text-cyan-300 mt-1">{stats.confirmed}</p>
            </div>
          </div>
        </div>
        
        {/* Shipped */}
        <div className="bg-green-900/20 border border-green-700/50 rounded-lg p-4">
          <div className="flex items-center gap-3">
            <div className="p-2 bg-green-600/20 rounded-lg">
              <Truck className="w-5 h-5 text-green-400" />
            </div>
            <div>
              <p className="text-green-400 text-xs uppercase font-semibold">Shipped</p>
              <p className="text-xl sm:text-2xl font-bold text-green-300 mt-1">{stats.shipped}</p>
            </div>
          </div>
        </div>
      </div>

      {/* Search Bar & Filters */}
      <div className="flex flex-col sm:flex-row gap-4">
        <div className="flex-1 relative">
          <Search className="absolute left-4 top-3 w-5 h-5 text-red-400 pointer-events-none" />
          <input
            type="text"
            placeholder="Search by order ID, email, or name..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full pl-12 pr-4 py-3 bg-black/40 border border-red-700/30 rounded-lg text-red-50 placeholder-red-500 focus:outline-none focus:border-red-600 transition-colors"
          />
        </div>

        <div className="flex gap-2">
          <select
            value={statusFilter}
            onChange={(e) => {
              setStatusFilter(e.target.value);
              setPage(1);
            }}
            className="px-4 py-3 bg-black/40 border border-red-700/30 rounded-lg text-red-50 focus:outline-none focus:border-red-600 transition-colors"
          >
            <option value="all">All Orders</option>
            <option value="pending">Pending</option>
            <option value="payment_initiated">Payment Initiated</option>
            <option value="payment_confirmed">Confirmed</option>
            <option value="processing">Processing</option>
            <option value="shipped">Shipped</option>
            <option value="delivered">Delivered</option>
            <option value="cancelled">Cancelled</option>
            <option value="refunded">Refunded</option>
          </select>

          {/* NEW: Time Range Filter */}
          <select
            value={timeRange}
            onChange={(e) => {
              setTimeRange(e.target.value);
              setPage(1);
            }}
            className="px-4 py-3 bg-black/40 border border-blue-700/30 rounded-lg text-blue-50 focus:outline-none focus:border-blue-600 transition-colors"
            title="Filter orders by date range"
          >
            <option value="all">All Time</option>
            <option value="today">Today</option>
            <option value="week">This Week</option>
            <option value="month">This Month</option>
            <option value="year">This Year</option>
          </select>
        </div>
      </div>

      {/* Orders Table */}
      <div className="bg-black/40 border border-red-700/30 rounded-xl overflow-hidden">
        {loading ? (
          <div className="p-12 text-center text-red-300 flex flex-col items-center gap-3">
            <RefreshCw className="w-8 h-8 animate-spin text-red-500" />
            <p>Loading orders...</p>
          </div>
        ) : filteredOrders.length === 0 ? (
          <div className="p-12 text-center">
            <Package size={48} className="text-slate-600 mx-auto mb-4" />
            <p className="text-red-300 text-lg mb-4">No orders found</p>
            <p className="text-slate-400 mb-6 text-sm">
              {searchTerm ? 'Try a different search term' : 'Orders will appear here when customers make purchases'}
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead className="bg-red-600/10 border-b border-red-700/30">
                <tr>
                  <th className="px-4 sm:px-6 py-4 text-left text-red-200 font-semibold text-xs">#</th>
                  <th className="px-4 sm:px-6 py-4 text-left text-red-200 font-semibold text-xs">ORDER ID</th>
                  <th className="px-4 sm:px-6 py-4 text-left text-red-200 font-semibold text-xs">CUSTOMER</th>
                  <th className="px-4 sm:px-6 py-4 text-left text-red-200 font-semibold text-xs">STATUS</th>
                  <th className="px-4 sm:px-6 py-4 text-left text-red-200 font-semibold text-xs">PAYMENT</th>
                  <th className="px-4 sm:px-6 py-4 text-left text-red-200 font-semibold text-xs">DATE</th>
                  <th className="px-4 sm:px-6 py-4 text-left text-red-200 font-semibold text-xs">ACTIONS</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-red-700/30">
                {filteredOrders.map((order, idx) => (
                  <tr key={order._id} className="hover:bg-red-600/5 transition-colors group">
                    <td className="px-4 sm:px-6 py-4 text-red-400 font-semibold text-sm">
                      {(page - 1) * limit + idx + 1}
                    </td>
                    <td className="px-4 sm:px-6 py-4">
                      <div className="flex items-center gap-2 group">
                        <p
                          onClick={() => copyOrderId(order.orderId)}
                          className="text-red-50 font-semibold font-mono text-xs cursor-pointer hover:text-red-300 transition-colors truncate max-w-[120px] sm:max-w-[160px]"
                          title={order.orderId}
                        >
                          {order.orderId}
                        </p>
                        <button
                          onClick={() => copyOrderId(order.orderId)}
                          className="opacity-0 group-hover:opacity-100 transition-opacity p-1 hover:bg-red-700/20 rounded"
                          title="Copy Order ID"
                        >
                          {copiedId === order.orderId ? (
                            <Check className="w-3 h-3 text-green-400" />
                          ) : (
                            <Copy className="w-3 h-3 text-red-400" />
                          )}
                        </button>
                      </div>
                    </td>
                    <td className="px-4 sm:px-6 py-4">
                      <div className="flex items-center gap-2">
                        <div className="p-1 bg-red-600/10 rounded">
                          <User className="w-3 h-3 text-red-400" />
                        </div>
                        <div>
                          <p className="text-red-50 font-medium text-sm truncate max-w-[120px]" title={order.customerName || 'Unknown'}>
                            {order.customerName || 'Unknown'}
                          </p>
                          <p className="text-xs text-red-400 truncate max-w-[120px]" title={order.customerEmail || ''}>
                            {order.customerEmail || 'N/A'}
                          </p>
                        </div>
                      </div>
                    </td>
                    <td className="px-4 sm:px-6 py-4">
                      <span className={`inline-flex items-center gap-1 px-2 sm:px-3 py-1 rounded-full text-xs font-semibold ${getStatusColor(order.status)}`}>
                        {getStatusIcon(order.status)}
                        <span className="hidden sm:inline">{order.status.replace('_', ' ')}</span>
                        <span className="sm:hidden">{order.status.split('_')[0]}</span>
                      </span>
                    </td>
                    <td className="px-4 sm:px-6 py-4">
                      <span className="inline-block px-2 py-1 bg-slate-700/50 text-slate-300 rounded text-xs font-semibold capitalize">
                        {order.paymentMethod?.split('_')[0] || 'N/A'}
                      </span>
                    </td>
                    <td className="px-4 sm:px-6 py-4">
                      <div className="flex items-center gap-1 text-xs text-red-300">
                        <Calendar className="w-3 h-3" />
                        {formatDate(order.createdAt)}
                      </div>
                    </td>
                    <td className="px-4 sm:px-6 py-4">
                      <div className="flex items-center gap-2">
                        <button
                          onClick={() => openOrderDetail(order)}
                          className="inline-flex items-center gap-2 px-3 py-1.5 bg-blue-600/20 text-blue-300 border border-blue-500/30 rounded text-xs font-semibold hover:bg-blue-600/30 transition-colors"
                          title="View details"
                        >
                          <Eye size={12} />
                          <span className="hidden sm:inline">View</span>
                        </button>
                        
                        {/* Print/PDF actions removed as requested */}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Pagination */}
      <div className="flex items-center justify-between mt-4 px-1">
        <div className="text-sm text-red-300 flex items-center gap-1">
          <span>Page</span>
          <span className="font-bold">{page}</span>
          <span>of</span>
          <span className="font-bold">{totalPages}</span>
        </div>
        <div className="flex items-center gap-2">
          <button 
            onClick={handlePrevPage} 
            className="px-3 py-1.5 bg-black/30 border border-red-700/30 rounded text-red-200 hover:bg-red-700/20 disabled:opacity-50 disabled:cursor-not-allowed text-sm" 
            disabled={page <= 1}
          >
            ← Previous
          </button>
          <button 
            onClick={handleNextPage} 
            className="px-3 py-1.5 bg-black/30 border border-red-700/30 rounded text-red-200 hover:bg-red-700/20 disabled:opacity-50 disabled:cursor-not-allowed text-sm" 
            disabled={page >= totalPages}
          >
            Next →
          </button>
        </div>
      </div>

      {/* Info Box */}
      <div className="bg-black/40 border border-blue-700/30 rounded-lg p-4">
        <div className="flex items-start gap-3">
          <div className="p-2 bg-blue-600/20 rounded-lg flex-shrink-0">
            <FileText className="w-5 h-5 text-blue-400" />
          </div>
          <div>
            <p className="text-blue-300 font-semibold mb-1">Order Management Tips</p>
            <p className="text-slate-300 text-sm">
              • Click on any Order ID to copy it to clipboard<br/>
              • Use View button to see complete order details<br/>
              • Export options are available for reporting<br/>
              • Status updates can be done from order detail page
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}