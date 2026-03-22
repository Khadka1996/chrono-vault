// Centralized API client for frontend
// Allow overriding the API base (use NEXT_PUBLIC_API_BASE in frontend env)
const API_BASE = typeof process !== 'undefined' && process.env?.NEXT_PUBLIC_API_BASE
  ? process.env.NEXT_PUBLIC_API_BASE.replace(/\/$/, '')
  : '/api';

const apiCall = async (endpoint, options = {}) => {
  const { method = 'GET', body, ...rest } = options;
  
  // If endpoint is an absolute URL, use it as-is, otherwise prefix with API_BASE
  const target = /^(https?:)?\/\//.test(endpoint) ? endpoint : `${API_BASE}${endpoint}`;
  const response = await fetch(target, {
    method,
    credentials: 'include',
    headers: {
      'Content-Type': 'application/json',
      ...rest.headers,
    },
    body: body ? JSON.stringify(body) : undefined,
    ...rest,
  });

  // Handle error responses
  if (!response.ok) {
    const errorData = await response.json().catch(() => ({}));
    
    // Extract error message from various possible response formats
    let errorMessage = errorData.message || 
                       errorData.error || 
                       errorData.errors?.message ||
                       (Array.isArray(errorData.errors) && errorData.errors[0]?.message) ||
                       response.statusText ||
                       `HTTP ${response.status}`;

    // Handle multiple validation errors
    if (Array.isArray(errorData.errors) && errorData.errors.length > 1) {
      errorMessage = errorData.errors.map(e => e.message || e.toString()).join('; ');
    }
    // Handle object-type validation errors (field: message)
    else if (errorData.errors && typeof errorData.errors === 'object' && !Array.isArray(errorData.errors)) {
      const fieldErrors = Object.entries(errorData.errors)
        .map(([field, msg]) => `${field}: ${msg}`)
        .join('; ');
      if (fieldErrors) errorMessage = fieldErrors;
    }

    // if no structured info, log status text as well
    if (Object.keys(errorData).length === 0 && response.statusText) {
      errorData.statusText = response.statusText;
    }
    
    // Don't log certain expected errors
    const isAnalyticsEndpoint = endpoint.includes('/track-') || endpoint.includes('/track-interaction');
    const isExpectedAuthError = response.status === 401 && (endpoint.includes('/auth/me') || endpoint.includes('/wishlist') || endpoint.includes('/cart') || endpoint.includes('/orders'));
    
    if (!isAnalyticsEndpoint && !isExpectedAuthError) {
      console.error(`API Error [${response.status}] ${endpoint}:`, errorData);
    }
    
    const error = new Error(errorMessage);
    error.status = response.status;
    error.data = errorData;
    throw error;
  }

  // Handle 204 No Content
  if (response.status === 204) {
    return null;
  }

  return response.json();
};

// Product APIs
export const productAPI = {
  list: (params = {}) => {
    const query = new URLSearchParams(params).toString();
    return apiCall(`/products${query ? `?${query}` : ''}`);
  },
  get: (id) => apiCall(`/products/${id}`),
  getSimilar: (id, limit = 5) => apiCall(`/products/${id}/similar?limit=${limit}`),
  search: (term) => apiCall(`/products?search=${encodeURIComponent(term)}`),
};

// Cart APIs
export const cartAPI = {
  get: () => apiCall('/cart'),
  addItem: (productId, quantity) => {
    // Validate inputs before sending
    if (!productId) {
      throw new Error('Product ID is required');
    }
    
    // Check if productId is a valid MongoDB ObjectID (24 hex characters)
    const mongoDBIdRegex = /^[0-9a-f]{24}$/i;
    if (!mongoDBIdRegex.test(productId)) {
      console.error('Invalid Product ID format:', productId);
      throw new Error(`Invalid product ID format. Expected MongoDB ObjectID, got: ${productId}`);
    }
    
    // Ensure quantity is a number and valid
    let qty = quantity;
    if (typeof qty === 'string') {
      qty = parseInt(qty, 10);
    }
    
    if (!Number.isInteger(qty) || qty < 1) {
      throw new Error(`Quantity must be a positive integer, got: ${quantity}`);
    }
    
    if (qty > 999) {
      throw new Error('Quantity cannot exceed 999');
    }
    
    console.log('Adding to cart with valid data:', { productId, quantity: qty });
    
    return apiCall('/cart/items', {
      method: 'POST',
      body: { productId, quantity: qty },
    });
  },
  updateItem: (productId, quantity) => {
    if (!productId) {
      throw new Error('Product ID is required');
    }
    
    const mongoDBIdRegex = /^[0-9a-f]{24}$/i;
    if (!mongoDBIdRegex.test(productId)) {
      throw new Error(`Invalid product ID format: ${productId}`);
    }
    
    let qty = quantity;
    if (typeof qty === 'string') {
      qty = parseInt(qty, 10);
    }
    
    if (!Number.isInteger(qty) || qty < 0) {
      throw new Error(`Quantity must be a non-negative integer, got: ${quantity}`);
    }
    
    if (qty > 999) {
      throw new Error('Quantity cannot exceed 999');
    }
    
    return apiCall(`/cart/items/${productId}`, {
      method: 'PATCH',
      body: { quantity: qty },
    });
  },
  removeItem: (productId) =>
    apiCall(`/cart/items/${productId}`, { method: 'DELETE' }),
  clear: () => apiCall('/cart', { method: 'DELETE' }),
  getSummary: () => apiCall('/cart/summary'),
  getCartSummary: () => apiCall('/cart/summary'), // Alias
};

