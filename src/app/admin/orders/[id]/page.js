'use client';

import React, { useEffect, useState, useRef } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { useAdmin } from '../../context/AdminContext';
import { useAdminRoute } from '../../hooks/useAdminRoute';
import { formatCurrency } from '@/lib/currency';
import {
  ArrowLeft,
  Package,
  AlertCircle,
  CheckCircle2,
  MapPin,
  Phone,
  Mail,
  Calendar,
  CreditCard,
  Truck,
  FileText,
  Edit2,
  Save,
  X,
  Copy,
  Check,
  Clock,
  Plus,
  Trash2,
  MessageSquare,
  Download,
  Send,
  Printer,
} from 'lucide-react';

const statusSteps = [
  { key: 'pending', label: 'Order Created', description: 'Order confirmed' },
  { key: 'payment_confirmed', label: 'Order Confirmed', description: 'Order confirmed' },
  { key: 'shipped', label: 'Shipped', description: 'On the way' },
  { key: 'delivered', label: 'Delivered', description: 'Order complete' },
];

const statusMap = {
  pending: 0,
  payment_initiated: 0,
  awaiting_payment: 0.5,
  payment_processing: 0.5,
  payment_pending: 0.5,
  payment_failed: -1,
  payment_confirmed: 1,
  processing: 1.5,
  shipped: 2,
  delivered: 3,
  cancelled: -1,
  refunded: -1,
};

