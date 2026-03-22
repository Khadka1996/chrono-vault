// coincollection/src/app/components/header/CartDrawer.js
'use client';

import { ShoppingCart, X, Trash2, Plus, Minus, ArrowRight, Truck, Shield, Tag, ExternalLink, Package, Clock, Star, Heart, Check, AlertCircle, ShoppingBag } from 'lucide-react';
import { useState, useEffect, useRef, useCallback } from 'react';
import Link from 'next/link';
import { cartAPI, wishlistAPI, userAPI } from '@/lib/api';
import { formatCurrency } from '@/lib/currency';
import {
  initializeCart,
  getLocalCart,
  saveLocalCart,
  addItemLocal,
  removeItemLocal,
  updateItemLocal,
  getCartSummary,
  normalize,
} from '@/lib/cartManager';

// Inventory data - what we actually have in stock
const inventory = {
  1: { stock: 3, name: 'Roman Empire Denarius' },
  2: { stock: 2, name: 'Victorian Gold Sovereign' },
  3: { stock: 5, name: 'Ancient Greek Drachma' },
  4: { stock: 1, name: 'Medieval Silver Coin' },
  5: { stock: 4, name: 'Ancient Persian Daric' },
};

// Helper function to check inventory warnings
const getInventoryWarning = (item) => {
  if (!item) return null;
  const itemInventory = inventory[item.id];
  if (!itemInventory) return null;
  
  const remaining = itemInventory.stock - item.quantity;
  if (remaining <= 0) return 'Out of stock';
  if (remaining <= 2) return `Only ${remaining} left`;
  return null;
};

