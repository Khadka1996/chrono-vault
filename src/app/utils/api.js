// API Service for ChronoVault Frontend
// Handles all backend communication with proper error handling

const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000/api';

/**
 * Generic API request handler
 */
async function apiRequest(endpoint, options = {}) {
  const {
    method = 'GET',
    headers = {},
    body = null,
    credentials = 'include', // Important for cookies
  } = options;

  try {
    const config = {
      method,
      credentials,
      headers: {
        'Content-Type': 'application/json',
        ...headers,
      },
    };

    if (body) {
      config.body = JSON.stringify(body);
    }

    const url = `${API_BASE_URL}${endpoint}`;
    const response = await fetch(url, config);

    // Parse response
    let data = {};
    try {
      data = await response.json();
    } catch (e) {
      data = { message: 'Invalid response from server' };
    }

    // Handle HTTP errors
    if (!response.ok) {
      const errorMessage = (data && (data.message || data.error)) || `HTTP ${response.status}`;
      const error = new Error(errorMessage);
      error.status = response.status;
      error.data = data;
      error.url = url;
      throw error;
    }

    return data;
  } catch (error) {
    // Network errors (e.g. failed to fetch) often come as TypeError without status
    if (!error || typeof error !== 'object') error = new Error(String(error));
    if (!('status' in error)) error.status = 0; // 0 = network/unknown
    // Suppress 401 as before
    if (error.status !== 401) {
      // Provide richer context for debugging without assuming types
      try {
        const ep = typeof endpoint === 'string' ? endpoint : undefined;
        const ctx = { endpoint: ep, url: error.url, status: error.status };
        console.error('API Error', ctx, error.message || error);
        if (error.data) console.debug('API Error response data:', error.data);
      } catch (logErr) {
        console.error('API Error (failed to format log):', logErr, error);
      }
    }
    throw error;
  }
}

/**
 * Auth API endpoints
 */
export const authAPI = {
  /**
   * Register new user
   */
  register: async (credentials) => {
    return apiRequest('/auth/register', {
      method: 'POST',
      body: credentials,
    });
  },

  /**
   * Login user
   */
  login: async (email, password) => {
    const response = await apiRequest('/auth/login', {
      method: 'POST',
      body: { email, password },
    });
    
    // Store token in localStorage for WebSocket authentication
    if (response.token) {
      try {
        localStorage.setItem('authToken', response.token);
        console.log('✅ Auth token stored in localStorage for WebSocket');
      } catch (err) {
        console.warn('Failed to store token in localStorage:', err);
      }
    }
    
    return response;
  },

  /**
   * Get current user info
   */
  getCurrentUser: async () => {
    return apiRequest('/auth/me', {
      method: 'GET',
    });
  },

  /**
   * Check authentication status (returns null if not authenticated)
   */
  checkAuth: async () => {
    return apiRequest('/auth/check', {
      method: 'GET',
    });
  },

  /**
   * Logout user
   */
  logout: async () => {
    const response = await apiRequest('/auth/logout', {
      method: 'POST',
    });
    
    // Clear token from localStorage
    try {
      localStorage.removeItem('authToken');
      console.log('✅ Auth token cleared from localStorage');
    } catch (err) {
      console.warn('Failed to clear token from localStorage:', err);
    }
    
    return response;
  },
};

/**
 * User Stats API - Get collections, wishlist, orders count
 */
export const userStatsAPI = {
  /**
   * Get user's collections count
   */
  getCollectionsCount: async () => {
    try {
      const response = await apiRequest('/products?limit=1', { method: 'GET' });
      return response.pagination?.total || 0;
    } catch (error) {
      console.warn('Failed to get collections count:', error);
      return 0;
    }
  },

  /**
   * Get user's wishlist count
   */
  getWishlistCount: async () => {
    try {
      const response = await apiRequest('/wishlist', { method: 'GET' });
      return Array.isArray(response) ? response.length : response.total || 0;
    } catch (error) {
      console.warn('Failed to get wishlist count:', error);
      return 0;
    }
  },

  /**
   * Get user's orders count
   */
  getOrdersCount: async () => {
    try {
      const response = await apiRequest('/orders', { method: 'GET' });
      return Array.isArray(response) ? response.length : response.total || 0;
    } catch (error) {
      console.warn('Failed to get orders count:', error);
      return 0;
    }
  },

  /**
   * Get all user stats at once
   */
  getAllStats: async () => {
    const [collections, wishlist, orders] = await Promise.all([
      this.getCollectionsCount(),
      this.getWishlistCount(),
      this.getOrdersCount(),
    ]);

    return { collections, wishlist, orders };
  },
};

