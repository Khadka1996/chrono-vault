// src/app/admin/context/AdminContext.js
/**
 * ADMIN CONTEXT
 * Global state for:
 * - Modals/Overlays management
 * - Sidebar state
 * - Notifications
 * - Feature flags
 */

'use client';

import { createContext, useContext, useState, useCallback, useEffect } from 'react';
import { adminAPI } from '@/app/utils/api';

const AdminContext = createContext({});

export function AdminProvider({ children }) {
  // Sidebar state for mobile (open/close drawer)
  const [sidebarOpen, setSidebarOpen] = useState(false);
  
  // Sidebar collapsed state for desktop (expanded/collapsed)
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  
  // Modal/Overlay management
  const [modals, setModals] = useState(new Map());
  
  // Feature flags
  const [features, setFeatures] = useState({
    products: true,
    security: true,
    advancedAnalytics: false,
  });
  
  // Notifications
  const [notifications, setNotifications] = useState([]);
  
  // Counter for unique notification IDs
  const [notificationCounter, setNotificationCounter] = useState(0);

  /**
   * Load recent notifications from database (called on init/login)
   */
  useEffect(() => {
    const loadNotifications = async () => {
      try {
        const response = await adminAPI.getRecentNotifications(50);
        if (response.success && Array.isArray(response.data)) {
          console.log('📥 Loaded ' + response.data.length + ' notifications from database');
          // Convert DB notifications to context format
          const loaded = response.data.map(notif => ({
            id: notif._id || `notif-${notif.createdAt}`,
            message: notif.message,
            type: notif.type,
            link: notif.data?.link,
            metadata: notif.type
          }));
          setNotifications(loaded);
        }
      } catch (err) {
        console.warn('Failed to load notifications from DB:', err.message);
        // Continue without stored notifications - WebSocket will provide new ones
      }
    };

    loadNotifications();
  }, []);

  /**
   * Open modal/drawer
   * @param {string} key - Unique identifier
   * @param {Object} config - Modal config
   */
  const openModal = useCallback((key, config = {}) => {
    setModals(prev => new Map(prev).set(key, {
      isOpen: true,
      ...config,
    }));
  }, []);

  /**
   * Close modal/drawer
   */
  const closeModal = useCallback((key) => {
    setModals(prev => {
      const updated = new Map(prev);
      updated.delete(key);
      return updated;
    });
  }, []);

  /**
   * Close all modals
   */
  const closeAllModals = useCallback(() => {
    setModals(new Map());
  }, []);

  /**
   * Get modal config
   */
  const getModal = useCallback((key) => {
    return modals.get(key) || { isOpen: false };
  }, [modals]);

  /**
   * Add notification - now only shows in bell icon (no auto-dismiss toast)
   */
  const addNotification = useCallback((messageOrConfig, type = 'info', duration = 0) => {
    setNotificationCounter(prev => {
      const newCounter = prev + 1;
      const id = `notif-${Date.now()}-${newCounter}`;
      let notification;
      
      // Handle both object format { type, message, link, duration } and string format (message, type, duration)
      if (typeof messageOrConfig === 'object' && messageOrConfig !== null) {
        notification = {
          id,
          message: messageOrConfig.message || 'Notification',
          type: messageOrConfig.type || 'info',
          link: messageOrConfig.link, // Preserve link for WebSocket notifications
        };
        // Don't use duration anymore - notifications persist in bell
      } else {
        notification = { id, message: messageOrConfig, type, link: undefined };
      }
      
      console.log('✅ Added notification:', notification.id, notification.message);
      setNotifications(prev => [...prev, notification]);
      
      // Notifications no longer auto-dismiss - they stay in bell icon
      // User must manually dismiss via Clear All or individual close
      
      return newCounter;
    });
  }, []);

  /**
   * Remove notification
   */
  const removeNotification = useCallback((id) => {
    setNotifications(prev => prev.filter(n => n.id !== id));
  }, []);

  /**
   * Clear all notifications
   */
  const clearNotifications = useCallback(() => {
    setNotifications([]);
  }, []);

  /**
   * Check if feature is enabled
   */
  const isFeatureEnabled = useCallback((featureName) => {
    return features[featureName] === true;
  }, [features]);

  const value = {
    // Sidebar
    sidebarOpen,
    setSidebarOpen,
    sidebarCollapsed,
    setSidebarCollapsed,
    
    // Modals
    openModal,
    closeModal,
    closeAllModals,
    getModal,
    modals,
    
    // Notifications
    notifications,
    addNotification,
    removeNotification,
    clearNotifications,
    
    // Features
    features,
    isFeatureEnabled,
  };

  return (
    <AdminContext.Provider value={value}>
      {children}
    </AdminContext.Provider>
  );
}

export function useAdmin() {
  const context = useContext(AdminContext);
  if (!context) {
    throw new Error('useAdmin must be used within AdminProvider');
  }
  return context;
}
