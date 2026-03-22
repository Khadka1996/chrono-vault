'use client';

import Link from 'next/link';
import { formatCurrency } from '@/lib/currency';
import { ShoppingCart } from 'lucide-react';
import { getProductImages, convertImageKey } from '@/lib/imageHelper';

export const ProductCard = ({ product, onAddToCart }) => {
  const id = product._id || product.id;
  const title = product.title || product.name || 'Unknown Product';
  const price = product.price || 0;
  // Resolve image URL robustly. Prefer product images array / primary image.
  let image = null;
  try {
    const imgs = getProductImages(product);
    if (imgs && imgs.length > 0) image = imgs[0];
  } catch (e) {
    // fallback to legacy fields
    if (product.image) image = convertImageKey(product.image) || null;
    else if (product.thumbnail) image = convertImageKey(product.thumbnail) || null;
  }
  const description = product.description || '';

  return (
    <div className="group bg-amber-900/10 border border-amber-700/50 rounded-lg overflow-hidden hover:border-amber-600 transition-all hover:shadow-lg hover:shadow-amber-900/30">
      {/* Image */}
      {image ? (
        <div className="bg-amber-900/20 h-48 flex items-center justify-center overflow-hidden">
          <img
            src={image}
            alt={title}
            className="w-full h-full object-cover group-hover:scale-105 transition-transform"
          />
        </div>
      ) : (
        <div className="bg-amber-900/20 h-48 flex items-center justify-center text-gray-500">
          No Image
        </div>
      )}

      {/* Content */}
      <div className="p-4">
        <h3 className="text-amber-100 font-semibold mb-2 line-clamp-2 text-sm md:text-base">
          {title}
        </h3>
        <p className="text-gray-400 text-xs md:text-sm mb-3 line-clamp-2">
          {description}
        </p>

        {/* Footer */}
        <div className="flex justify-between items-center">
          <span className="text-amber-400 font-bold text-lg">
            {formatCurrency(price)}
          </span>
          <div className="flex gap-2">
            {onAddToCart && (
              <button
                onClick={(e) => {
                  e.preventDefault();
                  onAddToCart(id, title, price);
                }}
                className="p-2 bg-amber-600 hover:bg-amber-700 text-white rounded transition-colors"
                title="Add to cart"
              >
                <ShoppingCart size={16} />
              </button>
            )}
            <Link
              href={`/products/${id}`}
              className="px-2 py-1 bg-amber-600/30 hover:bg-amber-600/50 text-amber-300 text-xs rounded transition-colors"
            >
              View
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ProductCard;