export default function CartDrawer() {
  const [open, setOpen] = useState(false);
  const [activeTab, setActiveTab] = useState('cart'); // 'cart' or 'wishlist'
  const [cartItems, setCartItems] = useState([]);
  const [cartSummary, setCartSummary] = useState(null);
  const [wishlistItems, setWishlistItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  
  const drawerRef = useRef(null);
  const [touchStart, setTouchStart] = useState(null);

  // Initialize cart on component mount - load from localStorage immediately
  useEffect(() => {
    const initCart = async () => {
      try {
        // Check if user is authenticated
        console.log('Checking authentication status...');
        let authenticated = false;
        try {
          const user = await userAPI.me();
          authenticated = !!user;
          console.log('User authenticated:', authenticated, user);
        } catch (authErr) {
          console.log('User not authenticated (expected for guests):', authErr?.message);
          authenticated = false;
        }
        setIsAuthenticated(authenticated);

        // Initialize cart (merge local + server if needed)
        if (authenticated) {
          try {
            const result = await initializeCart(authenticated, cartAPI);
            console.log('Initialize cart result:', result);
            setCartItems(result.items);
            
            // If merged, save to localStorage
            if (result.merged) {
              saveLocalCart(result.items);
            }
          } catch (cartErr) {
            console.error('Cart initialization error:', cartErr);
            // Fall back to localStorage on cart error
            const localCart = getLocalCart();
            setCartItems(localCart.items);
          }
        } else {
          // NOT authenticated
          // Do NOT show items from previous sessions for security
          // But keep trying to add items as a guest (can be merged on login)
          console.log('User is logged out - cart items hidden for security');
          setCartItems([]);
        }
      } catch (err) {
        console.error('Cart initialization error:', err);
        // If auth check fails, fall back to localStorage
        const localCart = getLocalCart();
        setCartItems(localCart.items);
      } finally {
        setLoading(false);
      }
    };

    initCart();
  }, []);

  // Listen for localStorage changes (from other tabs/product pages)
  useEffect(() => {
    const handleStorageChange = (e) => {
      if (e.key === 'chronovault_cart') {
        const newCart = getLocalCart();
        setCartItems(newCart.items);
      }
    };

    // Listen for custom cartUpdated events from other components
    const handleCartUpdated = (e) => {
      const { cartItems: updatedItems } = e.detail;
      if (updatedItems) {
        setCartItems(updatedItems);
      }
    };

    window.addEventListener('storage', handleStorageChange);
    window.addEventListener('cartUpdated', handleCartUpdated);
    
    return () => {
      window.removeEventListener('storage', handleStorageChange);
      window.removeEventListener('cartUpdated', handleCartUpdated);
    };
  }, []);

  // Fetch cart and wishlist data when drawer opens
  useEffect(() => {
    if (!open) return;

    const fetchData = async () => {
      // If not authenticated yet or we know user is not authenticated, return early
      if (!isAuthenticated) {
        setCartItems([]);
        setCartSummary(null);
        return;
      }

      try {
        try {
          const cartRes = await cartAPI.get();
          if (cartRes) {
            const serverItems = cartRes.data?.items || [];
            const normalizedItems = normalize(serverItems);
            setCartItems(normalizedItems);
            saveLocalCart(normalizedItems);

            const summaryRes = await cartAPI.getCartSummary().catch((e) => null);
            if (summaryRes && summaryRes.data) {
              setCartSummary(summaryRes.data);
            }
          }
        } catch (cartErr) {
          // If cart fetch fails due to auth, just use local cart
          console.warn('Cart fetch failed:', cartErr?.message);
          if (cartErr?.status === 401 || cartErr?.message?.includes('Authentication')) {
            // Not authenticated, clear cart
            setCartItems([]);
            setCartSummary(null);
            return;
          }
          throw cartErr;
        }

        // fetch wishlist
        try {
          const wishlistRes = await wishlistAPI.get().catch(() => null);
          if (wishlistRes) {
            const wishlistItems = wishlistRes?.items || wishlistRes?.data?.items || [];
            setWishlistItems(normalize(wishlistItems));
          }
        } catch (err) {
          console.error('Failed to fetch wishlist:', err);
        }
      } catch (err) {
        console.error('Failed to sync cart with server:', err);
        setCartItems([]);
        setCartSummary(null);
      }
    };

    fetchData();
  }, [open, isAuthenticated]);

  // Enhanced scroll handling
  useEffect(() => {
    if (!open) return;

    let scrollY = 0;
    
    const handleOpen = () => {
      scrollY = window.scrollY;
      const scrollbarWidth = window.innerWidth - document.documentElement.clientWidth;
      
      document.body.style.cssText = `
        overflow: hidden;
        padding-right: ${scrollbarWidth}px;
        position: fixed;
        width: 100%;
        top: -${scrollY}px;
      `;
    };

    handleOpen();
    
    return () => {
      document.body.style.cssText = '';
      if (scrollY) {
        window.scrollTo(0, scrollY);
      }
    };
  }, [open]);

  // Close on Escape key
  useEffect(() => {
    const handleEsc = (e) => {
      if (e.key === 'Escape' && open) {
        setOpen(false);
      }
    };
    
    if (open) {
      document.addEventListener('keydown', handleEsc);
    }
    
    return () => {
      document.removeEventListener('keydown', handleEsc);
    };
  }, [open]);

  // Handle swipe to close
  const handleTouchStart = (e) => {
    if (!open) return;
    setTouchStart(e.touches[0].clientX);
  };

  const handleTouchMove = (e) => {
    if (!touchStart || !open) return;
    
    const touchEnd = e.touches[0].clientX;
    const diff = touchStart - touchEnd;
    
    if (diff > 50 && window.innerWidth < 768) {
      setOpen(false);
    }
  };

  const handleTouchEnd = () => {
    setTouchStart(null);
  };

  // Update quantity in cart (delta = +1 or -1)
  const updateQuantity = async (itemId, delta) => {
    try {
      // Find current item to calculate new absolute quantity
      const currentItem = cartItems.find(item => 
        item.product === itemId || item.id === itemId || item._id === itemId
      );
      
      if (!currentItem) {
        console.error('Item not found in cart:', itemId);
        return;
      }
      
      const newAbsoluteQty = currentItem.quantity + delta;
      
      // Update UI immediately
      if (newAbsoluteQty <= 0) {
        const updated = removeItemLocal(cartItems, itemId);
        setCartItems(updated);
        saveLocalCart(updated);
        if (isAuthenticated) {
          await cartAPI.removeItem(itemId).catch(err => console.error('Server sync failed:', err));
        }
      } else {
        const updated = updateItemLocal(cartItems, itemId, newAbsoluteQty);
        setCartItems(updated);
        saveLocalCart(updated);
        if (isAuthenticated) {
          await cartAPI.updateItem(itemId, newAbsoluteQty).catch(err => console.error('Server sync failed:', err));
        }
      }
    } catch (err) {
      console.error('Failed to update cart:', err);
    }
  };

  // Remove from cart
  const removeFromCart = async (itemId) => {
    try {
      const updated = removeItemLocal(cartItems, itemId);
      setCartItems(updated);
      saveLocalCart(updated);
      if (isAuthenticated) {
        await cartAPI.removeItem(itemId).catch(err => console.error('Server sync failed:', err));
      }
    } catch (err) {
      console.error('Failed to remove item:', err);
    }
  };

  // Clear cart
  const clearCart = async () => {
    if (window.confirm('Clear your entire cart?')) {
      try {
        setCartItems([]);
        saveLocalCart([]);
        if (isAuthenticated) {
          await cartAPI.clear().catch(err => console.error('Server sync failed:', err));
        }
      } catch (err) {
        console.error('Failed to clear cart:', err);
      }
    }
  };

  // Move wishlist item to cart
  const moveToCart = async (wishlistItem) => {
    try {
      await cartAPI.addItem(wishlistItem.product || wishlistItem._id, 1);
      await wishlistAPI.remove(wishlistItem.product || wishlistItem._id);
      setCartItems(prev => [...prev, wishlistItem]);
      setWishlistItems(prev => prev.filter(item => item.product !== (wishlistItem.product || wishlistItem._id) && item._id !== (wishlistItem.product || wishlistItem._id)));
      setActiveTab('cart');
    } catch (err) {
      console.error('Failed to move to cart:', err);
    }
  };

  // Remove from wishlist
  const removeFromWishlist = async (itemId) => {
    try {
      await wishlistAPI.remove(itemId);
      setWishlistItems(prev => prev.filter(item => item.product !== itemId && item._id !== itemId && item.id !== itemId));
    } catch (err) {
      console.error('Failed to remove from wishlist:', err);
    }
  };

  const clearWishlist = async () => {
    if (window.confirm('Remove all items from your wishlist?')) {
      try {
        // Clear all wishlist items
        for (const item of wishlistItems) {
          await wishlistAPI.remove(item.product || item._id).catch(() => {});
        }
        setWishlistItems([]);
      } catch (err) {
        console.error('Failed to clear wishlist:', err);
      }
    }
  };

  // Calculate totals locally only for display if API summary not available
  const cartItemCount = cartItems.reduce((sum, item) => sum + (item.quantity || 1), 0);
  const wishlistItemCount = wishlistItems.length;
  // summary from server will include proper numbers and currency
  // amountToFreeShipping and threshold logic removed

  // Debug cart state
  useEffect(() => {
    console.log('CartDrawer State Debug:');
    console.log('- isAuthenticated:', isAuthenticated);
    console.log('- cartItems count:', cartItems.length);
    console.log('- cartItems:', cartItems);
    console.log('- cartItemCount:', cartItemCount);
    console.log('- localStorage cart:', getLocalCart());
  }, [cartItems, isAuthenticated, cartItemCount]);

  return (
    <>
      {/* Cart Trigger Button */}
      <button
        onClick={() => setOpen(true)}
        className="relative p-2 rounded-lg hover:bg-amber-800/50 transition-all duration-200 active:scale-95 group min-w-[44px] min-h-[44px] flex items-center justify-center"
        aria-label={`Shopping cart with ${cartItemCount} items`}
        aria-expanded={open}
      >
        <ShoppingCart size={22} className="text-amber-200 group-hover:text-amber-100 transition-colors" />
        
        {cartItemCount > 0 && (
          <span className="absolute -top-1 -right-1 w-5 h-5 bg-gradient-to-r from-amber-500 to-amber-400 text-black text-[10px] font-bold rounded-full flex items-center justify-center shadow-lg border border-amber-800">
            {cartItemCount > 9 ? '9+' : cartItemCount}
          </span>
        )}
      </button>

      {/* Cart Drawer */}
      {open && (
        <>
          {/* Backdrop */}
          <div 
            className="fixed inset-0 bg-black/60 backdrop-blur-sm z-40"
            onClick={() => setOpen(false)}
            aria-hidden="true"
          />
          
          {/* Drawer Content */}
          <div 
            ref={drawerRef}
            onTouchStart={handleTouchStart}
            onTouchMove={handleTouchMove}
            onTouchEnd={handleTouchEnd}
            className="fixed right-0 top-0 h-screen w-full max-w-md bg-white shadow-2xl flex flex-col z-50"
            role="dialog"
            aria-modal="true"
            aria-label="Shopping cart and wishlist"
          >
            {/* Header */}
            <div className="flex items-center justify-between p-5 border-b border-gray-200 bg-white">
              <div className="flex items-center gap-3">
                <div className="p-2 bg-gradient-to-br from-amber-100 to-amber-200 rounded-lg">
                  <ShoppingCart size={22} className="text-gray-800" />
                </div>
                <div>
                  <h2 className="text-xl font-bold text-gray-900">
                    Your Collection
                  </h2>
                  <p className="text-sm text-gray-600 mt-0.5">
                    Manage cart and wishlist
                  </p>
                </div>
              </div>
              <button 
                onClick={() => setOpen(false)}
                className="p-2 hover:bg-gray-100 rounded-lg transition-colors text-gray-700 hover:text-gray-900"
                aria-label="Close drawer"
              >
                <X size={22} />
              </button>
            </div>

            {/* Tab Navigation */}
            <div className="flex border-b border-gray-200 bg-gray-50/50">
              <button
                onClick={() => setActiveTab('cart')}
                className={`flex-1 py-4 text-center font-medium transition-all ${
                  activeTab === 'cart'
                    ? 'text-amber-700 border-b-2 border-amber-600 bg-white'
                    : 'text-gray-600 hover:text-gray-900 hover:bg-gray-100'
                }`}
              >
                <div className="flex items-center justify-center gap-2">
                  <ShoppingCart size={18} />
                  <span>Cart</span>
                  {cartItemCount > 0 && (
                    <span className="w-5 h-5 bg-amber-600 text-white text-xs rounded-full flex items-center justify-center">
                      {cartItemCount}
                    </span>
                  )}
                </div>
              </button>
              
              <button
                onClick={() => setActiveTab('wishlist')}
                className={`flex-1 py-4 text-center font-medium transition-all ${
                  activeTab === 'wishlist'
                    ? 'text-amber-700 border-b-2 border-amber-600 bg-white'
                    : 'text-gray-600 hover:text-gray-900 hover:bg-gray-100'
                }`}
              >
                <div className="flex items-center justify-center gap-2">
                  <Heart size={18} />
                  <span>Wishlist</span>
                  {wishlistItemCount > 0 && (
                    <span className="w-5 h-5 bg-rose-500 text-white text-xs rounded-full flex items-center justify-center">
                      {wishlistItemCount}
                    </span>
                  )}
                </div>
              </button>
            </div>

            {/* Content Area */}
            <div className="flex-1 overflow-y-auto">
              {activeTab === 'cart' ? (
                // CART TAB
                <>
                  {/* Cart Items */}
                  <div className="p-5">
                    {!isAuthenticated ? (
                      // Not authenticated - show sign in message
                      <div className="flex flex-col items-center justify-center py-12 text-center">
                        <div className="w-20 h-20 bg-gradient-to-br from-gray-100 to-gray-200 rounded-full flex items-center justify-center mb-6">
                          <ShoppingBag size={32} className="text-gray-400" />
                        </div>
                        <h3 className="text-lg font-bold text-gray-900 mb-2">
                          Sign in to view your cart
                        </h3>
                        <p className="text-gray-600 mb-8 max-w-xs text-sm">
                          Items added while logged out won&apos;t be saved. Sign in to keep your cart across devices and sessions.
                        </p>
                        <div className="flex flex-col gap-3 w-full max-w-xs">
                          <Link
                            href="/auth/login"
                            onClick={() => setOpen(false)}
                            className="py-3.5 px-6 bg-gradient-to-r from-amber-600 to-amber-700 hover:from-amber-700 hover:to-amber-800 text-white rounded-lg font-semibold text-sm transition-all duration-300 shadow hover:shadow-lg active:scale-95 flex items-center justify-center gap-2"
                          >
                            <Star size={16} />
                            Sign In to Continue
                          </Link>
                        </div>
                      </div>
                    ) : cartItems.length === 0 ? (
                      // Authenticated but empty cart
                      <div className="flex flex-col items-center justify-center py-12 text-center">
                        <div className="w-20 h-20 bg-gradient-to-br from-gray-100 to-gray-200 rounded-full flex items-center justify-center mb-6">
                          <ShoppingBag size={32} className="text-gray-400" />
                        </div>
                        <h3 className="text-lg font-bold text-gray-900 mb-2">
                          Your cart is empty
                        </h3>
                        <p className="text-gray-600 mb-8 max-w-xs text-sm">
                          Add rare coins, artifacts, and collectibles to start your collection today
                        </p>
                        <div className="flex flex-col gap-3 w-full max-w-xs">
                          <Link
                            href="/products"
                            onClick={() => setOpen(false)}
                            className="py-3.5 px-6 bg-gradient-to-r from-amber-600 to-amber-700 hover:from-amber-700 hover:to-amber-800 text-white rounded-lg font-semibold text-sm transition-all duration-300 shadow hover:shadow-lg active:scale-95 flex items-center justify-center gap-2"
                          >
                            <Star size={16} />
                            Browse Products
                          </Link>
                          <button
                            onClick={() => setActiveTab('wishlist')}
                            className="py-3 px-6 border-2 border-gray-300 hover:bg-gray-50 text-gray-700 rounded-lg font-medium text-sm transition-colors flex items-center justify-center gap-2"
                          >
                            <Heart size={16} />
                            View Wishlist ({wishlistItems.length})
                          </button>
                        </div>
                      </div>
                    ) : (
                      // Authenticated and have items - show cart items
                      <div className="space-y-4">
                        <div className="flex items-center justify-between mb-2">
                          <h3 className="text-lg font-semibold text-gray-900">
                            Your Items ({cartItemCount})
                          </h3>
                          <button
                            onClick={clearCart}
                            className="text-sm text-gray-500 hover:text-gray-700 hover:bg-gray-100 px-3 py-1.5 rounded-md transition-colors flex items-center gap-1.5"
                          >
                            <Trash2 size={14} />
                            Clear All
                          </button>
                        </div>
                        
                        {cartItems.map((item, index) => {
                          const inventoryWarning = getInventoryWarning(item);
                          const itemNumber = index + 1;
                          
                          return (
                            <div 
                              key={item.id || item._id || item.product} 
                              className="bg-white rounded-xl border border-gray-200 shadow-sm hover:shadow-md transition-all duration-200 p-4"
                            >
                              <div className="flex items-start gap-4">
                                {/* Item Image */}
                                <div className="relative flex-shrink-0">
                                  {item.image ? (
                                    <img 
                                      src={item.image} 
                                      alt={item.name}
                                      className="w-16 h-16 rounded-lg object-cover shadow-inner"
                                    />
                                  ) : (
                                    <div className={`w-16 h-16 ${item.imageColor} rounded-lg flex items-center justify-center shadow-inner`}>
                                      <div className="w-10 h-10 bg-gradient-to-br from-amber-500/80 to-amber-600/80 rounded-full flex items-center justify-center">
                                        <div className="w-5 h-5 border border-amber-200/50 rounded-full" />
                                      </div>
                                    </div>
                                  )}
                                  
                                  {/* Authenticity Badge */}
                                  <div className="absolute -top-2 -right-2">
                                    <div className="w-7 h-7 bg-gradient-to-br from-green-500 to-green-600 rounded-full flex items-center justify-center shadow-sm">
                                      <Shield size={10} className="text-white" />
                                    </div>
                                  </div>
                                </div>
                                
                                {/* Item Details */}
                                <div className="flex-1 min-w-0">
                                  {/* Header */}
                                  <div className="flex justify-between items-start mb-3">
                                    <div className="pr-3">
                                      <Link 
                                        href={`/item/${item.id || item._id || item.product}`}
                                        onClick={() => setOpen(false)}
                                        className="group block"
                                      >
                                        <div className="flex items-center gap-2 mb-1">
                                          <span className="inline-flex items-center justify-center w-5 h-5 text-xs font-bold text-white bg-amber-600 rounded-full">
                                            {itemNumber}
                                          </span>
                                          <h4 className="font-bold text-gray-900 group-hover:text-amber-700 transition-colors text-sm leading-tight">
                                            {item.name}
                                          </h4>
                                        </div>
                                        <div className="flex items-center gap-2">
                                          <span className="text-xs text-gray-600">{item.category}</span>
                                          {item.authenticity && (
                                            <span className="text-xs bg-green-100 text-green-700 px-2 py-0.5 rounded-full">
                                              {item.authenticity}
                                            </span>
                                          )}
                                        </div>
                                      </Link>
                                    </div>
                                    <button
                                      onClick={() => removeFromCart(item.id || item._id || item.product)}
                                      className="p-1.5 hover:bg-gray-100 rounded transition-colors ml-1"
                                      aria-label={`Remove ${item.name}`}
                                    >
                                      <Trash2 size={16} className="text-gray-500 hover:text-red-500" />
                                    </button>
                                  </div>
                                  
                                  {/* Price & Quantity Row */}
                                  <div className="flex items-center justify-between mb-3">
                                    <div className="flex items-baseline gap-2">
                                      <span className="text-lg font-bold text-gray-900">
                                        {formatCurrency(item.price * item.quantity, item.currency)}
                                      </span>
                                      {item.originalPrice && (
                                        <span className="text-sm line-through text-gray-400">
                                          {formatCurrency(item.originalPrice, item.currency)}
                                        </span>
                                      )}
                                    </div>
                                    
                                    {/* Quantity Controls */}
                                    <div className="flex items-center gap-3">
                                      {inventoryWarning && (
                                        <div className="flex items-center gap-1 text-xs text-amber-700 bg-amber-50 px-2 py-1 rounded-md">
                                          <AlertCircle size={12} />
                                          {inventoryWarning}
                                        </div>
                                      )}
                                      <div className="flex items-center gap-1.5 bg-gray-100 rounded-lg p-1">
                                        <button
                                          onClick={() => updateQuantity(item.id || item._id || item.product, -1)}
                                          className="w-8 h-8 flex items-center justify-center rounded hover:bg-gray-200 active:scale-95 disabled:opacity-40 disabled:cursor-not-allowed"
                                          disabled={item.quantity <= 1}
                                        >
                                          <Minus size={14} className="text-gray-700" />
                                        </button>
                                        <span className="w-8 text-center text-sm font-bold text-gray-900">
                                          {item.quantity}
                                        </span>
                                        <button
                                          onClick={() => updateQuantity(item.id || item._id || item.product, 1)}
                                          className="w-8 h-8 flex items-center justify-center rounded hover:bg-gray-200 active:scale-95 disabled:opacity-40 disabled:cursor-not-allowed"
                                          disabled={item.quantity >= (item.maxQuantity || 10)}
                                        >
                                          <Plus size={14} className="text-gray-700" />
                                        </button>
                                      </div>
                                    </div>
                                  </div>
                                  
                                  {/* Footer Info */}
                                  <div className="flex items-center justify-between pt-3 border-t border-gray-100">
                                    <div className="flex items-center gap-2">
                                      {item.shipping === 'Free' && (
                                        <span className="text-xs bg-gradient-to-r from-green-50 to-green-100 text-green-700 px-2.5 py-1 rounded-full font-medium flex items-center gap-1.5">
                                          <Truck size={10} />
                                          Free Shipping
                                        </span>
                                      )}
                                    </div>
                                    <div className="flex items-center gap-3">
                                      <span className="text-xs text-gray-500">
                                        {formatCurrency(item.price, item.currency)} each
                                      </span>
                                      {item.estimatedDelivery && (
                                        <span className="text-xs text-gray-500 bg-gray-50 px-2 py-1 rounded-md">
                                          📦 {item.estimatedDelivery}
                                        </span>
                                      )}
                                    </div>
                                  </div>
                                </div>
                              </div>
                            </div>
                          );
                        })}
                      </div>
                    )}
                  </div>

                  {/* Cart Footer */}
                  {cartItems.length > 0 && (
                    <div className="border-t border-gray-200 bg-white p-5 space-y-4">
                      {/* Minimal Summary Badge */}
                      <div className="bg-gradient-to-r from-amber-50 to-amber-100/50 border border-amber-200/50 rounded-lg p-4">
                        <div className="flex items-baseline justify-between mb-2">
                          <div>
                            <span className="text-2xl font-bold text-amber-900">
                              {cartItems.length}
                            </span>
                            <span className="ml-2 text-sm text-amber-700 font-medium">items</span>
                          </div>
                          <div className="text-right">
                            <span className="text-lg font-semibold text-amber-800">
                              {formatCurrency(cartSummary?.subtotal || 0, cartSummary?.currency || 'NPR')}
                            </span>
                            <span className="text-xs text-amber-600 ml-1">subtotal</span>
                          </div>
                        </div>
                        <p className="text-xs text-amber-700 border-t border-amber-200/50 pt-2 mt-2">
                          Shipping & tax calculated at checkout
                        </p>
                      </div>

                      {/* Action Buttons */}
                      <div className="space-y-3">
                        <Link
                          href="/cart"
                          onClick={() => setOpen(false)}
                          className="block w-full py-3 bg-amber-500 hover:bg-amber-600 text-amber-950 rounded-lg font-semibold text-sm text-center transition-colors flex items-center justify-center gap-2"
                        >
                          <ShoppingCart size={16} />
                          View Full Cart
                        </Link>

                        <Link
                          href="/checkout"
                          onClick={() => setOpen(false)}
                          className="block w-full py-4 bg-gradient-to-r from-amber-600 to-amber-700 hover:from-amber-700 hover:to-amber-800 text-white rounded-lg font-bold text-base text-center transition-all duration-300 shadow hover:shadow-lg active:scale-95 flex items-center justify-center gap-2"
                        >
                          <Check size={18} />
                          Proceed to Secure Checkout
                        </Link>

                        <Link
                          href="/collections"
                          onClick={() => setOpen(false)}
                          className="block w-full py-3 border-2 border-gray-300 text-gray-700 hover:bg-gray-50 rounded-lg font-medium text-sm text-center transition-colors"
                        >
                          Continue Shopping
                        </Link>
                      </div>

                      {/* Trust Badges */}
                      <div className="pt-3 border-t border-gray-100">
                        <div className="grid grid-cols-3 gap-3 text-center">
                          <div className="text-xs text-gray-600">
                            <div className="w-10 h-10 mx-auto mb-2 rounded-full bg-gray-100 flex items-center justify-center">
                              <Shield size={14} className="text-gray-700" />
                            </div>
                            <span className="font-medium">Secure Payment</span>
                          </div>
                          <div className="text-xs text-gray-600">
                            <div className="w-10 h-10 mx-auto mb-2 rounded-full bg-gray-100 flex items-center justify-center">
                              <Package size={14} className="text-gray-700" />
                            </div>
                            <span className="font-medium">Insured Delivery</span>
                          </div>
                          <div className="text-xs text-gray-600">
                            <div className="w-10 h-10 mx-auto mb-2 rounded-full bg-gray-100 flex items-center justify-center">
                              <Clock size={14} className="text-gray-700" />
                            </div>
                            <span className="font-medium">24/7 Support</span>
                          </div>
                        </div>
                      </div>
                    </div>
                  )}
                </>
              ) : (
                // WISHLIST TAB
                <div className="p-5">
                  {wishlistItems.length === 0 ? (
                    // Empty Wishlist
                    <div className="flex flex-col items-center justify-center py-12 text-center">
                      <div className="w-20 h-20 bg-gradient-to-br from-rose-100 to-rose-200 rounded-full flex items-center justify-center mb-6">
                        <Heart size={32} className="text-rose-400" />
                      </div>
                      <h3 className="text-lg font-bold text-gray-900 mb-3">
                        Your wishlist is empty
                      </h3>
                      <p className="text-gray-600 mb-8 max-w-xs">
                        Save your favorite items to purchase later
                      </p>
                      <Link
                        href="/collections"
                        onClick={() => setOpen(false)}
                        className="py-3.5 px-6 bg-gradient-to-r from-amber-600 to-amber-700 hover:from-amber-700 hover:to-amber-800 text-white rounded-lg font-semibold text-sm transition-all duration-300 shadow hover:shadow-lg active:scale-95 flex items-center justify-center gap-2"
                      >
                        <Star size={16} />
                        Browse Collections
                      </Link>
                    </div>
                  ) : (
                    // Wishlist Items
                    <div className="space-y-4">
                      <div className="flex items-center justify-between mb-2">
                        <h3 className="text-lg font-semibold text-gray-900">
                          Saved Items ({wishlistItemCount})
                        </h3>
                        <button
                          onClick={clearWishlist}
                          className="text-sm text-gray-500 hover:text-gray-700 hover:bg-gray-100 px-3 py-1.5 rounded-md transition-colors flex items-center gap-1.5"
                        >
                          <Trash2 size={14} />
                          Clear All
                        </button>
                      </div>
                      
                      {wishlistItems.map((item) => {
                        const maxQuantity = item.maxQuantity || inventory[item.id]?.stock || 10;
                        
                        return (
                          <div 
                            key={item.id || item._id || item.product} 
                            className="bg-white rounded-xl border border-gray-200 shadow-sm hover:shadow-md transition-all duration-200 p-4"
                          >
                            <div className="flex items-start gap-4">
                              {/* Item Image */}
                              <div className="relative flex-shrink-0">
                                {item.image ? (
                                  <img 
                                    src={item.image} 
                                    alt={item.name}
                                    className="w-16 h-16 rounded-lg object-cover shadow-inner"
                                  />
                                ) : (
                                  <div className={`w-16 h-16 ${item.imageColor} rounded-lg flex items-center justify-center shadow-inner`}>
                                    <div className="w-10 h-10 bg-gradient-to-br from-amber-500/80 to-amber-600/80 rounded-full flex items-center justify-center">
                                      <Heart size={18} className="text-white" />
                                    </div>
                                  </div>
                                )}
                                
                                {/* Authenticity Badge */}
                                <div className="absolute -top-2 -right-2">
                                  <div className="w-7 h-7 bg-gradient-to-br from-rose-500 to-rose-600 rounded-full flex items-center justify-center shadow-sm">
                                    <Star size={10} className="text-white" />
                                  </div>
                                </div>
                              </div>
                              
                              {/* Item Details */}
                              <div className="flex-1 min-w-0">
                                {/* Header */}
                                <div className="flex justify-between items-start mb-3">
                                  <div className="pr-3">
                                    <Link 
                                      href={`/item/${item.id || item._id || item.product}`}
                                      onClick={() => setOpen(false)}
                                      className="group block"
                                    >
                                      <h4 className="font-bold text-gray-900 group-hover:text-amber-700 transition-colors text-sm leading-tight mb-1">
                                        {item.name}
                                      </h4>
                                      <div className="flex items-center gap-2">
                                        <span className="text-xs text-gray-600">{item.category}</span>
                                        {item.authenticity && (
                                          <span className="text-xs bg-amber-100 text-amber-700 px-2 py-0.5 rounded-full">
                                            {item.authenticity}
                                          </span>
                                        )}
                                      </div>
                                    </Link>
                                  </div>
                                  <button
                                    onClick={() => removeFromWishlist(item.id || item._id || item.product)}
                                    className="p-1.5 hover:bg-gray-100 rounded transition-colors ml-1"
                                  >
                                    <Trash2 size={16} className="text-gray-500 hover:text-red-500" />
                                  </button>
                                </div>
                                
                                {/* Price & Stock */}
                                <div className="flex items-center justify-between mb-4">
                                  <div>
                                    <span className="text-lg font-bold text-gray-900">
                                      {formatCurrency(item.price || 0, item.currency)}
                                    </span>
                                    <p className="text-xs text-gray-500 mt-0.5">
                                      {maxQuantity > 0 ? `${maxQuantity} in stock` : 'Out of stock'}
                                    </p>
                                  </div>
                                  
                                  {/* Add to Cart Button */}
                                  <button
                                    onClick={() => moveToCart(item)}
                                    className="py-2.5 px-4 bg-gradient-to-r from-amber-600 to-amber-700 hover:from-amber-700 hover:to-amber-800 text-white rounded-lg font-semibold text-sm transition-all duration-300 shadow hover:shadow-lg active:scale-95 flex items-center gap-2"
                                    disabled={maxQuantity <= 0}
                                  >
                                    <ShoppingCart size={14} />
                                    Add to Cart
                                  </button>
                                </div>
                                
                                {/* Footer Info */}
                                <div className="flex items-center justify-between pt-3 border-t border-gray-100">
                                  <div className="flex items-center gap-2">
                                    {item.shipping === 'Free' && (
                                      <span className="text-xs bg-green-100 text-green-700 px-2.5 py-1 rounded-full font-medium flex items-center gap-1.5">
                                        <Truck size={10} />
                                        Free Shipping
                                      </span>
                                    )}
                                  </div>
                                </div>
                              </div>
                            </div>
                          </div>
                        );
                      })}
                      
                      {/* View Cart Button */}
                      {cartItems.length > 0 && (
                        <button
                          onClick={() => setActiveTab('cart')}
                          className="w-full py-3 border-2 border-amber-600 text-amber-700 hover:bg-amber-50 rounded-lg font-medium text-sm transition-colors flex items-center justify-center gap-2"
                        >
                          <ShoppingCart size={16} />
                          View Cart ({cartItemCount} items)
                        </button>
                      )}
                    </div>
                  )}
                </div>
              )}
            </div>
          </div>
        </>
      )}
    </>
  );
}