// Order APIs
export const orderAPI = {
  list: (params = {}) => {
    const query = new URLSearchParams(params).toString();
    return apiCall(`/orders${query ? `?${query}` : ''}`);
  },
  get: (id) => apiCall(`/orders/${id}`),
  create: (body) => apiCall('/orders', { method: 'POST', body }),
  updateStatus: (id, status) =>
    apiCall(`/orders/${id}/status`, {
      method: 'PATCH',
      body: { status },
    }),
  cancel: (id) => apiCall(`/orders/${id}/cancel`, { method: 'POST' }),
};

// User APIs
export const userAPI = {
  me: () => apiCall('/auth/me'),
  getProfile: () => apiCall('/auth/me'), // Alias for me()
  updateProfile: (body) =>
    apiCall('/user/profile', { method: 'PATCH', body }),
  getAddresses: () => apiCall('/verification/addresses'),
  addAddress: (body) =>
    apiCall('/verification/address', { method: 'POST', body }),
  updateAddress: (id, body) =>
    apiCall(`/verification/address/${id}`, { method: 'PUT', body }),
  deleteAddress: (id) =>
    apiCall(`/verification/address/${id}`, { method: 'DELETE' }),
  sendPhoneOTP: (body) =>
    apiCall('/verification/phone/send-otp', { method: 'POST', body }),
  verifyPhoneOTP: (body) =>
    apiCall('/verification/phone/verify-otp', { method: 'POST', body }),
};

// Review APIs
export const reviewAPI = {
  getProductReviews: (productId, page, limit) => {
    let url = `/reviews/product/${productId}`;
    const params = [];
    if (page) params.push(`page=${page}`);
    if (limit) params.push(`limit=${limit}`);
    if (params.length) url += `?${params.join('&')}`;
    return apiCall(url);
  },
  getProductStats: (productId) => apiCall(`/reviews/product/${productId}/stats`),
  create: (body) => apiCall('/reviews', { method: 'POST', body }),
  update: (reviewId, body) => apiCall(`/reviews/${reviewId}`, { method: 'PATCH', body }),
  delete: (reviewId) => apiCall(`/reviews/${reviewId}`, { method: 'DELETE' }),
  markHelpful: (reviewId, body) => apiCall(`/reviews/${reviewId}/helpful`, { method: 'POST', body })
};

// Wishlist APIs
export const wishlistAPI = {
  get: () => apiCall('/wishlist'),
  check: (productId) => apiCall(`/wishlist/check/${productId}`),
  add: (productId) => apiCall(`/wishlist/add/${productId}`, { method: 'POST' }),
  remove: (productId) => apiCall(`/wishlist/${productId}`, { method: 'DELETE' }),
  clear: () => apiCall('/wishlist/clear', { method: 'DELETE' })
};

// Payment APIs
export const paymentAPI = {
  initiate: (body) =>
    apiCall('/payments/initiate', { method: 'POST', body }),
  verify: (body) =>
    apiCall('/payments/verify', { method: 'POST', body }),
  getStatus: (id) => apiCall(`/payments/${id}`),
};

// Category APIs
export const categoryAPI = {
  list: () => apiCall('/categories'),
  get: (id) => apiCall(`/categories/${id}`),
};

// Collections APIs (optimized endpoint)
export const collectionsAPI = {
  list: () => apiCall('/collections'),
  listPaginated: (page = 1, limit = 7, productsPerCategory = 4) => 
    apiCall(`/collections/paginated?page=${page}&limit=${limit}&productsPerCategory=${productsPerCategory}`),
};

// Inquiry APIs
export const inquiryAPI = {
  create: (body) => apiCall('/inquiries', { method: 'POST', body }),
  getProductInquiries: (productId, page = 1, limit = 10) =>
    apiCall(`/products/${productId}/inquiries?page=${page}&limit=${limit}`),
};

// Auth APIs
export const authAPI = {
  login: (body) => apiCall('/auth/login', { method: 'POST', body }),
  signup: (body) => apiCall('/auth/signup', { method: 'POST', body }),
  logout: () => apiCall('/auth/logout', { method: 'POST' }),
  refresh: () => apiCall('/auth/refresh', { method: 'POST' }),
};
// Analytics APIs - Track user behavior
export const analyticsAPI = {
  trackProductView: (productId) => 
    apiCall(`/products/${productId}/track-view`, { method: 'POST' }).catch(() => null),
  trackProductInteraction: (productId, interactionType, metadata = {}) =>
    apiCall(`/products/${productId}/track-interaction`, {
      method: 'POST',
      body: { interactionType, metadata }
    }).catch(() => null)
};