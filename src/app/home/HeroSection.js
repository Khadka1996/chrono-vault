
'use client';

import { useState, useEffect, useRef, useCallback } from 'react';
import Link from 'next/link';
import { getProductImages } from '@/lib/imageHelper';
import { 
  Search, 
  ChevronRight,
  Truck,
  Shield,
  Clock,
  TrendingUp,
  Package,
  Zap,
  Star,
  CheckCircle,
  Award,
  Store,
  ShoppingBag,
  Gem,
  Coins,
  Home,
  Sparkles,
  ArrowRight,
  Eye,
  MessageCircle
} from 'lucide-react';
import Image from 'next/image';

const Counter = ({ target, suffix = '', duration = 2000 }) => {
  const [count, setCount] = useState(0);

  useEffect(() => {
    let start = 0;
    const increment = target / (duration / 16);
    const timer = setInterval(() => {
      start += increment;
      if (start >= target) {
        setCount(target);
        clearInterval(timer);
      } else {
        setCount(Math.floor(start));
      }
    }, 16);

    return () => clearInterval(timer);
  }, [target, duration]);

  return <span className="font-bold">{count.toLocaleString()}{suffix}</span>;
};

const formatPrice = (price, currency = 'USD') => {
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: currency,
    minimumFractionDigits: 0,
    maximumFractionDigits: 0
  }).format(price);
};

const getCategoryIcon = (name) => {
  if (!name) return Package;
  const key = name.toLowerCase();
  if (key.includes('coin')) return Coins;
  if (key.includes('jewel') || key.includes('gem')) return Gem;
  if (key.includes('artifact') || key.includes('ancient')) return Home;
  if (key.includes('collection')) return ShoppingBag;
  if (key.includes('medieval') || key.includes('shield')) return Shield;
  if (key.includes('gold') || key.includes('silver')) return Sparkles;
  if (key.includes('world') || key.includes('store')) return Store;
  if (key.includes('paper') || key.includes('note')) return Award;
  if (key.includes('vintage')) return Zap;
  return Package;
};

const fetchBackendData = async (endpoint) => {
  try {
    const res = await fetch(endpoint);
    if (!res.ok) throw new Error(`Failed to fetch ${endpoint}`);
    const data = await res.json();
    // Return full response object to access both data and pagination metadata
    return data.success ? data : null;
  } catch (error) {
    console.error('Fetch error:', error);
    return null;
  }
};

// Categories matching your header
// Categories will be loaded from backend; icon mapping provided locally

