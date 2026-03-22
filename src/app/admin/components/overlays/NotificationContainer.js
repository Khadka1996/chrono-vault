// src/app/admin/components/overlays/NotificationContainer.js
/**
 * NOTIFICATION CONTAINER
 * Global notification toast renderer
 * Automatically rendered by OverlayManager
 */

'use client';

import { useAdmin } from '../../context/AdminContext';
import { X, CheckCircle, AlertCircle, Info } from 'lucide-react';
import { useEffect } from 'react';

const NotificationIcon = ({ type }) => {
  switch (type) {
    case 'success':
      return <CheckCircle className="w-5 h-5 text-green-400" />;
    case 'error':
      return <AlertCircle className="w-5 h-5 text-red-400" />;
    case 'info':
      return <Info className="w-5 h-5 text-blue-400" />;
    default:
      return <Info className="w-5 h-5 text-yellow-400" />;
  }
};

const getNotificationStyles = (type) => {
  switch (type) {
    case 'success':
      return 'bg-green-600/20 border-green-700/30 text-green-50';
    case 'error':
      return 'bg-red-600/20 border-red-700/30 text-red-50';
    case 'info':
      return 'bg-blue-600/20 border-blue-700/30 text-blue-50';
    default:
      return 'bg-yellow-600/20 border-yellow-700/30 text-yellow-50';
  }
};

export default function NotificationContainer() {
  const { notifications, removeNotification } = useAdmin();

  return (
    <div className="fixed top-0 right-0 z-[1000] p-4 space-y-3 pointer-events-none">
      {notifications.map((notification) => (
        <NotificationToast
          key={notification.id}
          notification={notification}
          onRemove={() => removeNotification(notification.id)}
        />
      ))}
    </div>
  );
}

function NotificationToast({ notification, onRemove }) {
  const { type = 'info', message, duration = 5000 } = notification;

  useEffect(() => {
    const timer = setTimeout(onRemove, duration);
    return () => clearTimeout(timer);
  }, [notification.id, duration, onRemove]);

  return (
    <div
      className={`
        flex items-center gap-3 px-4 py-3 rounded-lg border backdrop-blur-sm
        pointer-events-auto animate-in slide-in-from-top-2 fade-in
        ${getNotificationStyles(type)}
      `}
    >
      <NotificationIcon type={type} />
      <p className="flex-1 text-sm font-medium">{message}</p>
      <button
        onClick={onRemove}
        className="p-1 hover:bg-white/10 rounded transition-colors flex-shrink-0"
      >
        <X className="w-4 h-4" />
      </button>
    </div>
  );
}
