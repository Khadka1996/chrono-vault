"use client";

import { useEffect, useState, useRef } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { useRouter, useSearchParams, useParams } from 'next/navigation';
import { authAPI } from '../../utils/api';
import { convertImageKey } from '../../../lib/imageHelper';
import { 
  Clock, 
  Eye, 
  Gavel, 
  Shield, 
  DollarSign, 
  AlertCircle, 
  ArrowLeft, 
  CheckCircle,
  TrendingUp,
  Users,
  Calendar,
  Package
} from 'lucide-react';

const API_BASE = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000/api';

function isValidImageSrc(src) {
  if (!src || typeof src !== 'string') return false;
  const s = src.trim();
  return (
    s.startsWith('http://') ||
    s.startsWith('https://') ||
    s.startsWith('//') ||
    s.startsWith('/') ||
    s.startsWith('data:')
  );
}

export default function Page() {
  const { id } = useParams();
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [secondsLeft, setSecondsLeft] = useState(null);
  const [selectedImageIndex, setSelectedImageIndex] = useState(0);
  const intervalRef = useRef(null);
  const router = useRouter();
  const searchParams = useSearchParams();
  const [showBidForm, setShowBidForm] = useState(false);
  const [bidAmount, setBidAmount] = useState('');
  const [bidLoading, setBidLoading] = useState(false);
  const [bidError, setBidError] = useState(null);
  const [bidSuccess, setBidSuccess] = useState(null);
  const [bidHistory, setBidHistory] = useState([]);

  useEffect(() => {
    let mounted = true;
    const load = async () => {
      setLoading(true);
      try {
        const [auctionRes, historyRes] = await Promise.all([
          fetch(`${API_BASE}/auctions/${id}`),
          fetch(`${API_BASE}/auctions/${id}/bids`)
        ]);
        
        const auctionJson = await auctionRes.json().catch(() => ({}));
        
        if (mounted) {
          if (auctionRes.ok && auctionJson?.data) {
            console.log('[Auction Loaded]', {
              hasProduct: !!auctionJson.data?.product,
              hasPrimaryImage: !!auctionJson.data?.product?.primaryImage,
              primaryImageKeys: auctionJson.data?.product?.primaryImage ? Object.keys(auctionJson.data.product.primaryImage) : [],
              hasSecondaryImages: !!auctionJson.data?.product?.secondaryImages,
              secondaryLength: auctionJson.data?.product?.secondaryImages?.length,
              product: auctionJson.data?.product
            });
            setData(auctionJson.data);
            const end = auctionJson.data?.auction?.endTime ? new Date(auctionJson.data.auction.endTime).getTime() : null;
            if (end) setSecondsLeft(Math.max(0, Math.floor((end - Date.now()) / 1000)));
          } else {
            let msg = auctionJson?.message || `HTTP ${auctionRes.status}`;
            if (auctionJson?.errors && Array.isArray(auctionJson.errors)) {
              const details = auctionJson.errors.map(e => `${e.path ? e.path+': ' : ''}${e.message}`).join('; ');
              msg += ` — ${details}`;
            }
            console.warn('[Auction Detail]', { id, status: auctionRes.status, message: msg, response: auctionJson });
            setData({ __errorMessage: msg });
          }
        }

        // Load bid history
        if (historyRes.ok) {
          const historyJson = await historyRes.json();
          if (mounted && historyJson?.data) {
            setBidHistory(historyJson.data);
          }
        }
      } catch (e) {
        console.error('Failed to load auction:', e);
        if (mounted) setData({ __errorMessage: `Network error: ${e.message}` });
      } finally {
        if (mounted) setLoading(false);
      }
    };

    load();

    // Track view once
    (async () => {
      try {
        await fetch(`${API_BASE}/auctions/${id}/track-view`, { method: 'POST' });
      } catch (e) { /* ignore */ }
    })();

    return () => { mounted = false; };
  }, [id]);

  useEffect(() => {
    if (secondsLeft === null) return;
    if (intervalRef.current) clearInterval(intervalRef.current);
    intervalRef.current = setInterval(() => {
      setSecondsLeft(s => (s > 0 ? s - 1 : 0));
    }, 1000);
    return () => clearInterval(intervalRef.current);
  }, [secondsLeft]);

  // If user navigated with ?action=bid, check auth and show bid form or redirect to login
  useEffect(() => {
    const action = searchParams?.get?.('action');
    if (action !== 'bid') return;

    (async () => {
      try {
        await authAPI.checkAuth();
        setShowBidForm(true);
        window.scrollTo({ top: 600, behavior: 'smooth' });
      } catch (err) {
        // Not authenticated -> redirect to login with next param
        router.push(`/auth/login?next=/auctions/${id}`);
      }
    })();
  }, [searchParams, id, router]);

  const formatTime = (sec) => {
    if (sec === null) return 'Calculating...';
    if (sec === 0) return 'Ending Soon!';
    const weeks = Math.floor(sec / 604800);
    let rem = sec % 604800;
    const days = Math.floor(rem / 86400);
    rem = rem % 86400;
    const hours = Math.floor(rem / 3600);
    rem = rem % 3600;
    const minutes = Math.floor(rem / 60);
    const seconds = rem % 60;
    if (weeks > 0) return `${weeks}w ${days}d ${hours}h ${minutes}m`;
    if (days > 0) return `${days}d ${hours}h ${minutes}m`;
    return `${String(hours).padStart(2,'0')}:${String(minutes).padStart(2,'0')}:${String(seconds).padStart(2,'0')}`;
  };

  const formatCurrency = (amount, currency = 'USD') => {
    const currencySymbols = {
      'USD': '$',
      'EUR': '€',
      'GBP': '£',
      'NPR': 'Rs.',
      'INR': '₹'
    };
    const symbol = currencySymbols[currency] || currency;
    return `${symbol}${amount.toLocaleString()}`;
  };

  const submitBid = async (e) => {
    e?.preventDefault?.();
    setBidError(null);
    setBidSuccess(null);
    const amount = parseFloat(bidAmount);
    if (Number.isNaN(amount) || amount <= 0) {
      setBidError('Enter a valid bid amount');
      return;
    }
    setBidLoading(true);
    try {
      const res = await fetch(`${API_BASE}/auctions/${id}/bid`, {
        method: 'POST',
        credentials: 'include',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ amount })
      });
      const json = await res.json();
      if (!res.ok) {
        if (res.status === 401) {
          router.push(`/auth/login?next=/auctions/${id}`);
          return;
        }
        setBidError(json?.message || 'Failed to place bid');
      } else {
        setBidSuccess('🎉 Bid placed successfully!');
        // Update local data
        setData(d => ({ 
          ...d, 
          auction: { 
            ...d.auction, 
            bidsCount: (d.auction?.bidsCount || 0) + 1,
            startPrice: amount
          } 
        }));
        // Add to bid history
        setBidHistory(prev => [{
          amount,
          bidderName: 'You',
          createdAt: new Date().toISOString()
        }, ...prev]);
        setBidAmount('');
        setTimeout(() => setBidSuccess(null), 5000);
      }
    } catch (err) {
      setBidError('Network error placing bid');
    } finally {
      setBidLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-amber-950 p-8">
        <div className="max-w-6xl mx-auto">
          <div className="animate-pulse">
            <div className="h-8 bg-amber-900/30 rounded-lg w-32 mb-6" />
            <div className="grid md:grid-cols-2 gap-8">
              <div className="h-96 bg-amber-900/30 rounded-xl" />
              <div className="space-y-6">
                <div className="h-10 bg-amber-900/30 rounded-lg w-3/4" />
                <div className="h-6 bg-amber-900/20 rounded-lg w-1/2" />
                <div className="h-24 bg-amber-900/20 rounded-lg" />
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (!data) return (
    <div className="min-h-screen bg-amber-950 flex items-center justify-center p-8">
      <div className="text-center">
        <AlertCircle className="w-16 h-16 text-amber-600 mx-auto mb-4" />
        <h1 className="text-2xl font-bold text-amber-100 mb-2">Auction Not Found</h1>
        <p className="text-amber-400 mb-6">The auction you're looking for doesn't exist or has been removed.</p>
        <Link href="/auctions" className="inline-flex items-center gap-2 px-6 py-3 bg-gradient-to-r from-amber-800 to-amber-700 text-amber-50 rounded-lg hover:from-amber-700 hover:to-amber-600 transition-all">
          <ArrowLeft size={18} />
          Back to Auctions
        </Link>
      </div>
    </div>
  );

  if (data.__errorMessage) return (
    <div className="min-h-screen bg-amber-950 p-8">
      <div className="max-w-6xl mx-auto">
        <Link href="/auctions" className="inline-flex items-center gap-2 text-amber-400 hover:text-amber-300 mb-8">
          <ArrowLeft size={18} />
          Back to Auctions
        </Link>
        
        <div className="bg-gradient-to-br from-amber-900/40 to-amber-800/20 backdrop-blur-sm rounded-xl border border-amber-700/50 p-8">
          <div className="flex items-center gap-4 mb-6">
            <div className="p-3 bg-amber-800/50 rounded-lg">
              <AlertCircle className="w-8 h-8 text-amber-400" />
            </div>
            <div>
              <h1 className="text-2xl font-bold text-amber-100 mb-2">Error Loading Auction</h1>
              <div className="text-amber-400 mb-4">{data.__errorMessage}</div>
            </div>
          </div>
          <div className="text-sm text-amber-500 mb-4">
            Auction ID: <code className="bg-amber-900/50 px-2 py-1 rounded">{id}</code>
          </div>
          <Link href="/auctions" className="inline-flex items-center gap-2 px-6 py-3 bg-gradient-to-r from-amber-800 to-amber-700 text-amber-50 rounded-lg hover:from-amber-700 hover:to-amber-600 transition-all">
            Browse All Auctions
          </Link>
        </div>
      </div>
    </div>
  );

  const product = data;

  const getAuctionStatus = () => {
    if (secondsLeft === 0) return { label: 'Ending Soon', color: 'bg-amber-500/20 text-amber-300 border-amber-500/40' };
    if (secondsLeft < 3600) return { label: 'Last Chance', color: 'bg-amber-600/20 text-amber-300 border-amber-600/40' };
    return { label: 'Live Now', color: 'bg-gradient-to-r from-amber-600/20 to-amber-500/20 text-amber-300 border-amber-600/40' };
  };

  const status = getAuctionStatus();

  return (
    <div className="min-h-screen bg-amber-950">
      {/* Header */}
      <div className="bg-gradient-to-r from-amber-900 to-amber-800/80 border-b border-amber-700/50">
        <div className="max-w-6xl mx-auto px-6 py-4">
          <div className="flex items-center justify-between">
            <Link href="/auctions" className="inline-flex items-center gap-2 text-amber-300 hover:text-amber-100 transition-colors">
              <ArrowLeft size={18} />
              Back to Auctions
            </Link>
            <div className="flex items-center gap-4">
              <div className="flex items-center gap-2 text-sm text-amber-400">
                <Clock size={14} />
                <span className="font-mono">{formatTime(secondsLeft)}</span>
              </div>
              <div className={`px-3 py-1 rounded-lg border ${status.color} backdrop-blur-sm flex items-center gap-2`}>
                <div className="w-2 h-2 bg-current rounded-full animate-pulse" />
                <span className="text-xs font-bold">{status.label}</span>
              </div>
            </div>
          </div>
        </div>
      </div>

      <div className="max-w-6xl mx-auto px-6 py-8">
        <div className="grid md:grid-cols-2 gap-8">
          {/* Left Column - Image & Basic Info */}
          <div>
            {/* Image Gallery */}
            <div>
              {/* Main Image */}
              <div className="relative aspect-square bg-gradient-to-br from-amber-900 to-amber-800 rounded-2xl overflow-hidden border border-amber-700/50 mb-4">
                {selectedImageIndex === 0 ? (
                  // Primary image - check multiple possible sources
                  product.primaryImage?.key || product.primaryImage?.url || product.primaryImage?.thumbnail || product.image ? (
                    <Image 
                      src={convertImageKey(product.primaryImage?.key || product.primaryImage?.url || product.primaryImage?.thumbnail || product.image)} 
                      alt={product.title} 
                      fill 
                      className="object-cover"
                      sizes="(max-width: 768px) 100vw, 50vw"
                      priority
                      onError={(e) => {
                        e.target.style.display = 'none';
                      }}
                    />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center">
                      <Package className="w-20 h-20 text-amber-700" />
                    </div>
                  )
                ) : (
                  // Secondary image
                  product.secondaryImages && product.secondaryImages[selectedImageIndex - 1] ? (
                    product.secondaryImages[selectedImageIndex - 1].key || 
                    product.secondaryImages[selectedImageIndex - 1].url || 
                    product.secondaryImages[selectedImageIndex - 1].thumbnail ? (
                      <Image 
                        src={convertImageKey(product.secondaryImages[selectedImageIndex - 1].key || product.secondaryImages[selectedImageIndex - 1].url || product.secondaryImages[selectedImageIndex - 1].thumbnail)} 
                        alt={`Product Image ${selectedImageIndex}`} 
                        fill 
                        className="object-cover"
                        sizes="(max-width: 768px) 100vw, 50vw"
                        priority
                        onError={(e) => {
                          e.target.style.display = 'none';
                        }}
                      />
                    ) : (
                      <div className="w-full h-full flex items-center justify-center">
                        <Package className="w-20 h-20 text-amber-700" />
                      </div>
                    )
                  ) : (
                    <div className="w-full h-full flex items-center justify-center">
                      <Package className="w-20 h-20 text-amber-700" />
                    </div>
                  )
                )}
              </div>

              {/* Thumbnail Gallery */}
              {(product.secondaryImages && Array.isArray(product.secondaryImages) && product.secondaryImages.length > 0) && (
                <div className="flex gap-3 pb-6 overflow-x-auto">
                  {/* Primary Image Thumbnail */}
                  <button
                    onClick={() => setSelectedImageIndex(0)}
                    className={`relative w-20 h-20 flex-shrink-0 rounded-lg border-2 overflow-hidden transition-all ${
                      selectedImageIndex === 0 ? 'border-amber-400' : 'border-amber-700/50'
                    }`}
                  >
                    {product.primaryImage?.key || product.primaryImage?.url || product.primaryImage?.thumbnail || product.image ? (
                      <Image 
                        src={convertImageKey(product.primaryImage?.key || product.primaryImage?.url || product.primaryImage?.thumbnail || product.image)} 
                        alt="Primary"
                        fill
                        className="object-cover"
                        sizes="80px"
                        onError={(e) => {
                          e.target.style.display = 'none';
                        }}
                      />
                    ) : (
                      <div className="w-full h-full flex items-center justify-center bg-amber-900/50">
                        <Package className="w-6 h-6 text-amber-600" />
                      </div>
                    )}
                  </button>

                  {/* Secondary Images Thumbnails */}
                  {product.secondaryImages && Array.isArray(product.secondaryImages) && product.secondaryImages.map((img, idx) => (
                    <button
                      key={idx}
                      onClick={() => setSelectedImageIndex(idx + 1)}
                      className={`relative w-20 h-20 flex-shrink-0 rounded-lg border-2 overflow-hidden transition-all ${
                        selectedImageIndex === idx + 1 ? 'border-amber-400' : 'border-amber-700/50'
                      }`}
                    >
                      {img.key || img.url || img.thumbnail ? (
                        <Image 
                          src={convertImageKey(img.key || img.url || img.thumbnail)} 
                          alt={`Image ${idx + 1}`}
                          fill
                          className="object-cover"
                          sizes="80px"
                          onError={(e) => {
                            e.target.style.display = 'none';
                          }}
                        />
                      ) : (
                        <div className="w-full h-full flex items-center justify-center bg-amber-900/50">
                          <Package className="w-6 h-6 text-amber-600" />
                        </div>
                      )}
                    </button>
                  ))}
                </div>
              )}
            </div>

            {/* Quick Stats */}
            <div className="grid grid-cols-3 gap-4 mb-8">
              <div className="bg-gradient-to-br from-amber-900/40 to-amber-800/20 backdrop-blur-sm rounded-xl border border-amber-700/50 p-4 text-center">
                <div className="text-2xl font-bold text-amber-300 mb-1">
                  {product.auction?.bidsCount || 0}
                </div>
                <div className="text-sm text-amber-400 flex items-center justify-center gap-1">
                  <Gavel size={14} />
                  Bids
                </div>
              </div>
              
              <div className="bg-gradient-to-br from-amber-900/40 to-amber-800/20 backdrop-blur-sm rounded-xl border border-amber-700/50 p-4 text-center">
                <div className="text-2xl font-bold text-amber-300 mb-1">
                  {product.auction?.viewCount?.toLocaleString() || '0'}
                </div>
                <div className="text-sm text-amber-400 flex items-center justify-center gap-1">
                  <Eye size={14} />
                  Views
                </div>
              </div>
              
              <div className="bg-gradient-to-br from-amber-900/40 to-amber-800/20 backdrop-blur-sm rounded-xl border border-amber-700/50 p-4 text-center">
                <div className="text-2xl font-bold text-amber-300 mb-1">
                  {formatCurrency(product.auction?.startPrice || 0, product.currency)}
                </div>
                <div className="text-sm text-amber-400 flex items-center justify-center gap-1">
                  <DollarSign size={14} />
                  Current
                </div>
              </div>
            </div>

            {/* Authentication Badge */}
            <div className="bg-gradient-to-r from-amber-900/30 to-amber-800/10 backdrop-blur-sm rounded-xl border border-amber-700/50 p-4 flex items-start gap-4">
              <div className="p-2 bg-gradient-to-br from-amber-800/40 to-amber-700/30 rounded-lg">
                <Shield className="w-6 h-6 text-amber-400" />
              </div>
              <div>
                <h4 className="font-bold text-amber-50 mb-2">Authenticity Guaranteed</h4>
                <p className="text-sm text-amber-400">This item has been professionally verified and authenticated by our experts.</p>
              </div>
            </div>
          </div>

          {/* Right Column - Details & Bidding */}
          <div>
            {/* Title & Category */}
            <div className="mb-6">
              <div className="flex items-center gap-3 mb-3">
                {product.category?.name && (
                  <span className="px-3 py-1 bg-amber-800/30 text-amber-400 text-sm rounded-full border border-amber-700/50">
                    {product.category.name}
                  </span>
                )}
                {product.condition && (
                  <span className="px-3 py-1 bg-amber-800/30 text-amber-300 text-sm rounded-full border border-amber-700/50">
                    {product.condition}
                  </span>
                )}
              </div>
              <h1 className="text-3xl font-bold text-amber-50 mb-3">{product.title}</h1>
              <div className="flex items-center gap-4 text-amber-400">
                <div className="flex items-center gap-2">
                  <Calendar size={16} />
                  <span className="text-sm">Ends: {product.auction?.endTime ? new Date(product.auction.endTime).toLocaleDateString() : 'N/A'}</span>
                </div>
                <div className="flex items-center gap-2">
                  <Package size={16} />
                  <span className="text-sm">Item ID: {product._id?.slice(-8) || 'N/A'}</span>
                </div>
              </div>
            </div>

            {/* Current Bid Section */}
            <div className="bg-gradient-to-br from-amber-900/40 to-amber-800/20 backdrop-blur-sm rounded-2xl border border-amber-700/50 p-6 mb-6">
              <div className="flex items-center justify-between mb-6">
                <div>
                  <div className="text-sm text-amber-400 mb-1">Current Bid</div>
                  <div className="text-4xl font-bold text-amber-100">
                    {formatCurrency(product.auction?.startPrice || 0, product.currency)}
                  </div>
                </div>
                <div className="text-right">
                  <div className="text-sm text-amber-400 mb-1">Time Remaining</div>
                  <div className="text-2xl font-bold font-mono text-amber-300">
                    {formatTime(secondsLeft)}
                  </div>
                </div>
              </div>

              {/* Bid Form */}
              <div className="space-y-4">
                {!showBidForm ? (
                  <button
                    onClick={() => setShowBidForm(true)}
                    className="w-full py-4 bg-gradient-to-r from-amber-600 to-amber-500 hover:from-amber-500 hover:to-amber-400 text-amber-950 font-bold rounded-xl text-lg transition-all duration-300 shadow-lg shadow-amber-900/20"
                  >
                    Place Your Bid
                  </button>
                ) : (
                  <form onSubmit={submitBid} className="space-y-4">
                    <div>
                      <label className="block text-sm font-medium text-amber-300 mb-2">Your Bid Amount</label>
                      <div className="relative">
                        <div className="absolute left-4 top-1/2 -translate-y-1/2 text-amber-400">
                          <DollarSign size={20} />
                        </div>
                        <input
                          type="number"
                          step="0.01"
                          min={product.auction?.startPrice ? product.auction.startPrice + 1 : 1}
                          value={bidAmount}
                          onChange={e => setBidAmount(e.target.value)}
                          className="w-full pl-12 pr-4 py-4 bg-amber-900/50 border border-amber-700/50 rounded-xl text-amber-100 placeholder-amber-500 focus:outline-none focus:border-amber-500 focus:ring-2 focus:ring-amber-500/30"
                          placeholder={`Enter amount above ${formatCurrency(product.auction?.startPrice || 0, product.currency)}`}
                          autoFocus
                        />
                      </div>
                    </div>
                    
                    {bidError && (
                      <div className="p-3 bg-gradient-to-r from-amber-800/30 to-amber-700/20 rounded-lg border border-amber-600/50 text-amber-300 flex items-center gap-2">
                        <AlertCircle size={16} />
                        {bidError}
                      </div>
                    )}
                    
                    {bidSuccess && (
                      <div className="p-3 bg-gradient-to-r from-amber-800/30 to-amber-700/20 rounded-lg border border-emerald-600/50 text-emerald-300 flex items-center gap-2">
                        <CheckCircle size={16} />
                        {bidSuccess}
                      </div>
                    )}

                    <div className="flex gap-3">
                      <button
                        type="submit"
                        disabled={bidLoading}
                        className="flex-1 py-4 bg-gradient-to-r from-amber-600 to-amber-500 hover:from-amber-500 hover:to-amber-400 text-amber-950 font-bold rounded-xl text-lg transition-all duration-300 disabled:opacity-50 disabled:cursor-not-allowed"
                      >
                        {bidLoading ? 'Placing Bid...' : 'Submit Bid'}
                      </button>
                      <button
                        type="button"
                        onClick={() => setShowBidForm(false)}
                        className="px-6 py-4 bg-gradient-to-r from-amber-800/30 to-amber-700/20 border border-amber-700/50 text-amber-300 rounded-xl hover:bg-amber-800/40 transition-colors"
                      >
                        Cancel
                      </button>
                    </div>
                  </form>
                )}
                
                {/* Bid Rules */}
                <div className="pt-4 border-t border-amber-800/50">
                  <div className="grid grid-cols-2 gap-4 text-xs text-amber-500">
                    <div className="flex items-center gap-2">
                      <CheckCircle size={12} />
                      <span>Secure Bidding</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <Clock size={12} />
                      <span>5-min Extension Rule</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <TrendingUp size={12} />
                      <span>Minimum Increment: $10</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <Users size={12} />
                      <span>Verified Bidders Only</span>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* Bid History */}
            {bidHistory.length > 0 && (
              <div className="bg-gradient-to-br from-amber-900/40 to-amber-800/20 backdrop-blur-sm rounded-2xl border border-amber-700/50 p-6 mb-6">
                <h3 className="text-lg font-bold text-amber-50 mb-4 flex items-center gap-2">
                  <Gavel size={18} />
                  Bid History
                </h3>
                <div className="space-y-3 max-h-60 overflow-y-auto pr-2">
                  {bidHistory.map((bid, index) => (
                    <div key={index} className="flex items-center justify-between p-3 bg-amber-900/30 rounded-lg border border-amber-800/30">
                      <div className="flex items-center gap-3">
                        <div className="w-8 h-8 bg-gradient-to-br from-amber-800 to-amber-700 rounded-full flex items-center justify-center text-xs font-bold text-amber-300">
                          {index + 1}
                        </div>
                        <div>
                          <div className="font-medium text-amber-100">{bid.bidderName || 'Anonymous Bidder'}</div>
                          <div className="text-xs text-amber-500">
                            {new Date(bid.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                          </div>
                        </div>
                      </div>
                      <div className="text-lg font-bold text-amber-300">
                        {formatCurrency(bid.amount, product.currency)}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Description & Details */}
        <div className="grid md:grid-cols-2 gap-8 mt-8">
          <div className="bg-gradient-to-br from-amber-900/40 to-amber-800/20 backdrop-blur-sm rounded-2xl border border-amber-700/50 p-6">
            <h3 className="text-lg font-bold text-amber-50 mb-4">Item Description</h3>
            <div className="prose prose-invert max-w-none">
              <p className="text-amber-300 leading-relaxed whitespace-pre-wrap">
                {product.description || 'No detailed description available for this item. Please contact the seller for more information.'}
              </p>
            </div>
          </div>

          <div className="bg-gradient-to-br from-amber-900/40 to-amber-800/20 backdrop-blur-sm rounded-2xl border border-amber-700/50 p-6">
            <h3 className="text-lg font-bold text-amber-50 mb-4">Auction Details</h3>
            <div className="space-y-4">
              <div className="flex justify-between py-3 border-b border-amber-800/50">
                <span className="text-amber-400">Starting Price</span>
                <span className="font-medium text-amber-100">
                  {formatCurrency(product.auction?.startPrice || 0, product.currency)}
                </span>
              </div>
              <div className="flex justify-between py-3 border-b border-amber-800/50">
                <span className="text-amber-400">Minimum Bid Increment</span>
                <span className="font-medium text-amber-100">
                  {formatCurrency(product.auction?.bidIncrement || 10, product.currency)}
                </span>
              </div>
              <div className="flex justify-between py-3 border-b border-amber-800/50">
                <span className="text-amber-400">Auction Started</span>
                <span className="font-medium text-amber-100">
                  {product.auction?.startTime ? new Date(product.auction.startTime).toLocaleDateString() : 'N/A'}
                </span>
              </div>
              <div className="flex justify-between py-3 border-b border-amber-800/50">
                <span className="text-amber-400">Auction Ends</span>
                <span className="font-medium text-amber-100">
                  {product.auction?.endTime ? new Date(product.auction.endTime).toLocaleString() : 'N/A'}
                </span>
              </div>
              <div className="flex justify-between py-3">
                <span className="text-amber-400">Reserve Price</span>
                <span className="font-medium text-amber-100">
                  {product.auction?.reservePrice 
                    ? formatCurrency(product.auction.reservePrice, product.currency) 
                    : 'No Reserve'}
                </span>
              </div>
            </div>
          </div>
        </div>

       
      </div>
    </div>
  );
}