/**
 * useCart Hook - For managing cart operations across components
 * 
 * Usage:
 * const { addToCart, removeFromCart, updating } = useCart();
 * await addToCart(productId, quantity);
 */

import { useState, useCallback } from 'react';
import { cartAPI } from './api';
import {
  getLocalCart,
  saveLocalCart,
  addItemLocal,
  removeItemLocal,
  updateItemLocal,
} from './cartManager';

export const useCart = () => {
  const [updating, setUpdating] = useState(false);
  const [error, setError] = useState(null);

  const addToCart = useCallback(async (productId, product, quantity = 1) => {
    setUpdating(true);
    setError(null);
    
    try {
      // Get current cart from localStorage
      let currentCart = getLocalCart();
      
      // Prepare product object for localStorage
      const productForCart = {
        id: productId,
        productId: productId,
        _id: product._id || productId,
        name: product.name || product.title || 'Unknown Product',
        price: product.price || 0,
        quantity: quantity,
        currency: product.currency || 'NPR',
        taxRate: product.taxRate || 0,
        shippingCost: product.shippingCost || 0,
        discountPercentage: product.discountPercentage || 0,
        image: product.image || product.primaryImage?.thumbnail || null,
        category: typeof product.category === 'object' ? product.category?.name : product.category || 'Uncategorized',
        authenticity: product.authenticity || null,
        imageColor: product.imageColor || 'bg-amber-100',
        originalPrice: product.originalPrice || null,
      };
      
      // Add to local cart
      currentCart.items = addItemLocal(currentCart.items, productForCart);
      saveLocalCart(currentCart.items);
      
      // Try to sync with server (non-blocking)
      try {
        await cartAPI.addItem(productId, quantity);
      } catch (syncErr) {
        console.warn('Server sync failed, cart saved locally:', syncErr);
      }
      
      // Show success message
      const item = currentCart.items.find(i => i.productId === productId);
      if (item) {
        const message = `✓ Added ${quantity} × ${productForCart.name} to your cart!`;
        // Dispatch custom event for components to listen
        window.dispatchEvent(new CustomEvent('cartUpdated', { 
          detail: { 
            action: 'add', 
            item: item,
            message,
            cartItems: currentCart.items 
          } 
        }));
      }
      
      return currentCart.items;
    } catch (err) {
      setError(err.message);
      console.error('Failed to add to cart:', err);
      throw err;
    } finally {
      setUpdating(false);
    }
  }, []);

  const removeFromCart = useCallback(async (productId) => {
    setUpdating(true);
    setError(null);
    
    try {
      let currentCart = getLocalCart();
      currentCart.items = removeItemLocal(currentCart.items, productId);
      saveLocalCart(currentCart.items);
      
      // Try to sync with server
      try {
        await cartAPI.removeItem(productId);
      } catch (syncErr) {
        console.warn('Server sync failed:', syncErr);
      }
      
      window.dispatchEvent(new CustomEvent('cartUpdated', {
        detail: {
          action: 'remove',
          productId,
          cartItems: currentCart.items
        }
      }));
      
      return currentCart.items;
    } catch (err) {
      setError(err.message);
      console.error('Failed to remove from cart:', err);
      throw err;
    } finally {
      setUpdating(false);
    }
  }, []);

  const updateQuantity = useCallback(async (productId, quantity) => {
    setUpdating(true);
    setError(null);
    
    try {
      let currentCart = getLocalCart();
      currentCart.items = updateItemLocal(currentCart.items, productId, quantity);
      saveLocalCart(currentCart.items);
      
      // Try to sync with server
      try {
        await cartAPI.updateItem(productId, quantity);
      } catch (syncErr) {
        console.warn('Server sync failed:', syncErr);
      }
      
      window.dispatchEvent(new CustomEvent('cartUpdated', {
        detail: {
          action: 'update',
          productId,
          quantity,
          cartItems: currentCart.items
        }
      }));
      
      return currentCart.items;
    } catch (err) {
      setError(err.message);
      console.error('Failed to update quantity:', err);
      throw err;
    } finally {
      setUpdating(false);
    }
  }, []);

  return {
    addToCart,
    removeFromCart,
    updateQuantity,
    updating,
    error,
  };
};

export default useCart;
