'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { wishlistAPI, userAPI, productAPI, cartAPI } from '@/lib/api';
import { Heart, Trash2, ShoppingCart, ArrowRight, AlertCircle, Check } from 'lucide-react';
import { normalize } from '@/lib/cartManager';

export default function WishlistPage() {
  const [wishlistItems, setWishlistItems] = useState([]);
  const [relatedProducts, setRelatedProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [imageErrors, setImageErrors] = useState({});
  const [deleteConfirm, setDeleteConfirm] = useState(null);
  const [clearConfirm, setClearConfirm] = useState(false);
  const [message, setMessage] = useState({ type: '', text: '' });

  // Fetch related products based on wishlist categories
  const fetchRelatedProducts = async (items) => {
    try {
      const categories = [...new Set(items.map(item => item.category).filter(Boolean))];
      console.log('Getting related products for categories:', categories);

      if (categories.length === 0) return;

      // Use productAPI to fetch products
      try {
        const data = await productAPI.list({ limit: 6 });
        const allProducts = Array.isArray(data) ? data : (data?.products || data?.data?.products || []);

        // Filter out items already in wishlist
        const wishlistIds = new Set(items.map(item => item.id));
        const related = allProducts
          .filter(product => !wishlistIds.has(product._id))
          .slice(0, 6);

        console.log('Related products:', related);
        setRelatedProducts(related);
      } catch (apiErr) {
        console.error('API call failed, trying fetch fallback:', apiErr);
        setRelatedProducts([]);
      }
    } catch (err) {
      console.error('Failed to fetch related products:', err);
      setRelatedProducts([]);
    }
  };

  // Fetch wishlist items
  const fetchWishlist = async () => {
    console.log('📥 Starting fetchWishlist...');
    setLoading(true);
    try {
      console.log('🔗 Calling wishlistAPI.get()...');
      const res = await wishlistAPI.get();
      console.log('✅ Wishlist API response received:', res);
      console.log('🔍 Full response structure:', JSON.stringify(res, null, 2));
      
      const items = res?.items || res?.data?.items || [];
      console.log('📋 Extracted items:', items);
      console.log('🔢 Item count:', items.length);
      
      // Log first item in detail
      if (items.length > 0) {
        console.log('🔎 First item raw data:', JSON.stringify(items[0], null, 2));
        console.log('📦 First item productId:', items[0].productId);
        console.log('📦 First item productId type:', typeof items[0].productId);
        console.log('📦 First item product:', items[0].product);
      }

      // Normalize items (handle productId structure)
      const normalized = normalize(items);
      console.log('✅ Normalized items:', normalized);
      setWishlistItems(normalized);

      // Get related products based on categories in wishlist
      if (normalized.length > 0) {
        console.log('🔍 Getting related products...');
        await fetchRelatedProducts(normalized);
      } else {
        console.log('⚠️ No items in wishlist');
      }
      
      console.log('✅ fetchWishlist completed successfully');
    } catch (err) {
      console.error('❌ Error in fetchWishlist:', err);
      console.error('Error message:', err?.message);
      console.error('Error status:', err?.status);
      setWishlistItems([]);
    } finally {
      setLoading(false);
      console.log('✅ Set loading to false');
    }
  };

  // Fetch user authentication status and wishlist
  useEffect(() => {
    const checkAuthAndFetchWishlist = async () => {
      try {
        console.log('🔍 Checking authentication...');
        const user = await userAPI.me().catch((err) => {
          console.log('❌ Auth check failed:', err?.message);
          return null;
        });
        const authenticated = !!user;
        console.log('✅ User authenticated:', authenticated);
        setIsAuthenticated(authenticated);
        
        // Fetch wishlist if authenticated
        if (authenticated) {
          console.log('📦 Fetching wishlist items...');
          await fetchWishlist();
        } else {
          console.log('⚠️ User not authenticated');
          setLoading(false);
        }
      } catch (err) {
        console.error('💥 Error in checkAuthAndFetchWishlist:', err);
        setIsAuthenticated(false);
        setLoading(false);
      }
    };
    checkAuthAndFetchWishlist();
  }, []);

  // Remove item from wishlist
  const handleRemoveFromWishlist = async (productId, productName) => {
    setDeleteConfirm({ productId, productName });
  };

  // Confirm and execute delete
  const confirmDelete = async () => {
    if (!deleteConfirm) return;
    try {
      await wishlistAPI.remove(deleteConfirm.productId);
      setWishlistItems(wishlistItems.filter(item => item.id !== deleteConfirm.productId));
      setDeleteConfirm(null);
      setMessage({ type: 'success', text: `${deleteConfirm.productName} removed from wishlist` });
      setTimeout(() => setMessage({ type: '', text: '' }), 2000);
    } catch (err) {
      setMessage({ type: 'error', text: `Failed to remove from wishlist: ${err?.message}` });
      setTimeout(() => setMessage({ type: '', text: '' }), 2000);
      setDeleteConfirm(null);
    }
  };

  // Add item to cart and remove from wishlist
  const handleAddToCart = async (item) => {
    try {
      // Add to cart using cartAPI
      await cartAPI.addItem(item.id, 1);
      
      // Remove from wishlist
      await wishlistAPI.remove(item.id);
      setWishlistItems(wishlistItems.filter(w => w.id !== item.id));
      
      setMessage({ type: 'success', text: `✓ ${item.name} moved to cart!` });
      setTimeout(() => setMessage({ type: '', text: '' }), 2000);
    } catch (err) {
      setMessage({ type: 'error', text: `Failed to move to cart: ${err?.message}` });
      setTimeout(() => setMessage({ type: '', text: '' }), 2000);
    }
  };

  // Clear entire wishlist
  const handleClearWishlist = async () => {
    setClearConfirm(true);
  };

  // Confirm and execute clear
  const confirmClear = async () => {
    try {
      await wishlistAPI.clear();
      setWishlistItems([]);
      setRelatedProducts([]);
      setClearConfirm(false);
      setMessage({ type: 'success', text: 'Wishlist cleared successfully' });
      setTimeout(() => setMessage({ type: '', text: '' }), 2000);
    } catch (err) {
      setMessage({ type: 'error', text: `Failed to clear wishlist: ${err?.message}` });
      setTimeout(() => setMessage({ type: '', text: '' }), 2000);
      setClearConfirm(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center p-6" style={{ backgroundColor: '#461901' }}>
        <div className="text-center">
          <p className="text-amber-100 text-lg mb-4">Loading wishlist...</p>
          <div className="flex items-center justify-center gap-2">
            <div className="w-3 h-3 bg-amber-500 rounded-full animate-pulse"></div>
            <div className="w-3 h-3 bg-amber-500 rounded-full animate-pulse delay-100"></div>
            <div className="w-3 h-3 bg-amber-500 rounded-full animate-pulse delay-200"></div>
          </div>
        </div>
      </div>
    );
  }

  if (!isAuthenticated) {
    return (
      <div className="min-h-screen p-6" style={{ backgroundColor: '#461901' }}>
        <div className="max-w-4xl mx-auto py-20 text-center">
          <div className="w-20 h-20 bg-amber-900/40 rounded-full flex items-center justify-center mx-auto mb-6">
            <Heart size={40} className="text-amber-300" />
          </div>
          <h1 className="text-3xl font-bold text-amber-100 mb-4">Your Wishlist</h1>
          <p className="text-amber-200/90 mb-8">Sign in to view and manage your saved items</p>
          <Link
            href="/auth/login"
            className="inline-block px-8 py-3 bg-amber-700 hover:bg-amber-600 text-white rounded-lg font-semibold transition-all shadow-lg"
          >
            Sign In to Continue
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen" style={{ backgroundColor: '#461901' }}>
      {/* Message Notification */}
      {message.text && (
        <div className={`fixed top-6 left-1/2 transform -translate-x-1/2 z-50 px-6 py-4 rounded-lg border flex items-center gap-3 animate-in fade-in slide-in-from-top ${
          message.type === 'success'
            ? 'bg-green-900/20 border-green-700/50 text-green-300'
            : 'bg-red-900/20 border-red-700/50 text-red-300'
        }`}>
          {message.type === 'success' ? (
            <Check size={20} className="text-green-400" />
          ) : (
            <AlertCircle size={20} className="text-red-400" />
          )}
          <span className="font-medium">{message.text}</span>
        </div>
      )}
      <div className="max-w-7xl mx-auto px-4 py-8">
        {/* Header */}
        <div className="mb-8 flex justify-between items-center">
          <div>
            <h1 className="text-4xl font-bold text-amber-100 mb-2 flex items-center gap-3">
              <Heart size={36} className="text-rose-500 fill-rose-500" />
              Your Wishlist
            </h1>
            <p className="text-amber-400">
              {wishlistItems.length} item{wishlistItems.length !== 1 ? 's' : ''} saved
            </p>
          </div>
          {wishlistItems.length > 0 && (
            <button
              onClick={handleClearWishlist}
              className="px-4 py-2 bg-red-600/10 hover:bg-red-600/20 text-red-400 hover:text-red-300 rounded-lg border border-red-600/30 transition-all text-sm font-semibold flex items-center gap-2"
            >
              <Trash2 size={16} />
              Clear All
            </button>
          )}
        </div>

        {wishlistItems.length === 0 ? (
          <div className="text-center py-16">
            <div className="w-24 h-24 bg-amber-900/30 rounded-full flex items-center justify-center mx-auto mb-6">
              <Heart size={48} className="text-amber-500" />
            </div>
            <p className="text-amber-200 mb-6 text-lg font-semibold">Your wishlist is empty</p>
            <p className="text-amber-300/70 mb-8 max-w-md mx-auto">Start adding rare coins and collectibles to your wishlist to keep track of items you love</p>
            <Link
              href="/products"
              className="inline-block px-8 py-3 bg-gradient-to-r from-amber-700 to-amber-600 hover:from-amber-600 hover:to-amber-500 text-amber-50 rounded-lg font-semibold transition-all shadow-lg"
            >
              Explore Products
            </Link>
          </div>
        ) : (
          <div className="space-y-12">
            {/* Wishlist Items Grid */}
            <div>
              <h2 className="text-2xl font-bold text-amber-100 mb-6">Saved Items</h2>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
                {wishlistItems.map((item) => (
                  <div key={item.id} className="group relative flex flex-col h-full rounded-xl overflow-hidden">
                    <Link
                      href={`/products/${item.id}`}
                      className="flex-1 bg-gradient-to-br from-amber-900/40 via-amber-800/20 to-amber-900/30 backdrop-blur-sm rounded-t-xl border border-b-0 border-amber-700/50 overflow-hidden shadow-lg transition-all duration-300 flex flex-col"
                    >
                      {/* Image */}
                      <div className="relative w-full aspect-square bg-gradient-to-br from-amber-800 to-amber-700 overflow-hidden border-b border-amber-700/30">
                        {item.image && !imageErrors[item.id] ? (
                          <img
                            src={item.image}
                            alt={item.name}
                            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                            onError={() => {
                              console.error(`❌ Image failed to load: ${item.image}`);
                              setImageErrors(prev => ({ ...prev, [item.id]: true }));
                            }}
                            onLoad={() => {
                              console.log(`✅ Image loaded: ${item.image}`);
                            }}
                          />
                        ) : (
                          <div className="w-full h-full flex flex-col items-center justify-center gap-2">
                            <div className="w-16 h-16 bg-gradient-to-br from-amber-600 to-amber-700 rounded-lg flex items-center justify-center">
                              <Heart size={32} className="text-white" />
                            </div>
                            {imageErrors[item.id] && (
                              <p className="text-xs text-amber-400 text-center px-2">Image not available</p>
                            )}
                          </div>
                        )}
                        
                        {/* Heart badge */}
                        <div className="absolute top-3 right-3 w-10 h-10 bg-gradient-to-br from-rose-500 to-rose-600 rounded-full flex items-center justify-center shadow-lg">
                          <Heart size={20} className="text-white fill-white" />
                        </div>
                      </div>

                      {/* Content */}
                      <div className="p-5 flex-1 flex flex-col">
                        {/* Category */}
                        <p className="text-xs text-amber-400 uppercase tracking-wider mb-2">
                          {item.category}
                        </p>

                        {/* Name */}
                        <h3 className="text-lg font-bold text-amber-100 mb-2 line-clamp-2">
                          {item.name}
                        </h3>

                        {/* Price */}
                        <div className="flex items-baseline gap-2 flex-1">
                          <span className="text-2xl font-bold text-amber-400">
                            ${item.price?.toLocaleString() || '0'}
                          </span>
                          {item.originalPrice && (
                            <span className="text-sm line-through text-amber-600/60">
                              ${item.originalPrice.toLocaleString()}
                            </span>
                          )}
                        </div>
                      </div>
                    </Link>

                    {/* Buttons Below Price */}
                    <div className="px-5 pb-5 pt-0 bg-gradient-to-br from-amber-900/40 via-amber-800/20 to-amber-900/30 rounded-b-xl border border-t-0 border-amber-700/50 flex gap-2" onClick={(e) => e.stopPropagation()}>
                      <button
                        onClick={(e) => {
                          e.preventDefault();
                          e.stopPropagation();
                          handleAddToCart(item);
                        }}
                        className="flex-1 py-2.5 px-3 bg-gradient-to-r from-amber-700 to-amber-600 hover:from-amber-600 hover:to-amber-500 text-amber-50 rounded-lg font-semibold text-sm transition-all duration-300 flex items-center justify-center gap-2 shadow-md hover:shadow-lg"
                      >
                        <ShoppingCart size={16} />
                        Add to Cart
                      </button>
                      <button
                        onClick={(e) => {
                          e.preventDefault();
                          e.stopPropagation();
                          handleRemoveFromWishlist(item.id, item.name);
                        }}
                        className="py-2.5 px-3 bg-red-600/20 hover:bg-red-600/40 text-red-300 hover:text-red-100 rounded-lg transition-all border border-red-600/50 hover:border-red-600/80 font-semibold text-sm"
                      >
                        <Trash2 size={16} />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Suggestions Section */}
            {relatedProducts.length > 0 && (
              <div className="border-t border-amber-700/30 pt-12">
                <h2 className="text-2xl font-bold text-amber-100 mb-6 flex items-center gap-3">
                  <ArrowRight size={28} className="text-amber-500" />
                  Similar Items You Might Like
                </h2>
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
                  {relatedProducts.map((product) => (
                    <Link
                      key={product._id}
                      href={`/products/${product._id}`}
                      className="group bg-gradient-to-br from-amber-900/40 via-amber-800/20 to-amber-900/30 backdrop-blur-sm rounded-xl border border-amber-700/50 overflow-hidden hover:border-amber-600/50 shadow-lg hover:shadow-2xl hover:shadow-amber-900/20 transition-all duration-300 hover:-translate-y-1"
                    >
                      {/* Image */}
                      <div className="relative w-full aspect-square bg-gradient-to-br from-amber-800 to-amber-700 overflow-hidden">
                        {product.primaryImage?.thumbnail || product.primaryImage?.url || product.images?.[0] ? (
                          <img
                            src={product.primaryImage?.thumbnail || product.primaryImage?.url || product.images?.[0]}
                            alt={product.title}
                            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                          />
                        ) : (
                          <div className="w-full h-full flex items-center justify-center">
                            <ShoppingCart size={40} className="text-amber-600" />
                          </div>
                        )}
                      </div>

                      {/* Content */}
                      <div className="p-5">
                        {/* Category */}
                        <p className="text-xs text-amber-400 uppercase tracking-wider mb-2">
                          {typeof product.category === 'object' ? product.category?.name : product.category}
                        </p>

                        {/* Name */}
                        <h3 className="text-lg font-bold text-amber-100 mb-2 line-clamp-2 group-hover:text-amber-300 transition-colors">
                          {product.title || product.name}
                        </h3>

                        {/* Price */}
                        <div className="flex items-baseline gap-2">
                          <span className="text-2xl font-bold text-amber-400">
                            ${product.price?.toLocaleString() || '0'}
                          </span>
                        </div>

                        {/* View Details */}
                        <div className="mt-4 text-amber-500 group-hover:text-amber-400 font-semibold text-sm flex items-center gap-1 transition-colors">
                          View Details
                          <ArrowRight size={14} />
                        </div>
                      </div>
                    </Link>
                  ))}
                </div>
              </div>
            )}
          </div>
        )}
      </div>

      {/* Delete Confirmation Modal */}
      {deleteConfirm && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-gradient-to-br from-amber-950 to-amber-900 rounded-xl border border-amber-700/50 shadow-2xl max-w-md w-full p-8 transform transition-all duration-300 scale-100">
            {/* Icon */}
            <div className="w-16 h-16 bg-red-600/20 rounded-full flex items-center justify-center mx-auto mb-6 border border-red-600/50">
              <AlertCircle size={32} className="text-red-400" />
            </div>

            {/* Title */}
            <h2 className="text-2xl font-bold text-amber-100 text-center mb-2">
              Remove from Wishlist
            </h2>

            {/* Message */}
            <p className="text-amber-200/90 text-center mb-4">
            Are you sure you want to remove{" "}
            <span className="font-semibold text-amber-100">
              &quot;{deleteConfirm.productName}&quot;
            </span>{" "}
            from your wishlist?
          </p>

            <p className="text-amber-300/70 text-center text-sm mb-8">
              This action cannot be undone.
            </p>

            {/* Buttons */}
            <div className="flex gap-3">
              <button
                onClick={() => setDeleteConfirm(null)}
                className="flex-1 py-3 px-4 bg-amber-700/20 hover:bg-amber-700/40 text-amber-200 hover:text-amber-100 rounded-lg font-semibold transition-all border border-amber-700/40 hover:border-amber-700/60"
              >
                Cancel
              </button>
              <button
                onClick={confirmDelete}
                className="flex-1 py-3 px-4 bg-gradient-to-r from-red-600 to-red-700 hover:from-red-500 hover:to-red-600 text-white rounded-lg font-semibold transition-all shadow-lg hover:shadow-red-900/50 transform hover:scale-105"
              >
                Delete
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Clear All Confirmation Modal */}
      {clearConfirm && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-gradient-to-br from-amber-950 to-amber-900 rounded-xl border border-amber-700/50 shadow-2xl max-w-md w-full p-8 transform transition-all duration-300 scale-100">
            {/* Icon */}
            <div className="w-16 h-16 bg-red-600/20 rounded-full flex items-center justify-center mx-auto mb-6 border border-red-600/50">
              <AlertCircle size={32} className="text-red-400" />
            </div>

            {/* Title */}
            <h2 className="text-2xl font-bold text-amber-100 text-center mb-2">
              Clear Entire Wishlist
            </h2>

            {/* Message */}
            <p className="text-amber-200/90 text-center mb-4">
              Are you sure you want to remove all items from your wishlist?
            </p>

            <p className="text-amber-300/70 text-center text-sm mb-8">
              All {wishlistItems.length} item{wishlistItems.length !== 1 ? 's' : ''} will be deleted permanently.
            </p>

            {/* Buttons */}
            <div className="flex gap-3">
              <button
                onClick={() => setClearConfirm(false)}
                className="flex-1 py-3 px-4 bg-amber-700/20 hover:bg-amber-700/40 text-amber-200 hover:text-amber-100 rounded-lg font-semibold transition-all border border-amber-700/40 hover:border-amber-700/60"
              >
                Cancel
              </button>
              <button
                onClick={confirmClear}
                className="flex-1 py-3 px-4 bg-gradient-to-r from-red-600 to-red-700 hover:from-red-500 hover:to-red-600 text-white rounded-lg font-semibold transition-all shadow-lg hover:shadow-red-900/50 transform hover:scale-105"
              >
                Clear All
              </button>
            </div>
          </div>
        </div>
      )}
      </div>
  );
}
