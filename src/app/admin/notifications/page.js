'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { 
  Trash2, 
  AlertCircle, 
  Info, 
  CheckCircle2, 
  XCircle, 
  MessageSquare, 
  Eye, 
  EyeOff,
  Bell,
  BellRing,
  Filter,
  RefreshCw,
  ChevronDown,
  CheckCheck,
  Clock,
  Package,
  CreditCard,
  UserPlus,
  Zap,
  AlertTriangle,
  Download,
  Activity,
  Archive
} from 'lucide-react';
import { useAdmin } from '../context/AdminContext';

const notificationIcons = {
  new_order: { icon: Package, color: 'text-green-400', bgColor: 'bg-green-600/20', borderColor: 'border-green-700/30' },
  order_status_updated: { icon: Info, color: 'text-blue-400', bgColor: 'bg-blue-600/20', borderColor: 'border-blue-700/30' },
  order_cancelled: { icon: XCircle, color: 'text-red-400', bgColor: 'bg-red-600/20', borderColor: 'border-red-700/30' },
  order_refunded: { icon: CreditCard, color: 'text-yellow-400', bgColor: 'bg-yellow-600/20', borderColor: 'border-yellow-700/30' },
  payment_received: { icon: CreditCard, color: 'text-purple-400', bgColor: 'bg-purple-600/20', borderColor: 'border-purple-700/30' },
  new_user: { icon: UserPlus, color: 'text-pink-400', bgColor: 'bg-pink-600/20', borderColor: 'border-pink-700/30' },
  critical_event: { icon: AlertCircle, color: 'text-red-400', bgColor: 'bg-red-600/20', borderColor: 'border-red-700/30' },
  product_out_of_stock: { icon: Package, color: 'text-red-400', bgColor: 'bg-red-600/20', borderColor: 'border-red-700/30' },
  product_back_in_stock: { icon: Package, color: 'text-green-400', bgColor: 'bg-green-600/20', borderColor: 'border-green-700/30' },
  success: { icon: CheckCircle2, color: 'text-green-400', bgColor: 'bg-green-600/20', borderColor: 'border-green-700/30' },
  info: { icon: Info, color: 'text-blue-400', bgColor: 'bg-blue-600/20', borderColor: 'border-blue-700/30' },
  warning: { icon: AlertTriangle, color: 'text-yellow-400', bgColor: 'bg-yellow-600/20', borderColor: 'border-yellow-700/30' },
  error: { icon: XCircle, color: 'text-red-400', bgColor: 'bg-red-600/20', borderColor: 'border-red-700/30' },
};

