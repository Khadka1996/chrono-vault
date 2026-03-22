'use client';

import { useState, useEffect, useRef, useCallback } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { 
  Zap, 
  Timer, 
  Eye, 
  Users, 
  TrendingUp, 
  AlertCircle,
  Clock,
  Gavel,
  DollarSign,
  ArrowRight,
  Shield,
  CheckCircle
} from 'lucide-react';

const fetchLiveAuctions = async () => {
  try {
    const res = await fetch('/api/auctions/live');
    if (!res.ok) throw new Error('Failed to fetch auctions');
    const data = await res.json();
    return data.success ? data.data : [];
  } catch (error) {
    console.error('Auction fetch error:', error);
    return [];
  }
};

export default function LiveAuction() {
  const [liveAuctions, setLiveAuctions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [timeLeft, setTimeLeft] = useState({});
  const [trackedAuctions, setTrackedAuctions] = useState(new Set());
  const auctionRefsRef = useRef({});

  // Track auction view
  const trackAuctionView = useCallback(async (auctionId) => {
    if (trackedAuctions.has(auctionId)) return;

    try {
      await fetch(`/api/auctions/${auctionId}/track-view`, { method: 'POST' });
      setTrackedAuctions(prev => new Set(prev).add(auctionId));
    } catch (err) {
      console.error('Failed to track auction view:', err);
    }
  }, [trackedAuctions]);

  // Setup Intersection Observer for auction view tracking
  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            const auctionId = entry.target.getAttribute('data-auction-id');
            if (auctionId) trackAuctionView(auctionId);
          }
        });
      },
      { threshold: 0.95 }
    );

    Object.values(auctionRefsRef.current).forEach((ref) => {
      if (ref) observer.observe(ref);
    });

    return () => observer.disconnect();
  }, [trackAuctionView]);

  useEffect(() => {
    const loadAuctions = async () => {
      setLoading(true);
      const auctions = await fetchLiveAuctions();
      setLiveAuctions(auctions);
      setLoading(false);
    };

    loadAuctions();
    const interval = setInterval(loadAuctions, 30000); // Refresh every 30 seconds
    return () => clearInterval(interval);
  }, []);

  useEffect(() => {
    const updateTimers = () => {
      const newTimeLeft = {};
      liveAuctions.forEach(product => {
        if (product.auction?.endTime) {
          const end = new Date(product.auction.endTime).getTime();
          const now = Date.now();
          const diffSeconds = Math.max(0, Math.floor((end - now) / 1000));
          newTimeLeft[product._id] = diffSeconds;
        }
      });
      setTimeLeft(newTimeLeft);
    };

    if (liveAuctions.length > 0) {
      updateTimers();
      const timer = setInterval(updateTimers, 1000);
      return () => clearInterval(timer);
    }
  }, [liveAuctions]);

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

  // Validate image srcs before passing to Next/Image to avoid "Invalid URL" errors
  const isValidImageSrc = (src) => {
    if (!src || typeof src !== 'string') return false;
    const s = src.trim();
    return (
      s.startsWith('http://') ||
      s.startsWith('https://') ||
      s.startsWith('//') ||
      s.startsWith('/') ||
      s.startsWith('data:')
    );
  };

  const formatTimeLeft = (auctionId) => {
    const sec = timeLeft[auctionId];
    if (typeof sec === 'undefined') return 'Calculating...';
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
    return `${String(hours).padStart(2, '0')}:${String(minutes).padStart(2, '0')}:${String(seconds).padStart(2, '0')}`;
  };

  const getAuctionStatus = (product) => {
    const sec = timeLeft[product._id];
    if (!sec || sec === 0) {
      return {
        label: 'ENDING SOON',
        color: 'bg-amber-500/20 text-amber-300 border-amber-500/40',
        textColor: 'text-amber-400'
      };
    }
    if (sec < 3600) {
      return {
        label: 'LAST CHANCE',
        color: 'bg-amber-600/20 text-amber-300 border-amber-600/40',
        textColor: 'text-amber-400'
      };
    }
    return {
      label: 'LIVE NOW',
      color: 'bg-gradient-to-r from-amber-600/20 to-amber-500/20 text-amber-300 border-amber-600/40',
      textColor: 'text-amber-300'
    };
  };

  // Don't show anything if no live auctions
  if (!loading && liveAuctions.length === 0) {
    return null;
  }

  if (loading) {
    return (
      <section className="relative px-4 md:px-6 py-12 md:py-16 bg-amber-950">
        <div className="max-w-7xl mx-auto">
          <div className="flex items-center justify-between mb-10">
            <div className="animate-pulse">
              <div className="h-10 bg-amber-900/30 rounded-lg w-64 mb-2" />
              <div className="h-6 bg-amber-900/20 rounded-lg w-96" />
            </div>
            <div className="h-10 bg-amber-900/30 rounded-lg w-32 animate-pulse" />
          </div>
          
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            {[...Array(3)].map((_, i) => (
              <div key={i} className="bg-gradient-to-br from-amber-900/30 to-amber-800/20 backdrop-blur-sm rounded-xl border border-amber-700/50 p-6 animate-pulse">
                <div className="h-48 bg-amber-800/30 rounded-lg mb-4" />
                <div className="h-6 bg-amber-800/30 rounded-lg mb-3 w-3/4" />
                <div className="h-4 bg-amber-800/30 rounded-lg mb-2 w-1/2" />
                <div className="h-8 bg-amber-800/30 rounded-lg mb-4" />
                <div className="h-6 bg-amber-800/30 rounded-lg w-2/3" />
              </div>
            ))}
          </div>
        </div>
      </section>
    );
  }

  return (
    <section className="relative px-4 md:px-6 py-12 md:py-16 bg-amber-950 overflow-hidden">
      {/* Background Effects */}
      <div className="absolute inset-0 -z-10">
        <div className="absolute inset-0 bg-gradient-to-b from-amber-900/20 via-amber-800/10 to-amber-950" />
        <div className="absolute top-1/4 left-1/4 w-96 h-96 bg-amber-600/5 rounded-full blur-3xl" />
        <div className="absolute bottom-1/4 right-1/4 w-96 h-96 bg-amber-400/3 rounded-full blur-3xl" />
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[800px] h-[800px] bg-gradient-to-r from-amber-600/10 to-amber-500/10 rounded-full blur-3xl" />
      </div>

      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="flex flex-col lg:flex-row items-start lg:items-center justify-between gap-6 mb-10">
          <div>
            <div className="inline-flex items-center gap-2 px-4 py-2 bg-gradient-to-r from-amber-700/20 to-amber-600/20 backdrop-blur-sm rounded-full border border-amber-600/30 mb-4">
              <div className="w-2 h-2 bg-amber-400 rounded-full animate-ping" />
              <Zap size={16} className="text-amber-400" />
              <span className="text-sm font-medium text-amber-300">Live Auctions</span>
            </div>
            
            <h2 className="text-3xl md:text-4xl font-bold text-amber-50 mb-3">
              Join the <span className="text-transparent bg-clip-text bg-gradient-to-r from-amber-400 via-amber-300 to-amber-200">Action</span>
            </h2>
            <p className="text-lg text-amber-200/70 max-w-2xl">
              Bid on exclusive historical artifacts and rare collectibles in real-time
            </p>
          </div>
          
          <Link
            href="/auctions"
            className="group flex items-center gap-3 px-6 py-3 bg-gradient-to-r from-amber-800/30 to-amber-700/20 rounded-lg border border-amber-700/50 hover:border-amber-600/50 text-amber-100 font-medium hover:bg-amber-800/30 transition-all"
          >
            <span>View All Auctions</span>
            <ArrowRight size={18} className="group-hover:translate-x-1 transition-transform" />
          </Link>
        </div>

       

        {/* Live Auctions Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {liveAuctions.map((product) => {
            const status = getAuctionStatus(product);
            const rawImage = product.primaryImage;
            const imageKey = rawImage && typeof rawImage === 'object'
              ? (rawImage.key || rawImage.url || rawImage.thumbnail)
              : rawImage;
            const imageUrl = imageKey && typeof imageKey === 'string' ? imageKey : null;
            const safeImageUrl = imageUrl && isValidImageSrc(imageUrl) ? imageUrl.trim() : null;
            
            return (
              <div
                key={product._id}
                ref={(el) => { if (el) auctionRefsRef.current[product._id] = el; }}
                data-auction-id={product._id}
                className="group relative bg-gradient-to-br from-amber-900/40 via-amber-800/20 to-amber-900/30 backdrop-blur-sm rounded-2xl border border-amber-700/50 shadow-xl overflow-hidden hover:shadow-2xl hover:shadow-amber-900/10 transition-all duration-500"
              >
                {/* Live Badge */}
                <div className="absolute top-4 left-4 z-10">
                  <div className={`px-3 py-1.5 rounded-lg border backdrop-blur-sm flex items-center gap-2 ${status.color}`}>
                    <div className="w-2 h-2 bg-current rounded-full animate-pulse" />
                    <span className="text-xs font-bold">{status.label}</span>
                  </div>
                </div>

                {/* Watch Count */}
                <div className="absolute top-4 right-4 z-10 flex items-center gap-1 px-3 py-1.5 bg-amber-900/60 backdrop-blur-sm rounded-lg border border-amber-700/50">
                  <Eye size={12} className="text-amber-400" />
                  <span className="text-xs font-medium text-amber-300">
                    {product.auction?.viewCount?.toLocaleString() || '0'}
                  </span>
                </div>

                {/* Auction Image */}
                <div className="relative h-56 bg-gradient-to-br from-amber-900 to-amber-800 overflow-hidden">
                  {safeImageUrl ? (
                    <Image
                      src={safeImageUrl}
                      alt={product.title || 'Auction Item'}
                      fill
                      className="object-cover group-hover:scale-105 transition-transform duration-500"
                      sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
                    />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center">
                      <div className="text-center">
                        <Gavel size={48} className="text-amber-700 mx-auto mb-3" />
                        <p className="text-amber-600 text-sm">Live Auction Item</p>
                      </div>
                    </div>
                  )}
                  
                  {/* Timer Overlay */}
                  <div className="absolute bottom-0 left-0 right-0 bg-gradient-to-t from-black/90 to-transparent p-4">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <Timer size={16} className="text-amber-400" />
                        <span className="text-sm text-amber-300">Ends in:</span>
                      </div>
                      <div className={`text-xl font-bold font-mono ${status.textColor}`}>
                        {formatTimeLeft(product._id)}
                      </div>
                    </div>
                  </div>
                </div>

                {/* Auction Details */}
                <div className="p-6">
                  {/* Product Info */}
                  <div className="mb-4">
                    <h3 className="text-xl font-bold text-amber-100 mb-2 line-clamp-2 group-hover:text-amber-50">
                      {product.title || 'Rare Collectible'}
                    </h3>
                    {product.category?.name && (
                      <div className="flex items-center gap-2 text-sm text-amber-400 mb-3">
                        <div className="w-2 h-2 bg-amber-400 rounded-full" />
                        {product.category.name}
                      </div>
                    )}
                  </div>

                  {/* Bid Information */}
                  <div className="space-y-4 mb-6">
                    <div className="flex items-center justify-between">
                      <div>
                        <div className="text-sm text-amber-400 mb-1">Current Bid</div>
                        <div className="text-2xl font-bold text-amber-100">
                          {formatCurrency(product.auction?.startPrice || 0, product.currency)}
                        </div>
                      </div>
                      <div className="text-right">
                        <div className="text-sm text-amber-400 mb-1">Bid Count</div>
                        <div className="text-xl font-bold text-amber-300 flex items-center gap-2">
                          <Gavel size={18} />
                          {product.auction?.bidsCount || 0}
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* Action Buttons */}
                  <div className="flex gap-3">
                    <Link
                      href={`/auctions/${product._id}`}
                      className="flex-1 py-3 bg-gradient-to-r from-amber-700 to-amber-600 hover:from-amber-600 hover:to-amber-500 text-amber-50 font-semibold rounded-lg text-center transition-all duration-300 group/btn"
                    >
                      <span className="flex items-center justify-center gap-2">
                        <Eye size={18} />
                        View Auction
                      </span>
                    </Link>
                    <Link
                      href={`/auctions/${product._id}?action=bid`}
                      className="flex-1 py-3 bg-gradient-to-r from-amber-600 to-amber-500 hover:from-amber-500 hover:to-amber-400 text-amber-950 font-bold rounded-lg text-center transition-all duration-300 group/btn shadow-lg shadow-amber-900/20"
                    >
                      <span className="flex items-center justify-center gap-2">
                        <Gavel size={18} />
                        Place Bid
                      </span>
                    </Link>
                  </div>

                  {/* Auction Rules */}
                  <div className="mt-4 pt-4 border-t border-amber-800/50">
                    <div className="flex items-center justify-between text-xs">
                      <div className="flex items-center gap-1 text-amber-500">
                        <Shield size={10} />
                        <span>Secure Bidding</span>
                      </div>
                      <div className="flex items-center gap-1 text-amber-500">
                        <CheckCircle size={10} />
                        <span>Auto-bid Available</span>
                      </div>
                      <div className="flex items-center gap-1 text-amber-500">
                        <Clock size={10} />
                        <span>5-min Extension</span>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            );
          })}
        </div>

        {/* No Auctions Message - This shouldn't show due to early return */}
        {liveAuctions.length === 0 && (
          <div className="text-center py-16">
            <div className="inline-flex flex-col items-center gap-4 p-8 bg-gradient-to-br from-amber-900/30 to-amber-800/10 backdrop-blur-sm rounded-2xl border border-amber-700/50 max-w-md mx-auto">
              <div className="w-20 h-20 bg-gradient-to-br from-amber-800/30 to-amber-700/20 rounded-full flex items-center justify-center">
                <AlertCircle size={32} className="text-amber-600/50" />
              </div>
              <h3 className="text-xl font-bold text-amber-100">No Live Auctions</h3>
              <p className="text-amber-400 mb-6">
                There are no active auctions at the moment. Check back soon for new listings!
              </p>
              <Link
                href="/auctions/scheduled"
                className="px-6 py-3 bg-gradient-to-r from-amber-800/30 to-amber-700/20 rounded-lg border border-amber-700/50 hover:border-amber-600/50 text-amber-100 font-medium hover:bg-amber-800/30 transition-all"
              >
                View Upcoming Auctions
              </Link>
            </div>
          </div>
        )}

     
      </div>
    </section>
  );
}