'use client';

import { formatCurrency } from '@/lib/currency';
import { AlertCircle } from 'lucide-react';

export const CartSummary = ({ cart, showMismatchWarning = true, currency }) => {
  if (!cart) return <div className="text-gray-400">Loading cart...</div>;

  // determine currency: explicit prop, otherwise from cart object, otherwise default
  const curr = currency || cart.currency || (cart.items && cart.items[0]?.currency) || 'NPR';

  // If subtotal/total are not provided, calculate from items
  let subtotal = cart.subtotal || 0;
  let shipping = cart.shipping || cart.shippingCost || 0;
  let tax = cart.tax || cart.taxAmount || 0;
  let discount = cart.discount || cart.discountAmount || 0;
  let total = cart.total || 0;

  // If we don't have these fields and we have items, calculate them
  if (subtotal === 0 && cart.items && cart.items.length > 0) {
    subtotal = cart.items.reduce((sum, item) => {
      return sum + ((item.price || 0) * (item.quantity || 1));
    }, 0);
    
    // Sum up shipping and tax from items if they have these properties
    shipping = cart.items.reduce((sum, item) => {
      return sum + (item.shippingCost || 0);
    }, 0);
    
    tax = cart.items.reduce((sum, item) => {
      return sum + ((item.price * item.quantity * (item.taxRate || 0)) / 100);
    }, 0);
    
    discount = cart.items.reduce((sum, item) => {
      return sum + ((item.price * item.quantity * (item.discountPercentage || 0)) / 100);
    }, 0);
    
    total = subtotal + shipping + tax - discount;
  }

  // Check for calculation mismatch
  const expectedTotal = Math.round((subtotal + shipping + tax - discount) * 100) / 100;
  const mismatch = Math.abs(total - expectedTotal) > 0.01;

  return (
    <div className="bg-amber-900/10 border border-amber-700/50 rounded-lg p-4 space-y-3">
      <h3 className="font-semibold text-amber-300 mb-3">Order Summary</h3>

      {/* Breakdown */}
      <div className="space-y-2 text-sm">
        <div className="flex justify-between text-amber-200">
          <span>Subtotal:</span>
          <span>{formatCurrency(subtotal, curr)}</span>
        </div>

        {shipping > 0 && (
          <div className="flex justify-between text-amber-200">
            <span>Shipping:</span>
            <span className="text-green-400">{formatCurrency(shipping, curr)}</span>
          </div>
        )}

        {tax > 0 && (
          <div className="flex justify-between text-amber-200">
            <span>Tax ({(tax / (subtotal + shipping) * 100).toFixed(1)}%):</span>
            <span className="text-orange-400">{formatCurrency(tax, curr)}</span>
          </div>
        )}

        {discount > 0 && (
          <div className="flex justify-between text-amber-200">
            <span>Discount ({Math.round((discount / subtotal) * 100)}% off):</span>
            <span className="text-emerald-400 font-semibold">-{formatCurrency(discount, curr)}</span>
          </div>
        )}
      </div>

      {/* Divider */}
      <div className="border-t border-amber-700/30 pt-3"></div>

      {/* Total */}
      <div className="flex justify-between items-center font-bold text-lg">
        <span className="text-amber-300">Total:</span>
        <span className={mismatch ? 'text-amber-400' : 'text-amber-400'}>
          {formatCurrency(total, curr)}
        </span>
      </div>

      {/* Mismatch Warning */}
      {showMismatchWarning && mismatch && (
        <div className="mt-3 p-3 bg-amber-900/20 border border-amber-700/50 rounded-lg flex gap-2">
          <AlertCircle size={16} className="text-amber-400 flex-shrink-0 mt-0.5" />
          <div className="text-xs text-amber-300">
            <p>Calculation mismatch detected.</p>
            <p className="text-amber-400">Expected: {formatCurrency(expectedTotal, curr)}</p>
          </div>
        </div>
      )}
    </div>
  );
};

export default CartSummary;
