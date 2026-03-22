// app/admin/transactions/[id]/page.js
'use client';

import { useState, useEffect } from 'react';
import { useParams } from 'next/navigation';
import Link from 'next/link';
import { Copy, Download, Printer, RefreshCw, AlertCircle, Mail, Phone, MapPin, Package, CreditCard, Calendar, User, Truck, Percent, Tag, Receipt } from 'lucide-react';

export default function TransactionDetailPage() {
  const params = useParams();
  const id = params?.id;

  const [transaction, setTransaction] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [copied, setCopied] = useState(false);
  const [showRefundModal, setShowRefundModal] = useState(false);
  const [refundReason, setRefundReason] = useState('');
  const [processing, setProcessing] = useState(false);

  useEffect(() => {
    if (id) {
      fetchTransaction();
    }
  }, [id]);

  const fetchTransaction = async () => {
    try {
      setLoading(true);
      const response = await fetch(`/api/admin/orders/${id}`);
      if (!response.ok) {
        const errorData = await response.json().catch(() => ({}));
        throw new Error(errorData.message || `Failed to fetch transaction (${response.status})`);
      }
      const result = await response.json();
      setTransaction(result.data);
      setError(null);
    } catch (err) {
      setError(err.message);
      console.error('Error:', err);
    } finally {
      setLoading(false);
    }
  };

  const copyToClipboard = (text) => {
    navigator.clipboard.writeText(text);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleRefund = async () => {
    if (!refundReason.trim()) {
      alert('Please provide a refund reason');
      return;
    }

    try {
      setProcessing(true);
      const response = await fetch(`/api/admin/orders/${id}/status`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status: 'refunded', notes: refundReason }),
      });

      if (!response.ok) throw new Error('Refund failed');
      
      setShowRefundModal(false);
      setRefundReason('');
      await fetchTransaction();
      alert('Refund processed successfully');
    } catch (err) {
      alert('Error processing refund: ' + err.message);
    } finally {
      setProcessing(false);
    }
  };

  const downloadInvoice = async () => {
    try {
      const response = await fetch(`/api/admin/orders/${id}/export/pdf`);
      if (!response.ok) throw new Error('Failed to download invoice');
      
      const blob = await response.blob();
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `invoice-${id}.pdf`;
      a.click();
      window.URL.revokeObjectURL(url);
    } catch (err) {
      alert('Error downloading invoice: ' + err.message);
    }
  };

  const printOrder = async () => {
    try {
      window.open(`/api/admin/orders/${id}/print`, '_blank');
    } catch (err) {
      alert('Error printing order: ' + err.message);
    }
  };

  const sendInvoiceEmail = async () => {
    try {
      const response = await fetch(`/api/admin/orders/${id}/send-invoice`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
      });
      
      if (!response.ok) throw new Error('Failed to send invoice');
      alert('Invoice email sent successfully');
    } catch (err) {
      alert('Error sending invoice: ' + err.message);
    }
  };

  const formatDate = (dateString) => {
    if (!dateString) return 'Pending';
    return new Date(dateString).toLocaleDateString('en-US', { 
      year: 'numeric', 
      month: 'short', 
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  const formatCurrency = (amount) => {
    const currency = transaction?.currency || 'NPR';
    const symbols = { NPR: 'रु', INR: '₹', USD: '$', EUR: '€' };
    const symbol = symbols[currency] || currency;
    return `${symbol}${(amount || 0).toFixed(2)}`;
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-black via-red-950 to-red-900 flex items-center justify-center">
        <div className="text-white text-xl">Loading transaction details...</div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-black via-red-950 to-red-900 p-6">
        <div className="max-w-2xl mx-auto">
          <div className="bg-red-900 border-2 border-red-700 rounded-lg p-6 text-white">
            <div className="flex items-center gap-3 mb-4">
              <AlertCircle size={24} />
              <h2 className="text-xl font-bold">Error Loading Transaction</h2>
            </div>
            <p className="mb-6">{error}</p>
            <Link href="/admin/transactions">
              <button className="bg-red-700 hover:bg-red-600 px-6 py-2 rounded-lg transition">
                Back to Transactions
              </button>
            </Link>
          </div>
        </div>
      </div>
    );
  }

  if (!transaction) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-black via-red-950 to-red-900 flex items-center justify-center">
        <div className="text-white text-xl">Transaction not found</div>
      </div>
    );
  }

  // ========== PAYMENT DETAILS CALCULATIONS ==========
  // Item calculations
  const items = transaction.items || [];
  const itemSubtotal = items.reduce((sum, item) => {
    const price = item.price || 0;
    const quantity = item.quantity || 1;
    return sum + (price * quantity);
  }, 0);

  const calculatedSubtotal = transaction.subtotal || itemSubtotal;
  
  // Shipping, Tax, and Discount
  const shippingCost = transaction.shippingCost || 0;
  const discountAmount = transaction.discountAmount || 0;
  const refundAmount = transaction.refundAmount || 0;
  
  // Tax: Use from transaction, but if mismatch detected, calculate implied tax
  let taxAmount = transaction.taxAmount || 0;
  const storedTotal = transaction.total || 0;
  const calculatedTotal = calculatedSubtotal + shippingCost + taxAmount - discountAmount;
  
  // DETECT MISMATCH: If stored total doesn't match calculated, derive implied tax
  const discrepancy = Math.abs(storedTotal - calculatedTotal);
  let impliedTaxAmount = taxAmount;
  
  if (discrepancy > 0.01 && taxAmount === 0) {
    // Likely scenario: tax was applied but not stored in taxAmount field
    // Calculate implied tax from the difference
    impliedTaxAmount = Math.round((storedTotal - calculatedSubtotal - shippingCost + discountAmount) * 100) / 100;
    if (impliedTaxAmount > 0) {
      taxAmount = impliedTaxAmount;
    }
  }
  
  // Calculate total with proper order
  const taxableBase = calculatedSubtotal + shippingCost;
  const calculatedTax = taxAmount > 0 ? taxAmount : 0;
  
  // Use stored total if available, otherwise calculate
  const finalTotal = storedTotal > 0 ? storedTotal : 
    (calculatedSubtotal + shippingCost + calculatedTax - discountAmount);

  // Tax rate calculation for display
  const taxRate = calculatedTax > 0 ? 
    ((calculatedTax / taxableBase) * 100).toFixed(1) + '%' : 
    '0%';

  // Status Information
  const status = transaction.status?.toLowerCase() || 'pending';
  const statusLabels = {
    pending: { label: 'Pending Payment', color: 'bg-yellow-900 text-yellow-200' },
    payment_initiated: { label: 'Payment Initiated', color: 'bg-blue-900 text-blue-200' },
    payment_confirmed: { label: 'Payment Confirmed', color: 'bg-green-900 text-green-200' },
    processing: { label: 'Processing', color: 'bg-purple-900 text-purple-200' },
    shipped: { label: 'Shipped', color: 'bg-indigo-900 text-indigo-200' },
    delivered: { label: 'Delivered', color: 'bg-emerald-900 text-emerald-200' },
    cancelled: { label: 'Cancelled', color: 'bg-gray-900 text-gray-200' },
    refunded: { label: 'Refunded', color: 'bg-red-900 text-red-200' },
    payment_failed: { label: 'Payment Failed', color: 'bg-rose-900 text-rose-200' }
  };

  const statusInfo = statusLabels[status] || { label: status, color: 'bg-gray-900 text-gray-200' };

  // Customer Information
  const customer = {
    name: transaction.user?.fullName || transaction.shippingAddress?.fullName || 'Unknown',
    email: transaction.user?.email || 'N/A',
    phone: transaction.shippingAddress?.phone || transaction.user?.phone || 'N/A',
    username: transaction.user?.username || 'N/A'
  };

  // Payment Information
  const payment = {
    method: transaction.paymentMethod || 'Unknown',
    provider: transaction.paymentProvider || 'N/A',
    transactionId: transaction.paymentDetails?.transactionId || 'N/A',
    referenceNumber: transaction.paymentDetails?.referenceNumber || 'N/A',
    date: transaction.paymentDetails?.paymentDate || transaction.createdAt,
    bankName: transaction.paymentDetails?.bankName || 'N/A'
  };

  // Shipping Information
  const shipping = transaction.shippingAddress || {};
  const billing = transaction.billingAddress || (transaction.useSameAsShipping ? shipping : {});

  return (
    <div className="min-h-screen bg-gradient-to-br from-black via-red-950 to-red-900 p-4 md:p-6">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="mb-6">
          <Link href="/admin/transactions">
            <button className="text-red-400 hover:text-red-300 mb-4 flex items-center gap-2 text-sm md:text-base">
              ← Back to Transactions
            </button>
          </Link>
          
          <div className="bg-gradient-to-r from-gray-900 to-red-900 rounded-xl p-6 border border-red-800">
            <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 mb-4">
              <div>
                <h1 className="text-2xl md:text-3xl font-bold text-white mb-2">Transaction Details</h1>
                <div className="flex items-center gap-2">
                  <p className="text-gray-300 text-sm">Transaction ID: {transaction.orderId || id}</p>
                  <button
                    onClick={() => copyToClipboard(transaction.orderId || id)}
                    className="text-red-400 hover:text-red-300 p-1"
                    title="Copy ID"
                  >
                    <Copy size={16} />
                  </button>
                  {copied && <span className="text-green-400 text-xs">Copied!</span>}
                </div>
              </div>
              <div className={`px-4 py-2 rounded-lg font-semibold ${statusInfo.color}`}>
                {statusInfo.label}
              </div>
            </div>
          </div>
        </div>

        {/* Main Content */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Left Column - Transaction Details */}
          <div className="lg:col-span-2 space-y-6">
            {/* ========== PAYMENT DETAILS - IMPROVED ========== */}
            <div className="bg-gradient-to-br from-gray-900 to-red-900 rounded-xl p-6 border border-red-800">
              <h2 className="text-xl font-bold text-white mb-6 flex items-center gap-2">
                <CreditCard size={20} />
                Payment Breakdown
              </h2>
              
              <div className="space-y-6">
                {/* Payment Method Info */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <p className="text-gray-400 text-sm">Payment Method</p>
                    <p className="text-white font-semibold">
                      {payment.method.replace(/_/g, ' ').toUpperCase()}
                      {payment.provider !== 'N/A' && ` (${payment.provider})`}
                    </p>
                  </div>
                  <div>
                    <p className="text-gray-400 text-sm">Transaction Date</p>
                    <p className="text-white font-semibold">{formatDate(payment.date)}</p>
                  </div>
                </div>

                {/* Transaction ID */}
                {payment.transactionId !== 'N/A' && (
                  <div className="bg-gray-800 rounded-lg p-4">
                    <p className="text-gray-400 text-sm mb-1">Transaction ID</p>
                    <div className="flex items-center gap-2">
                      <p className="text-white font-mono text-sm">{payment.transactionId}</p>
                      <button
                        onClick={() => copyToClipboard(payment.transactionId)}
                        className="text-red-400 hover:text-red-300"
                      >
                        <Copy size={14} />
                      </button>
                    </div>
                  </div>
                )}

                {/* ========== AMOUNT BREAKDOWN ========== */}
                <div className="space-y-4 pt-4 border-t border-red-700">
                  {/* 1. ITEM PRICES */}
                  <div className="space-y-2">
                    <h3 className="text-white font-semibold flex items-center gap-2">
                      <Package size={16} />
                      Items ({items.length})
                    </h3>
                    {items.map((item, idx) => {
                      const itemTotal = (item.price || 0) * (item.quantity || 1);
                      return (
                        <div key={idx} className="flex justify-between items-center text-sm">
                          <div className="text-gray-300">
                            <span>{item.product?.title || item.productTitle || `Item ${idx + 1}`}</span>
                            <span className="text-gray-500 ml-2">
                              ({item.quantity || 1} × {formatCurrency(item.price || 0)})
                            </span>
                          </div>
                          <span className="text-white font-semibold">{formatCurrency(itemTotal)}</span>
                        </div>
                      );
                    })}
                    
                    {/* Item Subtotal */}
                    <div className="flex justify-between pt-2 border-t border-gray-700">
                      <span className="text-gray-300">Item Subtotal</span>
                      <span className="text-white font-semibold">{formatCurrency(calculatedSubtotal)}</span>
                    </div>
                  </div>

                  {/* 2. SHIPPING */}
                  <div className="space-y-2">
                    <h3 className="text-white font-semibold flex items-center gap-2">
                      <Truck size={16} />
                      Shipping
                    </h3>
                    <div className="flex justify-between items-center">
                      <span className="text-gray-300">
                        {shippingCost === 0 ? 'Free Shipping' : 'Shipping Cost'}
                      </span>
                      <span className="text-white font-semibold">
                        {shippingCost === 0 ? 'FREE' : formatCurrency(shippingCost)}
                      </span>
                    </div>
                  </div>

                  {/* 3. TAX */}
                  <div className="space-y-2">
                    <h3 className="text-white font-semibold flex items-center gap-2">
                      <Percent size={16} />
                      Tax
                    </h3>
                    <div className="flex justify-between items-center">
                      <span className="text-gray-300">
                        {calculatedTax > 0 ? `Tax (${taxRate})` : 'No Tax Applied'}
                      </span>
                      <span className="text-white font-semibold">
                        {calculatedTax > 0 ? formatCurrency(calculatedTax) : 'N/A'}
                      </span>
                    </div>
                  </div>

                  {/* 4. DISCOUNT */}
                  {discountAmount > 0 && (
                    <div className="space-y-2">
                      <h3 className="text-white font-semibold flex items-center gap-2">
                        <Tag size={16} />
                        Discount
                      </h3>
                      <div className="flex justify-between items-center">
                        <span className="text-gray-300">Discount Applied</span>
                        <span className="text-red-400 font-semibold">-{formatCurrency(discountAmount)}</span>
                      </div>
                    </div>
                  )}

                  {/* 5. REFUND (if any) */}
                  {refundAmount > 0 && (
                    <div className="space-y-2">
                      <h3 className="text-white font-semibold flex items-center gap-2">
                        <RefreshCw size={16} />
                        Refund
                      </h3>
                      <div className="flex justify-between items-center">
                        <span className="text-gray-300">Amount Refunded</span>
                        <span className="text-red-400 font-semibold">-{formatCurrency(refundAmount)}</span>
                      </div>
                    </div>
                  )}

                  {/* GRAND TOTAL */}
                  <div className="pt-4 border-t border-red-700">
                    <div className="flex justify-between items-center">
                      <div>
                        <p className="text-white font-bold text-lg">Total Amount</p>
                        <p className="text-gray-400 text-sm">
                          {items.length} item{items.length !== 1 ? 's' : ''} • {formatDate(transaction.createdAt)}
                        </p>
                      </div>
                      <div className="text-right">
                        <p className="text-red-400 font-bold text-2xl">{formatCurrency(finalTotal)}</p>
                        <p className="text-gray-400 text-sm">
                          {transaction.currency || 'NPR'} • Status: {statusInfo.label}
                        </p>
                      </div>
                    </div>
                  </div>

                  {/* Calculation Summary */}
                  <div className="bg-gray-800/50 rounded-lg p-4 mt-4">
                    <p className="text-gray-400 text-sm mb-2">Calculation Summary:</p>
                    <div className="text-gray-300 text-sm space-y-1">
                      <p>Items: {formatCurrency(calculatedSubtotal)}</p>
                      <p>Shipping: {shippingCost === 0 ? 'FREE' : `+${formatCurrency(shippingCost)}`}</p>
                      {calculatedTax > 0 && <p>Tax ({taxRate}): +{formatCurrency(calculatedTax)}</p>}
                      {discountAmount > 0 && <p>Discount: -{formatCurrency(discountAmount)}</p>}
                      {refundAmount > 0 && <p>Refund: -{formatCurrency(refundAmount)}</p>}
                      <p className="pt-2 border-t border-gray-700 font-semibold">
                        Total: {formatCurrency(finalTotal)}
                      </p>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* Order Items Details */}
            <div className="bg-gradient-to-br from-gray-900 to-red-900 rounded-xl p-6 border border-red-800">
              <h2 className="text-xl font-bold text-white mb-6 flex items-center gap-2">
                <Receipt size={20} />
                Order Items Details ({items.length})
              </h2>
              
              <div className="space-y-4">
                {items.length > 0 ? (
                  items.map((item, idx) => {
                    const itemTotal = (item.price || 0) * (item.quantity || 1);
                    return (
                      <div key={idx} className="bg-gray-800/50 rounded-lg p-4 border border-red-700/30">
                        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-3">
                          <div>
                            <p className="text-white font-semibold">
                              {item.product?.title || item.productTitle || `Item ${idx + 1}`}
                            </p>
                            <p className="text-gray-400 text-sm">
                              SKU: {item.product?.slug || item.productSlug || 'N/A'}
                            </p>
                          </div>
                          
                          <div>
                            <p className="text-gray-400 text-sm">Unit Price</p>
                            <p className="text-white font-semibold">{formatCurrency(item.price)}</p>
                            <p className="text-gray-500 text-xs">Currency: {item.currency || transaction.currency || 'NPR'}</p>
                          </div>
                          
                          <div>
                            <p className="text-gray-400 text-sm">Quantity</p>
                            <p className="text-white font-semibold">{item.quantity || 1}</p>
                          </div>
                        </div>
                        
                        <div className="flex justify-between items-center pt-3 border-t border-gray-700">
                          <span className="text-gray-300 text-sm">Item Total:</span>
                          <span className="text-red-400 font-bold">{formatCurrency(itemTotal)}</span>
                        </div>
                      </div>
                    );
                  })
                ) : (
                  <p className="text-gray-400 text-center py-4">No items found</p>
                )}
              </div>
            </div>

            {/* Customer Information */}
            <div className="bg-gradient-to-br from-gray-900 to-red-900 rounded-xl p-6 border border-red-800">
              <h2 className="text-xl font-bold text-white mb-6 flex items-center gap-2">
                <User size={20} />
                Customer Information
              </h2>
              
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-3">
                  <div className="flex items-center gap-3">
                    <User size={18} className="text-gray-400" />
                    <div>
                      <p className="text-gray-400 text-sm">Full Name</p>
                      <p className="text-white font-semibold">{customer.name}</p>
                    </div>
                  </div>
                  
                  <div className="flex items-center gap-3">
                    <Mail size={18} className="text-gray-400" />
                    <div>
                      <p className="text-gray-400 text-sm">Email</p>
                      <p className="text-white font-semibold">{customer.email}</p>
                    </div>
                  </div>
                </div>
                
                <div className="space-y-3">
                  <div className="flex items-center gap-3">
                    <Phone size={18} className="text-gray-400" />
                    <div>
                      <p className="text-gray-400 text-sm">Phone</p>
                      <p className="text-white font-semibold">{customer.phone}</p>
                    </div>
                  </div>
                  
                  <div className="flex items-center gap-3">
                    <Calendar size={18} className="text-gray-400" />
                    <div>
                      <p className="text-gray-400 text-sm">Username</p>
                      <p className="text-white font-semibold">{customer.username}</p>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* Shipping Address */}
            <div className="bg-gradient-to-br from-gray-900 to-red-900 rounded-xl p-6 border border-red-800">
              <h2 className="text-xl font-bold text-white mb-6 flex items-center gap-2">
                <MapPin size={20} />
                Delivery Address
              </h2>
              
              <div className="space-y-4">
                <div className="bg-gray-800/50 rounded-lg p-4">
                  <h3 className="text-white font-semibold mb-2">Shipping Address</h3>
                  <div className="text-gray-300 space-y-1">
                    <p>{shipping.fullName}</p>
                    <p>{shipping.address || 'Address not provided'}</p>
                    <p>{shipping.city}, {shipping.state} {shipping.postalCode}</p>
                    <p>{shipping.country}</p>
                    <p className="text-red-400 font-semibold">{shipping.phone}</p>
                  </div>
                </div>

                {billing && !transaction.useSameAsShipping && (
                  <div className="bg-gray-800/50 rounded-lg p-4">
                    <h3 className="text-white font-semibold mb-2">Billing Address</h3>
                    <div className="text-gray-300 space-y-1">
                      <p>{billing.fullName}</p>
                      <p>{billing.address}</p>
                      <p>{billing.city}, {billing.state} {billing.postalCode}</p>
                      <p>{billing.country}</p>
                      <p className="text-red-400 font-semibold">{billing.phone}</p>
                    </div>
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* Right Column - Actions & Timeline */}
          <div className="space-y-6">
            {/* Action Buttons */}
            <div className="bg-gradient-to-br from-gray-900 to-red-900 rounded-xl p-6 border border-red-800">
              <h2 className="text-xl font-bold text-white mb-4">Actions</h2>
              <div className="space-y-3">
                <button
                  onClick={downloadInvoice}
                  className="w-full bg-red-700 hover:bg-red-600 text-white py-3 px-4 rounded-lg transition flex items-center justify-center gap-2"
                >
                  <Download size={18} />
                  Download Invoice (PDF)
                </button>
                
                <button
                  onClick={printOrder}
                  className="w-full bg-red-700 hover:bg-red-600 text-white py-3 px-4 rounded-lg transition flex items-center justify-center gap-2"
                >
                  <Printer size={18} />
                  Print Receipt
                </button>
                
                <button
                  onClick={sendInvoiceEmail}
                  className="w-full bg-blue-700 hover:bg-blue-600 text-white py-3 px-4 rounded-lg transition flex items-center justify-center gap-2"
                >
                  <Mail size={18} />
                  Send Invoice Email
                </button>

                {status !== 'refunded' && status !== 'cancelled' && (
                  <button
                    onClick={() => setShowRefundModal(true)}
                    className="w-full bg-orange-700 hover:bg-orange-600 text-white py-3 px-4 rounded-lg transition flex items-center justify-center gap-2"
                  >
                    <RefreshCw size={18} />
                    Process Refund
                  </button>
                )}
              </div>
            </div>

            {/* Transaction Timeline */}
            <div className="bg-gradient-to-br from-gray-900 to-red-900 rounded-xl p-6 border border-red-800">
              <h2 className="text-xl font-bold text-white mb-4">Transaction Timeline</h2>
              
              <div className="space-y-6">
                {[
                  {
                    status: 'created',
                    label: 'Order Created',
                    date: transaction.createdAt,
                    color: 'border-blue-500',
                    active: true
                  },
                  {
                    status: 'payment',
                    label: 'Payment Confirmed',
                    date: transaction.paymentDetails?.paymentDate,
                    color: 'border-green-500',
                    active: ['payment_confirmed', 'processing', 'shipped', 'delivered'].includes(status)
                  },
                  {
                    status: 'processing',
                    label: 'Order Processing',
                    date: transaction.statusHistory?.find(h => h.status === 'processing')?.updatedAt,
                    color: 'border-purple-500',
                    active: ['processing', 'shipped', 'delivered'].includes(status)
                  },
                  {
                    status: 'shipped',
                    label: 'Order Shipped',
                    date: transaction.shippedAt,
                    color: 'border-indigo-500',
                    active: ['shipped', 'delivered'].includes(status)
                  },
                  {
                    status: 'delivered',
                    label: 'Order Delivered',
                    date: transaction.deliveredAt,
                    color: 'border-emerald-500',
                    active: status === 'delivered'
                  }
                ].map((step, idx) => (
                  <div key={idx} className="flex items-start gap-4">
                    <div className="flex flex-col items-center">
                      <div className={`w-4 h-4 rounded-full border-2 ${step.active ? step.color : 'border-gray-600'}`} />
                      {idx < 4 && (
                        <div className={`w-0.5 h-12 ${step.active ? 'bg-gradient-to-b from-gray-700 to-red-700' : 'bg-gray-700'} mt-2`} />
                      )}
                    </div>
                    <div className="flex-1">
                      <p className={`font-semibold ${step.active ? 'text-white' : 'text-gray-500'}`}>
                        {step.label}
                      </p>
                      <p className="text-gray-500 text-sm">
                        {step.date ? formatDate(step.date) : 'Pending'}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Additional Information */}
            <div className="bg-gradient-to-br from-gray-900 to-red-900 rounded-xl p-6 border border-red-800">
              <h2 className="text-xl font-bold text-white mb-4">Additional Info</h2>
              
              <div className="space-y-3 text-sm">
                {transaction.trackingNumber && (
                  <div>
                    <p className="text-gray-400">Tracking Number</p>
                    <div className="flex items-center gap-2">
                      <p className="text-white font-semibold">{transaction.trackingNumber}</p>
                      <button
                        onClick={() => copyToClipboard(transaction.trackingNumber)}
                        className="text-red-400 hover:text-red-300"
                      >
                        <Copy size={14} />
                      </button>
                    </div>
                  </div>
                )}
                
                {transaction.notes && (
                  <div>
                    <p className="text-gray-400">Order Notes</p>
                    <p className="text-white font-semibold">{transaction.notes}</p>
                  </div>
                )}
                
                {transaction.cancelReason && (
                  <div>
                    <p className="text-gray-400">Cancellation Reason</p>
                    <p className="text-white font-semibold">{transaction.cancelReason}</p>
                  </div>
                )}
                
                {transaction.refundReason && (
                  <div>
                    <p className="text-gray-400">Refund Reason</p>
                    <p className="text-white font-semibold">{transaction.refundReason}</p>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>

        {/* Refund Modal */}
        {showRefundModal && (
          <div className="fixed inset-0 bg-black/70 flex items-center justify-center p-4 z-50">
            <div className="bg-gray-900 border-2 border-red-800 rounded-xl p-6 max-w-md w-full">
              <h2 className="text-xl font-bold text-white mb-4">Process Refund</h2>
              
              <div className="bg-gray-800 rounded-lg p-4 mb-4">
                <p className="text-gray-300 mb-1">Transaction Amount</p>
                <p className="text-red-400 font-bold text-2xl">{formatCurrency(finalTotal)}</p>
                <div className="text-gray-500 text-sm mt-2 space-y-1">
                  <p>Items: {formatCurrency(calculatedSubtotal)}</p>
                  {shippingCost > 0 && <p>Shipping: {formatCurrency(shippingCost)}</p>}
                  {calculatedTax > 0 && <p>Tax: {formatCurrency(calculatedTax)}</p>}
                  {discountAmount > 0 && <p>Discount: -{formatCurrency(discountAmount)}</p>}
                </div>
              </div>
              
              <div className="mb-4">
                <label className="text-gray-300 text-sm mb-2 block">Refund Reason</label>
                <textarea
                  value={refundReason}
                  onChange={(e) => setRefundReason(e.target.value)}
                  placeholder="Enter reason for refund..."
                  className="w-full bg-gray-800 text-white border border-red-700 rounded-lg p-3 resize-none h-24 focus:outline-none focus:ring-2 focus:ring-red-600"
                  required
                />
              </div>
              
              <div className="flex gap-3">
                <button
                  onClick={() => setShowRefundModal(false)}
                  disabled={processing}
                  className="flex-1 bg-gray-700 hover:bg-gray-600 text-white py-3 px-4 rounded-lg transition"
                >
                  Cancel
                </button>
                <button
                  onClick={handleRefund}
                  disabled={processing}
                  className="flex-1 bg-red-700 hover:bg-red-600 disabled:bg-red-900 text-white py-3 px-4 rounded-lg transition"
                >
                  {processing ? 'Processing...' : 'Confirm Refund'}
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}