export default function NotificationsPage() {
  const { notifications, clearNotifications, removeNotification } = useAdmin();
  const [showRead, setShowRead] = useState(true);
  const [readNotifications, setReadNotifications] = useState(new Set());
  const [filterType, setFilterType] = useState('all');
  const [showFilters, setShowFilters] = useState(false);
  const [loading, setLoading] = useState(false);

  const toggleRead = (id) => {
    setReadNotifications(prev => {
      const updated = new Set(prev);
      if (updated.has(id)) {
        updated.delete(id);
      } else {
        updated.add(id);
      }
      return updated;
    });
  };

  const markAllAsRead = () => {
    const allIds = notifications.map(n => n.id);
    setReadNotifications(new Set(allIds));
  };

  const getNotificationConfig = (notification) => {
    const type = notification.metadata || notification.type;
    return notificationIcons[type] || notificationIcons.info;
  };

  const formatTime = (id) => {
    const matches = id.match(/notif-(\d+)-/);
    if (!matches) return 'Just now';
    const timestamp = parseInt(matches[1]);
    const now = Date.now();
    const diff = now - timestamp;
    
    if (diff < 60000) return 'Just now';
    if (diff < 3600000) return `${Math.floor(diff / 60000)}m ago`;
    if (diff < 86400000) return `${Math.floor(diff / 3600000)}h ago`;
    return `${Math.floor(diff / 86400000)}d ago`;
  };

  const handleRefresh = () => {
    setLoading(true);
    setTimeout(() => setLoading(false), 1000);
  };

  const unreadNotifications = notifications.filter(n => !readNotifications.has(n.id));
  
  // Apply filters
  const filteredNotifications = notifications.filter(n => {
    if (!showRead && readNotifications.has(n.id)) return false;
    if (filterType !== 'all') {
      const type = n.metadata || n.type;
      if (type !== filterType) return false;
    }
    return true;
  });

  // Statistics
  const stats = {
    total: notifications.length,
    unread: unreadNotifications.length,
    read: notifications.length - unreadNotifications.length,
    byType: Object.keys(notificationIcons).reduce((acc, type) => {
      acc[type] = notifications.filter(n => (n.metadata || n.type) === type).length;
      return acc;
    }, {})
  };

  return (
    <div className="px-6 py-8 space-y-6 min-h-screen bg-black">
      {/* Header */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="p-2 bg-red-600/20 rounded-lg">
            <BellRing className="w-6 h-6 text-red-400" />
          </div>
          <div>
            <h1 className="text-2xl font-bold text-red-50">Notifications Center</h1>
            <p className="text-sm text-red-300">View and manage all system notifications</p>
          </div>
        </div>
        
        <div className="flex items-center gap-3">
          <button
            onClick={handleRefresh}
            disabled={loading}
            className="flex items-center gap-2 px-4 py-2 bg-red-600/20 hover:bg-red-600/30 text-red-300 text-sm font-medium rounded-lg transition-colors border border-red-700/30 disabled:opacity-50"
          >
            <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />
            {loading ? 'Refreshing...' : 'Refresh'}
          </button>
          <button
            onClick={markAllAsRead}
            className="flex items-center gap-2 px-4 py-2 bg-red-600 hover:bg-red-700 text-white text-sm font-semibold rounded-lg transition-colors"
          >
            <CheckCheck className="w-4 h-4" />
            Mark All Read
          </button>
        </div>
      </div>

      {/* Statistics Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-black/40 border border-red-700/30 rounded-xl p-4">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-red-400">Total Notifications</p>
              <p className="text-2xl font-bold text-red-50">{stats.total}</p>
            </div>
            <Bell className="w-8 h-8 text-red-500/50" />
          </div>
          <div className="mt-2 text-xs text-red-300">
            Lifetime notifications
          </div>
        </div>
        
        <div className="bg-black/40 border border-red-700/30 rounded-xl p-4">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-red-400">Unread</p>
              <p className="text-2xl font-bold text-yellow-400">{stats.unread}</p>
            </div>
            <BellRing className="w-8 h-8 text-yellow-500/50" />
          </div>
          <div className="mt-2 text-xs text-red-300">
            {stats.unread === 0 ? 'All caught up!' : `${stats.unread} notifications pending`}
          </div>
        </div>
        
        <div className="bg-black/40 border border-red-700/30 rounded-xl p-4">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-red-400">Read</p>
              <p className="text-2xl font-bold text-green-400">{stats.read}</p>
            </div>
            <Eye className="w-8 h-8 text-green-500/50" />
          </div>
          <div className="mt-2 text-xs text-red-300">
            {stats.read} notifications viewed
          </div>
        </div>
        
        <div className="bg-black/40 border border-red-700/30 rounded-xl p-4">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-red-400">Most Active</p>
              <p className="text-lg font-bold text-red-50">
                {Object.entries(stats.byType).sort((a,b) => b[1] - a[1])[0]?.[0] || 'None'}
              </p>
            </div>
            <Activity className="w-8 h-8 text-purple-500/50" />
          </div>
          <div className="mt-2 text-xs text-red-300">
            Most frequent notification type
          </div>
        </div>
      </div>

      {/* Filters Bar */}
      <div className="space-y-4">
        <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-4 justify-between">
          <div className="flex items-center gap-2">
            <button
              onClick={() => setShowFilters(!showFilters)}
              className="flex items-center gap-2 px-4 py-2 bg-red-600/20 hover:bg-red-600/30 text-red-300 text-sm font-medium rounded-lg transition-colors border border-red-700/30"
            >
              <Filter className="w-4 h-4" />
              Filters
              {showFilters ? <ChevronDown className="w-4 h-4 rotate-180" /> : <ChevronDown className="w-4 h-4" />}
            </button>
            
            <div className="flex items-center gap-2 bg-black/40 border border-red-700/30 rounded-lg px-3 py-2">
              <span className={`w-2 h-2 rounded-full ${showRead ? 'bg-green-400' : 'bg-yellow-400'}`} />
              <button
                onClick={() => setShowRead(!showRead)}
                className="text-sm text-red-300 hover:text-red-200"
              >
                {showRead ? 'Showing All' : 'Showing Unread Only'}
              </button>
            </div>
          </div>

          <div className="flex items-center gap-2 text-sm text-red-300">
            <span className="font-semibold text-red-50">{filteredNotifications.length}</span> notifications displayed
          </div>
        </div>

        {/* Advanced Filters */}
        {showFilters && (
          <div className="bg-black/40 border border-red-700/30 rounded-xl p-4">
            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-2">
              <button
                onClick={() => setFilterType('all')}
                className={`px-3 py-2 text-xs rounded-lg transition-colors ${
                  filterType === 'all' 
                    ? 'bg-red-600 text-white' 
                    : 'bg-red-600/10 text-red-300 hover:bg-red-600/20 border border-red-700/30'
                }`}
              >
                All Types
              </button>
              {Object.keys(notificationIcons).map(type => (
                <button
                  key={type}
                  onClick={() => setFilterType(type)}
                  className={`px-3 py-2 text-xs rounded-lg transition-colors flex items-center gap-1 ${
                    filterType === type 
                      ? 'bg-red-600 text-white' 
                      : 'bg-red-600/10 text-red-300 hover:bg-red-600/20 border border-red-700/30'
                  }`}
                >
                  <span>{type.replace(/_/g, ' ')}</span>
                  <span className="ml-auto text-[10px] opacity-60">
                    {stats.byType[type] || 0}
                  </span>
                </button>
              ))}
            </div>
          </div>
        )}
      </div>

      {/* Notifications List */}
      <div className="space-y-3">
        {filteredNotifications.length === 0 ? (
          <div className="bg-black/40 border border-red-700/30 rounded-xl p-12 text-center">
            <div className="flex flex-col items-center justify-center gap-3">
              <Bell className="w-16 h-16 text-red-500/30" />
              <div>
                <p className="text-red-300 font-medium text-lg">No notifications found</p>
                <p className="text-red-400 text-sm mt-1">
                  {!showRead 
                    ? 'All notifications have been read!' 
                    : filterType !== 'all'
                    ? `No ${filterType.replace(/_/g, ' ')} notifications`
                    : 'New notifications will appear here'}
                </p>
              </div>
              {(filterType !== 'all' || !showRead) && (
                <button
                  onClick={() => {
                    setFilterType('all');
                    setShowRead(true);
                  }}
                  className="text-sm text-red-400 hover:text-red-300 underline mt-2"
                >
                  Clear all filters
                </button>
              )}
            </div>
          </div>
        ) : (
          filteredNotifications.map((notification) => {
            const config = getNotificationConfig(notification);
            const Icon = config.icon;
            const isRead = readNotifications.has(notification.id);

            return (
              <div
                key={notification.id}
                className={`bg-black/40 border ${config.borderColor} rounded-xl p-5 transition-all hover:border-red-700/50 ${
                  isRead ? 'opacity-60' : 'ring-1 ring-red-700/30'
                }`}
              >
                <div className="flex items-start justify-between gap-4">
                  <div className="flex items-start gap-4 flex-1 min-w-0">
                    {/* Icon */}
                    <div className={`p-2 ${config.bgColor} rounded-lg flex-shrink-0`}>
                      <Icon className={`w-5 h-5 ${config.color}`} />
                    </div>

                    {/* Content */}
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2 mb-1">
                        <span className={`text-xs font-medium px-2 py-0.5 rounded-full ${config.bgColor} ${config.color} border ${config.borderColor}`}>
                          {(notification.metadata || notification.type || 'info').replace(/_/g, ' ')}
                        </span>
                        {!isRead && (
                          <span className="text-xs bg-red-600/20 text-red-300 px-2 py-0.5 rounded-full border border-red-700/30">
                            New
                          </span>
                        )}
                      </div>
                      
                      <p className="text-red-50 text-sm md:text-base break-words">
                        {notification.message}
                      </p>
                      
                      <div className="flex items-center gap-3 mt-2">
                        <div className="flex items-center gap-1 text-xs text-red-400">
                          <Clock className="w-3 h-3" />
                          {formatTime(notification.id)}
                        </div>

                        {notification.link && (
                          <Link
                            href={notification.link}
                            className="inline-flex items-center gap-1 text-xs text-red-400 hover:text-red-300 transition-colors"
                          >
                            View Details →
                          </Link>
                        )}
                      </div>
                    </div>
                  </div>

                  {/* Actions */}
                  <div className="flex items-center gap-1 flex-shrink-0">
                    <button
                      onClick={() => toggleRead(notification.id)}
                      className="p-2 text-red-400 hover:text-red-300 hover:bg-red-600/10 rounded transition-colors"
                      title={isRead ? 'Mark as unread' : 'Mark as read'}
                    >
                      {isRead ? (
                        <EyeOff className="w-4 h-4" />
                      ) : (
                        <Eye className="w-4 h-4" />
                      )}
                    </button>

                    <button
                      onClick={() => removeNotification(notification.id)}
                      className="p-2 text-red-400 hover:text-red-300 hover:bg-red-600/10 rounded transition-colors"
                      title="Delete notification"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              </div>
            );
          })
        )}
      </div>

      {/* Bulk Actions */}
      {filteredNotifications.length > 0 && (
        <div className="flex items-center justify-between bg-black/40 border border-red-700/30 rounded-xl p-4">
          <div className="flex items-center gap-2 text-sm text-red-300">
            <Archive className="w-4 h-4" />
            <span>Bulk Actions</span>
          </div>
          
          <div className="flex items-center gap-2">
            <button
              onClick={() => {
                if (confirm('Archive all displayed notifications?')) {
                  filteredNotifications.forEach(n => setReadNotifications(prev => new Set([...prev, n.id])));
                }
              }}
              className="flex items-center gap-2 px-3 py-1.5 bg-red-600/10 hover:bg-red-600/20 text-red-300 text-sm rounded-lg border border-red-700/30 transition-colors"
            >
              <Archive className="w-3 h-3" />
              Archive All
            </button>
            
            <button
              onClick={() => {
                if (confirm('Permanently delete all displayed notifications?')) {
                  filteredNotifications.forEach(n => removeNotification(n.id));
                }
              }}
              className="flex items-center gap-2 px-3 py-1.5 bg-red-600/20 hover:bg-red-600/30 text-red-300 text-sm rounded-lg border border-red-700/30 transition-colors"
            >
              <Trash2 className="w-3 h-3" />
              Delete All
            </button>
          </div>
        </div>
      )}

      {/* Footer Tips */}
      <div className="bg-black/40 border border-blue-700/30 rounded-xl p-4">
        <div className="flex items-start gap-3">
          <Info className="w-5 h-5 text-blue-400 flex-shrink-0 mt-0.5" />
          <div>
            <p className="text-sm font-medium text-blue-300 mb-2">💡 Tips & Features:</p>
            <ul className="space-y-1 text-xs text-blue-400/80">
              <li>• Click notification type filters to narrow down specific categories</li>
              <li>• Mark notifications as read to track what you've seen</li>
              <li>• Use "Mark All Read" to quickly clear the unread badge</li>
              <li>• Notifications are real-time via WebSocket connection</li>
              <li>• Hover over notifications for quick action buttons</li>
            </ul>
          </div>
        </div>
      </div>
    </div>
  );
}