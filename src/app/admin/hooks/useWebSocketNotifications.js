import { useEffect, useRef, useCallback } from 'react';
import { useAdmin } from '../context/AdminContext';
import { io } from 'socket.io-client';

/**
 * Hook to listen for real-time WebSocket notifications from backend
 * Replaces polling with instant event-driven notifications
 */
export function useWebSocketNotifications() {
  const { addNotification } = useAdmin();
  const socketRef = useRef(null);
  const connectionAttemptRef = useRef(0);
  const audioRef = useRef(null);
  const audioContextRef = useRef(null);
  const connectionCountRef = useRef(0); // Track how many times effect runs

  // Initialize audio for notification sound with user interaction
  useEffect(() => {
    try {
      // Create audio element with crossOrigin for CORS
      const audio = new Audio();
      audio.src = '/notification.mp3';
      audio.crossOrigin = 'anonymous';
      audio.volume = 0.5; // 50% volume
      audio.preload = 'auto';
      
      // Try to load the audio
      audio.addEventListener('loadstart', () => {
        console.log('🔊 Notification sound loaded');
      }, { once: true });
      
      audio.addEventListener('error', (e) => {
        console.error('❌ Failed to load audio:', e);
      }, { once: true });
      
      audioRef.current = audio;
      console.log('✅ Audio element initialized');
      
      // Create audio context for better playback control
      if (!audioContextRef.current && window.AudioContext) {
        try {
          audioContextRef.current = new (window.AudioContext || window.webkitAudioContext)();
          console.log('✅ Audio context created');
        } catch (err) {
          console.debug('Audio context not available:', err.message);
        }
      }
    } catch (err) {
      console.warn('Failed to initialize notification sound:', err);
    }
  }, []);

  // Play notification sound with better error handling
  const playNotificationSound = () => {
    if (!audioRef.current) {
      console.warn('⚠️ Audio element not initialized');
      return;
    }

    try {
      // Resume audio context if suspended (required by some browsers)
      if (audioContextRef.current?.state === 'suspended') {
        audioContextRef.current.resume().then(() => {
          console.log('✅ Audio context resumed');
        });
      }

      // Reset and play
      audioRef.current.currentTime = 0;
      
      const playPromise = audioRef.current.play();
      if (playPromise !== undefined) {
        playPromise
          .then(() => {
            console.log('🔊 Notification sound played');
          })
          .catch(err => {
            console.warn('⚠️ Could not play sound:', err.message);
            // Some browsers require gesture - log for debugging
            if (err.name === 'NotAllowedError') {
              console.info('💡 Browser autoplay restriction: Sound requires user interaction');
            }
          });
      }
    } catch (err) {
      console.error('❌ Error playing notification sound:', err.message);
    }
  };

  useEffect(() => {
    connectionCountRef.current += 1;
    console.log('🔄 WebSocket effect running (attempt #' + connectionCountRef.current + ')');
    
    // Get the backend URL (remove /api suffix to get base URL for WebSocket)
    const apiUrl = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000/api';
    const baseUrl = apiUrl.replace('/api', ''); // e.g., http://localhost:5000

    // Prevent duplicate connections - check if already connected
    if (socketRef.current) {
      console.log('⚠️ WebSocket already connected, skipping reconnect');
      return () => {}; // Don't reconnect
    }

    // Unlock audio playback with first user gesture (click/key)
    const unlockAudio = () => {
      if (audioRef.current && audioContextRef.current?.state === 'suspended') {
        console.log('🔓 Unlocking audio with user gesture');
        const emptyBuffer = audioContextRef.current.createBufferSource();
        emptyBuffer.buffer = audioContextRef.current.createBuffer(1, 1, 22050);
        emptyBuffer.connect(audioContextRef.current.destination);
        emptyBuffer.start(0);
      }
    };

    // Add one-time listeners for user gesture
    window.addEventListener('click', unlockAudio, { once: true });
    window.addEventListener('keydown', unlockAudio, { once: true });

    const connectWebSocket = () => {
      try {
        // Get auth token from localStorage (stored during login)
        const getAuthToken = () => {
          if (typeof window === 'undefined') return null; // SSR safety
          
          const token = localStorage.getItem('authToken');
          if (!token) {
            console.warn('⚠️ No auth token found in localStorage - WebSocket will not authenticate');
          }
          return token;
        };

        const token = getAuthToken();

        // Connect to WebSocket with explicit token in auth
        // Socket.io requires the token in the auth object for authentication
        const socket = io(baseUrl, {
          auth: {
            token: token // Pass token explicitly for Socket.io authentication
          },
          reconnection: true,
          reconnectionDelay: 1000,
          reconnectionDelayMax: 5000,
          reconnectionAttempts: 5,
          transports: ['websocket', 'polling']
        });

        // Connection established
        socket.on('connect', () => {
          console.log('✅ WebSocket connected to admin notifications (Socket ID:', socket.id + ')');
          console.log('🔊 Notification sound system ready - listen for: 📦📮❌💰💳🎉🚨');
          connectionAttemptRef.current = 0;
        });

        // Listen for notification events from server
        // Remove any previous listener first to prevent duplicates (React.StrictMode)
        socket.off('notification');
        socket.on('notification', (data) => {
          console.log('📬 Received notification from WebSocket:', data?.type, data?.data?.orderId, 'ID:', data?.id);
          playNotificationSound(); // Play sound when notification arrives
          processNotificationEvent(data, addNotification);
        });

        // Handle connection errors
        socket.on('connect_error', (error) => {
          console.warn('⚠️ WebSocket connection error:', error?.message || 'Unknown error');
          connectionAttemptRef.current += 1;
        });

        // Handle disconnection
        socket.on('disconnect', (reason) => {
          console.log('🔌 WebSocket disconnected:', reason);
        });

        socketRef.current = socket;
      } catch (error) {
        console.error('Failed to initialize WebSocket:', error.message);
      }
    };

    // Connect to WebSocket
    connectWebSocket();

    // Cleanup on unmount
    return () => {
      if (socketRef.current) {
        socketRef.current.disconnect();
        socketRef.current = null;
      }
    };
  }, []); // Empty array = connect once on mount, disconnect on unmount

  // Hook doesn't expose return value - just manages side effects
}

