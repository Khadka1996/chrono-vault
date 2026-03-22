'use client';

import { useState, useMemo } from 'react';
import { X, Zap, Calendar, DollarSign, TrendingUp, AlertCircle } from 'lucide-react';

export default function AuctionModal({ product, onClose, onSuccess }) {
  const [loading, setLoading] = useState(false);
  const [formData, setFormData] = useState({
    startPrice: product?.auction?.startPrice || '',
    minIncrement: product?.auction?.minIncrement || '10',
    startTime: product?.auction?.startTime ? new Date(product.auction.startTime).toISOString().slice(0, 16) : '',
    endTime: product?.auction?.endTime ? new Date(product.auction.endTime).toISOString().slice(0, 16) : '',
  });
  const [errors, setErrors] = useState({});

  // Check if product is eligible for auction
  const isProductEligible = useMemo(() => {
    return product?.status === 'available' && product?.quantity === 1;
  }, [product]);

  const eligibilityErrors = useMemo(() => {
    const issues = [];
    if (product?.status !== 'available') {
      issues.push(`Product status must be 'available' (currently '${product?.status}')`);
    }
    if (product?.quantity !== 1) {
      issues.push(`Product must have exactly 1 unit in stock (currently ${product?.quantity})`);
    }
    return issues;
  }, [product]);

  const validateForm = () => {
    const newErrors = {};
    
    if (!formData.startPrice || parseFloat(formData.startPrice) <= 0) {
      newErrors.startPrice = 'Start price must be greater than 0';
    }
    
    if (!formData.minIncrement || parseFloat(formData.minIncrement) <= 0) {
      newErrors.minIncrement = 'Minimum increment must be greater than 0';
    }
    
    if (!formData.startTime) {
      newErrors.startTime = 'Start time is required';
    }
    
    if (!formData.endTime) {
      newErrors.endTime = 'End time is required';
    }
    
    if (formData.startTime && formData.endTime) {
      const start = new Date(formData.startTime);
      const end = new Date(formData.endTime);
      
      if (end <= start) {
        newErrors.endTime = 'End time must be after start time';
      }
      
      if (start < new Date()) {
        newErrors.startTime = 'Start time cannot be in the past';
      }
    }
    
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (!validateForm()) return;
    
    setLoading(true);
    
    try {
      // Determine whether this is a fresh enable or a re-auction
      const isReauction = !!(product && product.auction && product.auction.status === 'ended');
      const url = isReauction
        ? `/api/admin/${product._id}/reauction`
        : `/api/admin/enable`;

      const bodyPayload = isReauction
        ? {
            startPrice: parseFloat(formData.startPrice),
            minIncrement: parseFloat(formData.minIncrement),
            startTime: new Date(formData.startTime).toISOString(),
            endTime: new Date(formData.endTime).toISOString(),
          }
        : {
            productId: product._id,
            startPrice: parseFloat(formData.startPrice),
            minIncrement: parseFloat(formData.minIncrement),
            startTime: new Date(formData.startTime).toISOString(),
            endTime: new Date(formData.endTime).toISOString(),
          };

      const resp = await fetch(url, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify(bodyPayload),
      });

      if (!resp.ok) {
        const error = await resp.json().catch(() => ({}));
        throw new Error(error.message || 'Failed to enable/re-enable auction');
      }
      
      onSuccess?.();
      onClose?.();
    } catch (err) {
      console.error('Error enabling auction:', err);
      setErrors({ form: err.message });
    } finally {
      setLoading(false);
    }
  };

  const formatPrice = (amount, currency = 'USD') => {
    const symbols = { USD: '$', EUR: '€', GBP: '£', NPR: 'Rs' };
    return `${symbols[currency] || '$'}${(amount || 0).toFixed(2)}`;
  };

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
      <div className="bg-slate-900 border border-slate-700 rounded-lg max-w-md w-full max-h-[90vh] overflow-y-auto flex flex-col">
        {/* Header - Sticky */}
        <div className="flex items-center justify-between mb-6 p-6 pb-4 border-b border-slate-700 sticky top-0 bg-slate-900">
          <div className="flex items-center gap-3">
            <Zap size={24} className="text-green-500" />
            <h2 className="text-xl font-bold text-white">Enable Auction</h2>
          </div>
          <button
            onClick={onClose}
            className="p-2 hover:bg-slate-800 rounded-lg transition-colors text-slate-400"
          >
            <X size={20} />
          </button>
        </div>

        {/* Scrollable Content */}
        <div className="px-6 pb-6 space-y-4 flex-1 overflow-y-auto">

        {/* Product Info */}
        <div className="bg-slate-800/50 border border-slate-700 rounded-lg p-4 mb-6">
          <p className="text-sm text-slate-400">Product</p>
          <p className="font-semibold text-white mt-1">{product?.title}</p>
          <p className="text-sm text-slate-400 mt-2">Current Price: {formatPrice(product?.price, product?.currency)}</p>
          <p className="text-sm text-slate-400 mt-1">Stock: {product?.quantity} unit(s)</p>
          <p className="text-sm text-slate-400 mt-1">Status: <span className={`font-semibold ${product?.status === 'available' ? 'text-green-400' : 'text-red-400'}`}>{product?.status}</span></p>
        </div>

        {/* Eligibility Check */}
        {!isProductEligible && (
          <div className="bg-red-600/20 border border-red-500/30 rounded-lg p-3 mb-6 flex gap-2">
            <AlertCircle size={20} className="text-red-400 flex-shrink-0 mt-0.5" />
            <div className="flex-1">
              <p className="text-red-300 text-sm font-semibold mb-1">Product Not Eligible for Auction</p>
              <ul className="text-red-200 text-xs space-y-1">
                {eligibilityErrors.map((error, idx) => (
                  <li key={idx}>• {error}</li>
                ))}
              </ul>
            </div>
          </div>
        )}

        {/* Form */}
        <form id="auction-form" onSubmit={isProductEligible ? handleSubmit : (e) => e.preventDefault()} className="space-y-4">
          {errors.form && (
            <div className="bg-red-600/20 border border-red-500/30 rounded-lg p-3 text-red-300 text-sm">
              {errors.form}
            </div>
          )}

          {/* Start Price */}
          <div>
            <label className="block text-sm font-medium text-slate-300 mb-2 flex items-center gap-2">
              <DollarSign size={16} className="text-green-500" />
              Starting Bid Price
            </label>
            <input
              type="number"
              step="0.01"
              min="0"
              value={formData.startPrice}
              onChange={(e) => {
                setFormData({ ...formData, startPrice: e.target.value });
                if (errors.startPrice) setErrors({ ...errors, startPrice: '' });
              }}
              disabled={!isProductEligible || loading}
              className={`w-full px-3 py-2 bg-slate-800 border rounded-lg text-white focus:outline-none transition-colors ${
                !isProductEligible ? 'bg-slate-900 border-slate-700 opacity-50 cursor-not-allowed' :
                errors.startPrice
                  ? 'border-red-500 focus:border-red-500'
                  : 'border-slate-700 focus:border-green-500'
              }`}
              placeholder="Enter starting bid"
            />
            {errors.startPrice && (
              <p className="text-red-400 text-xs mt-1">{errors.startPrice}</p>
            )}
          </div>

          {/* Min Increment */}
          <div>
            <label className="block text-sm font-medium text-slate-300 mb-2 flex items-center gap-2">
              <TrendingUp size={16} className="text-blue-500" />
              Minimum Bid Increment
            </label>
            <input
              type="number"
              step="0.01"
              min="0"
              value={formData.minIncrement}
              onChange={(e) => {
                setFormData({ ...formData, minIncrement: e.target.value });
                if (errors.minIncrement) setErrors({ ...errors, minIncrement: '' });
              }}
              disabled={!isProductEligible || loading}
              className={`w-full px-3 py-2 bg-slate-800 border rounded-lg text-white focus:outline-none transition-colors ${
                !isProductEligible ? 'bg-slate-900 border-slate-700 opacity-50 cursor-not-allowed' :
                errors.minIncrement
                  ? 'border-red-500 focus:border-red-500'
                  : 'border-slate-700 focus:border-blue-500'
              }`}
              placeholder="e.g., 10"
            />
            {errors.minIncrement && (
              <p className="text-red-400 text-xs mt-1">{errors.minIncrement}</p>
            )}
          </div>

          {/* Start Time */}
          <div>
            <label className="block text-sm font-medium text-slate-300 mb-2 flex items-center gap-2">
              <Calendar size={16} className="text-purple-500" />
              Auction Start Time
            </label>
            <input
              type="datetime-local"
              value={formData.startTime}
              onChange={(e) => {
                setFormData({ ...formData, startTime: e.target.value });
                if (errors.startTime) setErrors({ ...errors, startTime: '' });
              }}
              disabled={!isProductEligible || loading}
              className={`w-full px-3 py-2 bg-slate-800 border rounded-lg text-white focus:outline-none transition-colors ${
                !isProductEligible ? 'bg-slate-900 border-slate-700 opacity-50 cursor-not-allowed' :
                errors.startTime
                  ? 'border-red-500 focus:border-red-500'
                  : 'border-slate-700 focus:border-purple-500'
              }`}
            />
            {errors.startTime && (
              <p className="text-red-400 text-xs mt-1">{errors.startTime}</p>
            )}
          </div>

          {/* End Time */}
          <div>
            <label className="block text-sm font-medium text-slate-300 mb-2 flex items-center gap-2">
              <Calendar size={16} className="text-orange-500" />
              Auction End Time
            </label>
            <input
              type="datetime-local"
              value={formData.endTime}
              onChange={(e) => {
                setFormData({ ...formData, endTime: e.target.value });
                if (errors.endTime) setErrors({ ...errors, endTime: '' });
              }}
              disabled={!isProductEligible || loading}
              className={`w-full px-3 py-2 bg-slate-800 border rounded-lg text-white focus:outline-none transition-colors ${
                !isProductEligible ? 'bg-slate-900 border-slate-700 opacity-50 cursor-not-allowed' :
                errors.endTime
                  ? 'border-red-500 focus:border-red-500'
                  : 'border-slate-700 focus:border-orange-500'
              }`}
            />
            {errors.endTime && (
              <p className="text-red-400 text-xs mt-1">{errors.endTime}</p>
            )}
          </div>
        </form>
        </div>

        {/* Sticky Footer */}
        <div className="border-t border-slate-700 p-6 bg-slate-900 sticky bottom-0">
          <div className="flex gap-3">
            <button
              type="button"
              onClick={onClose}
              className="flex-1 px-4 py-2 bg-slate-800 hover:bg-slate-700 text-white rounded-lg transition-colors font-medium"
            >
              Cancel
            </button>
            <button
              type="submit"
              form="auction-form"
              disabled={loading || !isProductEligible}
              className={`flex-1 px-4 py-2 rounded-lg transition-colors font-medium flex items-center justify-center gap-2 ${
                !isProductEligible
                  ? 'bg-slate-700 text-slate-500 cursor-not-allowed opacity-50'
                  : 'bg-green-600 hover:bg-green-700 disabled:bg-green-700/50 text-white'
              }`}
            >
              {loading ? (
                <>
                  <div className="animate-spin h-4 w-4 border-2 border-white border-t-transparent rounded-full" />
                  Enabling...
                </>
              ) : (
                <>
                  <Zap size={18} />
                  Enable Auction
                </>
              )}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