export default function HeroSection() {
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [activeCategory, setActiveCategory] = useState(null);
  const [categories, setCategories] = useState([]);
  const [selectedCategory, setSelectedCategory] = useState('');
  
  // State for dynamic data
  const [stats, setStats] = useState({
    totalProducts: 0,
    satisfactionRate: 100,
    liveAuctions: 0,
    suppliers: 0
  });
  
  const [featuredItem, setFeaturedItem] = useState(null);
  const [trendingItems, setTrendingItems] = useState([]);
  const [liveAuctions, setLiveAuctions] = useState([]);
  const [popularProducts, setPopularProducts] = useState([]);
  const [trackedProducts, setTrackedProducts] = useState(new Set());
  const productRefsRef = useRef({});

  // Track product view via Intersection Observer
  const trackView = useCallback(async (productId) => {
    if (trackedProducts.has(productId)) return; // Avoid duplicate tracking

    try {
      await fetch(`/api/products/${productId}/track-view`, { method: 'POST' });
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
        const [productsListData, auctionsData, featuredData, categoriesData, popularData] = await Promise.all([
          fetchBackendData('/api/products?limit=4&sortBy=viewCount&order=desc&status=available'),
          fetchBackendData('/api/auctions/live?limit=3'),
          fetchBackendData('/api/products?featured=true&limit=1&status=available'),
          fetchBackendData('/api/categories?limit=20'),
          fetchBackendData('/api/products/popular?limit=5&days=30')
        ]);

        setStats(prev => ({
          ...prev,
          totalProducts: productsListData?.pagination?.total || 0,
          satisfactionRate: 100,
          liveAuctions: auctionsData?.pagination?.total || auctionsData?.data?.length || 0
        }));

        if (featuredData?.data?.[0]) {
          setFeaturedItem(featuredData.data[0]);
        }

        if (productsListData?.data) setTrendingItems(productsListData.data.slice(0, 4));
        if (auctionsData?.data) setLiveAuctions(auctionsData.data.slice(0, 2));
        if (categoriesData?.data) {
          // backend may return array or wrapped object
          const categoryArray = Array.isArray(categoriesData.data) ? categoriesData.data : categoriesData.data;
          setCategories(categoryArray || []);
        } else if (categoriesData && Array.isArray(categoriesData)) {
          setCategories(categoriesData);
        }
        if (popularData?.data) {
          setPopularProducts(popularData.data.slice(0, 5));
        }
      } catch (err) {
        console.error('Hero data loading error:', err);
      } finally {
        setLoading(false);
      }
    };

    loadAllData();
  }, []);

  const handleSearch = (e) => {
    e.preventDefault();
    const params = new URLSearchParams();
    if (searchQuery.trim()) params.set('search', searchQuery.trim());
    if (selectedCategory) params.set('category', selectedCategory);
    // only navigate if there's a query or a selected category
    if (params.toString()) {
      window.location.href = `/search?${params.toString()}`;
    }
  };

  const dynamicStats = [
    { 
      icon: Package, 
      value: stats.totalProducts, 
      label: 'Products', 
      suffix: '+',
      color: 'text-amber-400'
    },
    { 
      icon: Award, 
      value: stats.satisfactionRate, 
      label: 'Satisfaction', 
      suffix: '%',
      color: 'text-amber-400'
    },
    { 
      icon: Award, 
      value: 100, 
      label: 'Trust', 
      suffix: '%',
      color: 'text-amber-400'
    }
    // Live Auctions stat hidden for Phase 1
  ];

  return (
    <div className="min-h-screen bg-amber-950">
      {/* Main Hero Section */}
      <div className="max-w-7xl mx-auto px-4 py-8">
        <div className="flex flex-col lg:flex-row gap-8">
          {/* Left Sidebar - Categories */}
          <div className="lg:w-1/4">
            <div className="bg-amber-900/50 rounded-lg shadow-lg border border-amber-700/50 overflow-hidden">
              <div className="bg-gradient-to-r from-amber-800 to-amber-700 text-amber-50 px-4 py-3">
                <h2 className="text-lg font-bold flex items-center">
                  <svg className="w-5 h-5 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" />
                  </svg>
                  All Categories
                </h2>
              </div>
              
              <div className="divide-y divide-amber-800/50">
                {categories.map((category, index) => {
                  const Icon = getCategoryIcon(category.name || category.title || '');
                  const subs = category.subcategories || category.children || [];
                  const slug = category.slug || (category.name || category.title || '').toLowerCase().replace(/ /g, '-');
                  return (
                    <div 
                      key={slug + index}
                      className="relative group"
                      onMouseEnter={() => setActiveCategory(index)}
                      onMouseLeave={() => setActiveCategory(null)}
                    >
                      <Link 
                        href={`/category/${slug}`}
                        className="flex items-center justify-between px-4 py-3 hover:bg-amber-800/30 text-amber-100 hover:text-amber-50"
                      >
                        <div className="flex items-center">
                          <Icon className="w-5 h-5 mr-3 text-amber-400" />
                          <span className="font-medium">{category.name || category.title}</span>
                        </div>
                        <ChevronRight className="w-4 h-4 text-amber-600 group-hover:text-amber-400" />
                      </Link>

                      {/* Subcategories Dropdown */}
                      {activeCategory === index && (
                        <div className="absolute left-full top-0 w-64 bg-amber-900 border border-amber-700/50 rounded-r-lg shadow-xl z-50">
                          <div className="p-4">
                            <h3 className="font-bold text-amber-50 mb-3">Popular in {category.name || category.title}</h3>
                            <div className="space-y-2">
                              {subs.map((sub) => (
                                <Link
                                  key={sub}
                                  href={`/category/${slug}/${(sub || '').toLowerCase().replace(/ /g, '-')}`}
                                  className="block py-2 px-3 hover:bg-amber-800/30 rounded text-amber-200 hover:text-amber-50"
                                >
                                  {sub}
                                </Link>
                              ))}
                            </div>
                            <Link
                              href={`/category/${slug}`}
                              className="block w-full mt-3 text-center py-2 text-amber-400 hover:bg-amber-800/30 rounded border border-amber-700/50"
                            >
                              View All →
                            </Link>
                          </div>
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Trust Badges */}
            <div className="mt-6 bg-amber-900/30 rounded-lg border border-amber-700/30 p-6">
              <h3 className="font-bold text-amber-50 mb-4 flex items-center">
                <Shield className="w-5 h-5 mr-2 text-amber-400" />
                Heritage & Trust
              </h3>
              <div className="space-y-3">
                <div className="flex items-center">
                  <CheckCircle className="w-5 h-5 text-emerald-400 mr-2" />
                  <span className="text-sm text-amber-200"><span className="font-bold">100%</span> Satisfaction Guarantee</span>
                </div>
                <div className="flex items-center">
                  <Award className="w-5 h-5 text-amber-400 mr-2" />
                  <span className="text-sm text-amber-200"><span className="font-bold">100%</span> Trust & Authenticity</span>
                </div>
                <div className="flex items-center">
                  <Clock className="w-5 h-5 text-amber-300 mr-2" />
                  <span className="text-sm text-amber-200">Secure Escrow Service</span>
                </div>
                <div className="flex items-center">
                  <Shield className="w-5 h-5 text-amber-200 mr-2" />
                  <span className="text-sm text-amber-200">Expert Authenticated Items</span>
                </div>
              </div>
            </div>

            {/* Quick Links */}
            <div className="mt-6 bg-gradient-to-r from-amber-800 to-amber-700 rounded-lg p-6 text-amber-50">
              <h3 className="font-bold text-lg mb-4">Collector Protection</h3>
              <ul className="space-y-3">
                <li className="flex items-center">
                  <div className="w-6 h-6 rounded-full bg-amber-600/40 flex items-center justify-center mr-3">
                    <span className="text-xs font-bold">1</span>
                  </div>
                  <span className="text-sm">Authenticity Guarantee</span>
                </li>
                <li className="flex items-center">
                  <div className="w-6 h-6 rounded-full bg-amber-600/40 flex items-center justify-center mr-3">
                    <span className="text-xs font-bold">2</span>
                  </div>
                  <span className="text-sm">Verified Provenance Documentation</span>
                </li>
                <li className="flex items-center">
                  <div className="w-6 h-6 rounded-full bg-amber-600/40 flex items-center justify-center mr-3">
                    <span className="text-xs font-bold">3</span>
                  </div>
                  <span className="text-sm">Condition Assessment Reports</span>
                </li>
              </ul>
            </div>
          </div>

          {/* Main Content Area */}
          <div className="lg:w-3/4">
            {/* Top Search Bar */}
            <div className="mb-6">
              <form onSubmit={handleSearch} className="relative">
                <div className="flex shadow-lg rounded-lg overflow-hidden">
                  <div className="flex-1 relative">
                    <input
                      type="text"
                      value={searchQuery}
                      onChange={(e) => setSearchQuery(e.target.value)}
                      placeholder="Search historical artifacts, rare coins, antique jewelry..."
                      className="w-full h-14 pl-14 pr-4 text-amber-50 bg-amber-900/50 placeholder-amber-400/70 focus:outline-none focus:ring-2 focus:ring-amber-600 focus:border-transparent"
                    />
                    <Search className="absolute left-4 top-1/2 transform -translate-y-1/2 text-amber-400 w-5 h-5" />
                  </div>
                  <div className="relative group">
                    <select
                      value={selectedCategory}
                      onChange={(e) => setSelectedCategory(e.target.value)}
                      className="h-14 px-4 bg-amber-800/50 border-l border-amber-700/50 text-amber-200 focus:outline-none appearance-none pr-8"
                    >
                      <option value="" className="bg-amber-900">All Categories</option>
                      {categories.map((c) => {
                        const slug = c.slug || (c.name || c.title || '').toLowerCase().replace(/ /g, '-');
                        const val = c._id || slug;
                        return (
                          <option key={val} value={val} className="bg-amber-900">{c.name || c.title}</option>
                        );
                      })}
                    </select>
                    <ChevronRight className="absolute right-3 top-1/2 transform -translate-y-1/2 rotate-90 text-amber-400 w-4 h-4 pointer-events-none" />
                  </div>
                  <button
                    type="submit"
                    className="h-14 px-8 bg-gradient-to-r from-amber-600 to-amber-500 text-amber-950 font-semibold hover:from-amber-500 hover:to-amber-400 transition-all duration-300"
                  >
                    Search
                  </button>
                </div>
              </form>
              
              {/* Popular Searches */}
              <div className="mt-3 flex flex-wrap items-center text-sm text-amber-300">
                <span className="mr-3">Popular:</span>
                {popularProducts.length > 0 ? (
                  popularProducts.map((product) => (
                    <Link
                      key={product._id}
                      href={`/search?search=${encodeURIComponent(product.title)}`}
                      className="mr-3 hover:text-amber-200 transition-colors"
                    >
                      {product.title}
                    </Link>
                  ))
                ) : (
                  ['Ancient Coins', 'Gold Jewelry', 'Roman Artifacts', 'Medieval Relics', 'Vintage Watches'].map((term) => (
                    <Link
                      key={term}
                      href={`/search?search=${encodeURIComponent(term)}`}
                      className="mr-3 hover:text-amber-200 transition-colors"
                    >
                      {term}
                    </Link>
                  ))
                )}
              </div>
            </div>

            {/* Stats Banner */}
            <div className="bg-gradient-to-r from-amber-900/50 to-amber-800/30 rounded-lg border border-amber-700/50 p-6 mb-6 shadow-md">
              <div className="grid grid-cols-2 md:grid-cols-3 gap-6">
                {dynamicStats.map((stat, index) => (
                  <div key={index} className="text-center group">
                    <div className={`text-3xl font-bold ${stat.color} mb-2`}>
                      <Counter target={typeof stat.value === 'number' ? stat.value : 0} suffix={stat.suffix} />
                    </div>
                    <div className="flex items-center justify-center">
                      <stat.icon className={`w-5 h-5 mr-2 ${stat.color} group-hover:scale-110 transition-transform`} />
                      <span className="text-amber-200 font-medium">{stat.label}</span>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Hero Banner Grid */}
            <div className="grid lg:grid-cols-3 gap-6 mb-6">
              {/* Main Banner */}
              <div className="lg:col-span-2 relative rounded-xl overflow-hidden shadow-xl">
                <div className="absolute inset-0 bg-gradient-to-r from-amber-900/90 to-amber-800/80 backdrop-blur-sm"></div>
                <div className="relative p-8 text-amber-50">
                  <h1 className="text-3xl md:text-4xl font-bold mb-4">
                    Discover <span className="text-amber-300">Timeless</span> Treasures
                  </h1>
                  <p className="text-amber-200 mb-6 max-w-2xl">
                    Authentic historical artifacts, rare coins, and exclusive collectibles from verified sources worldwide. Each piece authenticated for your peace of mind.
                  </p>
                  <div className="flex flex-wrap gap-4">
                    <Link
                      href="/products"
                      className="px-6 py-3 bg-gradient-to-r from-amber-600 to-amber-500 text-amber-950 font-semibold rounded-lg hover:from-amber-500 hover:to-amber-400 flex items-center transition-all duration-300"
                    >
                      Browse Collections <ArrowRight className="ml-2 w-4 h-4" />
                    </Link>
                    {/* <Link
                      href="/auctions"
                      className="px-6 py-3 bg-amber-900/50 border border-amber-700/50 text-amber-200 font-semibold rounded-lg hover:bg-amber-800/50 hover:border-amber-600/50 flex items-center transition-all duration-300"
                    >
                      <Zap className="mr-2 w-4 h-4 text-amber-400" />
                      Live Auctions
                    </Link> */}
                  </div>
                </div>
              </div>

              {/* Featured Item */}
              <div className="bg-gradient-to-br from-amber-900/50 to-amber-800/30 rounded-xl border border-amber-700/50 overflow-hidden shadow-md h-full flex flex-col">
                {featuredItem ? (
                  <>
                    <div className="relative h-40 overflow-hidden flex-shrink-0">
                      {(() => {
                        let imageUrl = null;
                        try {
                          const imgArray = getProductImages(featuredItem);
                          imageUrl = imgArray.length > 0 ? imgArray[0] : null;
                        } catch (e) {
                          console.error('Image loading error:', e);
                        }
                        
                        return imageUrl ? (
                          <img
                            src={imageUrl}
                            alt={featuredItem.title}
                            className="w-full h-full object-cover hover:scale-105 transition-transform duration-500"
                          />
                        ) : (
                          <div className="w-full h-full flex items-center justify-center bg-gradient-to-br from-amber-800 to-amber-700">
                            <Gem size={48} className="text-amber-600" />
                          </div>
                        );
                      })()}
                    </div>
                    <div className="p-4 flex-1 flex flex-col">
                      <div className="flex items-center justify-between mb-3">
                        <span className="px-3 py-1 bg-amber-600/20 text-amber-300 text-xs font-bold rounded-full border border-amber-500/30">
                          Featured
                        </span>
                        <Star className="w-5 h-5 text-amber-400" />
                      </div>
                      <h3 className="font-bold text-amber-50 mb-2 line-clamp-1 text-sm">
                        {featuredItem.title}
                      </h3>
                      <p className="text-xs text-amber-400 mb-3">
                        {featuredItem.category?.name || 'Collectible'}
                      </p>
                      <div className="mt-auto">
                        <Link
                          href={`/products/${featuredItem.slug || featuredItem._id}`}
                          className="w-full text-center py-2 bg-gradient-to-r from-amber-700 to-amber-600 hover:from-amber-600 hover:to-amber-500 text-amber-950 font-semibold rounded-lg transition-all duration-300 flex items-center justify-center gap-2 text-sm"
                        >
                          <Eye size={16} />
                          View Details
                        </Link>
                      </div>
                    </div>
                  </>
                ) : (
                  <div className="space-y-3 p-4">
                    <div className="h-40 bg-amber-800/30 rounded"></div>
                    <div className="h-3 bg-amber-800/30 rounded"></div>
                    <div className="h-4 bg-amber-800/30 rounded w-3/4"></div>
                    <div className="h-8 bg-amber-800/30 rounded"></div>
                  </div>
                )}
              </div>
            </div>

            {/* Trending Products */}
            <div className="bg-gradient-to-b from-amber-900/30 to-transparent rounded-lg border border-amber-700/50 p-6 mb-6 shadow-md">
              <div className="flex items-center justify-between mb-6">
                <h2 className="text-xl font-bold text-amber-50 flex items-center">
                  <TrendingUp className="w-6 h-6 mr-2 text-amber-400" />
                  Trending Collections
                </h2>
                <Link href="/trending" className="text-amber-400 hover:text-amber-300 font-medium flex items-center group">
                  View All <ArrowRight className="ml-1 w-4 h-4 group-hover:translate-x-1 transition-transform" />
                </Link>
              </div>
              
              <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6">
                {trendingItems.length > 0 ? trendingItems.map((item) => {
                  let imageUrl = null;
                  try {
                    const imgArray = getProductImages(item);
                    imageUrl = imgArray.length > 0 ? imgArray[0] : null;
                  } catch (e) {
                    console.error('Image loading error:', e);
                  }

                  return (
                    <Link
                      key={item._id}
                      href={`/products/${item.slug || item._id}`}
                      ref={(el) => { if (el) productRefsRef.current[item._id] = el; }}
                      data-product-id={item._id}
                      className="group bg-gradient-to-br from-amber-900/30 to-amber-800/15 rounded-xl border border-amber-700/40 hover:border-amber-600/50 hover:shadow-lg transition-all duration-300 overflow-hidden"
                    >
                      <div className="relative aspect-square overflow-hidden">
                        {imageUrl ? (
                          <img
                            src={imageUrl}
                            alt={item.title}
                            className="object-cover w-full h-full group-hover:scale-105 transition-transform duration-500"
                          />
                        ) : (
                          <div className="w-full h-full flex items-center justify-center bg-gradient-to-br from-amber-800 to-amber-700">
                            <Gem size={48} className="text-amber-600" />
                          </div>
                        )}
                        {item.viewCount > 0 && (
                          <div className="absolute top-3 left-3 px-2 py-1 bg-gradient-to-r from-amber-600/90 to-amber-500/90 text-xs font-bold text-amber-50 rounded-lg shadow-lg flex items-center gap-1">
                            <Eye size={12} />
                            {item.viewCount.toLocaleString()}
                          </div>
                        )}
                      </div>
                      
                      <div className="p-4">
                        <h3 className="font-semibold text-amber-100 mb-2 line-clamp-2 group-hover:text-amber-50">
                          {item.title}
                        </h3>
                        {item.category?.name && (
                          <p className="text-xs text-amber-500 mb-3">
                            {item.category.name}
                          </p>
                        )}
                        <div className="flex items-center justify-center">
                          <button
                            onClick={(e) => {
                              e.preventDefault();
                              e.stopPropagation();
                            }}
                            className="flex-1 px-4 py-2 bg-gradient-to-r from-amber-700 to-amber-600 hover:from-amber-600 hover:to-amber-500 text-amber-950 rounded-lg font-medium transition-all flex items-center justify-center gap-1 text-sm"
                          >
                            <Eye size={14} />
                            <span>View</span>
                          </button>
                        </div>
                      </div>
                    </Link>
                  );
                }) : (
                  // Loading skeletons
                  [...Array(4)].map((_, i) => (
                    <div key={i} className="bg-gradient-to-br from-amber-900/30 to-amber-800/15 rounded-xl border border-amber-700/40 animate-pulse overflow-hidden">
                      <div className="aspect-square bg-amber-800/30 rounded-t-xl"></div>
                      <div className="p-4 space-y-3">
                        <div className="h-4 bg-amber-800/20 rounded w-3/4"></div>
                        <div className="h-3 bg-amber-800/20 rounded w-1/2"></div>
                        <div className="h-10 bg-amber-800/20 rounded-lg"></div>
                      </div>
                    </div>
                  ))
                )}
              </div>
            </div>

            {/* Featured Categories - Hidden */}
          </div>
        </div>
      </div>

      {/* Global Styles */}
      <style jsx global>{`
        .line-clamp-2 {
          display: -webkit-box;
          -webkit-line-clamp: 2;
          -webkit-box-orient: vertical;
          overflow: hidden;
        }
        
        select {
          background-image: none;
        }
        
        select::-ms-expand {
          display: none;
        }
        
        /* Custom scrollbar */
        ::-webkit-scrollbar {
          width: 8px;
        }
        
        ::-webkit-scrollbar-track {
          background: rgba(120, 53, 15, 0.2);
        }
        
        ::-webkit-scrollbar-thumb {
          background: rgba(180, 83, 9, 0.5);
          border-radius: 4px;
        }
        
        ::-webkit-scrollbar-thumb:hover {
          background: rgba(217, 119, 6, 0.7);
        }
      `}</style>
    </div>
  );
}