'use client';

import { Package } from 'lucide-react';
import { useState, useEffect } from 'react';
import Link from 'next/link';
import { orderAPI } from '@/lib/api';

export default function OrdersButton() {
  const [pendingCount, setPendingCount] = useState(0);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchOrdersCount = async () => {
      try {
        setLoading(true);
        const res = await orderAPI.list();
        const orders = res?.orders || res?.data?.orders || res?.data || [];
        
        // Count orders that are NOT delivered, cancelled, or refunded
        const activeOrders = Array.isArray(orders) 
          ? orders.filter(order => 
              order.status !== 'delivered' && 
              order.status !== 'cancelled' && 
              order.status !== 'refunded'
            ).length 
          : 0;
        
        setPendingCount(activeOrders);
      } catch (err) {
        // Silently fail - orders might not be accessible
        setPendingCount(0);
      } finally {
        setLoading(false);
      }
    };

    // Fetch on mount
    fetchOrdersCount();

    // Refresh every 10 seconds to stay up-to-date
    const interval = setInterval(fetchOrdersCount, 10000);
    return () => clearInterval(interval);
  }, []);

  return (
    <Link
      href="/orders"
      className="relative p-2.5 rounded-lg hover:bg-amber-800/50 transition-colors min-w-[44px] min-h-[44px] flex items-center justify-center group"
      aria-label={`My Orders with ${pendingCount} pending`}
      title="View My Orders"
    >
      <Package size={22} className="text-amber-200 group-hover:text-amber-100 transition-colors" />
      
      {pendingCount > 0 && (
        <span className="absolute -top-1 -right-1 w-5 h-5 bg-gradient-to-r from-orange-500 to-amber-400 text-white text-[10px] font-bold rounded-full flex items-center justify-center shadow-lg border border-amber-800">
          {pendingCount > 9 ? '9+' : pendingCount}
        </span>
      )}
    </Link>
  );
}
