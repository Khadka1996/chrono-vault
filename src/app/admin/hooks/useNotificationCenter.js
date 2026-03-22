import { useEffect, useRef } from 'react';
import { useAdmin } from '../context/AdminContext';

/**
 * Hook to listen for real-time notifications from backend
 * Polls for new users, orders, and critical events
 */
export function useNotificationCenter() {
  const { addNotification, notifications } = useAdmin();
  const pollIntervalRef = useRef(null);
  const lastCheckRef = useRef(new Date());
  const seenNotificationsRef = useRef(new Set()); // Track seen notification IDs

  useEffect(() => {
    // Start polling for notifications
    const startPolling = () => {
      pollIntervalRef.current = setInterval(async () => {
        try {
          // Try to fetch recent notifications from backend
          const response = await fetch('/api/admin/notifications', {
            credentials: 'include',
            headers: { 'Content-Type': 'application/json' },
            signal: AbortSignal.timeout(5000) // 5 second timeout
          });

          if (!response.ok) {
            return;
          }

          const data = await response.json();
          const events = data.data || [];

          // Process each event only if we haven't seen it before
          events.forEach(event => {
            if (!seenNotificationsRef.current.has(event.id)) {
              seenNotificationsRef.current.add(event.id);
              processNotificationEvent(event, addNotification);
            }
          });

          lastCheckRef.current = new Date();
        } catch (error) {
          // Network errors are expected if polling - silently continue
          if (error.name !== 'AbortError') {
            console.debug('Notification poll skipped');
          }
        }
      }, 15000); // Poll every 15 seconds
    };

    startPolling();

    return () => {
      if (pollIntervalRef.current) {
        clearInterval(pollIntervalRef.current);
      }
    };
  }, [addNotification]);

  // Hook doesn't expose return value - just manages side effects
}

/**
 * Helper function to process notification events
 */
function processNotificationEvent(event, addNotification) {
  if (event.type === 'new_user') {
    addNotification({
      message: `🎉 New user registered: ${event.data?.username || event.data?.email || 'New User'}`,
      type: 'info',
      metadata: event
    });
  } else if (event.type === 'new_order') {
    addNotification({
      message: `📦 New order received: ${event.data?.orderId || 'Order'} - ${event.data?.total ? '$' + event.data.total : ''}`,
      type: 'success',
      metadata: event
    });
  } else if (event.type === 'critical') {
    addNotification({
      message: `🚨 CRITICAL: ${event.data?.message || 'Critical event occurred'}`,
      type: 'error',
      metadata: event
    });
  } else if (event.type === 'warning') {
    addNotification({
      message: `⚡ WARNING: ${event.data?.message || 'Warning issued'}`,
      type: 'warning',
      metadata: event
    });
  } else if (event.type === 'order_update') {
    addNotification({
      message: `📮 Order updated: ${event.data?.orderId} is now ${event.data?.status}`,
      type: 'info',
      metadata: event
    });
  }
}