/**
 * Auth refresh token
 */
export const tokenAPI = {
  /**
   * Refresh access token
   */
  refreshToken: async () => {
    return apiRequest('/auth/refresh', {
      method: 'POST',
    });
  },

  /**
   * Request password reset
   */
  requestPasswordReset: async (email) => {
    return apiRequest('/auth/request-password-reset', {
      method: 'POST',
      body: { email },
    });
  },

  /**
   * Reset password with token
   */
  resetPassword: async (email, resetToken, newPassword) => {
    return apiRequest('/auth/reset-password', {
      method: 'POST',
      body: { email, resetToken, newPassword },
    });
  },

  /**
   * Update user profile
   */
  updateProfile: async (profileData) => {
    return apiRequest('/auth/profile', {
      method: 'PATCH',
      body: profileData,
    });
  },

  /**
   * Change password
   */
  changePassword: async (currentPassword, newPassword) => {
    return apiRequest('/auth/change-password', {
      method: 'PATCH',
      body: { currentPassword, newPassword },
    });
  },

  /**
   * OAuth login URLs
   */
  getGoogleAuthUrl: () => `${API_BASE_URL}/auth/oauth/google`,
  getFacebookAuthUrl: () => `${API_BASE_URL}/auth/oauth/facebook`,
  getTwitterAuthUrl: () => `${API_BASE_URL}/auth/oauth/twitter`,

  /**
   * Get connected OAuth accounts
   */
  getConnectedAccounts: async () => {
    return apiRequest('/auth/connected-accounts', {
      method: 'GET',
    });
  },

  /**
   * Link OAuth account
   */
  linkOAuthAccount: async (provider) => {
    return apiRequest('/auth/link-oauth', {
      method: 'POST',
      body: { provider },
    });
  },

  /**
   * Unlink OAuth account
   */
  unlinkOAuthAccount: async (provider) => {
    return apiRequest('/auth/unlink-oauth', {
      method: 'DELETE',
      body: { provider },
    });
  },

  /**
   * Update avatar URL
   */
  updateAvatar: async (avatarUrl) => {
    return apiRequest('/auth/avatar', {
      method: 'PATCH',
      body: { avatarUrl },
    });
  },

  /**
   * Upload avatar file
   */
  uploadAvatarFile: async (formData) => {
    return fetch(`${API_BASE_URL}/auth/avatar/upload`, {
      method: 'POST',
      credentials: 'include',
      body: formData,
    }).then(res => res.json());
  },

  /**
   * Delete avatar
   */
  deleteAvatar: async () => {
    return apiRequest('/auth/avatar', {
      method: 'DELETE',
    });
  },

  /**
   * Delete account
   */
  deleteAccount: async (password) => {
    return apiRequest('/auth/me', {
      method: 'DELETE',
      body: { password },
    });
  },

  /**
   * Get trusted devices
   */
  getTrustedDevices: async () => {
    return apiRequest('/auth/trusted-devices', {
      method: 'GET',
    });
  },

  /**
   * Verify device
   */
  verifyDevice: async (fingerprint, verificationCode) => {
    return apiRequest('/auth/verify-device', {
      method: 'POST',
      body: { fingerprint, verificationCode },
    });
  },

  /**
   * Remove trusted device
   */
  removeTrustedDevice: async (fingerprint) => {
    return apiRequest(`/auth/trusted-devices/${fingerprint}`, {
      method: 'DELETE',
    });
  },
};

