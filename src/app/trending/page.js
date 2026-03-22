'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { getProductImages } from '@/lib/imageHelper';
import { Eye, Package, ArrowLeft, TrendingUp, Gem, MessageCircle } from 'lucide-react';

// Format category name for URL
const getCategoryLink = (category) => {
  if (!category) return '/products';
  if (category.slug) return `/category/${category.slug}`;
  return `/category/${category.name.toLowerCase().replace(/\s+/g, '-')}`;
};

const TrendingPage = () => {
  const [trendingProducts, setTrendingProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState('all'); // all, top, recent

  useEffect(() => {
    const fetchTrendingProducts = async () => {
      try {
        setLoading(true);
        const response = await fetch('/api/products?sort=-viewCount&limit=50');
        const data = await response.json();
        
        if (data.products) {
          let filtered = data.products;
          
          if (filter === 'top') {
            filtered = data.products.slice(0, 12);
          } else if (filter === 'recent') {
            filtered = data.products.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt)).slice(0, 12);
          }
          
          setTrendingProducts(filtered);
        }
      } catch (error) {
        console.error('Failed to fetch trending products:', error);
      } finally {
        setLoading(false);
      }
    };

    fetchTrendingProducts();
  }, [filter]);

  return (
    <div className="min-h-screen bg-amber-950">
      {/* Header */}
      <div className="bg-gradient-to-r from-amber-900 to-amber-800 border-b border-amber-700/50">
        <div className="max-w-7xl mx-auto px-4 py-8">
          <div className="flex items-center gap-3 mb-4">
            <Link 
              href="/" 
              className="flex items-center gap-2 text-amber-400 hover:text-amber-300 transition-colors"
            >
              <ArrowLeft size={20} />
              Back to Home
            </Link>
          </div>
          <h1 className="text-4xl font-bold text-amber-50 flex items-center gap-3">
            <TrendingUp className="w-10 h-10 text-amber-400" />
            Trending Collections
          </h1>
          <p className="text-amber-300 mt-2">Discover what collectors are viewing most</p>
        </div>
      </div>

      {/* Filter Tabs */}
      <div className="max-w-7xl mx-auto px-4 py-6">
        <div className="flex gap-4 flex-wrap">
          <button
            onClick={() => setFilter('all')}
            className={`px-6 py-2 rounded-lg font-medium transition-all ${
              filter === 'all'
                ? 'bg-amber-600 text-amber-50 shadow-lg'
                : 'bg-amber-900/30 text-amber-300 hover:bg-amber-900/50 border border-amber-700/50'
            }`}
          >
            All Trending
          </button>
          <button
            onClick={() => setFilter('top')}
            className={`px-6 py-2 rounded-lg font-medium transition-all ${
              filter === 'top'
                ? 'bg-amber-600 text-amber-50 shadow-lg'
                : 'bg-amber-900/30 text-amber-300 hover:bg-amber-900/50 border border-amber-700/50'
            }`}
          >
            Top Now
          </button>
          <button
            onClick={() => setFilter('recent')}
            className={`px-6 py-2 rounded-lg font-medium transition-all ${
              filter === 'recent'
                ? 'bg-amber-600 text-amber-50 shadow-lg'
                : 'bg-amber-900/30 text-amber-300 hover:bg-amber-900/50 border border-amber-700/50'
            }`}
          >
            Recent Additions
          </button>
        </div>
      </div>

      {/* Products Grid */}
      <div className="max-w-7xl mx-auto px-4 pb-12">
        {loading ? (
          <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6">
            {[...Array(12)].map((_, i) => (
              <div key={i} className="bg-gradient-to-br from-amber-900/30 to-amber-800/15 rounded-xl border border-amber-700/40 animate-pulse overflow-hidden">
                <div className="aspect-square bg-amber-800/30 rounded-t-xl"></div>
                <div className="p-4 space-y-3">
                  <div className="h-4 bg-amber-800/20 rounded w-3/4"></div>
                  <div className="h-3 bg-amber-800/20 rounded w-1/2"></div>
                  <div className="h-10 bg-amber-800/20 rounded-lg"></div>
                </div>
              </div>
            ))}
          </div>
        ) : trendingProducts.length > 0 ? (
          <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6">
            {trendingProducts.map((product) => {
              let imageUrl = null;
              try {
                const imgArray = getProductImages(product);
                imageUrl = imgArray.length > 0 ? imgArray[0] : null;
              } catch (e) {
                console.error('Image loading error:', e);
              }

              return (
                <Link
                  key={product._id}
                  href={`/products/${product.slug}`}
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
                    {product.viewCount > 0 && (
                      <div className="absolute top-3 left-3 px-2 py-1 bg-gradient-to-r from-amber-600/90 to-amber-500/90 text-xs font-bold text-amber-50 rounded-lg shadow-lg flex items-center gap-1">
                        <Eye size={12} />
                        {product.viewCount.toLocaleString()}
                      </div>
                    )}
                  </div>
                  
                  <div className="p-4">
                    <h3 className="font-semibold text-amber-100 mb-2 line-clamp-2 group-hover:text-amber-50">
                      {product.title}
                    </h3>
                    {product.category?.name && (
                      <Link href={getCategoryLink(product.category)}>
                        <p className="text-xs text-amber-500 mb-3 hover:text-amber-400 transition-colors">
                          {product.category.name}
                        </p>
                      </Link>
                    )}
                    <div className="flex items-center justify-center">
                      <a
                        href={`https://wa.me/919823153502?text=Hi, I would like to inquire about: ${encodeURIComponent(product.title)} (Product ID: ${product._id || product.id})`}
                        target="_blank"
                        rel="noopener noreferrer"
                        onClick={(e) => e.stopPropagation()}
                        className="flex-1 px-4 py-2.5 bg-gradient-to-r from-green-600 to-green-500 hover:from-green-700 hover:to-green-600 text-white rounded-lg font-medium transition-all flex items-center justify-center gap-2"
                      >
                        <MessageCircle size={18} />
                        <span>Inquiry</span>
                      </a>
                    </div>
                  </div>
                </Link>
              );
            })}
          </div>
        ) : (
          <div className="text-center py-12">
            <Package className="w-16 h-16 text-amber-600/50 mx-auto mb-4" />
            <p className="text-amber-300 text-lg">No trending products found</p>
          </div>
        )}
      </div>
    </div>
  );
};

export default TrendingPage;
