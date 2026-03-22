// src/app/sw.js - Advanced Service Worker with Serwist
import { defaultCache, cleanupOutdatedCaches } from '@serwist/next/worker';
import { installSerwist } from '@serwist/sw';
import { CacheFirst, NetworkFirst, NetworkOnly, StaleWhileRevalidate } from '@serwist/sw';

// Clean up old caches on activation
cleanupOutdatedCaches();

installSerwist({
  // Precache routes from the build
  precacheEntries: self.__SW_MANIFEST || [],
  
  // Service worker lifecycle
  skipWaiting: true,  // Skip waiting and activate immediately
  clientsClaim: true, // Claim all clients immediately
  navigationPreload: true, // Speed up navigation by preloading
  
  // Default caching strategy
  runtimeCaching: [
    // HTML pages - NetworkFirst (fast updates, fallback to cache)
    {
      matcher: ({ url }) => url.pathname.endsWith('.html') || url.pathname === '/',
      handler: 'NetworkFirst',
      options: {
        cacheName: 'pages-cache',
        expiration: {
          maxEntries: 50,
          maxAgeSeconds: 24 * 60 * 60, // 24 hours
        },
      },
    },
    
    // Images - CacheFirst (use cached, long TTL)
    {
      matcher: ({ request }) => request.destination === 'image',
      handler: 'CacheFirst',
      options: {
        cacheName: 'images-cache',
        expiration: {
          maxEntries: 200,
          maxAgeSeconds: 30 * 24 * 60 * 60, // 30 days
        },
        plugins: [
          {
            handlerDidError: async () => {
              // Return a placeholder image on error
              return new Response(
                '<svg><text>Image unavailable</text></svg>',
                { headers: { 'Content-Type': 'image/svg+xml' } }
              );
            },
          },
        ],
      },
    },
    
    // Stylesheets & Scripts - StaleWhileRevalidate
    {
      matcher: ({ url }) =>
        url.pathname.endsWith('.css') || url.pathname.endsWith('.js'),
      handler: 'StaleWhileRevalidate',
      options: {
        cacheName: 'assets-cache',
        expiration: {
          maxEntries: 100,
          maxAgeSeconds: 7 * 24 * 60 * 60, // 7 days
        },
      },
    },
    
    // Fonts - CacheFirst (rarely change)
    {
      matcher: ({ url }) =>
        url.pathname.startsWith('/fonts') ||
        url.pathname.endsWith('.woff2') ||
        url.pathname.endsWith('.woff'),
      handler: 'CacheFirst',
      options: {
        cacheName: 'fonts-cache',
        expiration: {
          maxAgeSeconds: 365 * 24 * 60 * 60, // 1 year
        },
      },
    },
    
    // API calls - NetworkFirst (always try fresh, fallback to cache)
    {
      matcher: ({ url }) => url.pathname.startsWith('/api/'),
      handler: 'NetworkFirst',
      options: {
        cacheName: 'api-cache',
        expiration: {
          maxEntries: 50,
          maxAgeSeconds: 5 * 60, // 5 minutes
        },
      },
    },
    
    // Google Fonts - CacheFirst
    {
      matcher: ({ url }) =>
        url.origin === 'https://fonts.googleapis.com' ||
        url.origin === 'https://fonts.gstatic.com',
      handler: 'CacheFirst',
      options: {
        cacheName: 'google-fonts-cache',
        expiration: {
          maxAgeSeconds: 365 * 24 * 60 * 60, // 1 year
        },
      },
    },
    
    // Default caching from @serwist/next
    ...defaultCache,
  ],
  
  // Handle push notifications
  queues: {
    maxRetentionTime: 24 * 60, // 24 hours in minutes
  },
});

// Listen for messages from clients (e.g., skip waiting)
self.addEventListener('message', (event) => {
  if (event.data && event.data.type === 'SKIP_WAITING') {
    self.skipWaiting();
  }
  
  if (event.data && event.data.type === 'CLEAR_CACHE') {
    caches.keys().then((cacheNames) => {
      cacheNames.forEach((cacheName) => {
        caches.delete(cacheName);
      });
    });
  }
});

// Background sync example (for offline actions)
self.addEventListener('sync', (event) => {
  if (event.tag === 'sync-cart') {
    event.waitUntil(syncCart());
  }
});

async function syncCart() {
  // Example: sync cart data when online
  console.log('[SW] Syncing cart...');
}

// Push notifications (optional)
self.addEventListener('push', (event) => {
  if (!event.data) return;
  
  const data = event.data.json();
  const options = {
    body: data.body || 'New message from ChronoVault',
    icon: '/icon-192.png',
    badge: '/badge-96.png',
    tag: 'notification',
    requireInteraction: false,
  };
  
  event.waitUntil(
    self.registration.showNotification(data.title || 'ChronoVault', options)
  );
});

// Handle notification clicks
self.addEventListener('notificationclick', (event) => {
  event.notification.close();
  event.waitUntil(
    clients.matchAll({ type: 'window' }).then((clientList) => {
      for (let i = 0; i < clientList.length; i++) {
        const client = clientList[i];
        if (client.url === '/' && 'focus' in client) {
          return client.focus();
        }
      }
      if (clients.openWindow) {
        return clients.openWindow('/');
      }
    })
  );
});