/**
 * Admin API endpoints
 */
export const adminAPI = {
  /**
   * Get security dashboard
   */
  getSecurityDashboard: async (hours = 24) => {
    return apiRequest(`/admin/security/dashboard?hours=${hours}`, {
      method: 'GET',
    });
  },

  /**
   * Get user login history
   */
  getUserLoginHistory: async (userId, limit = 50, page = 1) => {
    return apiRequest(`/admin/users/${userId}/login-history?limit=${limit}&page=${page}`, {
      method: 'GET',
    });
  },

  /**
   * Lock/unlock user
   */
  toggleUserLock: async (userId, lock, reason) => {
    return apiRequest(`/admin/users/${userId}/lock`, {
      method: 'POST',
      body: { lock, reason },
    });
  },

  /**
   * Force logout user
   */
  forceLogoutUser: async (userId, clearTrustedDevices = false) => {
    return apiRequest(`/admin/users/${userId}/force-logout`, {
      method: 'POST',
      body: { clearTrustedDevices },
    });
  },

  /**
   * Fetch recent admin notifications (from DB, includes offline ones)
   */
  getRecentNotifications: async (limit = 50) => {
    return apiRequest(`/admin/notifications/recent?limit=${limit}`, {
      method: 'GET',
    });
  },

  /**
   * Get unread notifications count
   */
  getUnreadNotificationsCount: async () => {
    return apiRequest('/admin/notifications/unread-count', {
      method: 'GET',
    });
  },

  /**
   * Mark notification as read
   */
  markNotificationAsRead: async (notificationId) => {
    return apiRequest(`/admin/notifications/${notificationId}/read`, {
      method: 'POST',
    });
  },

  /**
   * Clear all admin notifications
   */
  clearAllAdminNotifications: async () => {
    try {
      console.log('🗑️ Clearing all admin notifications...');
      const response = await apiRequest('/admin/notifications/clear-all', {
        method: 'DELETE',
        headers: {},
      });
      console.log('✅ Admin notifications cleared:', response);
      return response;
    } catch (error) {
      console.error('❌ Failed to clear admin notifications:', error);
      throw error;
    }
  },

  /**
   * Clear audit logs (admin only)
   */
  clearAuditLogs: async (daysToKeep = 90) => {
    try {
      console.log('🗑️ Clearing audit logs...');
      const response = await apiRequest('/audit/cleanup', {
        method: 'POST',
        body: {
          days: daysToKeep,
          confirm: 'YES_DELETE_OLD_LOGS'
        }
      });
      console.log('✅ Audit logs cleared:', response);
      return response;
    } catch (error) {
      console.error('❌ Failed to clear audit logs:', error);
      throw error;
    }
  },

  /**
   * Clear route monitoring logs (admin only)
   */
  clearRouteMonitoringLogs: async () => {
    try {
      console.log('🗑️ Clearing route monitoring logs...');
      const response = await apiRequest('/audit/clear-route-monitoring', {
        method: 'DELETE',
        body: {
          confirm: 'YES_DELETE_ROUTE_LOGS'
        }
      });
      console.log('✅ Route monitoring logs cleared:', response);
      return response;
    } catch (error) {
      console.error('❌ Failed to clear route monitoring logs:', error);
      throw error;
    }
  },
};

/**
 * Moderator API endpoints
 */