export default function AdminOrderDetailPage({ params: paramsPromise }) {
  useAdminRoute('admin');
  
  const params = React.use(paramsPromise);
  const { id } = params;
  const router = useRouter();
  const { addNotification } = useAdmin();
  
  const [order, setOrder] = useState(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [copiedId, setCopiedId] = useState(false);
  const [editingNotes, setEditingNotes] = useState(false);
  const [newNote, setNewNote] = useState('');
  const [editingItems, setEditingItems] = useState(false);
  const [items, setItems] = useState([]);
  const [showMap, setShowMap] = useState(true);
  const mapRef = useRef(null);

  const fetchOrderDetails = React.useCallback(async () => {
    try {
      setLoading(true);
      const response = await fetch(`/api/admin/orders/${id}`, {
        credentials: 'include',
        headers: { 'Content-Type': 'application/json' }
      });

      if (!response.ok) throw new Error(`HTTP ${response.status}`);
      
      const data = await response.json();
      setOrder(data.data || data);
      setItems(data.data?.items || data.items || []);
    } catch (error) {
      console.error('Failed to fetch order:', error);
      addNotification({ type: 'error', message: 'Failed to load order details' });
    } finally {
      setLoading(false);
    }
  }, [id, addNotification]);

  useEffect(() => {
    if (id) {
      fetchOrderDetails();
    }
  }, [id, fetchOrderDetails]);

  const handleAddNote = async () => {
    if (!newNote.trim()) return;

    try {
      setSaving(true);
      const response = await fetch(`/api/admin/orders/${id}/add-note`, {
        method: 'POST',
        credentials: 'include',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ note: newNote })
      });

      if (!response.ok) throw new Error('Failed to add note');

      addNotification({ type: 'success', message: 'Note added successfully' });
      setNewNote('');
      setEditingNotes(false);
      await fetchOrderDetails();
    } catch (error) {
      addNotification({ type: 'error', message: error.message });
    } finally {
      setSaving(false);
    }
  };

  const handleUpdateStatus = async (newStatus) => {
    try {
      setSaving(true);
      const response = await fetch(`/api/admin/orders/${id}/status`, {
        method: 'PATCH',
        credentials: 'include',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status: newStatus })
      });

      if (!response.ok) throw new Error('Failed to update status');

      addNotification({ type: 'success', message: 'Status updated successfully' });
      await fetchOrderDetails();
    } catch (error) {
      addNotification({ type: 'error', message: error.message });
    } finally {
      setSaving(false);
    }
  };

  const handleUpdateItems = async () => {
    try {
      setSaving(true);
      // Update items on backend
      const response = await fetch(`/api/admin/orders/${id}`, {
        method: 'PATCH',
        credentials: 'include',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ items })
      });

      if (!response.ok) throw new Error('Failed to update items');

      addNotification({ type: 'success', message: 'Order items updated' });
      setEditingItems(false);
      await fetchOrderDetails();
    } catch (error) {
      addNotification({ type: 'error', message: error.message });
    } finally {
      setSaving(false);
    }
  };

  const handleSendInvoice = async () => {
    try {
      setSaving(true);
      const response = await fetch(`/api/admin/orders/${id}/send-invoice`, {
        method: 'POST',
        credentials: 'include',
        headers: { 'Content-Type': 'application/json' }
      });

      if (!response.ok) throw new Error('Failed to send invoice');

      addNotification({ type: 'success', message: 'Invoice sent to customer email' });
    } catch (error) {
      addNotification({ type: 'error', message: error.message });
    } finally {
      setSaving(false);
    }
  };

  const handlePrintInvoice = async () => {
    try {
      // Fetch invoice HTML from backend
      const response = await fetch(`/api/admin/orders/${id}/invoice-html`, {
        credentials: 'include'
      });

      if (!response.ok) throw new Error('Failed to fetch invoice');

      // Backend returns HTML directly as text, not JSON
      const invoiceHTML = await response.text();

      // Open in new window and print
      const printWindow = window.open('', '_blank');
      printWindow.document.write(invoiceHTML);
      printWindow.document.close();
      printWindow.print();
    } catch (error) {
      addNotification({ type: 'error', message: 'Failed to load invoice for printing' });
    }
  };

  const generateInvoiceHTML = () => {
    const shippingAddress = order.shippingAddress || {};
    const billingAddress = order.billingAddress || shippingAddress;
    
    return `
      <html>
        <head>
          <title>Invoice - ${order.orderId}</title>
          <style>
            body { font-family: Arial, sans-serif; margin: 20px; color: #333; }
            .header { text-align: center; margin-bottom: 30px; border-bottom: 2px solid #333; padding-bottom: 20px; }
            .invoice-title { font-size: 24px; font-weight: bold; margin-bottom: 10px; }
            .order-info { display: flex; justify-content: space-between; margin: 20px 0; }
            .info-block { flex: 1; }
            .info-block h3 { margin-top: 0; color: #666; }
            table { width: 100%; border-collapse: collapse; margin: 20px 0; }
            th { background-color: #f0f0f0; padding: 10px; text-align: left; border: 1px solid #ddd; }
            td { padding: 10px; border: 1px solid #ddd; }
            .summary { margin-top: 20px; text-align: right; }
            .summary-row { display: flex; justify-content: space-between; margin: 5px 0; max-width: 300px; margin-left: auto; }
            .total { font-weight: bold; font-size: 16px; border-top: 2px solid #333; padding-top: 10px; margin-top: 10px; }
            .footer { text-align: center; margin-top: 30px; color: #666; font-size: 12px; }
          </style>
        </head>
        <body>
          <div class="header">
            <div class="invoice-title">INVOICE</div>
            <div>Order ID: <strong>${order.orderId}</strong></div>
          </div>
          
          <div class="order-info">
            <div class="info-block">
              <h3>Bill To</h3>
              <p><strong>${billingAddress.fullName}</strong></p>
              <p>${billingAddress.address}</p>
              <p>${billingAddress.city}, ${billingAddress.state} ${billingAddress.zipCode}</p>
              <p>${billingAddress.country}</p>
              <p>Email: ${order.user?.email}</p>
              <p>Phone: ${billingAddress.phone}</p>
            </div>
            
            <div class="info-block">
              <h3>Ship To</h3>
              <p><strong>${shippingAddress.fullName}</strong></p>
              <p>${shippingAddress.address}</p>
              <p>${shippingAddress.city}, ${shippingAddress.state} ${shippingAddress.zipCode}</p>
              <p>${shippingAddress.country}</p>
              <p>Phone: ${shippingAddress.phone}</p>
            </div>
            
            <div class="info-block">
              <h3>Order Details</h3>
              <p>Date: ${new Date(order.createdAt).toLocaleDateString()}</p>
              <p>Status: <strong>${order.status.replace(/_/g, ' ').toUpperCase()}</strong></p>
              <p>Payment: ${order.paymentMethod?.replace(/_/g, ' ').toUpperCase()}</p>
            </div>
          </div>
          
          <table>
            <thead>
              <tr>
                <th>Product</th>
                <th>Quantity</th>
                <th>Unit Price</th>
                <th>Subtotal</th>
              </tr>
            </thead>
            <tbody>
              ${order.items?.map(item => `
                <tr>
                  <td>${item.productTitle || item.title}</td>
                  <td>${item.quantity}</td>
                  <td>${formatCurrency(item.price)}</td>
                  <td>${formatCurrency(item.price * item.quantity)}</td>
                </tr>
              `).join('')}
            </tbody>
          </table>
          
          <div class="summary">
            <div class="summary-row">
              <span>Subtotal:</span>
              <span>${formatCurrency(order.subtotal)}</span>
            </div>
            ${order.taxAmount > 0 ? `<div class="summary-row"><span>Tax:</span><span>${formatCurrency(order.taxAmount)}</span></div>` : ''}
            ${order.shippingCost > 0 ? `<div class="summary-row"><span>Shipping:</span><span>${formatCurrency(order.shippingCost)}</span></div>` : ''}
            ${order.discountAmount > 0 ? `<div class="summary-row"><span>Discount:</span><span>-${formatCurrency(order.discountAmount)}</span></div>` : ''}
            <div class="summary-row total">
              <span>Total:</span>
              <span>${formatCurrency(order.total)}</span>
            </div>
          </div>
          
          <div class="footer">
            <p>This is an electronically generated invoice. Thank you for your business!</p>
            <p>Generated on ${new Date().toLocaleString()}</p>
          </div>
        </body>
      </html>
    `;
  };

  const renderMap = () => {
    if (!order.shippingAddress?.location || !showMap) return null;
    
    // Location is GeoJSON Point: { type: 'Point', coordinates: [lng, lat] }
    const coordinates = order.shippingAddress.location?.coordinates;
    if (!coordinates || !Array.isArray(coordinates) || coordinates.length !== 2) {
      return null;
    }
    
    const [longitude, latitude] = coordinates;
    
    // Calculate map position based on coordinates
    // For a simple projection, treat coordinates as if they map to SVG space
    // Assuming world bounds roughly: lng: -180 to 180, lat: -90 to 90
    const mapWidth = 600;
    const mapHeight = 400;
    
    // Convert coordinates to SVG space (simple mercator-like projection)
    const x = ((longitude + 180) / 360) * mapWidth;
    const y = ((90 - latitude) / 180) * mapHeight;
    
    return (
      <div className="w-full rounded-lg border border-red-700/30 flex flex-col">
        {/* Map Container */}
        <div className="w-full h-96 bg-gradient-to-b from-slate-900 to-slate-800 rounded-t-lg border-b border-red-700/30 relative overflow-hidden">
          {/* SVG Map Background */}
          <svg 
            ref={mapRef}
            className="w-full h-full bg-slate-800" 
            viewBox={`0 0 ${mapWidth} ${mapHeight}`}
            preserveAspectRatio="xMidYMid slice"
          >
            {/* World Map Grid */}
            <defs>
              <pattern id="grid" width="60" height="40" patternUnits="userSpaceOnUse">
                <path d={`M ${60} 0 L 0 0 0 ${40}`} fill="none" stroke="#2d3748" strokeWidth="0.5"/>
              </pattern>
            </defs>
            
            <rect width={mapWidth} height={mapHeight} fill="url(#grid)" />
            
            {/* Longitude/Latitude Lines (Grid) */}
            {Array.from({ length: 13 }, (_, i) => {
              const lng = -180 + i * 30;
              const xPos = ((lng + 180) / 360) * mapWidth;
              return <line key={`lng-${i}`} x1={xPos} y1="0" x2={xPos} y2={mapHeight} stroke="#1a365d" strokeWidth="0.5" />;
            })}
            {Array.from({ length: 10 }, (_, i) => {
              const lat = 90 - i * 20;
              const yPos = ((90 - lat) / 180) * mapHeight;
              return <line key={`lat-${i}`} x1="0" y1={yPos} x2={mapWidth} y2={yPos} stroke="#1a365d" strokeWidth="0.5" />;
            })}
            
            {/* Marker Pin - Mark delivery location */}
            <g transform={`translate(${x}, ${y})`}>
              {/* Outer glow */}
              <circle cx="0" cy="0" r="12" fill="#ef4444" opacity="0.3" />
              {/* Main pin circle */}
              <circle cx="0" cy="0" r="8" fill="#dc2626" stroke="#fff" strokeWidth="2" />
              {/* Center dot */}
              <circle cx="0" cy="0" r="3" fill="#fff" />
            </g>
          </svg>
          
          {/* Coordinate Display Overlay */}
          <div className="absolute bottom-4 left-4 bg-black/70 px-4 py-3 rounded-lg border border-red-700/50 backdrop-blur-sm">
            <p className="text-red-300 text-sm font-semibold mb-1">Delivery Location</p>
            <p className="text-red-100 font-mono text-xs">{latitude.toFixed(4)}, {longitude.toFixed(4)}</p>
          </div>
        </div>
        
        {/* Map Info Footer */}
        <div className="bg-black/40 border-t border-red-700/30 px-6 py-4 rounded-b-lg">
          <div className="flex items-center justify-between flex-wrap gap-3">
            <div className="flex items-center gap-3">
              <MapPin size={16} className="text-red-400" />
              <div>
                <p className="text-red-300 text-xs">Coordinates</p>
                <p className="text-red-100 font-mono text-sm">{latitude.toFixed(6)}, {longitude.toFixed(6)}</p>
              </div>
            </div>
            
            <div className="flex gap-2">
              <button
                onClick={() => {
                  navigator.clipboard.writeText(`${latitude},${longitude}`);
                  addNotification({ type: 'success', message: 'Coordinates copied!' });
                }}
                className="inline-flex items-center gap-2 px-3 py-1.5 bg-blue-600/20 text-blue-300 border border-blue-500/30 rounded text-sm hover:bg-blue-600/30 transition-colors"
              >
                <Copy size={14} />
                Copy
              </button>
              <a
                href={`https://maps.google.com/?q=${latitude},${longitude}`}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 px-3 py-1.5 bg-green-600/20 text-green-300 border border-green-500/30 rounded text-sm hover:bg-green-600/30 transition-colors"
              >
                <MapPin size={14} />
                Google Maps
              </a>
            </div>
          </div>
        </div>
      </div>
    );
  };

  const copyToClipboard = (text) => {
    navigator.clipboard.writeText(text);
    setCopiedId(true);
    setTimeout(() => setCopiedId(false), 2000);
  };

  if (loading) {
    return (
      <div className="px-4 sm:px-6 py-6">
        <div className="animate-pulse space-y-4">
          <div className="h-8 w-32 bg-slate-700 rounded"></div>
          <div className="h-96 bg-slate-700 rounded"></div>
        </div>
      </div>
    );
  }

  if (!order) {
    return (
      <div className="px-4 sm:px-6 py-6">
        <Link href="/admin/orders" className="inline-flex items-center gap-2 text-red-400 hover:text-red-300 mb-4">
          <ArrowLeft size={18} />
          Back to Orders
        </Link>
        <div className="bg-red-600/20 border border-red-700/50 rounded-lg p-6 text-center">
          <AlertCircle className="w-12 h-12 text-red-400 mx-auto mb-4" />
          <p className="text-red-300 text-lg">Order not found</p>
        </div>
      </div>
    );
  }

  const totalAmount = (order.subtotal || 0) + (order.shippingCost || 0) + (order.taxAmount || 0) - (order.discountAmount || 0);
  const shippingAddress = order.shippingAddress || {};
  const billingAddress = order.billingAddress || shippingAddress;
  const currentProgress = statusMap[order?.status] ?? -1;

  return (
    <div className="px-4 sm:px-6 py-6 space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between gap-4">
        <Link href="/admin/orders" className="inline-flex items-center gap-2 text-red-400 hover:text-red-300">
          <ArrowLeft size={18} />
          Back to Orders
        </Link>
        <div className="flex items-center gap-2">
          <button
            onClick={handleSendInvoice}
            disabled={saving}
            className="inline-flex items-center gap-2 px-3 py-2 bg-purple-600/20 text-purple-300 border border-purple-500/30 rounded font-semibold hover:bg-purple-600/30 disabled:opacity-50"
          >
            <Send size={16} />
            Send Invoice
          </button>
          <button
            onClick={handlePrintInvoice}
            className="inline-flex items-center gap-2 px-3 py-2 bg-blue-600/20 text-blue-300 border border-blue-500/30 rounded font-semibold hover:bg-blue-600/30"
          >
            <Printer size={16} />
            Print Invoice
          </button>
        </div>
      </div>

      {/* Order Header Card */}
      <div className="bg-black/40 border border-red-700/30 rounded-lg p-6">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {/* Order ID & Status */}
          <div>
            <p className="text-red-300 text-sm mb-2">Order ID</p>
            <div className="flex items-center gap-2">
              <p className="text-xl font-mono font-bold text-red-50">{order.orderId}</p>
              <button
                onClick={() => copyToClipboard(order.orderId)}
                className="p-1 hover:bg-red-700/20 rounded transition-colors"
              >
                {copiedId ? <Check size={16} className="text-green-400" /> : <Copy size={16} className="text-red-400" />}
              </button>
            </div>
          </div>

          {/* Total Amount */}
          <div>
            <p className="text-red-300 text-sm mb-2">Total Amount</p>
            <p className="text-2xl font-bold text-red-50">{formatCurrency(order.total || totalAmount, order.currency || 'NPR')}</p>
          </div>

          {/* Date */}
          <div>
            <p className="text-red-300 text-sm mb-2">Order Date</p>
            <div className="flex items-center gap-2 text-red-50">
              <Calendar size={16} className="text-red-400" />
              <p>{new Date(order.createdAt).toLocaleDateString()}</p>
            </div>
          </div>
        </div>
      </div>

      {/* Progress Tracker */}
      <div className="mb-8 bg-black/40 border border-red-700/30 rounded-xl p-8">
        <h2 className="text-lg font-semibold text-red-300 mb-6">Delivery Progress</h2>
        <div className="relative">
          {/* Progress Line */}
          <div className="absolute top-8 left-0 right-0 h-1 bg-red-900/30 rounded-full">
            <div 
              className="h-full bg-linear-to-r from-red-500 to-green-500 rounded-full transition-all duration-500"
              style={{ width: `${Math.max(0, (currentProgress / 3) * 100)}%` }}
            ></div>
          </div>

          {/* Steps */}
          <div className="relative grid grid-cols-4 gap-4">
            {statusSteps.map((step, idx) => {
              const isCompleted = currentProgress > idx;
              const isCurrent = Math.floor(currentProgress) === idx || (currentProgress > idx && currentProgress < idx + 1);
              
              return (
                <div key={step.key} className="flex flex-col items-center">
                  {/* Circle */}
                  <div 
                    className={`w-16 h-16 rounded-full flex items-center justify-center font-bold shrink-0 border-4 transition-all mb-3 ${
                      isCompleted
                        ? 'bg-linear-to-br from-green-400 to-green-500 border-green-400 text-white shadow-lg shadow-green-500/30'
                        : isCurrent
                        ? 'bg-linear-to-br from-red-400 to-red-500 border-red-400 text-white shadow-lg shadow-red-500/30'
                        : 'bg-red-900/20 border-red-700/50 text-red-600'
                    }`}
                  >
                    {isCompleted ? <CheckCircle2 size={28} /> : idx + 1}
                  </div>
                  {/* Label */}
                  <p className={`font-semibold text-sm text-center ${
                    isCompleted || isCurrent ? 'text-red-50' : 'text-red-600'
                  }`}>
                    {step.label}
                  </p>
                  <p className={`text-xs text-center ${
                    isCompleted || isCurrent ? 'text-red-300' : 'text-red-700'
                  }`}>
                    {step.description}
                  </p>
                </div>
              );
            })}
          </div>
        </div>

        {/* Status Messages */}
        {order.status === 'cancelled' && (
          <div className="mt-6 p-4 bg-red-900/20 border border-red-700/50 rounded-lg flex gap-3">
            <AlertCircle size={18} className="text-red-400 shrink-0 mt-0.5" />
            <div>
              <p className="font-semibold text-red-300">Order Cancelled</p>
              <p className="text-sm text-red-200 mt-1">This order has been cancelled and will not be processed.</p>
            </div>
          </div>
        )}
        {order.status === 'refunded' && (
          <div className="mt-6 p-4 bg-amber-900/20 border border-amber-700/50 rounded-lg flex gap-3">
            <AlertCircle size={18} className="text-amber-400 shrink-0 mt-0.5" />
            <div>
              <p className="font-semibold text-amber-300">Order Refunded</p>
              <p className="text-sm text-amber-200 mt-1">This order has been refunded to the customer.</p>
            </div>
          </div>
        )}
      </div>

      {/* Map Display - Prominent */}
      {order.shippingAddress?.location && (
        <div className="bg-black/40 border border-red-700/30 rounded-lg p-6">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-lg font-bold text-red-50 flex items-center gap-2">
              <MapPin size={20} className="text-red-400" />
              Delivery Location Map
            </h2>
            <button
              onClick={() => setShowMap(!showMap)}
              className="px-3 py-1.5 bg-red-600/20 text-red-300 border border-red-500/30 rounded text-sm font-semibold hover:bg-red-600/30"
            >
              {showMap ? 'Hide Map' : 'Show Map'}
            </button>
          </div>
          {renderMap()}
        </div>
      )}

      {/* Main Grid - Customer & Shipping Info */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Customer Information */}
        <div className="bg-black/40 border border-red-700/30 rounded-lg p-6">
          <h2 className="text-lg font-bold text-red-50 mb-4 flex items-center gap-2">
            <Mail size={20} className="text-red-400" />
            Customer Information
          </h2>
          
          <div className="space-y-3 text-sm">
            <div>
              <p className="text-red-300 text-xs uppercase tracking-wider">Name</p>
              <p className="text-red-50 font-semibold">{order.shippingAddress?.fullName || 'N/A'}</p>
            </div>
            <div>
              <p className="text-red-300 text-xs uppercase tracking-wider">Email</p>
              <p className="text-red-50">{order.user?.email || 'N/A'}</p>
            </div>
            <div>
              <p className="text-red-300 text-xs uppercase tracking-wider">Phone</p>
              <div className="flex items-center gap-2">
                <Phone size={14} className="text-red-400" />
                <p className="text-red-50">{order.shippingAddress?.phone || 'N/A'}</p>
              </div>
            </div>
          </div>
        </div>

        {/* Order Status Update */}
        <div className="bg-black/40 border border-red-700/30 rounded-lg p-6">
          <h2 className="text-lg font-bold text-red-50 mb-4 flex items-center gap-2">
            <FileText size={20} className="text-red-400" />
            Update Status
          </h2>

          <div className="space-y-3">
            <div>
              <p className="text-red-300 text-sm mb-2">Current Status</p>
              <select
                value={order.status}
                onChange={(e) => handleUpdateStatus(e.target.value)}
                disabled={saving}
                className="w-full px-3 py-2 bg-black/40 border border-red-700/30 rounded text-red-50 text-sm capitalize disabled:opacity-50"
              >
                <option value="pending">Pending</option>
                <option value="payment_confirmed">Order Confirmed</option>
                <option value="processing">Processing</option>
                <option value="shipped">Shipped</option>
                <option value="delivered">Delivered</option>
                <option value="cancelled">Cancelled</option>
                <option value="refunded">Refunded</option>
              </select>
            </div>
            <p className="text-xs text-red-300 mt-2">Select new status and it will update immediately</p>
          </div>
        </div>
      </div>

      {/* Shipping & Billing Address */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Shipping Address */}
        <div className="bg-black/40 border border-red-700/30 rounded-lg p-6">
          <h2 className="text-lg font-bold text-red-50 mb-4 flex items-center gap-2">
            <Truck size={20} className="text-red-400" />
            Shipping Address
          </h2>

          <div className="space-y-3 text-sm">
            <p className="text-red-50 font-semibold">{shippingAddress.fullName}</p>
            <p className="text-red-50">{shippingAddress.address}</p>
            <p className="text-red-50">{shippingAddress.city}, {shippingAddress.state} {shippingAddress.zipCode}</p>
            <p className="text-red-50">{shippingAddress.country}</p>
            <p className="text-red-100 flex items-center gap-2">
              <Phone size={14} className="text-red-400" />
              {shippingAddress.phone}
            </p>

            {/* Verification Status */}
            {shippingAddress.verifiedAddress?.status && (
              <div className={`mt-3 p-2 rounded text-xs font-semibold ${
                shippingAddress.verifiedAddress.status === 'verified' 
                  ? 'bg-green-600/20 text-green-300' 
                  : 'bg-yellow-600/20 text-yellow-300'
              }`}>
                ✓ Address Verified: {shippingAddress.verifiedAddress.status}
              </div>
            )}
          </div>
        </div>

        {/* Billing Address */}
        <div className="bg-black/40 border border-red-700/30 rounded-lg p-6">
          <h2 className="text-lg font-bold text-red-50 mb-4 flex items-center gap-2">
            <Mail size={20} className="text-red-400" />
            Billing Address
          </h2>

          <div className="space-y-3 text-sm">
            <p className="text-red-50 font-semibold">{billingAddress.fullName || shippingAddress.fullName}</p>
            <p className="text-red-50">{billingAddress.address || shippingAddress.address}</p>
            <p className="text-red-50">{billingAddress.city || shippingAddress.city}, {billingAddress.state || shippingAddress.state} {billingAddress.zipCode || shippingAddress.zipCode}</p>
            <p className="text-red-50">{billingAddress.country || shippingAddress.country}</p>
            <p className="text-red-300 text-xs mt-3">
              {billingAddress === shippingAddress ? 'Same as shipping address' : 'Different from shipping address'}
            </p>
          </div>
        </div>
      </div>
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Payment Information */}
        <div className="bg-black/40 border border-red-700/30 rounded-lg p-6">
          <h2 className="text-lg font-bold text-red-50 mb-4 flex items-center gap-2">
            <CreditCard size={20} className="text-red-400" />
            Payment Information
          </h2>

          <div className="space-y-3 text-sm">
            <div>
              <p className="text-red-300 text-xs uppercase tracking-wider">Payment Method</p>
              <p className="text-red-50 font-semibold capitalize">{order.paymentMethod?.replace(/_/g, ' ') || 'N/A'}</p>
            </div>
            {order.paymentDetails && (
              <>
                {order.paymentDetails.transactionId && (
                  <div>
                    <p className="text-red-300 text-xs uppercase tracking-wider">Transaction ID</p>
                    <p className="text-red-50 font-mono">{order.paymentDetails.transactionId}</p>
                  </div>
                )}
                {order.paymentDetails.bankName && (
                  <div>
                    <p className="text-red-300 text-xs uppercase tracking-wider">Bank</p>
                    <p className="text-red-50">{order.paymentDetails.bankName}</p>
                  </div>
                )}
              </>
            )}
          </div>
        </div>

        {/* Order Summary */}
        <div className="bg-black/40 border border-red-700/30 rounded-lg p-6">
          <h2 className="text-lg font-bold text-red-50 mb-4 flex items-center gap-2">
            <Package size={20} className="text-red-400" />
            Order Summary
          </h2>

          <div className="space-y-2 text-sm">
            <div className="flex justify-between text-red-100">
              <span>Subtotal</span>
              <span>{formatCurrency(order.subtotal || 0, order.currency || 'NPR')}</span>
            </div>
            {order.shippingCost > 0 && (
              <div className="flex justify-between text-red-100">
                <span>Shipping Cost</span>
                <span>{formatCurrency(order.shippingCost, order.currency || 'NPR')}</span>
              </div>
            )}
            {order.taxAmount > 0 && (
              <div className="flex justify-between text-red-100">
                <span>Tax</span>
                <span>{formatCurrency(order.taxAmount, order.currency || 'NPR')}</span>
              </div>
            )}
            {order.discountAmount > 0 && (
              <div className="flex justify-between text-green-400">
                <span>Discount</span>
                <span>-{formatCurrency(order.discountAmount, order.currency || 'NPR')}</span>
              </div>
            )}
            <div className="border-t border-red-700/50 pt-2 flex justify-between font-bold text-red-50">
              <span>Total</span>
              <span className="text-lg">{formatCurrency(order.total || totalAmount, order.currency || 'NPR')}</span>
            </div>
          </div>
        </div>
      </div>

      {/* Order Items */}
      <div className="bg-black/40 border border-red-700/30 rounded-lg p-6">
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-lg font-bold text-red-50 flex items-center gap-2">
            <Package size={20} className="text-red-400" />
            Order Items ({order.items?.length || 0})
          </h2>
          {!editingItems && order.status !== 'shipped' && order.status !== 'delivered' && (
            <button
              onClick={() => setEditingItems(true)}
              className="inline-flex items-center gap-2 px-3 py-1.5 bg-blue-600/20 text-blue-300 border border-blue-500/30 rounded text-sm font-semibold hover:bg-blue-600/30"
            >
              <Edit2 size={14} />
              Edit
            </button>
          )}
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead className="bg-red-600/10 border-b border-red-700/30">
              <tr>
                <th className="px-4 py-3 text-left text-red-200 font-semibold">Product</th>
                <th className="px-4 py-3 text-center text-red-200 font-semibold">Qty</th>
                <th className="px-4 py-3 text-right text-red-200 font-semibold">Price</th>
                <th className="px-4 py-3 text-right text-red-200 font-semibold">Tax</th>
                <th className="px-4 py-3 text-right text-red-200 font-semibold">Discount</th>
                <th className="px-4 py-3 text-right text-red-200 font-semibold">Subtotal</th>
                {editingItems && <th className="px-4 py-3 text-center text-red-200 font-semibold">Action</th>}
              </tr>
            </thead>
            <tbody className="divide-y divide-red-700/30">
              {items.map((item, idx) => {
                // Calculate per-item costs
                const itemSubtotal = (item.price || 0) * (item.quantity || 1);
                const itemTax = item.taxAmount ? (item.taxAmount / (order.items?.length || 1)) : 0;
                const itemDiscount = item.discountAmount ? (item.discountAmount / (order.items?.length || 1)) : 0;
                const itemShipping = item.shippingCost ? (item.shippingCost / (order.items?.length || 1)) : 0;

                return (
                  <tr key={idx} className="hover:bg-red-600/5">
                    <td className="px-4 py-3">
                      <div>
                        <p className="text-red-50 font-semibold">{item.productTitle || item.title || 'Unknown'}</p>
                        <p className="text-xs text-red-400">{item.productId || 'N/A'}</p>
                      </div>
                    </td>
                    <td className="px-4 py-3 text-center">
                      {editingItems ? (
                        <input
                          type="number"
                          min="1"
                          value={item.quantity}
                          onChange={(e) => {
                            const newItems = [...items];
                            newItems[idx].quantity = parseInt(e.target.value) || 1;
                            setItems(newItems);
                          }}
                          className="w-12 px-2 py-1 bg-black/40 border border-red-700/30 rounded text-red-50 text-center"
                        />
                      ) : (
                        item.quantity
                      )}
                    </td>
                    <td className="px-4 py-3 text-right text-red-100">{formatCurrency(item.price || 0, order.currency || 'NPR')}</td>
                    <td className="px-4 py-3 text-right text-amber-300 text-xs">
                      {itemTax > 0 ? formatCurrency(itemTax, order.currency || 'NPR') : '—'}
                    </td>
                    <td className="px-4 py-3 text-right text-green-400 text-xs font-semibold">
                      {itemDiscount > 0 ? '-' + formatCurrency(itemDiscount, order.currency || 'NPR') : '—'}
                    </td>
                    <td className="px-4 py-3 text-right font-semibold text-red-50">
                      {formatCurrency(itemSubtotal + itemTax + itemShipping - itemDiscount, order.currency || 'NPR')}
                    </td>
                    {editingItems && (
                      <td className="px-4 py-3 text-center">
                        <button
                          onClick={() => setItems(items.filter((_, i) => i !== idx))}
                          className="p-1 hover:bg-red-600/20 rounded text-red-400 hover:text-red-300"
                        >
                          <Trash2 size={14} />
                        </button>
                      </td>
                    )}
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>

        {editingItems && (
          <div className="mt-4 flex gap-2">
            <button
              onClick={handleUpdateItems}
              disabled={saving}
              className="px-4 py-2 bg-green-600/20 text-green-300 border border-green-500/30 rounded font-semibold hover:bg-green-600/30 disabled:opacity-50"
            >
              <Save size={16} className="inline mr-2" />
              Save Changes
            </button>
            <button
              onClick={() => {
                setEditingItems(false);
                setItems(order.items || []);
              }}
              className="px-4 py-2 bg-red-600/20 text-red-300 border border-red-500/30 rounded font-semibold hover:bg-red-600/30"
            >
              <X size={16} className="inline mr-2" />
              Cancel
            </button>
          </div>
        )}
      </div>

      {/* Admin Notes */}
      <div className="bg-black/40 border border-red-700/30 rounded-lg p-6">
        <h2 className="text-lg font-bold text-red-50 mb-4 flex items-center gap-2">
          <MessageSquare size={20} className="text-red-400" />
          Admin Notes
        </h2>

        {order.adminNotes && order.adminNotes.length > 0 && (
          <div className="space-y-3 mb-4">
            {order.adminNotes.map((note, idx) => (
              <div key={idx} className="p-3 bg-red-600/5 border border-red-700/30 rounded">
                <div className="flex items-center gap-2 text-xs text-red-300 mb-1">
                  <span className="font-semibold">{note.addedBy?.name || 'Admin'}</span>
                  <span>{new Date(note.addedAt).toLocaleString()}</span>
                </div>
                <p className="text-red-50 text-sm">{note.note}</p>
              </div>
            ))}
          </div>
        )}

        {editingNotes ? (
          <div className="space-y-2">
            <textarea
              value={newNote}
              onChange={(e) => setNewNote(e.target.value)}
              placeholder="Add a note..."
              className="w-full p-3 bg-black/40 border border-red-700/30 rounded text-red-50 text-sm resize-none"
              rows="3"
            />
            <div className="flex gap-2">
              <button
                onClick={handleAddNote}
                disabled={saving || !newNote.trim()}
                className="px-4 py-2 bg-green-600/20 text-green-300 border border-green-500/30 rounded font-semibold hover:bg-green-600/30 disabled:opacity-50"
              >
                <Save size={16} className="inline mr-2" />
                Add Note
              </button>
              <button
                onClick={() => {
                  setEditingNotes(false);
                  setNewNote('');
                }}
                className="px-4 py-2 bg-red-600/20 text-red-300 border border-red-500/30 rounded font-semibold hover:bg-red-600/30"
              >
                Cancel
              </button>
            </div>
          </div>
        ) : (
          <button
            onClick={() => setEditingNotes(true)}
            className="w-full px-4 py-2 bg-blue-600/20 text-blue-300 border border-blue-500/30 rounded font-semibold hover:bg-blue-600/30"
          >
            <Plus size={16} className="inline mr-2" />
            Add Note
          </button>
        )}
      </div>

      {/* Status History */}
      {order.statusHistory && order.statusHistory.length > 0 && (
        <div className="bg-black/40 border border-red-700/30 rounded-lg p-6">
          <h2 className="text-lg font-bold text-red-50 mb-4 flex items-center gap-2">
            <Clock size={20} className="text-red-400" />
            Status History
          </h2>

          <div className="space-y-3">
            {order.statusHistory.map((entry, idx) => (
              <div key={idx} className="flex items-start gap-4 pb-3 border-b border-red-700/30">
                <div className="p-2 bg-red-600/10 rounded shrink-0">
                  <Clock size={16} className="text-red-400" />
                </div>
                <div className="flex-1">
                  <p className="text-red-50 font-semibold capitalize">{entry.status?.replace(/_/g, ' ')}</p>
                  <p className="text-sm text-red-300">{new Date(entry.changedAt).toLocaleString()}</p>
                  {entry.notes && <p className="text-sm text-red-200 mt-1">{entry.notes}</p>}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
