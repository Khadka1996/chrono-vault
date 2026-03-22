'use client';

import { useState, useRef, useEffect, useCallback, useMemo } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useAdmin } from '../context/AdminContext';
import { useAuth } from '@/app/context/AuthContext';
import {
  Home,
  Users,
  Shield,
  ShieldAlert,
  LogOut,
  FileText,
  Package,
  Tag,
  Layers,
  Gavel,
  ShoppingCart,
  Star,
  Settings,
  Globe,
  BarChart3,
  UserCog,
  FolderTree,
  Bell,
  TrendingUp,
  Eye,
  Menu,
  X,
  ChevronRight,
  ShieldCheck,
  Activity,
  Database,
  Server,
  Network,
  Clock,
  ChartBar,
  LineChart,
  DollarSign,
  CreditCard,
  Building,
  Key,
  Mail,
  Map,
  Flag,
  Settings2,
  Heart,
  Zap,
} from 'lucide-react';

/**
 * SUB-COMPONENT: MenuItem
 */
const MenuItem = ({
  item,
  sidebarCollapsed,
  isActive,
  onMouseEnter,
  onMouseLeave,
  onClick,
  liveAuctionCount,
}) => {
  return (
    <Link href={item.href} onClick={onClick}>
      <div
        className={`
          flex items-center w-full px-4 py-2.5 transition-all duration-200 cursor-pointer
          group relative min-h-[40px]
          ${isActive
            ? 'bg-red-600/20 text-red-100 font-semibold border-l-2 border-red-500'
            : 'text-red-200 hover:bg-red-600/10 hover:text-red-100'
          }
          ${sidebarCollapsed ? 'flex-col justify-center px-1 py-4' : 'px-6'}
        `}
        onMouseEnter={onMouseEnter}
        onMouseLeave={onMouseLeave}
      >
        <div className={`flex items-center w-full ${sidebarCollapsed ? 'flex-col justify-center' : 'space-x-5'}`}>
          <div className="flex-shrink-0 relative">
            {item.icon}
            {item.badge && (
              <span className="absolute -top-1 -right-1 w-2 h-2 bg-red-500 rounded-full animate-pulse" />
            )}
            {/* Green blinking dot for live auctions */}
            {item.key === 'auctions' && liveAuctionCount > 0 && (
              <span className="absolute -top-1 -right-1 w-2.5 h-2.5 bg-green-500 rounded-full animate-blink-bright border border-green-300" />
            )}
          </div>
          {!sidebarCollapsed && (
            <div className="flex items-center gap-2 flex-1">
              <span className={`truncate text-sm`}>
                {item.label}
              </span>
              {/* Green live indicator badge for auctions */}
              {item.key === 'auctions' && liveAuctionCount > 0 && (
                <span className="inline-flex items-center gap-1 px-2 py-0.5 bg-gradient-to-r from-green-600/40 to-green-500/40 text-green-300 rounded-full text-xs font-bold border border-green-500/60 animate-pulse-glow whitespace-nowrap">
                  <Zap size={12} className="animate-blink-bright" />
                  LIVE
                </span>
              )}
            </div>
          )}
        </div>
        
        {/* Count badge for specific items */}
        {!sidebarCollapsed && item.count && (
          <span className="ml-auto bg-red-600/20 text-red-300 text-[10px] px-1.5 py-0.5 rounded-full min-w-[20px] text-center border border-red-500/20">
            {item.count}
          </span>
        )}
      </div>
    </Link>
  );
};

/**
 * SUB-COMPONENT: QuickStats
 */
const QuickStats = ({ sidebarCollapsed }) => {
  if (sidebarCollapsed) return null;
  return (
    <div className="mt-4 px-4 animate-in fade-in zoom-in-95 duration-500">
      <div className="bg-red-950/20 border border-red-900/30 rounded-lg p-3">
        <div className="text-red-400 text-xs uppercase font-medium mb-3">Live Stats</div>
        <div className="space-y-2">
          <div className="flex justify-between items-center text-xs">
            <span className="text-red-300/70">Visits</span>
            <span className="text-red-100 font-medium">1.2k</span>
          </div>
          <div className="flex justify-between items-center text-xs">
            <span className="text-red-300/70">404 Routes</span>
            <span className="text-red-400 font-medium">23</span>
          </div>
          <div className="flex justify-between items-center text-xs">
            <span className="text-red-300/70">Active Users</span>
            <span className="text-green-400 font-medium">89</span>
          </div>
        </div>
      </div>
    </div>
  );
};