export const moderatorAPI = {
  /**
   * Check moderator status
   */
  getStatus: async () => {
    return apiRequest('/moderator/status', {
      method: 'GET',
    });
  },

  /**
   * List users with filtering
   */
  listUsers: async (page = 1, limit = 20, search = '', role = '', active = '') => {
    const params = new URLSearchParams();
    params.append('page', page);
    params.append('limit', limit);
    if (search) params.append('search', search);
    if (role) params.append('role', role);
    if (active !== '') params.append('active', active);
    
    return apiRequest(`/moderator/users?${params.toString()}`, {
      method: 'GET',
    });
  },

  /**
   * Get user details
   */
  getUserDetails: async (userId) => {
    return apiRequest(`/moderator/users/${userId}`, {
      method: 'GET',
    });
  },

  /**
   * Get user login history
   */
  getUserLoginHistory: async (userId, limit = 50) => {
    return apiRequest(`/moderator/users/${userId}/login-history?limit=${limit}`, {
      method: 'GET',
    });
  },

  /**
   * Get user activity audit trail
   */
  getUserActivity: async (userId, limit = 100) => {
    return apiRequest(`/moderator/users/${userId}/activity?limit=${limit}`, {
      method: 'GET',
    });
  },

  /**
   * Deactivate user
   */
  deactivateUser: async (userId, reason) => {
    return apiRequest(`/moderator/users/${userId}/deactivate`, {
      method: 'POST',
      body: { reason },
    });
  },

  /**
   * Reactivate user
   */
  reactivateUser: async (userId, reason) => {
    return apiRequest(`/moderator/users/${userId}/reactivate`, {
      method: 'POST',
      body: { reason },
    });
  },

  /**
   * Get audit logs
   */
  getAuditLogs: async (page = 1, limit = 50) => {
    return apiRequest(`/moderator/audit-logs?page=${page}&limit=${limit}`, {
      method: 'GET',
    });
  },

  /**
   * Get security summary
   */
  getSecuritySummary: async () => {
    return apiRequest('/moderator/security/summary', {
      method: 'GET',
    });
  },

  /**
   * Report content
   */
  reportContent: async (contentId, reason, description) => {
    return apiRequest('/moderator/report-content', {
      method: 'POST',
      body: { contentId, reason, description },
    });
  },

  /**
   * Get all tasks assigned to moderator
   */
  getAssignedTasks: async (page = 1, limit = 50, status = '', priority = '') => {
    const params = new URLSearchParams();
    params.append('page', page);
    params.append('limit', limit);
    if (status) params.append('status', status);
    if (priority) params.append('priority', priority);
    
    return apiRequest(`/moderator/tasks?${params.toString()}`, {
      method: 'GET',
    });
  },

  /**
   * Get single task detail
   */
  getTaskDetail: async (taskId) => {
    return apiRequest(`/moderator/tasks/${taskId}`, {
      method: 'GET',
    });
  },

  /**
   * Update task status and notes
   */
  updateTaskStatus: async (taskId, status, notes = '') => {
    return apiRequest(`/moderator/tasks/${taskId}`, {
      method: 'PATCH',
      body: { status, notes },
    });
  },

  /**
   * Complete task with feedback
   */
  completeTask: async (taskId, feedback = '') => {
    return apiRequest(`/moderator/tasks/${taskId}/complete`, {
      method: 'POST',
      body: { feedback },
    });
  },

  /**
   * Delete task
   */
  deleteTask: async (taskId) => {
    return apiRequest(`/moderator/tasks/${taskId}`, {
      method: 'DELETE',
    });
  },
};

/**
 * Cart API endpoints
 */
export const cartAPI = {
  /**
   * Get user's shopping cart
   */
  getCart: async () => {
    return apiRequest('/cart', {
      method: 'GET',
    });
  },

  /**
   * Get cart summary with totals
   */
  getCartSummary: async () => {
    return apiRequest('/cart/summary', {
      method: 'GET',
    });
  },

  /**
   * Add product to cart
   */
  addToCart: async (productId, quantity = 1) => {
    return apiRequest('/cart/items', {
      method: 'POST',
      body: { productId, quantity },
    });
  },

  /**
   * Update cart item quantity
   */
  updateCartItem: async (productId, quantity) => {
    return apiRequest(`/cart/items/${productId}`, {
      method: 'PATCH',
      body: { quantity },
    });
  },

  /**
   * Remove product from cart
   */
  removeFromCart: async (productId) => {
    return apiRequest(`/cart/items/${productId}`, {
      method: 'DELETE',
    });
  },

  /**
   * Clear entire cart
   */
  clearCart: async () => {
    return apiRequest('/cart', {
      method: 'DELETE',
    });
  },
};

export default apiRequest;
