/**
 * Cart Manager - Handles cart persistence and synchronization
 * 
 * Provides:
 * - localStorage persistence for anonymous users
 * - Cart merging when user logs in
 * - Real-time cart updates
 * - Cart recovery after page reload
 */

const CART_STORAGE_KEY = 'chronovault_cart';
const CART_VERSION = 1;

// Initialize cart from localStorage or API
export const initializeCart = async (isAuthenticated, cartAPI) => {
  let localCart = getLocalCart();
  
  if (isAuthenticated) {
    try {
      // Fetch server cart
      const serverCart = await cartAPI.get();
      console.log('Server cart response:', serverCart);
      
      // Extract items from server response (format: { success: true, data: { items: [] } })
      let serverItems = [];
      if (serverCart?.data?.items) {
        serverItems = serverCart.data.items;
      } else if (serverCart?.items) {
        serverItems = serverCart.items;
      }
      
      console.log('Extracted server items in initializeCart:', serverItems);
      
      // If user has local items, merge them with server
      if (localCart.items.length > 0 && serverItems.length === 0) {
        // User had items locally but server is empty - add them to server
        const merged = [];
        for (const localItem of localCart.items) {
          try {
            await cartAPI.addItem(localItem.productId || localItem.id, localItem.quantity);
            merged.push(localItem);
          } catch (err) {
            console.warn(`Failed to sync item ${localItem.id}:`, err);
          }
        }
        clearLocalCart();
        return { items: merged, merged: true, source: 'merged' };
      }
      
      // Return server cart as source of truth (normalize it)
      const normalizedItems = normalize(serverItems);
      console.log('Normalized server items:', normalizedItems);
      clearLocalCart();
      return { items: normalizedItems, merged: false, source: 'server' };
    } catch (err) {
      console.error('Failed to fetch server cart, using local:', err);
      return { items: localCart.items, merged: false, source: 'local' };
    }
  }
  
  // Not authenticated - use local cart
  return { items: localCart.items, merged: false, source: 'local' };
};

// Normalize items from API response
export const normalize = (items) => {
  if (!Array.isArray(items)) return [];
  
  return items.map((item, idx) => {
    console.log(`[${idx}] Raw item:`, JSON.stringify(item, null, 2));
    
    // Detect if this is a wishlist item (has productId ref) or cart item or product directly
    let product = item;
    
    console.log(`[${idx}] item.productId type: ${typeof item.productId}, value:`, item.productId);
    console.log(`[${idx}] item.product type: ${typeof item.product}, value:`, item.product);
    
    // If item has a productId field with object (wishlist API response), use that
    if (item.productId && typeof item.productId === 'object') {
      product = item.productId;
      console.log(`[${idx}] ✅ Using productId field (populated object)`);
    }
    // If item has a product field, use that (cart items from API)
    else if (item.product && typeof item.product === 'object') {
      product = item.product;
      console.log(`[${idx}] ✅ Using product field (populated object)`);
    }
    // If productId is a string (not populated), try using item itself
    else if (item.productId && typeof item.productId === 'string') {
      console.log(`[${idx}] ⚠️ productId is a string (not populated): ${item.productId}`);
      console.log(`[${idx}] Item itself has:`, item);
    }
    else {
      console.log(`[${idx}] ✅ Using item directly as product`);
    }
    
    console.log(`[${idx}] Extracted product:`, JSON.stringify(product, null, 2));
    
    // Handle various image formats from backend
    let image = null;
    
    // Try primaryImage first (most common)
    if (product.primaryImage?.thumbnail) {
      image = product.primaryImage.thumbnail;
      console.log(`[${idx}] ✅ Image from primaryImage.thumbnail: ${image.substring(0, 60)}...`);
    } else if (product.primaryImage?.key) {
      image = product.primaryImage.key;
      console.log(`[${idx}] ✅ Image from primaryImage.key: ${image.substring(0, 60)}...`);
    } 
    // Try secondaryImages array
    else if (product.secondaryImages && Array.isArray(product.secondaryImages) && product.secondaryImages.length > 0) {
      const firstSecondary = product.secondaryImages[0];
      if (firstSecondary?.thumbnail) {
        image = firstSecondary.thumbnail;
        console.log(`[${idx}] ✅ Image from secondaryImages[0].thumbnail: ${image.substring(0, 60)}...`);
      } else if (firstSecondary?.key) {
        image = firstSecondary.key;
        console.log(`[${idx}] ✅ Image from secondaryImages[0].key: ${image.substring(0, 60)}...`);
      }
    }
    // Try legacy images array
    else if (product.images && Array.isArray(product.images) && product.images.length > 0) {
      const firstImage = product.images[0];
      if (typeof firstImage === 'string') {
        image = firstImage;
        console.log(`[${idx}] ✅ Image from images[0] (string)`);
      } else if (firstImage?.thumbnail) {
        image = firstImage.thumbnail;
        console.log(`[${idx}] ✅ Image from images[0].thumbnail`);
      } else if (firstImage?.url) {
        image = firstImage.url;
        console.log(`[${idx}] ✅ Image from images[0].url`);
      }
    }
    // Try direct image field
    else if (product.image && typeof product.image === 'string') {
      image = product.image;
      console.log(`[${idx}] ✅ Image from image field`);
    }
    
    console.log(`[${idx}] Final image URL:`, image ? image.substring(0, 80) + '...' : 'null');
    console.log(`[${idx}] ========================`);
    
    return {
      id: product._id || product.id,
      productId: product._id || product.id,
      _id: product._id,
      name: product.title || product.name || 'Unknown Product',
      price: item.price !== undefined ? item.price : (product.price || 0),
      quantity: item.quantity || 1,
      taxRate: item.taxRate || product.taxRate || 0,
      shippingCost: item.shippingCost || product.shippingCost || 0,
      discountPercentage: item.discountPercentage || product.discountPercentage || 0,
      image: image,
      category: product.category?.name || product.category || 'Uncategorized',
      authenticity: product.authenticity || null,
      imageColor: product.imageColor || 'bg-amber-100',
      originalPrice: product.originalPrice || null,
      currency: item.currency || product.currency || 'USD',
      addedAt: item.addedAt || new Date().toISOString(),
    };
  });
};

