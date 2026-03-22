'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { orderAPI } from '@/lib/api';
import { formatCurrency } from '@/lib/currency';
import { AlertCircle, Package, CheckCircle2, Truck, Home, ArrowLeft, X, Download, MapPin, Clock } from 'lucide-react';

const statusSteps = [
  { key: 'pending', label: 'Order Created', description: 'Order confirmed' },
  { key: 'payment_confirmed', label: 'Order Confirmed', description: 'Order confirmed' },
  { key: 'shipped', label: 'Shipped', description: 'On the way' },
  { key: 'delivered', label: 'Delivered', description: 'Order complete' },
];

// Map various statuses to the main steps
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

export default function OrderDetailPage({ params: paramsPromise }) {
  const params = React.use(paramsPromise);
  const id = params?.id;
  const router = useRouter();
  const [order, setOrder] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [cancelling, setCancelling] = useState(false);
  const [message, setMessage] = useState({ type: '', text: '' });

  useEffect(() => {
    if (!id) return;
    const fetchOrder = async () => {
      setLoading(true);
      try {
        const json = await orderAPI.get(id);
        setOrder(json?.data || null);
      } catch (err) {
        // Handle authentication errors
        if (err?.status === 401) {
          setError('Please log in to view your orders');
          // Redirect to login after 2 seconds
          setTimeout(() => {
            router.push('/auth/login?redirect=/orders');
          }, 2000);
        } else {
          setError(err?.message || 'Failed to load order');
        }
        setOrder(null);
      } finally {
        setLoading(false);
      }
    };
    fetchOrder();
  }, [id, router]);

  const handleCancelOrder = async () => {
    if (!confirm('Are you sure you want to cancel this order?')) return;
    
    setCancelling(true);
    try {
      await orderAPI.cancel(order._id);
      setMessage({ type: 'success', text: 'Order cancelled successfully' });
      setTimeout(() => {
        window.location.href = '/orders';
      }, 1500);
    } catch (err) {
      setMessage({ type: 'error', text: err?.message || 'Failed to cancel order' });
    } finally {
      setCancelling(false);
    }
  };

  const currentProgress = statusMap[order?.status] ?? -1;
  const canCancel = !['cancelled', 'shipped', 'delivered', 'refunded'].includes(order?.status);

  if (loading) {
    return (
      <div className="min-h-screen bg-amber-950 p-6">
        <div className="max-w-6xl mx-auto">
          {/* Back Button Skeleton */}
          <div className="h-6 w-32 bg-amber-900/30 rounded-lg mb-8 animate-pulse"></div>

          {/* Header Skeleton */}
          <div className="mb-8">
            <div className="flex items-center justify-between gap-4 flex-wrap mb-2">
              <div className="flex-1">
                <div className="h-10 w-64 bg-amber-900/30 rounded-lg mb-3 animate-pulse"></div>
                <div className="h-5 w-48 bg-amber-900/20 rounded-lg animate-pulse"></div>
              </div>
              <div className="text-right">
                <div className="h-10 w-32 bg-amber-900/30 rounded-lg mb-2 animate-pulse"></div>
                <div className="h-6 w-24 bg-amber-900/20 rounded-full mt-2 animate-pulse"></div>
              </div>
            </div>
          </div>

          {/* Progress Tracker Skeleton */}
          <div className="mb-8 bg-amber-900/20 border border-amber-700/50 rounded-xl p-8">
            <div className="h-6 w-40 bg-amber-900/30 rounded-lg mb-6 animate-pulse"></div>
            <div className="grid grid-cols-4 gap-4">
              {[0, 1, 2, 3].map((idx) => (
                <div key={idx} className="flex flex-col items-center">
                  <div className="w-16 h-16 rounded-full bg-amber-900/30 flex-shrink-0 mb-3 animate-pulse border-4 border-amber-900/20"></div>
                  <div className="h-4 w-24 bg-amber-900/30 rounded mb-2 animate-pulse"></div>
                  <div className="h-3 w-20 bg-amber-900/20 rounded animate-pulse"></div>
                </div>
              ))}
            </div>
          </div>

          {/* Main Content Grid Skeleton */}
          <div className="grid lg:grid-cols-3 gap-6 mb-8">
            {/* Left Column */}
            <div className="lg:col-span-2 space-y-6">
              {/* Shipping Address Skeleton */}
              <div className="bg-amber-900/20 border border-amber-700/50 rounded-lg p-6">
                <div className="flex items-center gap-3 mb-4">
                  <div className="w-10 h-10 bg-amber-900/30 rounded-lg animate-pulse"></div>
                  <div className="h-6 w-40 bg-amber-900/30 rounded-lg animate-pulse"></div>
                </div>
                <div className="space-y-3">
                  <div className="h-4 w-48 bg-amber-900/20 rounded-lg animate-pulse"></div>
                  <div className="h-4 w-40 bg-amber-900/20 rounded-lg animate-pulse"></div>
                  <div className="h-4 w-32 bg-amber-900/20 rounded-lg animate-pulse"></div>
                </div>
              </div>

              {/* Order Items Skeleton */}
              <div className="bg-amber-900/20 border border-amber-700/50 rounded-lg p-6">
                <div className="flex items-center gap-3 mb-4">
                  <div className="w-10 h-10 bg-amber-900/30 rounded-lg animate-pulse"></div>
                  <div className="h-6 w-40 bg-amber-900/30 rounded-lg animate-pulse"></div>
                </div>
                <div className="space-y-3">
                  {[0, 1, 2].map((idx) => (
                    <div key={idx} className="p-3 bg-amber-900/10 rounded-lg border border-amber-700/20">
                      <div className="h-4 w-32 bg-amber-900/30 rounded mb-2 animate-pulse"></div>
                      <div className="h-3 w-24 bg-amber-900/20 rounded animate-pulse"></div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Payment Method Skeleton */}
              <div className="bg-amber-900/20 border border-amber-700/50 rounded-lg p-6">
                <div className="h-6 w-40 bg-amber-900/30 rounded-lg mb-3 animate-pulse"></div>
                <div className="h-4 w-32 bg-amber-900/20 rounded-lg animate-pulse"></div>
              </div>
            </div>

            {/* Right Column */}
            <div className="space-y-6">
              {/* Order Summary Skeleton */}
              <div className="bg-amber-900/20 border border-amber-700/50 rounded-lg p-6">
                <div className="h-6 w-40 bg-amber-900/30 rounded-lg mb-4 animate-pulse"></div>
                <div className="space-y-3">
                  {[0, 1, 2, 3, 4].map((idx) => (
                    <div key={idx} className="flex justify-between">
                      <div className="h-4 w-20 bg-amber-900/20 rounded animate-pulse"></div>
                      <div className="h-4 w-24 bg-amber-900/20 rounded animate-pulse"></div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Action Buttons Skeleton */}
              <div className="space-y-3">
                {[0, 1, 2].map((idx) => (
                  <div key={idx} className="h-12 bg-amber-900/30 rounded-lg animate-pulse"></div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  }
  
  if (!order) return (
    <div className="min-h-screen bg-amber-950 p-6 flex items-center justify-center">
      <div className="text-center">
        <AlertCircle className="w-12 h-12 text-amber-400 mx-auto mb-4" />
        <p className="text-amber-300 text-lg">Order not found.</p>
        <Link href="/orders" className="text-amber-400 hover:text-amber-300 mt-4 inline-block">
          ← Back to Orders
        </Link>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-amber-950 p-6">
      <div className="max-w-6xl mx-auto">
        {/* Back Button */}
        <Link href="/orders" className="inline-flex items-center gap-2 text-amber-400 hover:text-amber-300 mb-8 font-medium transition-colors">
          <ArrowLeft size={18} />
          Back to Orders
        </Link>

        {/* Error Alert */}
        {error && (
          <div className="mb-6 p-4 rounded-lg flex gap-3 items-center border bg-red-900/20 border-red-700/50 text-red-300">
            <AlertCircle className="w-5 h-5 flex-shrink-0" />
            <div>
              <p className="font-semibold">{error}</p>
              {error.includes('log in') && (
                <p className="text-xs mt-1 text-red-400">Redirecting to login...</p>
              )}
            </div>
          </div>
        )}

        {/* Message Alert */}
        {message.text && (
          <div className={`mb-6 p-4 rounded-lg flex gap-3 items-center border ${
            message.type === 'success'
              ? 'bg-green-900/20 border-green-700/50 text-green-300'
              : 'bg-red-900/20 border-red-700/50 text-red-300'
          }`}>
            {message.type === 'success' ? <CheckCircle2 className="w-5 h-5 flex-shrink-0" /> : <AlertCircle className="w-5 h-5 flex-shrink-0" />}
            {message.text}
          </div>
        )}

        {!order && !loading && error ? (
          <div className="text-center py-12">
            <p className="text-amber-300 text-lg mb-4">Unable to load order details</p>
            <Link href="/orders" className="inline-flex items-center gap-2 text-amber-400 hover:text-amber-300 font-medium">
              <ArrowLeft size={18} />
              Return to Orders
            </Link>
          </div>
        ) : (
        <>

        {/* Order Header */}
        <div className="mb-8">
          <div className="flex items-center justify-between gap-4 flex-wrap mb-2">
            <div>
              <h1 className="text-4xl font-bold text-white mb-1">
                Order {order?.orderId || order?._id?.slice(0, 8)}
              </h1>
              <p className="text-amber-400 flex items-center gap-2">
                <Clock size={16} />
                Placed on {new Date(order.createdAt).toLocaleDateString('en-US', { 
                  year: 'numeric', 
                  month: 'long', 
                  day: 'numeric' 
                })}
              </p>
            </div>
            <div className="text-right">
              <p className="text-3xl font-bold text-amber-400">
                {formatCurrency(order.total, order.currency || 'NPR')}
              </p>
              <span className={`inline-flex items-center gap-1.5 text-xs font-semibold px-3 py-1 rounded-full border mt-2 ${
                order.status === 'delivered' 
                  ? 'bg-green-500/10 text-green-400 border-green-500/30'
                  : order.status === 'cancelled' || order.status === 'refunded'
                  ? 'bg-red-500/10 text-red-400 border-red-500/30'
                  : 'bg-amber-500/10 text-amber-400 border-amber-500/30'
              }`}>
                {order.status?.replace(/_/g, ' ').toUpperCase()}
              </span>
            </div>
          </div>
        </div>

        {/* Progress Tracker */}
        <div className="mb-8 bg-amber-900/20 border border-amber-700/50 rounded-xl p-8">
          <h2 className="text-lg font-semibold text-amber-300 mb-6">Delivery Progress</h2>
          <div className="relative">
            {/* Progress Line */}
            <div className="absolute top-8 left-0 right-0 h-1 bg-amber-900/30 rounded-full">
              <div 
                className="h-full bg-gradient-to-r from-amber-500 to-green-500 rounded-full transition-all duration-500"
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
                      className={`w-16 h-16 rounded-full flex items-center justify-center font-bold flex-shrink-0 border-4 transition-all mb-3 ${
                        isCompleted
                          ? 'bg-gradient-to-br from-green-400 to-green-500 border-green-400 text-white shadow-lg shadow-green-500/30'
                          : isCurrent
                          ? 'bg-gradient-to-br from-amber-400 to-amber-500 border-amber-400 text-white shadow-lg shadow-amber-500/30'
                          : 'bg-amber-900/20 border-amber-700/50 text-amber-600'
                      }`}
                    >
                      {isCompleted ? <CheckCircle2 size={28} /> : idx + 1}
                    </div>
                    {/* Label */}
                    <p className={`font-semibold text-sm text-center ${
                      isCompleted || isCurrent ? 'text-white' : 'text-amber-600'
                    }`}>
                      {step.label}
                    </p>
                    <p className={`text-xs text-center ${
                      isCompleted || isCurrent ? 'text-amber-300' : 'text-amber-700'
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
              <AlertCircle size={18} className="text-red-400 flex-shrink-0 mt-0.5" />
              <div>
                <p className="font-semibold text-red-300">Order Cancelled</p>
                <p className="text-sm text-red-200 mt-1">This order has been cancelled and will not be processed.</p>
              </div>
            </div>
          )}
          {order.status === 'refunded' && (
            <div className="mt-6 p-4 bg-amber-900/20 border border-amber-700/50 rounded-lg flex gap-3">
              <AlertCircle size={18} className="text-amber-400 flex-shrink-0 mt-0.5" />
              <div>
                <p className="font-semibold text-amber-300">Order Refunded</p>
                <p className="text-sm text-amber-200 mt-1">This order has been refunded to your original payment method.</p>
              </div>
            </div>
          )}
        </div>

        {/* Main Content Grid */}
        <div className="grid lg:grid-cols-3 gap-6 mb-8">
          {/* Left Column - Order Details */}
          <div className="lg:col-span-2 space-y-6">
            {/* Shipping Address */}
            <div className="bg-amber-900/20 border border-amber-700/50 rounded-lg p-6 hover:border-amber-600 transition-colors">
              <div className="flex items-center gap-3 mb-4">
                <div className="p-2 bg-amber-500/10 rounded-lg">
                  <MapPin size={20} className="text-amber-400" />
                </div>
                <h3 className="text-lg font-semibold text-white">Shipping Address</h3>
              </div>
              {order.shippingAddress ? (
                <div className="text-amber-100 space-y-2">
                  <div className="bg-amber-900/10 rounded-lg p-4">
                    <p className="font-semibold text-white mb-1">{order.shippingAddress.street}</p>
                    <p>{order.shippingAddress.city}, {order.shippingAddress.state} {order.shippingAddress.zipCode}</p>
                    <p>{order.shippingAddress.country}</p>
                    {order.phone && <p className="text-amber-600 mt-2 text-sm">📞 {order.phone}</p>}
                  </div>
                </div>
              ) : (
                <p className="text-amber-500">No address provided</p>
              )}
            </div>

            {/* Order Items */}
            <div className="bg-amber-900/20 border border-amber-700/50 rounded-lg p-6 hover:border-amber-600 transition-colors">
              <h3 className="text-lg font-semibold text-white mb-4 flex items-center gap-2">
                <Package size={20} className="text-amber-400" />
                Order Items ({order.items?.length || 0})
              </h3>
              <div className="space-y-3 max-h-80 overflow-y-auto">
                {order.items?.map((item, idx) => (
                  <div
                    key={item.productId || item._id || idx}
                    className="flex justify-between items-start p-3 bg-amber-900/10 rounded-lg border border-amber-700/20 hover:border-amber-600/30 transition-colors"
                  >
                    <div className="flex-1">
                      <p className="text-white font-medium">{item.title || item.name}</p>
                      <p className="text-sm text-amber-600">
                        {item.quantity} × {formatCurrency(item.price, order.currency || 'NPR')}
                      </p>
                    </div>
                    <p className="text-amber-400 font-bold text-right flex-shrink-0">
                      {formatCurrency((item.price || 0) * (item.quantity || 1), order.currency || 'NPR')}
                    </p>
                  </div>
                ))}
              </div>
            </div>

            {/* Payment Method */}
            {order.paymentMethod && (
              <div className="bg-amber-900/20 border border-amber-700/50 rounded-lg p-6 hover:border-amber-600 transition-colors">
                <h3 className="text-lg font-semibold text-white mb-2">Payment Method</h3>
                <p className="text-amber-100 font-medium capitalize">{order.paymentMethod.replace(/_/g, ' ')}</p>
              </div>
            )}
          </div>

          {/* Right Column - Order Summary & Actions */}
          <div className="space-y-6">
            {/* Order Summary */}
            <div className="bg-amber-900/20 border border-amber-700/50 rounded-lg p-6">
              <h3 className="text-lg font-semibold text-white mb-4">Order Summary</h3>
              <div className="space-y-3">
                <div className="flex justify-between text-amber-100">
                  <span>Subtotal</span>
                  <span>{formatCurrency(order.subtotal || 0, order.currency || 'NPR')}</span>
                </div>
                {order.shippingCost > 0 && (
                  <div className="flex justify-between text-amber-100">
                    <span>Shipping</span>
                    <span>{formatCurrency(order.shippingCost, order.currency || 'NPR')}</span>
                  </div>
                )}
                {order.taxAmount > 0 && (
                  <div className="flex justify-between text-amber-100">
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
                <div className="border-t border-amber-700/50 pt-3 flex justify-between text-white font-bold text-lg">
                  <span>Total</span>
                  <span className="bg-gradient-to-r from-amber-400 to-amber-300 bg-clip-text text-transparent">
                    {formatCurrency(order.total, order.currency || 'NPR')}
                  </span>
                </div>
              </div>
            </div>

            {/* Action Buttons */}
            <div className="space-y-3">
              <button 
                className="w-full px-4 py-3 bg-gradient-to-r from-amber-600 to-amber-500 hover:from-amber-500 hover:to-amber-400 text-white font-semibold rounded-lg transition-all flex items-center justify-center gap-2 shadow-lg shadow-amber-500/20"
              >
                <Download size={18} />
                Download Invoice
              </button>
              <button 
                className="w-full px-4 py-3 border-2 border-amber-600 text-amber-400 hover:bg-amber-900/20 font-semibold rounded-lg transition-colors"
              >
                Track Order
              </button>
              {canCancel && (
                <button 
                  onClick={handleCancelOrder}
                  disabled={cancelling}
                  className="w-full px-4 py-3 bg-red-600/20 border-2 border-red-600 text-red-400 hover:bg-red-600/30 font-semibold rounded-lg transition-colors flex items-center justify-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  <X size={18} />
                  {cancelling ? 'Cancelling...' : 'Cancel Order'}
                </button>
              )}
            </div>
          </div>
        </div>
        </>
        )}
      </div>
    </div>
  );
}
