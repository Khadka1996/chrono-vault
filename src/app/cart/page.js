'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { useAuth } from '@/app/context/AuthContext';
import { cartAPI } from '@/app/utils/api';
import { orderAPI } from '@/lib/api';
import {
  ShoppingCart, Plus, Minus, Trash2, ArrowLeft, DollarSign, Package,
  AlertCircle, Loader, Check, X
} from 'lucide-react';
import { formatCurrency } from '@/lib/currency';
import { getLocalCart, saveLocalCart, updateItemLocal, removeItemLocal, getCartSummary as calcLocalSummary, normalize } from '@/lib/cartManager';

export default function CartPage() {
  const router = useRouter();
  const { user, isLoggedIn, loading } = useAuth();
  const [cartItems, setCartItems] = useState([]);
  const [cartSummary, setCartSummary] = useState(null);
  const [pageLoading, setPageLoading] = useState(true);
  const [updating, setUpdating] = useState({});
  const [message, setMessage] = useState({ type: '', text: '' });

  // Redirect to login: cart is only available to signed-in users
  useEffect(() => {
    if (loading) return;
    if (!isLoggedIn) {
      // push the user to login page and preserve current location
      router.push('/auth/login?redirect=/cart');
    }
  }, [isLoggedIn, loading, router]);

  // Fetch cart data once user is authenticated.
  useEffect(() => {
    const fetchCart = async () => {
      try {
        setPageLoading(true);
        if (!isLoggedIn) return; // will be redirected anyway

        const resp = await cartAPI.getCart();
        const cartData = resp?.data || resp || {};
        const serverItems = cartData.items || [];

        // normalize items shape for consistent rendering
        const normalized = normalize(serverItems);
        setCartItems(normalized);
        saveLocalCart(normalized);

        const sumResp = await cartAPI.getCartSummary();
        const summary = sumResp?.data || sumResp || {};
        setCartSummary(summary);
      } catch (error) {
        console.error('Failed to load cart:', error);
        setMessage({ type: 'error', text: 'Failed to load cart' });
      } finally {
        setPageLoading(false);
      }
    };

    fetchCart();
  }, [isLoggedIn]);

  const handleUpdateQuantity = async (productId, newQuantity) => {
    if (newQuantity < 1) {
      handleRemoveItem(productId);
      return;
    }

    setUpdating(prev => ({ ...prev, [productId]: true }));
    try {
      if (isLoggedIn) {
        await cartAPI.updateCartItem(productId, newQuantity);

        // Update local state
        setCartItems(prev =>
          prev.map(item =>
            item.product === productId
              ? { ...item, quantity: newQuantity }
              : item
          )
        );

        // Refresh summary
        const sumResp = await cartAPI.getCartSummary();
        const summary = sumResp?.data || sumResp || {};
        setCartSummary(summary);
      } else {
        // guest: update local cart
        const local = getLocalCart();
        const updated = updateItemLocal(local.items, productId, newQuantity);
        saveLocalCart(updated);
        setCartItems(updated);
        setCartSummary(calcLocalSummary(updated));
      }

      setMessage({ type: 'success', text: 'Quantity updated' });
      setTimeout(() => setMessage({ type: '', text: '' }), 2000);
    } catch (error) {
      setMessage({ type: 'error', text: error.message || 'Failed to update quantity' });
    } finally {
      setUpdating(prev => ({ ...prev, [productId]: false }));
    }
  };

  const handleRemoveItem = async (item) => {
    // Show confirmation dialog
    if (!confirm('Are you sure you want to delete this item?')) return;

    const itemKey = item._id || item.id || item.product;
    setUpdating(prev => ({ ...prev, [itemKey]: true }));
    try {
      // If this is an order (has orderId), cancel it first
      if (item.orderId) {
        try {
          await orderAPI.cancel(item.orderId);
          console.log('Order cancelled:', item.orderId);
        } catch (cancelErr) {
          console.error('Failed to cancel order:', cancelErr);
          throw new Error('Failed to cancel order. Please try again.');
        }
      }

      // Then remove from cart
      if (isLoggedIn) {
        await cartAPI.removeFromCart(item.product || itemKey);
        // Update local state
        setCartItems(prev => prev.filter(cartItem => 
          (cartItem._id !== itemKey && cartItem.id !== itemKey && cartItem.product !== item.product)
        ));
        const sumResp = await cartAPI.getCartSummary();
        const summary = sumResp?.data || sumResp || {};
        setCartSummary(summary);
      } else {
        const local = getLocalCart();
        const updated = removeItemLocal(local.items, item.product || itemKey);
        saveLocalCart(updated);
        setCartItems(updated);
        setCartSummary(calcLocalSummary(updated));
      }

      setMessage({ 
        type: 'success', 
        text: item.orderId ? 'Order cancelled and removed' : 'Item removed from cart' 
      });
      setTimeout(() => setMessage({ type: '', text: '' }), 2000);
    } catch (error) {
      setMessage({ type: 'error', text: error.message || 'Failed to remove item' });
    } finally {
      const itemKey = item._id || item.id || item.product;
      setUpdating(prev => ({ ...prev, [itemKey]: false }));
    }
  };

  const handleClearCart = async () => {
    if (!confirm('Are you sure you want to clear your entire cart?')) return;

    try {
      if (isLoggedIn) {
        await cartAPI.clearCart();
      } else {
        saveLocalCart([]);
      }
      setCartItems([]);
      setCartSummary(null);
      setMessage({ type: 'success', text: 'Cart cleared' });
      setTimeout(() => setMessage({ type: '', text: '' }), 2000);
    } catch (error) {
      setMessage({ type: 'error', text: error.message || 'Failed to clear cart' });
    }
  };

  const handleCancelOrder = async (orderId, itemId) => {
    if (!confirm('Are you sure you want to cancel this order?')) return;

    setUpdating(prev => ({ ...prev, [itemId]: true }));
    try {
      await orderAPI.cancel(orderId);
      // Remove the order from cart
      setCartItems(prev => prev.filter(item => item._id !== itemId && item.id !== itemId));
      
      // Refresh cart summary
      const sumResp = await cartAPI.getCartSummary();
      const summary = sumResp?.data || sumResp || {};
      setCartSummary(summary);

      setMessage({ type: 'success', text: 'Order cancelled successfully' });
      setTimeout(() => setMessage({ type: '', text: '' }), 2000);
    } catch (error) {
      setMessage({ type: 'error', text: error.message || 'Failed to cancel order' });
    } finally {
      setUpdating(prev => ({ ...prev, [itemId]: false }));
    }
  };

  if (loading || pageLoading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-black via-amber-950 to-black p-6 flex items-center justify-center">
        <div className="text-center">
          <Loader className="w-12 h-12 text-amber-500 animate-spin mx-auto mb-4" />
          <p className="text-amber-200">Loading your cart...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-black via-amber-950 to-black p-6">
      {/* Header with Back Button */}
      <div className="max-w-6xl mx-auto mb-8">
        <div className="flex items-center justify-between mb-6">
          <div className="flex items-center gap-3">
            <Link href="/dashboard" className="flex items-center gap-2 text-amber-400 hover:text-amber-300 transition-colors">
              <ArrowLeft className="w-5 h-5" />
              Back to Shopping
            </Link>
          </div>
          <h1 className="text-4xl font-serif font-bold text-amber-50 flex items-center gap-2">
            <ShoppingCart className="w-8 h-8 text-amber-500" />
            Shopping Cart
          </h1>
        </div>

        {/* Message Alert */}
        {message.text && (
          <div className={`p-4 rounded-lg mb-6 flex items-center gap-2 ${
            message.type === 'success'
              ? 'bg-green-950/40 border border-green-500/50 text-green-200'
              : 'bg-red-950/40 border border-red-500/50 text-red-200'
          }`}>
            {message.type === 'success' ? <Check className="w-5 h-5" /> : <AlertCircle className="w-5 h-5" />}
            {message.text}
          </div>
        )}
      </div>

      <div className="max-w-6xl mx-auto">
        {cartItems.length === 0 ? (
          /* Empty Cart */
          <div className="bg-amber-950/40 backdrop-blur-xl border border-amber-700/50 rounded-2xl p-12 text-center">
            <Package className="w-16 h-16 text-amber-500 mx-auto mb-4 opacity-50" />
            <h2 className="text-2xl font-serif font-bold text-amber-50 mb-2">Your cart is empty</h2>
            <p className="text-amber-200 mb-6">Start adding some amazing antique pieces to your cart!</p>
            <Link href="/dashboard" className="inline-block bg-amber-500 hover:bg-amber-600 text-amber-950 px-6 py-3 rounded-lg font-semibold transition-colors">
              Continue Shopping
            </Link>
          </div>
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            {/* Cart Items */}
            <div className="lg:col-span-2">
              <div className="space-y-4">
                {cartItems.map((item) => (
                  <div key={item.id || item._id || item.product} className="bg-amber-950/40 backdrop-blur-xl border border-amber-700/50 rounded-xl p-6 hover:border-amber-600/70 transition-all">
                    <div className="flex justify-between items-start mb-4">
                      <div className="flex items-start gap-4 flex-1">
                        {/* product image */}
                        {item.image ? (
                          <img
                            src={item.image}
                            alt={item.name}
                            className="w-16 h-16 rounded-lg object-cover"
                          />
                        ) : (
                          <div className={`w-16 h-16 ${item.imageColor} rounded-lg`} />
                        )}

                        <div>
                          <h3 className="text-lg font-semibold text-amber-50 mb-1">
                            {item.name || 'Product'}
                          </h3>
                          <p className="text-amber-200 text-sm">
                            Added {item.addedAt ? new Date(item.addedAt).toLocaleDateString() : '—'}
                          </p>
                        </div>
                      </div>

                      <div className="text-right">
                        <div className="text-2xl font-bold text-amber-400">
                          {formatCurrency((item.price * item.quantity), item.currency)}
                        </div>
                        <p className="text-amber-300 text-sm">
                          {formatCurrency(item.price, item.currency)} each
                        </p>
                      </div>
                    </div>

                    {/* Quantity Controls */}
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2 bg-black/30 border border-amber-600/50 rounded-lg p-2">
                        <button
                          onClick={() => handleUpdateQuantity(item.product, item.quantity - 1)}
                          disabled={updating[item.product] || item.quantity <= 1}
                          className="p-1 hover:bg-amber-500/20 rounded transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                        >
                          <Minus className="w-5 h-5 text-amber-400" />
                        </button>
                        <span className="w-8 text-center font-semibold text-amber-50">
                          {item.quantity}
                        </span>
                        <button
                          onClick={() => handleUpdateQuantity(item.product, item.quantity + 1)}
                          disabled={updating[item.product] || item.quantity >= 999}
                          className="p-1 hover:bg-amber-500/20 rounded transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                        >
                          <Plus className="w-5 h-5 text-amber-400" />
                        </button>
                      </div>

                      <div className="flex items-center gap-2">
                        {item.orderId && (
                          <button
                            onClick={() => handleCancelOrder(item.orderId, item._id || item.id)}
                            disabled={updating[item._id || item.id]}
                            className="flex items-center gap-2 px-4 py-2 bg-orange-950/40 hover:bg-orange-950/60 border border-orange-600/50 rounded-lg text-orange-300 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                            title="Cancel this order"
                          >
                            <X className="w-4 h-4" />
                            Cancel Order
                          </button>
                        )}
                        <button
                          onClick={() => handleRemoveItem(item)}
                          disabled={updating[item._id || item.id || item.product]}
                          className="flex items-center gap-2 px-4 py-2 bg-red-950/40 hover:bg-red-950/60 border border-red-600/50 rounded-lg text-red-300 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                        >
                          <Trash2 className="w-4 h-4" />
                          Remove
                        </button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>

              {cartItems.length > 1 && (
                <button
                  onClick={handleClearCart}
                  className="w-full mt-6 bg-red-950/30 hover:bg-red-950/50 border border-red-600/50 text-red-300 px-4 py-2 rounded-lg transition-colors text-sm font-medium"
                >
                  Clear Entire Cart
                </button>
              )}
            </div>

            {/* Minimal Summary Sidebar */}
            <div className="lg:col-span-1">
              {/* Minimal Badge */}
              <div className="bg-gradient-to-br from-amber-900/40 to-amber-800/20 border border-amber-700/50 rounded-2xl p-6 backdrop-blur-sm">
                <div className="mb-6">
                  <div className="flex items-baseline gap-2 mb-2">
                    <span className="text-4xl font-bold text-amber-100">
                      {cartItems.length}
                    </span>
                    <span className="text-lg text-amber-400">items</span>
                  </div>
                  <div className="flex items-baseline gap-1">
                    <span className="text-lg text-amber-300 font-semibold">
                      {formatCurrency(cartSummary?.subtotal || 0, cartItems[0]?.currency || 'NPR')}
                    </span>
                    <span className="text-sm text-amber-500">subtotal</span>
                  </div>
                </div>

                {/* Info Message */}
                <div className="mb-6 p-3 bg-amber-700/20 border border-amber-700/50 rounded-lg">
                  <p className="text-xs text-amber-300 leading-relaxed">
                    Shipping & tax will be calculated at checkout
                  </p>
                </div>

                {/* Checkout Button */}
                <button 
                  onClick={() => router.push('/checkout')}
                  className="w-full bg-gradient-to-r from-amber-500 to-amber-600 hover:from-amber-600 hover:to-amber-700 text-amber-950 px-6 py-3 rounded-lg font-bold text-lg transition-all transform hover:scale-105 mb-3"
                >
                  Proceed to Checkout
                </button>

                {/* Continue Shopping */}
                <Link href="/dashboard" className="block text-center bg-amber-950/40 hover:bg-amber-950/60 border border-amber-700/50 text-amber-200 px-6 py-3 rounded-lg font-semibold transition-colors">
                  Continue Shopping
                </Link>
              </div>

              {/* Trust Badges */}
              <div className="mt-6 pt-6 border-t border-amber-700/30 space-y-2 text-sm text-amber-300">
                <p className="flex items-center gap-2">
                  <Check className="w-4 h-4 text-emerald-400" />
                  Free returns within 30 days
                </p>
                <p className="flex items-center gap-2">
                  <Check className="w-4 h-4 text-emerald-400" />
                  Secure checkout
                </p>
                <p className="flex items-center gap-2">
                  <Check className="w-4 h-4 text-emerald-400" />
                  Items verified authentic
                </p>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