// Get local cart from localStorage
export const getLocalCart = () => {
  try {
    if (typeof window === 'undefined') return { version: CART_VERSION, items: [] };
    
    const stored = localStorage.getItem(CART_STORAGE_KEY);
    if (!stored) return { version: CART_VERSION, items: [] };
    
    const parsed = JSON.parse(stored);
    return parsed.version === CART_VERSION ? parsed : { version: CART_VERSION, items: [] };
  } catch (err) {
    console.error('Failed to read cart from localStorage:', err);
    return { version: CART_VERSION, items: [] };
  }
};

// Save cart to localStorage
export const saveLocalCart = (items) => {
  try {
    if (typeof window === 'undefined') return;
    
    const cartData = {
      version: CART_VERSION,
      items: items.map(item => ({
        id: item.id,
        productId: item.productId,
        _id: item._id,
        name: item.name,
        price: item.price,
        quantity: item.quantity,
        taxRate: item.taxRate || 0,
        shippingCost: item.shippingCost || 0,
        discountPercentage: item.discountPercentage || 0,
        image: item.image,
        category: item.category,
        authenticity: item.authenticity,
        imageColor: item.imageColor,
        originalPrice: item.originalPrice,
        addedAt: item.addedAt || new Date().toISOString(),
        currency: item.currency || 'USD',
      })),

      lastUpdated: new Date().toISOString(),
    };
    localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(cartData));
  } catch (err) {
    console.error('Failed to save cart to localStorage:', err);
  }
};

// Clear local cart
export const clearLocalCart = () => {
  try {
    if (typeof window === 'undefined') return;
    localStorage.removeItem(CART_STORAGE_KEY);
  } catch (err) {
    console.error('Failed to clear local cart:', err);
  }
};

// Add item to local cart
export const addItemLocal = (items, product) => {
  const existingIndex = items.findIndex(
    item => item.productId === product.productId || item.id === product.id
  );
  
  if (existingIndex >= 0) {
    // Update quantity
    const updated = [...items];
    updated[existingIndex].quantity = (updated[existingIndex].quantity || 1) + (product.quantity || 1);
    return updated;
  }
  
  // Add new item
  return [...items, {
    id: product.productId || product.id || product._id,
    productId: product.productId || product.id || product._id,
    _id: product._id || product.id,
    name: product.name || product.title || 'Unknown',
    price: product.price || 0,
    quantity: product.quantity || 1,
    image: product.image || product.primaryImage?.thumbnail || null,
    category: product.category || 'Uncategorized',
    authenticity: product.authenticity || null,
    imageColor: product.imageColor || 'bg-amber-100',
    originalPrice: product.originalPrice || null,
  }];
};

// Remove item from local cart
export const removeItemLocal = (items, itemId) => {
  return items.filter(item => item.id !== itemId && item.productId !== itemId && item._id !== itemId);
};

// Update item quantity in local cart
export const updateItemLocal = (items, itemId, quantity) => {
  return items.map(item => {
    const matches = item.id === itemId || item.productId === itemId || item._id === itemId;
    if (matches) {
      return { ...item, quantity: Math.max(0, quantity) };
    }
    return item;
  }).filter(item => item.quantity > 0);
};

// Get cart summary (used for guests/local storage)
// This attempts to mimic the logic used by the server-side Cart model.
export const getCartSummary = (items) => {
  const itemCount = items.reduce((sum, item) => sum + (item.quantity || 1), 0);
  const subtotal = items.reduce(
    (sum, item) => sum + ((item.price || 0) * (item.quantity || 1)),
    0
  );

  // per-item shipping and tax calculations (taxRate is percent)
  const shipping = items.reduce(
    (sum, item) => sum + ((item.shippingCost || 0) * (item.quantity || 1)),
    0
  );
  const tax = items.reduce(
    (sum, item) =>
      sum +
      ((item.price || 0) * (item.quantity || 1) * ((item.taxRate || 0) / 100)),
    0
  );

  // discount field is not calculated locally (no coupon support)
  const discount = 0;
  const total = subtotal + shipping + tax - discount;

  const curr = items[0]?.currency || 'NPR';

  const round2 = (num) => Math.round(num * 100) / 100;

  return {
    itemCount,
    subtotal: round2(subtotal),
    shipping: round2(shipping),
    tax: round2(tax),
    discount: round2(discount),
    total: round2(total),
    currency: curr
  };
};
