'use client';

import { useState, useEffect, useRef, useCallback, useMemo } from 'react';
import Link from 'next/link';
import { getProductImages } from '@/lib/imageHelper';
import { 
  Crown, 
  Sparkles, 
  Star, 
  ShoppingCart, 
  ArrowRight,
  Shield,
  Gem,
  Clock,
  Tag,
  TrendingUp,
  Package,
  MessageSquare
} from 'lucide-react';

// Cache key constants
const CACHE_KEYS = {
  DEALS: 'featured_deals_v1',
  RANKING: 'featured_ranking_v1',
  ARRIVALS: 'featured_arrivals_v1'
};

// 5 minutes cache duration
const CACHE_DURATION = 5 * 60 * 1000;

// Helper: Get data from cache
const getCachedData = (key) => {
  if (typeof window === 'undefined') return null;
  try {
    const cached = localStorage.getItem(key);
    if (!cached) return null;
    
    const { data, timestamp } = JSON.parse(cached);
    if (Date.now() - timestamp > CACHE_DURATION) {
      localStorage.removeItem(key);
      return null;
    }
    return data;
  } catch (e) {
    console.error('Cache read error:', e);
    return null;
  }
};

// Helper: Save to cache
const setCachedData = (key, data) => {
  if (typeof window === 'undefined') return;
  try {
    localStorage.setItem(key, JSON.stringify({
      data,
      timestamp: Date.now()
    }));
  } catch (e) {
    console.error('Cache write error:', e);
  }
};

// Optimized fetch with cache-first strategy
const fetchBackendData = async (endpoint, cacheKey) => {
  try {
    // Try cache first
    const cached = getCachedData(cacheKey);
    if (cached) return cached;

    // Fetch from backend with aggressive timeout
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 5000); // 5s timeout

    const res = await fetch(endpoint, {
      signal: controller.signal,
      // Add cache headers for browser caching
      headers: {
        'Cache-Control': 'max-age=300' // 5 minutes
      }
    });
    
    clearTimeout(timeout);
    if (!res.ok) throw new Error(`Failed to fetch ${endpoint}`);
    
    const data = await res.json();
    const result = data.success ? data : null;
    
    if (result) {
      setCachedData(cacheKey, result);
    }
    
    return result;
  } catch (error) {
    console.error('Fetch error:', error);
    // Return cache as fallback if fetch fails
    return getCachedData(cacheKey);
  }
};

