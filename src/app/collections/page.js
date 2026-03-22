'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { collectionsAPI } from '@/lib/api';
import { getProductImages } from '@/lib/imageHelper';
import { LoadingSkeletonCollection } from '@/components/LoadingSkeletonCollection';
import {
  Star,
  Package,
  MessageCircle,
  Eye
} from 'lucide-react';

const CollectionsPage = () => {
  const [categoriesWithProducts, setCategoriesWithProducts] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchData = async () => {
      try {
        setLoading(true);
        
        // OPTIMIZED: Single API call - fetch top 7 categories with 4 products each
        // Backend returns all data in one aggregation query (no N+1 problem)
        const result = await collectionsAPI.list();
        setCategoriesWithProducts(result.data || []);
      } catch (err) {
        console.error('Error fetching collections data:', err);
        setCategoriesWithProducts([]);
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, []);

  const getCategoryLink = (category) => {
    if (!category) return '/products';
    if (category.slug) return `/category/${category.slug}`;
    return `/category/${category.name.toLowerCase().replace(/\s+/g, '-')}`;
  };

  const ProductCard = ({ product }) => {
    let imageUrl = null;
    try {
      const imgs = getProductImages(product);
      imageUrl = imgs && imgs.length > 0 ? imgs[0] : null;
    } catch (e) {
      imageUrl = product.image || (product.primaryImage?.key || product.primaryImage) || null;
    }

    const rating = product.rating || 4.5;
    const inStock = product.stock !== undefined ? product.stock > 0 : true;
    const discount = product.originalPrice && product.originalPrice > product.price 
      ? Math.round(((product.originalPrice - product.price) / product.originalPrice) * 100)
      : 0;

    return (
      <div className="bg-amber-900/30 rounded-lg overflow-hidden border border-amber-700/40 hover:border-amber-600/60 transition-colors duration-200">
        {/* Image */}
        <Link href={`/products/${product._id || product.id}`} className="block relative aspect-square overflow-hidden bg-amber-800/20">
          {imageUrl ? (
            <img
              src={imageUrl}
              alt={product.title}
              className="w-full h-full object-cover"
            />
          ) : (
            <div className="w-full h-full flex items-center justify-center bg-gradient-to-br from-amber-800/40 to-amber-700/40">
              <Package className="w-10 h-10 text-amber-600" />
            </div>
          )}

          {discount > 0 && (
            <div className="absolute top-2 left-2 px-2 py-1 bg-red-600 text-white text-xs font-bold rounded">
              -{discount}%
            </div>
          )}

          {!inStock && (
            <div className="absolute top-2 right-2 px-2 py-1 bg-amber-900/80 text-amber-300 text-xs font-semibold rounded">
              Out of Stock
            </div>
          )}
        </Link>

        {/* Info */}
        <div className="p-3">
          {product.category?.name && (
            <Link href={getCategoryLink(product.category)}>
              <div className="flex items-center gap-1 mb-2 hover:opacity-70 transition-opacity duration-200">
                <div className="w-1.5 h-1.5 bg-amber-400 rounded-full" />
                <span className="text-xs text-amber-400 font-medium uppercase tracking-wide">
                  {product.category.name}
                </span>
              </div>
            </Link>
          )}

          <Link href={`/products/${product._id || product.id}`}>
            <h3 className="font-semibold text-amber-100 text-sm line-clamp-2 hover:text-amber-50 transition-colors duration-200">
              {product.title || product.name}
            </h3>
          </Link>

          <div className="flex items-center gap-1 my-1.5">
            {Array(5).fill(0).map((_, i) => (
              <Star
                key={i}
                size={10}
                className={`${
                  i < Math.floor(rating)
                    ? 'fill-amber-400 text-amber-400'
                    : 'text-amber-700'
                }`}
              />
            ))}
            <span className="text-xs text-amber-400 ml-0.5">({Math.floor(Math.random() * 100)})</span>
          </div>

          <div className="flex gap-1.5 mt-2">
            <a
              href={`https://wa.me/919823153502?text=Hi, I would like to inquire about: ${encodeURIComponent(product.title)} (Product ID: ${product._id || product.id})`}
              target="_blank"
              rel="noopener noreferrer"
              className="flex-1 px-2 py-1.5 bg-green-600 hover:bg-green-700 text-white rounded text-xs font-medium transition-colors duration-200 flex items-center justify-center gap-1"
            >
              <MessageCircle size={12} />
              <span className="hidden sm:inline">Inquiry</span>
            </a>
            <Link
              href={`/products/${product._id || product.id}`}
              className="px-2 py-1.5 bg-amber-800/40 hover:bg-amber-800/60 rounded border border-amber-700/40 hover:border-amber-600/60 transition-all duration-200"
            >
              <Eye size={12} className="text-amber-300" />
            </Link>
          </div>
        </div>
      </div>
    );
  };

  return (
    <div className="min-h-screen bg-amber-950">
      {/* Main Collections Grid */}
      <section className="py-10 px-6 pt-20">
        <div className="max-w-7xl mx-auto">
          {/* Loading State - Skeleton */}
          {loading && (
            <LoadingSkeletonCollection categoryCount={3} />
          )}

          {/* Categories with Products */}
          {!loading && categoriesWithProducts.length > 0 && (
            <div className="space-y-16">
              {categoriesWithProducts.map((category) => (
                <div key={category._id}>
                  {/* Category Header */}
                  <Link href={getCategoryLink(category)}>
                    <div className="mb-6 pb-3 border-b border-amber-700/30 hover:border-amber-600 transition-colors duration-200">
                      <h2 className="text-2xl md:text-3xl font-bold text-amber-100 hover:text-amber-50 transition-colors duration-200">
                        {category.name}
                      </h2>
                      {category.description && (
                        <p className="text-sm text-amber-400/70 mt-1 max-w-2xl">
                          {category.description}
                        </p>
                      )}
                    </div>
                  </Link>

                  {/* Category Products Grid - 5 columns */}
                  {category.products && category.products.length > 0 ? (
                    <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-5">
                      {category.products.map((product) => (
                        <ProductCard key={product._id || product.id} product={product} />
                      ))}
                    </div>
                  ) : (
                    <div className="text-center py-8">
                      <p className="text-amber-400 text-sm">No products in this category</p>
                    </div>
                  )}
                </div>
              ))}
            </div>
          )}

          {/* Empty State */}
          {!loading && categoriesWithProducts.length === 0 && (
            <div className="text-center py-20">
              <Package className="w-16 h-16 text-amber-600 mx-auto mb-4" />
              <p className="text-amber-400 text-lg">No collections available</p>
              <Link href="/products" className="mt-4 inline-block text-amber-300 hover:text-amber-200 transition-colors duration-200">
                Browse All Products →
              </Link>
            </div>
          )}
        </div>
      </section>

    </div>
  );
};

export default CollectionsPage;
