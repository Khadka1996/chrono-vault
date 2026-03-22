'use client';

import { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { cartAPI } from '../utils/api';
import { useAuth } from './AuthContext';

const CartContext = createContext({});

export function CartProvider({ children }) {
  const { isLoggedIn } = useAuth();
  const [items, setItems] = useState([]);
  const [summary, setSummary] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  /**
   * Fetch cart data from backend
   */
  const fetchCart = useCallback(async () => {
    if (!isLoggedIn) {
      setItems([]);
      setSummary(null);
      return;
    }

    try {
      setLoading(true);
      setError(null);

      const [cartData, summaryData] = await Promise.all([
        cartAPI.getCart(),
        cartAPI.getCartSummary(),
      ]);

      setItems(cartData.items || []);
      setSummary(summaryData);
    } catch (err) {
      console.error('Failed to fetch cart:', err);
      setError(err.message || 'Failed to fetch cart');
    } finally {
      setLoading(false);
    }
  }, [isLoggedIn]);
  const addToCart = useCallback(async (productId, quantity = 1) => {
    try {
      setLoading(true);
      setError(null);

      await cartAPI.addToCart(productId, quantity);
      await fetchCart();

      return { success: true };
    } catch (err) {
      const message = err.message || 'Failed to add item to cart';
      setError(message);
      return { success: false, error: message };
    } finally {
      setLoading(false);
    }
  }, [fetchCart]);

  /**
   * Update item quantity
   */
  const updateQuantity = useCallback(async (productId, quantity) => {
    if (quantity < 1) {
      return removeFromCart(productId);
    }

    try {
      setLoading(true);
      setError(null);

      await cartAPI.updateCartItem(productId, quantity);
      await fetchCart();

      return { success: true };
    } catch (err) {
      const message = err.message || 'Failed to update quantity';
      setError(message);
      return { success: false, error: message };
    } finally {
      setLoading(false);
    }
  }, [fetchCart]);

  /**
   * Remove item from cart
   */
  const removeFromCart = useCallback(async (productId) => {
    try {
      setLoading(true);
      setError(null);

      await cartAPI.removeFromCart(productId);
      await fetchCart();

      return { success: true };
    } catch (err) {
      const message = err.message || 'Failed to remove item';
      setError(message);
      return { success: false, error: message };
    } finally {
      setLoading(false);
    }
  }, [fetchCart]);

  /**
   * Clear entire cart
   */
  const clearCart = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);

      await cartAPI.clearCart();
      setItems([]);
      setSummary(null);

      return { success: true };
    } catch (err) {
      const message = err.message || 'Failed to clear cart';
      setError(message);
      return { success: false, error: message };
    } finally {
      setLoading(false);
    }
  }, []);

  /**
   * Get cart item count
   */
  const getItemCount = useCallback(() => {
    return items.reduce((sum, item) => sum + item.quantity, 0);
  }, [items]);

  /**
   * Get cart total
   */
  const getTotal = useCallback(() => {
    return summary?.total || 0;
  }, [summary]);

  const value = {
    items,
    summary,
    loading,
    error,
    fetchCart,
    addToCart,
    updateQuantity,
    removeFromCart,
    clearCart,
    getItemCount,
    getTotal,
  };

  return (
    <CartContext.Provider value={value}>
      {children}
    </CartContext.Provider>
  );
}

export const useCart = () => {
  const context = useContext(CartContext);
  if (!context) {
    throw new Error('useCart must be used within CartProvider');
  }
  return context;
};
