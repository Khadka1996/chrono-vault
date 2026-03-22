'use client';

import { useEffect } from 'react';

export default function PWARegister() {
  useEffect(() => {
    // Register service worker
    if ('serviceWorker' in navigator) {
      navigator.serviceWorker.register('/sw.js', {
        scope: '/',
      })
        .then((registration) => {
          console.log('[PWA] Service Worker registered:', registration);

          // Check for updates periodically (every hour)
          setInterval(() => {
            registration.update();
          }, 60 * 60 * 1000);

          // Listen for controller change (new SW activated)
          let refreshing = false;
          navigator.serviceWorker.addEventListener('controllerchange', () => {
            if (refreshing) return;
            refreshing = true;
            // Show update notification to user
            showUpdateNotification();
          });
        })
        .catch((error) => {
          console.warn('[PWA] Service Worker registration failed:', error);
        });
    }

    // Handle offline/online events
    const handleOnline = () => {
      console.log('[PWA] App is back online');
      // Optionally sync data with server
      if ('SyncManager' in window) {
        navigator.serviceWorker.ready.then((registration) => {
          registration.sync.register('sync-cart');
        });
      }
    };

    const handleOffline = () => {
      console.log('[PWA] App is now offline');
    };

    window.addEventListener('online', handleOnline);
    window.addEventListener('offline', handleOffline);

    // Detect if user is on 3G/4G/LTE for adaptive loading
    if ('connection' in navigator) {
      const connection = navigator.connection;
      const handleConnectionChange = () => {
        const effectiveType = connection.effectiveType;
        console.log('[PWA] Connection type:', effectiveType);
        // Use this to adjust image quality, auto-play, etc.
        document.documentElement.setAttribute('data-connection', effectiveType);
      };

      connection.addEventListener('change', handleConnectionChange);
      handleConnectionChange(); // Initial check
    }

    // Cleanup
    return () => {
      window.removeEventListener('online', handleOnline);
      window.removeEventListener('offline', handleOffline);
      if ('connection' in navigator) {
        navigator.connection.removeEventListener('change', () => {});
      }
    };
  }, []);

  return null;
}

/**
 * Show update notification when new SW is available
 */
function showUpdateNotification() {
  // Check if Notification API is available and permitted
  if ('Notification' in window && Notification.permission === 'granted') {
    const notification = new Notification('ChronoVault Updated', {
      body: 'A new version is available. Refresh to get the latest features!',
      icon: '/icon-192.png',
      badge: '/badge-96.png',
      tag: 'sw-update',
      requireInteraction: true,
    });

    notification.addEventListener('click', () => {
      notification.close();
      window.location.reload();
    });
  } else {
    // Fallback: Show in-app notification
    console.log('[PWA] New version available - please refresh');
  }
}