export default function FeaturedProducts() {
  const [topDeals, setTopDeals] = useState([]);
  const [topRanking, setTopRanking] = useState([]);
  const [newArrivals, setNewArrivals] = useState([]);
  const [loading, setLoading] = useState(true);
  const [trackedProducts, setTrackedProducts] = useState(new Set());
  const productRefsRef = useRef({});

  // Track product view via Intersection Observer with batching
  const trackView = useCallback(async (productId) => {
    if (trackedProducts.has(productId)) return;

    try {
      // Fire and forget - don't wait for response
      navigator.sendBeacon(`/api/products/${productId}/track-view`);
      setTrackedProducts(prev => new Set(prev).add(productId));
    } catch (err) {
      console.error('Failed to track product view:', err);
    }
  }, [trackedProducts]);

  // Setup Intersection Observer for view tracking
  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            const productId = entry.target.getAttribute('data-product-id');
            if (productId) trackView(productId);
          }
        });
      },
      { threshold: 0.95 } // Track when 95% of product card is visible
    );

    // Observe all product refs
    Object.values(productRefsRef.current).forEach((ref) => {
      if (ref) observer.observe(ref);
    });

    return () => observer.disconnect();
  }, [trackView]);

  useEffect(() => {
    const loadAllData = async () => {
      setLoading(true);

      try {
        // Parallel optimized requests with caching
        const [dealsData, rankingData, arrivalsData] = await Promise.all([
          fetchBackendData(
            '/api/products?isFeatured=true&sortBy=discountPercentage&order=desc&limit=4&status=available',
            CACHE_KEYS.DEALS
          ),
          fetchBackendData(
            '/api/products?sortBy=rating&order=desc&limit=4&status=available',
            CACHE_KEYS.RANKING
          ),
          fetchBackendData(
            '/api/products?sortBy=createdAt&order=desc&limit=4&status=available',
            CACHE_KEYS.ARRIVALS
          )
        ]);

        if (dealsData?.data) setTopDeals(dealsData.data);
        if (rankingData?.data) setTopRanking(rankingData.data);
        if (arrivalsData?.data) setNewArrivals(arrivalsData.data);
      } catch (err) {
        console.error('Featured products loading error:', err);
      } finally {
        setLoading(false);
      }
    };

    loadAllData();
  }, []);

  const formatCurrency = (amount, currency = 'USD') => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: currency,
      minimumFractionDigits: 0,
      maximumFractionDigits: 0
    }).format(amount);
  };

  if (loading) {
    return (
      <section className="relative px-4 py-8 md:py-12 bg-amber-950">
        <div className="max-w-7xl mx-auto space-y-8">
          {[...Array(3)].map((_, sectionIndex) => (
            <div key={sectionIndex} className="animate-pulse">
              <div className="h-8 bg-amber-900/30 rounded-lg mb-6 w-1/2" />
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                {[...Array(4)].map((_, i) => (
                  <div key={i} className="p-3 bg-amber-900/20 rounded-lg">
                    <div className="w-full h-32 bg-amber-800/30 rounded-lg mb-3" />
                    <div className="h-4 bg-amber-800/30 rounded mb-2" />
                    <div className="h-3 bg-amber-800/30 rounded w-3/4" />
                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>
      </section>
    );
  }

  return (
    <section className="relative px-4 py-8 md:py-12 bg-amber-950">
      {/* Background Effects */}
      <div className="absolute inset-0 -z-10">
        <div className="absolute inset-0 bg-gradient-to-b from-amber-950 via-amber-900/5 to-amber-950" />
        <div className="absolute top-1/4 left-1/4 w-64 h-64 bg-amber-600/3 rounded-full blur-3xl" />
        <div className="absolute bottom-1/4 right-1/4 w-64 h-64 bg-amber-400/2 rounded-full blur-3xl" />
      </div>

      <div className="max-w-7xl mx-auto space-y-12">
        
        {/* Top Deals Section - Stacked First */}
        <div className="bg-gradient-to-br from-amber-900/40 to-amber-800/20 backdrop-blur-sm rounded-2xl border border-amber-700/50 p-6 shadow-xl">
          <div className="flex items-center justify-between mb-8">
            <div className="flex items-center gap-4">
              <div className="p-3 bg-gradient-to-br from-amber-600 to-amber-500 rounded-xl shadow-lg">
                <Tag size={24} className="text-amber-50" />
              </div>
              <div>
                <h3 className="text-2xl font-bold text-amber-50">Top Deals</h3>
                <p className="text-amber-400">Score the lowest prices on ChronoVault</p>
              </div>
            </div>
            <Link 
              href="/deals" 
              className="group flex items-center gap-2 px-4 py-2.5 bg-gradient-to-r from-amber-800/30 to-amber-700/20 rounded-lg border border-amber-700/50 hover:border-amber-600/50 text-amber-300 hover:text-amber-200 transition-all"
            >
              <span className="font-medium">View more</span>
              <ArrowRight size={16} className="group-hover:translate-x-1 transition-transform" />
            </Link>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            {topDeals.length > 0 ? topDeals.map((product) => {
              let imageUrl = null;
              try {
                const imgArray = getProductImages(product);
                imageUrl = imgArray.length > 0 ? imgArray[0] : null;
              } catch (e) {
                console.error('Image loading error:', e);
              }
              const discount = product.discountPercentage || 0;
              
              return (
                <Link
                  key={product._id}
                  href={`/products/${product.slug}`}
                  ref={(el) => { if (el) productRefsRef.current[product._id] = el; }}
                  data-product-id={product._id}
                  className="group bg-gradient-to-br from-amber-900/30 to-amber-800/15 rounded-xl border border-amber-700/40 hover:border-amber-600/50 hover:shadow-lg transition-all duration-300 overflow-hidden"
                >
                  <div className="relative aspect-square overflow-hidden">
                    {imageUrl ? (
                      <img
                        src={imageUrl}
                        alt={product.title}
                        className="object-cover w-full h-full group-hover:scale-105 transition-transform duration-500"
                      />
                    ) : (
                      <div className="w-full h-full flex items-center justify-center bg-gradient-to-br from-amber-800 to-amber-700">
                        <Gem size={48} className="text-amber-600" />
                      </div>
                    )}
                    {/* Discount badge hidden for Phase 1 - Inquiry model only */}
                    {/* {discount > 0 && (
                      <div className="absolute top-3 right-3 px-3 py-1 bg-gradient-to-r from-red-600 to-red-500 text-sm font-bold text-white rounded-lg shadow-lg">
                        -{discount}%
                      </div>
                    )} */}
                  </div>
                  
                  <div className="p-4">
                    <h4 className="font-semibold text-amber-100 mb-2 line-clamp-2 group-hover:text-amber-50">
                      {product.title}
                    </h4>
                    {product.category?.name && (
                      <p className="text-xs text-amber-500 mb-3">
                        {product.category.name}
                      </p>
                    )}
                    <div className="flex items-center justify-center">
                      <button
                        onClick={(e) => {
                          e.preventDefault();
                          e.stopPropagation();
                          window.open(
                            `https://wa.me/919823153502?text=Hi, I would like to inquire about: ${encodeURIComponent(product.title)} (ID: ${product._id})`,
                            '_blank'
                          );
                        }}
                        className="flex-1 px-4 py-2.5 bg-gradient-to-r from-green-600 to-green-500 hover:from-green-700 hover:to-green-600 text-white rounded-lg font-medium transition-all flex items-center justify-center gap-2 hover:shadow-lg cursor-pointer"
                      >
                        <MessageSquare size={18} />
                        <span>Inquire</span>
                      </button>
                    </div>
                  </div>
                </Link>
              );
            }) : (
              <div className="col-span-full text-center py-12">
                <div className="w-16 h-16 mx-auto mb-4 bg-gradient-to-br from-amber-800/30 to-amber-700/20 rounded-full flex items-center justify-center">
                  <Tag size={32} className="text-amber-600/50" />
                </div>
                <p className="text-amber-400">No deals available at the moment</p>
              </div>
            )}
          </div>
        </div>

        {/* Top Ranking Section - Stacked Second */}
        <div className="bg-gradient-to-br from-amber-900/40 to-amber-800/20 backdrop-blur-sm rounded-2xl border border-amber-700/50 p-6 shadow-xl">
          <div className="flex items-center justify-between mb-8">
            <div className="flex items-center gap-4">
              <div className="p-3 bg-gradient-to-br from-amber-600 to-amber-500 rounded-xl shadow-lg">
                <TrendingUp size={24} className="text-amber-50" />
              </div>
              <div>
                <h3 className="text-2xl font-bold text-amber-50">Top Ranking</h3>
                <p className="text-amber-400">Navigate trends with data-driven rankings</p>
              </div>
            </div>
            <Link 
              href="/ranking" 
              className="group flex items-center gap-2 px-4 py-2.5 bg-gradient-to-r from-amber-800/30 to-amber-700/20 rounded-lg border border-amber-700/50 hover:border-amber-600/50 text-amber-300 hover:text-amber-200 transition-all"
            >
              <span className="font-medium">View more</span>
              <ArrowRight size={16} className="group-hover:translate-x-1 transition-transform" />
            </Link>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            {topRanking.length > 0 ? topRanking.map((product, index) => {
              let imageUrl = null;
              try {
                const imgArray = getProductImages(product);
                imageUrl = imgArray.length > 0 ? imgArray[0] : null;
              } catch (e) {
                console.error('Image loading error:', e);
              }
              const rankColors = [
                'bg-gradient-to-br from-amber-500 to-amber-400 text-amber-950 shadow-lg',
                'bg-gradient-to-br from-amber-600 to-amber-500 text-amber-50 shadow-md',
                'bg-gradient-to-br from-amber-700 to-amber-600 text-amber-50 shadow',
                'bg-amber-800/60 text-amber-200'
              ];
              
              return (
                <div key={product._id} className="flex flex-col">
                  <Link
                    href={`/products/${product.slug}`}
                    ref={(el) => { if (el) productRefsRef.current[product._id] = el; }}
                    data-product-id={product._id}
                    className="group bg-gradient-to-br from-amber-900/30 to-amber-800/15 rounded-t-xl border border-b-0 border-amber-700/40 hover:border-amber-600/50 hover:shadow-lg transition-all duration-300 overflow-hidden flex-1"
                  >
                    <div className="relative aspect-square overflow-hidden">
                      {imageUrl ? (
                        <img
                          src={imageUrl}
                          alt={product.title}
                          className="object-cover w-full h-full group-hover:scale-105 transition-transform duration-500"
                        />
                      ) : (
                        <div className="w-full h-full flex items-center justify-center bg-gradient-to-br from-amber-800 to-amber-700">
                          <Package size={48} className="text-amber-600" />
                        </div>
                      )}
                      <div className={`absolute top-3 left-3 w-8 h-8 flex items-center justify-center rounded-lg font-bold ${rankColors[index] || 'bg-amber-800/50 text-amber-200'}`}>
                        {index + 1}
                      </div>
                    </div>
                    
                    <div className="p-4">
                      <h4 className="font-semibold text-amber-100 mb-2 line-clamp-2 group-hover:text-amber-50">
                        {product.title}
                      </h4>
                      <div className="flex items-center gap-2">
                        <div className="flex items-center">
                          {[...Array(5)].map((_, i) => (
                            <Star
                              key={i}
                              size={14}
                              className={`${
                                i < Math.floor(product.rating || 4)
                                  ? 'text-amber-400 fill-amber-400'
                                  : 'text-amber-700'
                              }`}
                            />
                          ))}
                        </div>
                        <span className="text-sm text-amber-400">
                          {(product.rating || 4)?.toFixed(1)}
                        </span>
                      </div>
                    </div>
                  </Link>
                  
                  <a
                    href={`https://wa.me/919823153502?text=Hi, I would like to inquire about: ${encodeURIComponent(product.title)} (ID: ${product._id})`}
                    target="_blank"
                    rel="noopener noreferrer"
                    onClick={(e) => e.stopPropagation()}
                    className="w-full px-4 py-2 bg-gradient-to-r from-green-600 to-green-500 hover:from-green-700 hover:to-green-600 text-white rounded-b-xl font-medium transition-all flex items-center justify-center gap-2 text-sm hover:shadow-lg border border-t-0 border-amber-700/40 hover:border-amber-600/50"
                  >
                    <MessageSquare size={16} />
                    <span>Inquire</span>
                  </a>
                </div>
              );
            }) : (
              <div className="col-span-full text-center py-12">
                <div className="w-16 h-16 mx-auto mb-4 bg-gradient-to-br from-amber-800/30 to-amber-700/20 rounded-full flex items-center justify-center">
                  <Crown size={32} className="text-amber-600/50" />
                </div>
                <p className="text-amber-400">No ranking data available</p>
              </div>
            )}
          </div>
        </div>

        {/* New Arrivals Section - Stacked Third */}
        <div className="bg-gradient-to-br from-amber-900/40 to-amber-800/20 backdrop-blur-sm rounded-2xl border border-amber-700/50 p-6 shadow-xl">
          <div className="flex items-center justify-between mb-8">
            <div className="flex items-center gap-4">
              <div className="p-3 bg-gradient-to-br from-amber-600 to-amber-500 rounded-xl shadow-lg">
                <Sparkles size={24} className="text-amber-50" />
              </div>
              <div>
                <h3 className="text-2xl font-bold text-amber-50">New Arrivals</h3>
                <p className="text-amber-400">Stay ahead with the latest offerings</p>
              </div>
            </div>
            <Link 
              href="/new" 
              className="group flex items-center gap-2 px-4 py-2.5 bg-gradient-to-r from-amber-800/30 to-amber-700/20 rounded-lg border border-amber-700/50 hover:border-amber-600/50 text-amber-300 hover:text-amber-200 transition-all"
            >
              <span className="font-medium">View more</span>
              <ArrowRight size={16} className="group-hover:translate-x-1 transition-transform" />
            </Link>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            {newArrivals.length > 0 ? newArrivals.map((product) => {
              let imageUrl = null;
              try {
                const imgArray = getProductImages(product);
                imageUrl = imgArray.length > 0 ? imgArray[0] : null;
              } catch (e) {
                console.error('Image loading error:', e);
              }
              const isNew = new Date(product.createdAt) > new Date(Date.now() - 7 * 24 * 60 * 60 * 1000);
              
              return (
                <div
                  key={product._id}
                  className="group bg-gradient-to-br from-amber-900/30 to-amber-800/15 rounded-xl border border-amber-700/40 hover:border-amber-600/50 hover:shadow-lg transition-all duration-300 overflow-hidden"
                >
                  <Link
                    href={`/products/${product.slug}`}
                    ref={(el) => { if (el) productRefsRef.current[product._id] = el; }}
                    data-product-id={product._id}
                    className="block"
                  >
                    <div className="relative aspect-square overflow-hidden">
                      {imageUrl ? (
                        <img
                          src={imageUrl}
                          alt={product.title}
                          className="object-cover w-full h-full group-hover:scale-105 transition-transform duration-500"
                        />
                      ) : (
                        <div className="w-full h-full flex items-center justify-center bg-gradient-to-br from-amber-800 to-amber-700">
                          <Sparkles size={48} className="text-amber-600" />
                        </div>
                      )}
                      {isNew && (
                        <div className="absolute top-3 right-3 px-3 py-1 bg-gradient-to-r from-emerald-600 to-emerald-500 text-sm font-bold text-white rounded-lg shadow-lg">
                          NEW
                        </div>
                      )}
                    </div>
                    
                    <div className="p-4">
                      <h4 className="font-semibold text-amber-100 mb-2 line-clamp-2 group-hover:text-amber-50">
                        {product.title}
                      </h4>
                      {product.category?.name && (
                        <p className="text-xs text-amber-500 mb-3">
                          {product.category.name}
                        </p>
                      )}
                    </div>
                  </Link>
                  <div className="px-4 pb-4">
                    <a
                      href={`https://wa.me/919823153502?text=Hi, I would like to inquire about: ${encodeURIComponent(product.title)} (ID: ${product._id})`}
                      target="_blank"
                      rel="noopener noreferrer"
                      onClick={(e) => e.stopPropagation()}
                      className="w-full px-4 py-2 bg-gradient-to-r from-green-600 to-green-500 hover:from-green-700 hover:to-green-600 text-white rounded-lg font-medium transition-all flex items-center justify-center gap-2 text-sm hover:shadow-lg"
                    >
                      <MessageSquare size={16} />
                      <span>Inquire</span>
                    </a>
                  </div>
                </div>
              );
            }) : (
              <div className="col-span-full text-center py-12">
                <div className="w-16 h-16 mx-auto mb-4 bg-gradient-to-br from-amber-800/30 to-amber-700/20 rounded-full flex items-center justify-center">
                  <Sparkles size={32} className="text-amber-600/50" />
                </div>
                <p className="text-amber-400">No new arrivals at the moment</p>
              </div>
            )}
          </div>
        </div>

      </div>
    </section>
  );
}