/**
 * MAIN COMPONENT: AdminSidebar
 */
const AdminSidebar = () => {
  const pathname = usePathname();
  const { sidebarCollapsed, setSidebarCollapsed } = useAdmin();
  const { user, logout } = useAuth();
  
  const [hoveredItem, setHoveredItem] = useState(null);
  const [tooltipPos, setTooltipPos] = useState({ top: 0, left: 0 });
  const [isMobile, setIsMobile] = useState(false);
  const [liveAuctionCount, setLiveAuctionCount] = useState(0);
  const sidebarRef = useRef(null);

  useEffect(() => {
    const checkMobile = () => setIsMobile(window.innerWidth < 1024);
    checkMobile();
    window.addEventListener('resize', checkMobile);
    return () => window.removeEventListener('resize', checkMobile);
  }, []);

  // Fetch live auction count
  useEffect(() => {
    const fetchLiveAuctions = async () => {
      try {
        // Use NEXT_PUBLIC_API_URL when provided at build time; fallback to relative path
        const base = (process && process.env && process.env.NEXT_PUBLIC_API_URL)
          ? String(process.env.NEXT_PUBLIC_API_URL).replace(/\/$/, '')
          : '';

        const tryUrls = [
          // Backend mounts auction routes under /api but some deployments use /api/auctions
          `${base}/api/auctions/live?limit=1`,
          `${base}/auctions/live?limit=1`,
          `/api/auctions/live?limit=1`,
          // fallback to router-mounted /api/live (server may expose /api/live)
          `${base}/api/live?limit=1`,
          `/api/live?limit=1`,
          // direct root fallback
          `${base}/live?limit=1`,
          `/live?limit=1`,
        ];

        let resp = null;
        let urlUsed = '';
        for (const u of tryUrls) {
          try {
            // include credentials to support same-site cookies if API requires session
            resp = await fetch(u, { headers: { 'Content-Type': 'application/json' }, credentials: 'include' });
            urlUsed = u;
            if (resp && resp.ok) break;
          } catch (e) {
            // continue to next candidate
            console.debug('AdminSidebar: fetch attempt failed for', u, e?.message || e);
            resp = null;
          }
        }

        if (!resp) {
          console.debug('AdminSidebar: no response from any live-auctions URL');
          return;
        }

        if (!resp.ok) {
          // Attempt to read body for diagnostics when available
          let bodyText = null;
          try {
            bodyText = await resp.text();
          } catch (e) {
            // ignore
          }
          console.debug('AdminSidebar: live-auctions responded non-ok', { url: urlUsed, status: resp.status, body: bodyText });
          return;
        }

        // success response in `resp`
        const parsed = await resp.json().catch(() => null);
        // Normalize possible shapes: direct array, { data: [...] }, or { pagination: { total } }
        let items = [];
        if (Array.isArray(parsed)) items = parsed;
        else if (parsed && Array.isArray(parsed.data)) items = parsed.data;
        else if (parsed && parsed.results && Array.isArray(parsed.results)) items = parsed.results;

        // Compute live count strictly from returned items where auction.status === 'live'
        const liveCount = items.filter(it => it && it.auction && String(it.auction.status).toLowerCase() === 'live').length;
        // If no items returned but pagination.total exists, use that as an optimistic count
        const fallbackTotal = parsed && parsed.pagination && typeof parsed.pagination.total === 'number' ? parsed.pagination.total : null;
        const finalCount = liveCount || (items.length === 0 && fallbackTotal ? fallbackTotal : liveCount);
        console.debug('AdminSidebar: live-auctions urlUsed=', urlUsed, 'items=', items.length, 'liveCount=', liveCount, 'fallbackTotal=', fallbackTotal);
        setLiveAuctionCount(finalCount);
      } catch (err) {
        console.error('Failed to fetch auction count (AdminSidebar):', err);
      }
    };

    fetchLiveAuctions();
    const interval = setInterval(fetchLiveAuctions, 30000); // Refresh every 30s
    return () => clearInterval(interval);
  }, []);

  // ALL MENU CATEGORIES INCLUDED
  const menuCategories = useMemo(() => [
    {
      id: 'dashboard',
      name: 'Overview',
      items: [
        { key: 'dashboard', icon: <Home size={22} className="text-red-300" />, label: 'Dashboard', href: '/admin/dashboard' },
        { key: 'notifications', icon: <Bell size={22} className="text-red-300" />, label: 'Notifications', href: '/admin/notifications', badge: true },
      ],
    },
    {
      id: 'user-management',
      name: 'User Management',
      items: [
        { key: 'users', icon: <Users size={22} className="text-red-300" />, label: 'All Users', href: '/admin/users' },
        { key: 'admins', icon: <Shield size={22} className="text-red-300" />, label: 'Admins', href: '/admin/admins' },
        { key: 'moderators', icon: <UserCog size={22} className="text-red-300" />, label: 'Moderators', href: '/admin/moderators' },
        { key: 'user-roles', icon: <ShieldAlert size={22} className="text-red-300" />, label: 'Roles & Permissions', href: '/admin/roles' },
      ],
    },
    {
      id: 'content',
      name: 'Content',
      items: [
        { key: 'products', icon: <Package size={22} className="text-red-300" />, label: 'Products', href: '/admin/products' },
        { key: 'categories', icon: <Layers size={22} className="text-red-300" />, label: 'Categories', href: '/admin/categories' },
        { key: 'tags', icon: <Tag size={22} className="text-red-300" />, label: 'Tags', href: '/admin/tags' },
        { key: 'auctions', icon: <Gavel size={22} className="text-red-300" />, label: 'Auctions', href: '/admin/auctions' },
      ],
    },
    {
      id: 'transactions',
      name: 'Transactions',
      items: [
        { key: 'orders', icon: <ShoppingCart size={22} className="text-red-300" />, label: 'Orders', href: '/admin/orders' },
        { key: 'reviews', icon: <Star size={22} className="text-red-300" />, label: 'Reviews', href: '/admin/reviews' },
        { key: 'transactions', icon: <TrendingUp size={22} className="text-red-300" />, label: 'Transactions', href: '/admin/transactions' },
      ],
    },
    {
      id: 'security',
      name: 'Security & Systems',
      items: [
        { key: 'security', icon: <ShieldCheck size={22} className="text-red-300" />, label: 'Security', href: '/admin/security' },
        { key: 'audit-logs', icon: <FileText size={22} className="text-red-300" />, label: 'Audit Logs', href: '/admin/audit-logs' },
        { key: 'route-monitoring', icon: <Eye size={22} className="text-red-300" />, label: 'Route Monitoring', href: '/admin/monitoring/routes' },
        { key: 'activity-logs', icon: <FolderTree size={22} className="text-red-300" />, label: 'Activity Logs', href: '/admin/monitoring/activity' },
        { key: 'system-health', icon: <Heart size={22} className="text-red-300" />, label: 'System Health', href: '/admin/health' },
        { key: 'backup', icon: <Database size={22} className="text-red-300" />, label: 'Backup & Restore', href: '/admin/backup' },
      ],
    },
    {
      id: 'global',
      name: 'Global Reach',
      items: [
        { key: 'global-reach', icon: <Globe size={22} className="text-red-300" />, label: 'Global Reach', href: '/admin/global/reach', count: 42 },
      ],
    },
    {
      id: 'performance',
      name: 'Performance',
      items: [
        { key: 'performance-dashboard', icon: <LineChart size={22} className="text-red-300" />, label: 'Performance Dashboard', href: '/admin/performance' },
        { key: 'server-metrics', icon: <Server size={22} className="text-red-300" />, label: 'Server Metrics', href: '/admin/performance/server' },
        { key: 'network-latency', icon: <Network size={22} className="text-red-300" />, label: 'Network Latency', href: '/admin/performance/network' },
        { key: 'uptime-monitoring', icon: <Clock size={22} className="text-red-300" />, label: 'Uptime Monitoring', href: '/admin/performance/uptime' },
      ],
    },
    {
      id: 'financial',
      name: 'Financial',
      items: [
        { key: 'revenue', icon: <DollarSign size={22} className="text-red-300" />, label: 'Revenue', href: '/admin/financial/revenue' },
        { key: 'payments', icon: <CreditCard size={22} className="text-red-300" />, label: 'Payment Processing', href: '/admin/financial/payments' },
        { key: 'invoices', icon: <FileText size={22} className="text-red-300" />, label: 'Invoices', href: '/admin/financial/invoices' },
        { key: 'tax', icon: <Building size={22} className="text-red-300" />, label: 'Tax Management', href: '/admin/financial/tax' },
      ],
    },
    {
      id: 'settings',
      name: 'Settings',
      items: [
        { key: 'general-settings', icon: <Settings size={22} className="text-red-300" />, label: 'General Settings', href: '/admin/settings' },
        { key: 'api-settings', icon: <Key size={22} className="text-red-300" />, label: 'API Settings', href: '/admin/settings/api' },
        { key: 'email-settings', icon: <Mail size={22} className="text-red-300" />, label: 'Email Settings', href: '/admin/settings/email' },
        { key: 'notification-settings', icon: <Bell size={22} className="text-red-300" />, label: 'Notification Settings', href: '/admin/settings/notifications' },
      ],
    },
    {
      id: 'advanced',
      name: 'Advanced',
      items: [
        { key: 'database-management', icon: <Database size={22} className="text-red-300" />, label: 'Database Management', href: '/admin/advanced/database' },
        { key: 'api-management', icon: <Network size={22} className="text-red-300" />, label: 'API Management', href: '/admin/advanced/api' },
        { key: 'cron-jobs', icon: <Clock size={22} className="text-red-300" />, label: 'Cron Jobs', href: '/admin/advanced/cron' },
        { key: 'maintenance', icon: <Settings2 size={22} className="text-red-300" />, label: 'Maintenance Mode', href: '/admin/advanced/maintenance' },
      ],
    },
  ], []);

  const isRouteActive = useCallback(
    (href) => pathname === href || pathname.startsWith(href + '/'),
    [pathname]
  );

  const handleMouseEnter = (item, event) => {
    if (sidebarCollapsed) {
      const rect = event.currentTarget.getBoundingClientRect();
      setTooltipPos({ top: rect.top + rect.height / 2, left: rect.right + 12 });
      setHoveredItem(item);
    }
  };

  const getUserInitials = (name) => (name ? name.split(' ').map((n) => n[0]).join('').toUpperCase() : 'A');

  return (
    <>
      {isMobile && !sidebarCollapsed && (
        <div
          className="fixed inset-0 bg-black/70 z-[45] animate-in fade-in duration-500"
          onClick={() => setSidebarCollapsed(true)}
        />
      )}

      <aside
        ref={sidebarRef}
        className={`
          fixed top-0 left-0 bottom-0 z-50 flex flex-col bg-black border-r border-red-900/30
          transition-all duration-200 ease-in-out
          ${sidebarCollapsed ? 'w-20' : 'w-64'}
        `}
      >
        {/* HEADER: Menu Toggle + Logo */}
        <div className="h-14 flex items-center px-4 shrink-0 border-b border-red-900/10">
          <button
            onClick={() => setSidebarCollapsed(!sidebarCollapsed)}
            className="p-2 hover:bg-red-600/10 rounded-full transition-colors text-red-300"
          >
            {sidebarCollapsed ? <Menu size={24} /> : <ChevronRight size={24} />}
          </button>
          
          {!sidebarCollapsed && (
            <div className="ml-4 flex items-center gap-1 font-bold text-xl tracking-tighter">
              <Shield className="text-red-600" size={24} />
              <span className="text-red-100">CHRONO<span className="text-red-600">VAULT</span></span>
            </div>
          )}
        </div>

        {/* ADMIN DETAILS */}
        <div className={`px-2 py-4 border-b border-red-900/10 ${sidebarCollapsed ? 'flex justify-center' : ''}`}>
          <div className={`flex items-center gap-3 ${sidebarCollapsed ? 'flex-col' : 'px-2'}`}>
            <div className="relative">
              <div className="w-8 h-8 rounded-full bg-gradient-to-tr from-red-600 to-red-800 flex items-center justify-center text-xs font-bold shrink-0 text-white">
                {user ? getUserInitials(user.username || user.fullName || 'Admin') : 'A'}
              </div>
              <div className="absolute -bottom-0.5 -right-0.5 w-2.5 h-2.5 bg-green-500 rounded-full border border-black" />
            </div>
            {!sidebarCollapsed && (
              <div className="overflow-hidden">
                <p className="text-sm font-medium truncate text-red-100">{user?.username || user?.fullName || 'Admin'}</p>
                <p className="text-[10px] text-red-500 uppercase tracking-wider font-bold">Super Admin</p>
              </div>
            )}
          </div>
        </div>

        {/* NAVIGATION - Takes all available space */}
        <nav className="flex-1 overflow-y-auto sidebar-scroll py-2">
          {menuCategories.map((cat) => (
            <div key={cat.id} className="mb-2">
              {!sidebarCollapsed && (
                <p className="px-6 py-2 text-xs font-bold text-red-500/70 uppercase tracking-wider">
                  {cat.name}
                </p>
              )}
              <div className="space-y-0.5">
                {cat.items.map((item) => (
                  <MenuItem
                    key={item.key}
                    item={item}
                    sidebarCollapsed={sidebarCollapsed}
                    isActive={isRouteActive(item.href)}
                    onMouseEnter={(e) => handleMouseEnter(item, e)}
                    onMouseLeave={() => setHoveredItem(null)}
                    onClick={() => isMobile && setSidebarCollapsed(true)}
                    liveAuctionCount={liveAuctionCount}
                  />
                ))}
              </div>
            </div>
          ))}
          
          <QuickStats sidebarCollapsed={sidebarCollapsed} />
        </nav>

        {/* LOGOUT - Fixed at bottom */}
        <div className="shrink-0 p-2 border-t border-red-900/10 bg-black/40">
          <button
            onClick={() => logout()}
            className={`
              w-full flex items-center p-3 rounded-lg hover:bg-red-600/10 transition-colors
              ${sidebarCollapsed ? 'justify-center' : 'px-4'}
            `}
            onMouseEnter={(e) => handleMouseEnter({ label: 'Logout' }, e)}
            onMouseLeave={() => setHoveredItem(null)}
          >
            <LogOut size={22} className="text-red-400" />
            {!sidebarCollapsed && <span className="ml-5 text-sm text-red-200">Logout</span>}
          </button>
        </div>
      </aside>

      {/* TOOLTIP for collapsed mode */}
      {sidebarCollapsed && hoveredItem && (
        <div
          className="fixed z-[101] bg-red-600 text-white px-3 py-2 rounded-lg text-xs font-black shadow-[0_0_20px_rgba(220,38,38,0.4)] pointer-events-none whitespace-nowrap animate-in fade-in zoom-in-95 duration-200"
          style={{ top: tooltipPos.top, left: tooltipPos.left, transform: 'translateY(-50%)' }}
        >
          <div className="absolute left-[-4px] top-1/2 -translate-y-1/2 w-2 h-2 bg-red-600 rotate-45" />
          {hoveredItem.label.toUpperCase()}
        </div>
      )}

      <style jsx global>{`
        .sidebar-scroll::-webkit-scrollbar { width: 4px; }
        .sidebar-scroll::-webkit-scrollbar-track { background: transparent; }
        .sidebar-scroll::-webkit-scrollbar-thumb { 
          background: rgba(220, 38, 38, 0.15); 
          border-radius: 10px;
        }
        .sidebar-scroll::-webkit-scrollbar-thumb:hover { background: rgba(220, 38, 38, 0.4); }
        .sidebar-scroll { scrollbar-width: thin; scrollbar-color: rgba(220, 38, 38, 0.15) transparent; }
      `}</style>
    </>
  );
};

export default AdminSidebar;