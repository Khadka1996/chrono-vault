'use client';

import React, { useEffect, useState, useCallback } from 'react';
import Link from 'next/link';
import { useParams } from 'next/navigation';
import { productAPI, categoryAPI } from '@/lib/api';
import { getProductImages } from '@/lib/imageHelper';
import { 
  Search, 
  Grid, 
  List, 
  ChevronDown, 
  ChevronUp,
  Star,
  Eye,
  ShoppingCart,
  Package,
  MessageSquare,
  ArrowLeft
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
  const reviews = product.reviewCount || 42;
  const inStock = product.stock !== undefined ? product.stock > 0 : true;
  const discount = product.originalPrice && product.originalPrice > product.price 
    ? Math.round(((product.originalPrice - product.price) / product.originalPrice) * 100)
    : 0;

  return (
    <div className="group bg-gradient-to-br from-amber-900/40 via-amber-800/20 to-amber-900/30 backdrop-blur-sm rounded-xl border border-amber-700/50 shadow-lg overflow-hidden hover:shadow-2xl hover:shadow-amber-900/20 transition-all duration-300 hover:-translate-y-1">
      {/* Image Container */}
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
        
        {/* Discount Badge */}
        {discount > 0 && (
          <div className="absolute top-3 left-3 px-3 py-1 bg-gradient-to-r from-red-600 to-red-500 text-white text-sm font-bold rounded-lg shadow-lg">
            -{discount}%
          </div>
        )}
        
        {/* Stock Status */}
        {!inStock && (
          <div className="absolute top-3 right-3 px-2 py-1 bg-amber-900/60 backdrop-blur-sm text-amber-300 text-xs font-bold rounded-lg border border-amber-700/50">
            Out of Stock
          </div>
        )}
        
        {/* Quick View Overlay */}
        <div className="absolute inset-0 bg-gradient-to-t from-black/70 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300 flex items-end justify-center pb-4">
          <button className="px-4 py-2 bg-gradient-to-r from-amber-700 to-amber-600 text-amber-50 rounded-lg font-medium transform translate-y-4 group-hover:translate-y-0 transition-transform duration-300">
            Quick View
          </button>
        </div>
      </Link>

      {/* Content */}
      <div className="p-4">
        {/* Category */}
        {product.category?.name && (
          <div className="flex items-center gap-2 mb-2">
            <div className="w-2 h-2 bg-amber-400 rounded-full" />
            <span className="text-xs text-amber-400 font-medium uppercase tracking-wide">
              {product.category.name}
            </span>
          </div>
        )}

        {/* Title */}
        <Link href={`/products/${product._id || product.id}`}>
          <h3 className="font-bold text-amber-100 mb-2 line-clamp-2 group-hover:text-amber-50 transition-colors">
            {product.title || product.name}
          </h3>
        </Link>

        {/* Rating */}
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

        {/* Actions */}
        <div className="flex gap-3">
          <a
            href={`https://wa.me/919823153502?text=Hi, I would like to inquire about: ${encodeURIComponent(product.title)} (ID: ${product._id})`}
            target="_blank"
            rel="noopener noreferrer"
            className="flex-1 px-4 py-3 bg-gradient-to-r from-green-600 to-green-500 hover:from-green-700 hover:to-green-600 text-white rounded-lg font-semibold transition-all duration-300 flex items-center justify-center gap-2 shadow-md hover:shadow-lg hover:scale-105 transform"
          >
            <MessageSquare size={18} className="flex-shrink-0" />
            <span>Inquire</span>
          </a>
          <Link
            href={`/products/${product._id || product.id}`}
            className="px-4 py-3 bg-gradient-to-br from-amber-800/50 to-amber-700/40 rounded-lg border border-amber-700/50 hover:border-amber-600 hover:bg-amber-700/50 transition-all duration-300 flex items-center justify-center"
            title="View Product Details"
          >
            <Eye size={18} className="text-amber-300" />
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

export default function CategoryPage() {
  const params = useParams();
  const rawCategoryName = params.categoryName;
  // Decode URL-encoded category name (e.g., "gold-%26-silver" → "gold-&-silver")
  const categoryName = rawCategoryName ? decodeURIComponent(rawCategoryName) : '';
  
  const [products, setProducts] = useState([]);
  const [allCategories, setAllCategories] = useState([]);
  const [category, setCategory] = useState(null);
  const [loading, setLoading] = useState(true);
  const [categoryLoading, setCategoryLoading] = useState(true);
  const [error, setError] = useState(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [paginationParams, setPaginationParams] = useState({ page: 1, limit: 12 });
  const [sortBy, setSortBy] = useState('newest');

  // Fetch all categories to find matching category by slug or name
  // OPTIMIZED: Cache categories and load with all=true for instant availability
  useEffect(() => {
    const fetchCategoriesOptimized = async () => {
      setCategoryLoading(true);
      try {
        const startTime = performance.now();
        
        // Check sessionStorage cache first (instant - < 1ms)
        let categories;
        const cachedCategories = sessionStorage.getItem('categoriesCache');
        if (cachedCategories) {
          const { data, timestamp } = JSON.parse(cachedCategories);
          // Cache valid for 10 minutes
          if (Date.now() - timestamp < 10 * 60 * 1000) {
            categories = data;
            const time = (performance.now() - startTime).toFixed(2);
            console.log(`✅ Categories loaded from cache (${time}ms)`);
          }
        }

        // Not in cache or expired - fetch with all=true (no pagination, ultra-fast)
        if (!categories) {
          const result = await fetch(
            `${process.env.NEXT_PUBLIC_API_URL}/categories?all=true`,
            { credentials: 'include' }
          );
          if (result.ok) {
            const json = await result.json();
            categories = json.data || [];
            
            // Cache in sessionStorage
            sessionStorage.setItem(
              'categoriesCache',
              JSON.stringify({
                data: categories,
                timestamp: Date.now()
              })
            );
            
            const time = (performance.now() - startTime).toFixed(2);
            console.log(`✅ Categories fetched from API (${time}ms) - ${categories.length} total`);
          }
        }

        setAllCategories(categories || []);

        // Find matching category by slug or name
        const matchedCategory = categories?.find(cat => {
          const catSlugLower = cat.slug?.toLowerCase() || '';
          const categoryNameLower = categoryName.toLowerCase();
          const categoryNameFromUrl = categoryNameLower.replace(/[-]/g, ' ');
          const catNameLower = cat.name.toLowerCase();
          
          return (
            catSlugLower === categoryNameLower ||
            catSlugLower === categoryNameFromUrl ||
            catNameLower === categoryNameFromUrl ||
            catNameLower === categoryNameLower
          );
        });
        
        if (matchedCategory) {
          setCategory(matchedCategory);
        }
      } catch (err) {
        console.error('Failed to fetch categories:', err);
        // Continue anyway - we can still fetch products
      } finally {
        setCategoryLoading(false);
      }
    };

    if (categoryName) {
      fetchCategoriesOptimized();
    }
  }, [categoryName]);

  // Fetch products for category
  const fetchProducts = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const query = {
        ...paginationParams
      };
      
      // Use category ID if found, otherwise try to search by name
      if (category?._id) {
        query.category = category._id;
      } else if (categoryName) {
        // Try searching by category name as fallback
        query.search = categoryName;
      }
      
      if (searchTerm) query.search = searchTerm;
      query.sortBy = sortBy;
      
      const json = await productAPI.list(query);
      setProducts(json.data || json || []);
    } catch (err) {
      setError(err?.message || 'Failed to load products');
      setProducts([]);
    } finally {
      setLoading(false);
    }
  }, [paginationParams, searchTerm, sortBy, category, categoryName]);

  useEffect(() => {
    const timer = setTimeout(() => {
      fetchProducts();
    }, 300);
    return () => clearTimeout(timer);
  }, [fetchProducts]);

  const handleSortChange = (value) => {
    setSortBy(value);
    setPaginationParams(prev => ({ ...prev, page: 1 }));
  };

  return (
    <div className="min-h-screen bg-amber-950">
      <div className="max-w-7xl mx-auto px-6 py-8">
        {/* Header with Back Button */}
        <div className="mb-8">
          <Link href="/products" className="inline-flex items-center gap-2 text-amber-400 hover:text-amber-300 transition-colors mb-4">
            <ArrowLeft size={20} />
            <span>Back to Products</span>
          </Link>
          
          {/* Category Title */}
          <div className="mb-6">
            <h1 className="text-4xl md:text-5xl font-bold text-amber-100 mb-2">
              {category?.name || (categoryName
                ? categoryName
                    .split('-')
                    .map(word => word.charAt(0).toUpperCase() + word.slice(1))
                    .join(' ')
                : 'Category'
              )}
            </h1>
            {category?.description && (
              <p className="text-amber-300 text-lg max-w-2xl">
                {category.description}
              </p>
            )}
            {products.length > 0 && (
              <p className="text-amber-400 mt-2">
                Showing <span className="font-bold">{products.length}</span> product{products.length !== 1 ? 's' : ''}
              </p>
            )}
          </div>
        </div>

        {/* Filters and Sort */}
        <div className="mb-8 flex flex-col sm:flex-row gap-4 items-start sm:items-center justify-between">
          <div className="relative flex-1 max-w-md">
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-amber-400" size={20} />
            <input
              type="text"
              placeholder="Search in this category..."
              value={searchTerm}
              onChange={(e) => {
                setSearchTerm(e.target.value);
                setPaginationParams(prev => ({ ...prev, page: 1 }));
              }}
              className="w-full h-12 pl-14 pr-4 text-amber-50 bg-amber-900/50 placeholder-amber-400/70 focus:outline-none rounded-lg border border-amber-700/50"
            />
          </div>

          {/* Sort Dropdown */}
          <select
            value={sortBy}
            onChange={(e) => handleSortChange(e.target.value)}
            className="h-12 px-4 bg-amber-800/50 border border-amber-700/50 text-amber-200 focus:outline-none rounded-lg appearance-none pr-8"
          >
            <option value="newest">Newest</option>
            <option value="price">Price: Low to High</option>
            <option value="price-desc">Price: High to Low</option>
            <option value="title">Title: A to Z</option>
          </select>
        </div>

        {/* Error Message */}
        {error && (
          <div className="bg-red-900/50 border border-red-700/50 rounded-lg p-4 mb-8 text-red-200">
            {error}
          </div>
        )}

        {/* Products Grid */}
        {loading ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6 mb-12">
            {Array(12).fill(0).map((_, i) => (
              <ProductSkeleton key={i} />
            ))}
          </div>
        ) : products.length > 0 ? (
          <div className="mb-12">
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
              {products.map((product) => (
                <ProductCard 
                  key={product._id || product.id} 
                  product={product}
                />
              ))}
            </div>

            {/* Pagination */}
            <div className="mt-12 flex justify-center items-center gap-4">
              <button
                onClick={() => setPaginationParams(prev => ({ ...prev, page: Math.max(1, prev.page - 1) }))}
                disabled={paginationParams.page === 1}
                className="px-4 py-2 bg-amber-800/50 border border-amber-700/50 text-amber-200 rounded-lg disabled:opacity-50 disabled:cursor-not-allowed hover:bg-amber-800/70 transition-colors"
              >
                Previous
              </button>
              <span className="text-amber-300 font-medium">
                Page {paginationParams.page}
              </span>
              <button
                onClick={() => setPaginationParams(prev => ({ ...prev, page: prev.page + 1 }))}
                disabled={products.length < paginationParams.limit}
                className="px-4 py-2 bg-amber-800/50 border border-amber-700/50 text-amber-200 rounded-lg disabled:opacity-50 disabled:cursor-not-allowed hover:bg-amber-800/70 transition-colors"
              >
                Next
              </button>
            </div>
          </div>
        ) : (
          <div className="text-center py-12">
            <Package className="w-16 h-16 text-amber-700 mx-auto mb-4" />
            <h3 className="text-xl font-bold text-amber-100 mb-2">No products found</h3>
            <p className="text-amber-400 mb-6">
              There are no products in this category yet.
            </p>
            <Link href="/products" className="inline-block px-6 py-3 bg-gradient-to-r from-amber-700 to-amber-600 text-amber-50 rounded-lg font-medium hover:from-amber-600 hover:to-amber-500 transition-all">
              View All Products
            </Link>
          </div>
        )}
      </div>
      
    </div>
  );
}