/**
 * Process incoming WebSocket notification events
 * Maps server event types to admin UI notifications with proper links
 */
function processNotificationEvent(event, addNotification) {
  const { type, data = {} } = event;
  console.log('🔄 Processing notification event:', type, 'ID:', event?.id);

  let notification = null;

  try {
    switch (type) {
      case 'new_order':
        if (!data.orderId) {
          console.warn('Notification missing orderId:', data);
          return;
        }
        notification = {
          message: `📦 New order: ${data.orderId || 'Order'} - ${data.total ? '$' + data.total : 'amount'}`,
          type: 'success',
          link: data.link || (data._id ? `/admin/orders/${data._id}` : null),
          metadata: event
        };
        break;

      case 'order_status_updated':
        if (!data.orderId) {
          console.warn('Notification missing orderId:', data);
          return;
        }
        notification = {
          message: `📮 Order ${data.orderId} status: ${data.status || 'updated'}`,
          type: 'info',
          link: data.link || (data._id ? `/admin/orders/${data._id}` : null),
          metadata: event
        };
        break;

      case 'order_cancelled':
        if (!data.orderId) {
          console.warn('Notification missing orderId:', data);
          return;
        }
        notification = {
          message: `❌ Order ${data.orderId} cancelled${data.reason ? ': ' + data.reason : ''}`,
          type: 'warning',
          link: data.link || (data._id ? `/admin/orders/${data._id}` : null),
          metadata: event
        };
        break;

      case 'order_refunded':
        if (!data.orderId) {
          console.warn('Notification missing orderId:', data);
          return;
        }
        notification = {
          message: `💰 Order ${data.orderId} refunded: ${data.refundAmount ? '$' + data.refundAmount : 'amount'}`,
          type: 'info',
          link: data.link || (data._id ? `/admin/orders/${data._id}` : null),
          metadata: event
        };
        break;

      case 'payment_received':
        if (!data.orderId) {
          console.warn('Notification missing orderId:', data);
          return;
        }
        notification = {
          message: `💳 Payment received for ${data.orderId} via ${data.paymentMethod || 'payment method'}`,
          type: 'success',
          link: data.link || (data._id ? `/admin/orders/${data._id}` : null),
          metadata: event
        };
        break;

      case 'new_user':
        notification = {
          message: `🎉 New user registered: ${data.username || data.email || 'New User'}`,
          type: 'info',
          link: '/admin/users',
          metadata: event
        };
        break;

      case 'critical_event':
        notification = {
          message: `🚨 CRITICAL: ${data.message || 'Critical event occurred'}`,
          type: 'error',
          metadata: event
        };
        break;

      default:
        // Generic notification for unknown types
        notification = {
          message: `📬 ${type}: ${data.message || 'Event received'}`,
          type: 'info',
          metadata: event
        };
    }
  } catch (err) {
    console.error('Error processing notification event:', err);
    notification = {
      message: `⚠️ Notification received (${type})`,
      type: 'info',
      metadata: event
    };
  }

  // Add notification to admin context
  if (notification) {
    addNotification(notification);
  }
}
