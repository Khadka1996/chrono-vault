'use client';

import React, { useEffect, useState, useCallback, Suspense } from 'react';
import { useSearchParams } from 'next/navigation';
import Link from 'next/link';
import { productAPI, cartAPI } from '@/lib/api';
import { getProductImages } from '@/lib/imageHelper';
import { 
  Search, 
  Grid, 
  List, 
  ChevronDown,
  Star,
  Eye,
  ShoppingCart,
  Package,
  ArrowLeft,
  MessageCircle
} from 'lucide-react';

// Format currency
const formatCurrency = (amount, currency = 'USD') => {
  const currencySymbols = {
    'USD': '$',
    'EUR': '€',
    'GBP': '£',
    'NPR': 'Rs.',
    'INR': '₹'
  };
  const symbol = currencySymbols[currency] || currency;
  return `${symbol}${amount?.toLocaleString() || '0'}`;
};

// Format category name for URL
const getCategoryLink = (category) => {
  if (!category) return '/products';
  if (category.slug) return `/category/${category.slug}`;
  return `/category/${category.name.toLowerCase().replace(/\s+/g, '-')}`;
};

// Product Card Component
const ProductCard = ({ product, onAddToCart }) => {
  let imageUrl = null;
  try {
    const imgs = getProductImages(product);
    imageUrl = imgs && imgs.length > 0 ? imgs[0] : null;
  } catch (e) {
    imageUrl = product.image || (product.primaryImage?.key || product.primaryImage) || null;
  }

  const rating = product.rating || 4.5;
  const reviews = product.reviewCount || Math.floor(Math.random() * 100);
  const inStock = product.stock !== undefined ? product.stock > 0 : true;
  const discount = product.originalPrice && product.originalPrice > product.price 
    ? Math.round(((product.originalPrice - product.price) / product.originalPrice) * 100)
    : 0;

  return (
    <div className="group bg-gradient-to-br from-amber-900/40 via-amber-800/20 to-amber-900/30 backdrop-blur-sm rounded-xl border border-amber-700/50 shadow-lg overflow-hidden hover:shadow-2xl hover:shadow-amber-900/20 transition-all duration-300 hover:-translate-y-1">
      <Link href={`/products/${product._id || product.id}`} className="block relative aspect-square overflow-hidden">
        {imageUrl ? (
          <img
            src={imageUrl}
            alt={product.title}
            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
          />
        ) : (
          <div className="w-full h-full flex items-center justify-center bg-gradient-to-br from-amber-800 to-amber-700">
            <Package className="w-12 h-12 text-amber-600" />
          </div>
        )}
        
        {discount > 0 && (
          <div className="absolute top-3 left-3 px-3 py-1 bg-gradient-to-r from-red-600 to-red-500 text-white text-sm font-bold rounded-lg shadow-lg">
            -{discount}%
          </div>
        )}
        
        {!inStock && (
          <div className="absolute top-3 right-3 px-2 py-1 bg-amber-900/60 backdrop-blur-sm text-amber-300 text-xs font-bold rounded-lg border border-amber-700/50">
            Out of Stock
          </div>
        )}
      </Link>

      <div className="p-4">
        {product.category?.name && (
          <Link href={getCategoryLink(product.category)}>
            <div className="flex items-center gap-2 mb-2 hover:opacity-80 transition-opacity">
              <div className="w-2 h-2 bg-amber-400 rounded-full" />
              <span className="text-xs text-amber-400 font-medium uppercase tracking-wide">
                {product.category.name}
              </span>
            </div>
          </Link>
        )}

        <Link href={`/products/${product._id || product.id}`}>
          <h3 className="font-bold text-amber-100 mb-2 line-clamp-2 group-hover:text-amber-50 transition-colors">
            {product.title || product.name}
          </h3>
        </Link>

        <div className="flex items-center gap-2 mb-3">
          <div className="flex items-center">
            {Array(5).fill(0).map((_, i) => (
              <Star
                key={i}
                size={12}
                className={`${
                  i < Math.floor(rating)
                    ? 'fill-amber-400 text-amber-400'
                    : 'text-amber-700'
                }`}
              />
            ))}
          </div>
          <span className="text-xs text-amber-400">
            {rating.toFixed(1)} ({reviews})
          </span>
        </div>

        <div className="flex gap-2">
          <a
            href={`https://wa.me/919823153502?text=Hi, I would like to inquire about: ${encodeURIComponent(product.title)} (Product ID: ${product._id || product.id})`}
            target="_blank"
            rel="noopener noreferrer"
            className="flex-1 py-2.5 bg-gradient-to-r from-green-600 to-green-500 hover:from-green-700 hover:to-green-600 text-white rounded-lg font-medium transition-all flex items-center justify-center gap-2"
          >
            <MessageCircle size={16} />
            <span>Send Inquiry</span>
          </a>
          <Link
            href={`/products/${product._id || product.id}`}
            className="px-3 py-2.5 bg-gradient-to-br from-amber-800/40 to-amber-700/30 rounded-lg border border-amber-700/50 hover:border-amber-600/50 hover:bg-amber-700/40 transition-all"
          >
            <Eye size={16} className="text-amber-300" />
          </Link>
        </div>
      </div>
    </div>
  );
};

