'use client';

import { Heart } from 'lucide-react';
import { useState, useEffect } from 'react';
import Link from 'next/link';
import { wishlistAPI } from '@/lib/api';

export default function WishlistButton() {
  const [wishlistCount, setWishlistCount] = useState(0);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchWishlistCount = async () => {
      try {
        setLoading(true);
        const res = await wishlistAPI.get();
        const items = res?.items || res?.data?.items || [];
        setWishlistCount(Array.isArray(items) ? items.length : 0);
      } catch (err) {
        // Silently fail - wishlist might not be accessible
        setWishlistCount(0);
      } finally {
        setLoading(false);
      }
    };

    // Fetch on mount
    fetchWishlistCount();

    // Optionally refresh every 10 seconds
    const interval = setInterval(fetchWishlistCount, 10000);
    return () => clearInterval(interval);
  }, []);

  return (
    <Link
      href="/wishlist"
      className="relative p-2.5 rounded-lg hover:bg-amber-800/50 transition-colors min-w-[44px] min-h-[44px] flex items-center justify-center group"
      aria-label={`Wishlist with ${wishlistCount} items`}
      title="View Wishlist"
    >
      <Heart size={22} className="text-amber-200 group-hover:text-amber-100 transition-colors" />
      
      {wishlistCount > 0 && (
        <span className="absolute -top-1 -right-1 w-5 h-5 bg-gradient-to-r from-rose-500 to-rose-400 text-white text-[10px] font-bold rounded-full flex items-center justify-center shadow-lg border border-amber-800">
          {wishlistCount > 9 ? '9+' : wishlistCount}
        </span>
      )}
    </Link>
  );
}
