'use client';

import React from 'react';
import Link from 'next/link';
import { MessageCircle, Package } from 'lucide-react';
// using standard <img> to avoid hostname configuration issues with next/image
import { formatCurrency } from '@/lib/currency';
import { convertImageKey, getProductImages } from '@/lib/imageHelper';

export default function SimilarProduct({ item, addToCart }) {
  // Get images using the same helper as main product page
  const images = getProductImages(item);
  const itemImage = images?.[0] || null;

  return (
    <div className="group bg-gradient-to-br from-amber-900/40 to-amber-800/20 backdrop-blur-sm rounded-xl border border-amber-700/50 p-4 hover:border-amber-600/50 hover:shadow-xl transition-all duration-300">
      <Link href={`/products/${item._id}`} className="block">
        <div className="aspect-square rounded-lg mb-3 overflow-hidden bg-gradient-to-br from-amber-800 to-amber-700">
          {itemImage ? (
            <img
              src={itemImage}
              alt={item.title || 'Similar product'}
              className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
              onError={(e) => {
                // Fallback if image fails to load
                e.target.style.display = 'none';
              }}
            />
          ) : (
            <div className="w-full h-full flex items-center justify-center bg-amber-900/30">
              <Package className="w-8 h-8 text-amber-600/60" />
            </div>
          )}
        </div>
      </Link>

      <h4 className="font-medium text-amber-100 mb-3 truncate group-hover:text-amber-50 text-sm">
        {item.title}
      </h4>

      <a
        href={`https://wa.me/919823153502?text=Hi, I would like to inquire about: ${encodeURIComponent(item.title)} (Product ID: ${item._id || item.id})`}
        target="_blank"
        rel="noopener noreferrer"
        className="w-full px-2 py-2 bg-gradient-to-r from-green-600 to-green-500 hover:from-green-700 hover:to-green-600 text-white rounded font-medium transition-all text-xs flex items-center justify-center gap-1"
      >
        <MessageCircle size={14} />
        <span>Inquiry</span>
      </a>
    </div>
  );
}