// Loading Skeleton
const ProductSkeleton = () => (
  <div className="bg-gradient-to-br from-amber-900/30 to-amber-800/20 backdrop-blur-sm rounded-xl border border-amber-700/50 p-4 animate-pulse">
    <div className="aspect-square bg-amber-800/30 rounded-lg mb-4" />
    <div className="h-4 bg-amber-800/30 rounded mb-3" />
    <div className="h-4 bg-amber-800/30 rounded w-3/4 mb-2" />
    <div className="h-6 bg-amber-800/30 rounded w-1/2 mb-4" />
    <div className="h-10 bg-amber-800/30 rounded" />
  </div>
);

function SearchPageContent() {
  const searchParams = useSearchParams();
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [viewMode, setViewMode] = useState('grid');
  const [sortBy, setSortBy] = useState('newest');

  // Get search term from URL params
  useEffect(() => {
    const term = searchParams.get('search') || '';
    setSearchTerm(term);
  }, [searchParams]);

  // Fetch search results
  const fetchSearchResults = useCallback(async () => {
    if (!searchTerm.trim()) {
      setProducts([]);
      setLoading(false);
      return;
    }

    setLoading(true);
    setError(null);
    try {
      const json = await productAPI.search(searchTerm);
      setProducts(json.data || json || []);
    } catch (err) {
      setError(err?.message || 'Failed to search products');
      setProducts([]);
    } finally {
      setLoading(false);
    }
  }, [searchTerm]);

  useEffect(() => {
    const timer = setTimeout(() => {
      fetchSearchResults();
    }, 300);
    return () => clearTimeout(timer);
  }, [fetchSearchResults]);

  const handleAddToCart = async (productId, title, price) => {
    try {
      await cartAPI.addItem(productId, 1);
      alert(`✓ ${title} added to cart!`);
    } catch (err) {
      alert(`Failed to add item: ${err?.message}`);
    }
  };

  const handleSearch = (value) => {
    setSearchTerm(value);
    // Update URL
    const newUrl = `/search${value ? `?search=${encodeURIComponent(value)}` : ''}`;
    window.history.pushState({ path: newUrl }, '', newUrl);
  };

  return (
    <div className="min-h-screen bg-amber-950">
      <div className="max-w-7xl mx-auto px-6 py-8">
        {/* Header */}
        <div className="mb-8">
          <Link href="/products" className="inline-flex items-center gap-2 text-amber-400 hover:text-amber-300 mb-6">
            <ArrowLeft size={18} />
            <span>Back to Products</span>
          </Link>
          
          <h1 className="text-3xl font-bold text-amber-100 mb-2">Search Results</h1>
          {searchTerm && (
            <p className="text-amber-400">
              Showing results for "<span className="font-semibold">{searchTerm}</span>"
            </p>
          )}
        </div>

        {/* Search Bar */}
        <div className="mb-8">
          <div className="relative">
            <div className="flex shadow-lg rounded-xl overflow-hidden">
              <div className="flex-1 relative">
                <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-amber-400" size={20} />
                <input
                  type="text"
                  placeholder="Search products..."
                  value={searchTerm}
                  onChange={(e) => handleSearch(e.target.value)}
                  className="w-full h-14 pl-14 pr-4 text-amber-50 bg-amber-900/50 placeholder-amber-400/70 focus:outline-none"
                />
              </div>
              <button
                onClick={() => fetchSearchResults()}
                className="h-14 px-8 bg-gradient-to-r from-amber-600 to-amber-500 text-amber-950 font-semibold hover:from-amber-500 hover:to-amber-400 transition-all duration-300"
              >
                Search
              </button>
            </div>
          </div>
        </div>

        {/* Controls Bar */}
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 mb-8 p-4 bg-gradient-to-br from-amber-900/30 to-amber-800/10 rounded-xl border border-amber-700/50">
          <div className="text-sm text-amber-400">
            Found <span className="font-bold text-amber-300">{products.length}</span> product{products.length !== 1 ? 's' : ''}
          </div>
          
          <div className="flex items-center gap-4">
            <div className="relative group">
              <select
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value)}
                className="appearance-none pl-4 pr-10 py-2.5 bg-amber-900/50 border border-amber-700/50 rounded-lg text-amber-100 focus:outline-none focus:border-amber-600"
              >
                <option value="newest" className="bg-amber-900">Newest First</option>
                <option value="price-low" className="bg-amber-900">Price: Low to High</option>
                <option value="price-high" className="bg-amber-900">Price: High to Low</option>
                <option value="rating" className="bg-amber-900">Highest Rated</option>
              </select>
              <ChevronDown className="absolute right-3 top-1/2 -translate-y-1/2 text-amber-400 pointer-events-none" size={16} />
            </div>
            
            <div className="flex bg-gradient-to-br from-amber-900/40 to-amber-800/20 rounded-lg border border-amber-700/50 overflow-hidden">
              <button
                onClick={() => setViewMode('grid')}
                className={`p-2.5 ${viewMode === 'grid' ? 'bg-amber-800/40 text-amber-100' : 'text-amber-400 hover:text-amber-300'}`}
              >
                <Grid size={18} />
              </button>
              <button
                onClick={() => setViewMode('list')}
                className={`p-2.5 ${viewMode === 'list' ? 'bg-amber-800/40 text-amber-100' : 'text-amber-400 hover:text-amber-300'}`}
              >
                <List size={18} />
              </button>
            </div>
          </div>
        </div>

        {/* Error Message */}
        {error && (
          <div className="mb-6 p-4 bg-gradient-to-r from-amber-900/30 to-amber-800/10 rounded-xl border border-amber-700/50">
            <div className="text-amber-300 text-center">
              <p className="font-medium mb-1">Search Error</p>
              <p className="text-sm text-amber-400">{error}</p>
            </div>
          </div>
        )}

        {/* Products Grid/List */}
        {loading ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
            {Array(8).fill(0).map((_, i) => (
              <ProductSkeleton key={i} />
            ))}
          </div>
        ) : !searchTerm.trim() ? (
          <div className="text-center py-16">
            <div className="inline-flex flex-col items-center gap-6 p-10 bg-gradient-to-br from-amber-900/30 to-amber-800/10 backdrop-blur-sm rounded-2xl border border-amber-700/50 max-w-md mx-auto">
              <div className="w-20 h-20 bg-gradient-to-br from-amber-800/30 to-amber-700/20 rounded-full flex items-center justify-center">
                <Search className="w-10 h-10 text-amber-600/50" />
              </div>
              <div>
                <h3 className="text-2xl font-bold text-amber-100 mb-3">Start Searching</h3>
                <p className="text-amber-400">
                  Enter a search term to find products
                </p>
              </div>
            </div>
          </div>
        ) : products.length === 0 ? (
          <div className="text-center py-16">
            <div className="inline-flex flex-col items-center gap-6 p-10 bg-gradient-to-br from-amber-900/30 to-amber-800/10 backdrop-blur-sm rounded-2xl border border-amber-700/50 max-w-md mx-auto">
              <div className="w-20 h-20 bg-gradient-to-br from-amber-800/30 to-amber-700/20 rounded-full flex items-center justify-center">
                <Search className="w-10 h-10 text-amber-600/50" />
              </div>
              <div>
                <h3 className="text-2xl font-bold text-amber-100 mb-3">No Products Found</h3>
                <p className="text-amber-400 mb-8">
                  Try searching for something else
                </p>
              </div>
              <Link
                href="/products"
                className="px-8 py-3 bg-gradient-to-r from-amber-800 to-amber-700 text-amber-50 rounded-lg hover:from-amber-700 hover:to-amber-600 transition-all font-medium"
              >
                Browse All Products
              </Link>
            </div>
          </div>
        ) : viewMode === 'grid' ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
            {products.map((product) => (
              <ProductCard
                key={product._id || product.id}
                product={product}
                onAddToCart={handleAddToCart}
              />
            ))}
          </div>
        ) : (
          // List View
          <div className="space-y-4">
            {products.map((product) => {
              let imageUrl = null;
              try {
                const imgs = getProductImages(product);
                imageUrl = imgs && imgs.length > 0 ? imgs[0] : null;
              } catch (e) {
                imageUrl = product.image || (product.primaryImage?.key || product.primaryImage) || null;
              }
              
              const rating = product.rating || 4.5;
              const inStock = product.stock !== undefined ? product.stock > 0 : true;
              
              return (
                <div key={product._id || product.id} className="group flex gap-6 p-6 bg-gradient-to-br from-amber-900/40 via-amber-800/20 to-amber-900/30 backdrop-blur-sm rounded-xl border border-amber-700/50 hover:border-amber-600/50 hover:shadow-xl transition-all">
                  <Link href={`/products/${product._id || product.id}`} className="flex-shrink-0">
                    <div className="w-32 h-32 bg-gradient-to-br from-amber-800 to-amber-700 rounded-lg overflow-hidden">
                      {imageUrl ? (
                        <img
                          src={imageUrl}
                          alt={product.title}
                          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                        />
                      ) : (
                        <div className="w-full h-full flex items-center justify-center">
                          <Package className="w-10 h-10 text-amber-600" />
                        </div>
                      )}
                    </div>
                  </Link>
                  
                  <div className="flex-1 min-w-0">
                    <Link href={`/products/${product._id || product.id}`}>
                      <h3 className="text-xl font-bold text-amber-100 mb-2 group-hover:text-amber-50">
                        {product.title || product.name}
                      </h3>
                    </Link>
                    
                    <p className="text-sm text-amber-400 mb-4 line-clamp-2">
                      {product.description || 'Authentic historical collectible'}
                    </p>
                    
                    <div className="flex items-center justify-between">
                      <div>
                        <p className="text-sm text-amber-400">Send Inquiry for Details</p>
                        {product.category?.name && (
                          <div className="text-sm text-amber-500 mt-1">
                            {product.category.name}
                          </div>
                        )}
                      </div>
                      
                      <div className="flex items-center gap-3">
                        <a
                          href={`https://wa.me/919823153502?text=Hi, I would like to inquire about: ${encodeURIComponent(product.title)}`}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="px-6 py-2.5 bg-gradient-to-r from-green-600 to-green-500 hover:from-green-700 hover:to-green-600 text-white rounded-lg font-medium transition-all flex items-center gap-2"
                        >
                          <MessageCircle size={16} />
                          <span>Send Inquiry</span>
                        </a>
                        <Link
                          href={`/products/${product._id || product.id}`}
                          className="px-4 py-2.5 bg-gradient-to-br from-amber-800/40 to-amber-700/30 rounded-lg border border-amber-700/50 hover:border-amber-600/50 hover:bg-amber-700/40 transition-all"
                        >
                          <Eye size={16} className="text-amber-300" />
                        </Link>
                      </div>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}

export default function SearchPage() {
  return (
    <Suspense fallback={<div className="min-h-screen bg-amber-950 flex items-center justify-center"><p className="text-amber-400">Loading search...</p></div>}>
      <SearchPageContent />
    </Suspense>
  );
}
