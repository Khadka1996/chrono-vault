'use client';

import React from 'react';
import Link from 'next/link';

/**
 * Renders a single review item on the product detail page.
 * Props:
 *  - review: review object from backend (must include _id, userId, rating, title, comment, verifiedPurchase, createdAt)
 *  - currentUser: logged in user object (or null)
 *  - onEdit: callback invoked when user wants to edit (receives no args)
 *  - onDelete: callback invoked when user wants to delete (receives no args)
 */
export default function ReviewProduct({ review: r, currentUser, onEdit, onDelete }) {
  const ownerId = r.userId?._id || r.userId;
  const userIdStr = currentUser?._id && String(currentUser._id);
  const ownerIdStr = ownerId && String(ownerId);
  const canModify =
    (ownerIdStr && userIdStr === ownerIdStr) ||
    currentUser?.role === 'admin';

  // Reviewer name fallbacks
  const reviewerName =
    r.userId?.firstName ||
    r.userId?.name ||
    r.author?.name ||
    r.authorName ||
    r.username ||
    'Anonymous';

  const initial = (r.userId?.firstName?.[0] || r.author?.name?.[0] || reviewerName?.[0] || 'U').toUpperCase();

  return (
    <div className="p-4 bg-amber-900/20 rounded-lg border border-amber-700/30">
      <div className="flex items-center justify-between mb-2">
        <div className="flex items-center gap-3 flex-1">
          <div className="w-8 h-8 rounded-full bg-amber-800/40 flex items-center justify-center text-amber-200 text-xs font-bold">
            {initial}
          </div>
          <div>
            <div className="font-medium text-amber-100 flex items-center gap-2">
              {reviewerName}
              {r.verifiedPurchase && (
                <span className="text-xs bg-green-600/30 text-green-400 px-2 py-0.5 rounded">
                  ✓ Verified
                </span>
              )}
            </div>
            <div className="text-sm text-amber-400">
              {r.createdAt ? new Date(r.createdAt).toLocaleDateString() : 'Recently'}
            </div>
          </div>
        </div>
        <div className="flex items-center gap-3">
          <div className="text-amber-300 font-medium text-base">{r.rating}★</div>
          {canModify && (
            <div className="flex gap-2">
              <button
                onClick={onEdit}
                className="text-amber-400 hover:text-amber-300 text-xs font-medium px-2 py-1 bg-amber-700/20 rounded"
              >
                Edit
              </button>
              <button
                onClick={onDelete}
                className="text-red-400 hover:text-red-300 text-xs font-medium px-2 py-1 bg-red-700/20 rounded"
              >
                Delete
              </button>
            </div>
          )}
        </div>
      </div>
      {r.title && <p className="font-semibold mb-1 text-amber-100">{r.title}</p>}
    </div>
  );
}
