// src/app/admin/components/overlays/ConfirmationDialog.js
/**
 * CONFIRMATION DIALOG
 * Reusable confirmation modal
 * Triggered from pages via useAdmin().openModal()
 */

'use client';

import { useAdmin } from '../../context/AdminContext';
import { AlertCircle } from 'lucide-react';
import { useState } from 'react';

export default function ConfirmationDialog({ modalKey, title, message, confirmText, cancelText, onConfirm, type = 'warning', showExtra, extraLabel }) {
  const { closeModal } = useAdmin();
  const [extraChecked, setExtraChecked] = useState(false);

  const typeStyles = {
    warning: {
      icon: 'text-amber-500',
      button: 'bg-amber-600 hover:bg-amber-700',
    },
    danger: {
      icon: 'text-red-500',
      button: 'bg-red-600 hover:bg-red-700',
    },
    info: {
      icon: 'text-blue-500',
      button: 'bg-blue-600 hover:bg-blue-700',
    },
  };

  const style = typeStyles[type] || typeStyles.warning;

  const handleConfirm = () => {
    if (onConfirm) {
      if (showExtra) {
        onConfirm(extraChecked);
      } else {
        onConfirm();
      }
    }
    closeModal(modalKey);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      {/* Backdrop */}
      <div
        className="absolute inset-0 bg-black/70 backdrop-blur-sm"
        onClick={() => closeModal(modalKey)}
      />

      {/* Dialog */}
      <div className="relative bg-black/80 border border-red-700/30 rounded-2xl p-8 max-w-sm w-full backdrop-blur-xl shadow-2xl">
        {/* Icon */}
        <div className={`flex items-center justify-center w-12 h-12 rounded-full bg-black/50 border border-red-700/30 mx-auto mb-4 ${style.icon}`}>
          <AlertCircle className="w-6 h-6" />
        </div>

        {/* Content */}
        <h3 className="text-lg font-bold text-red-50 text-center mb-2">{title}</h3>
        <p className="text-sm text-red-200 text-center mb-6">{message}</p>

        {/* Extra Checkbox */}
        {showExtra && extraLabel && (
          <div className="flex items-center gap-3 mb-6 p-3 bg-red-600/10 border border-red-700/30 rounded-lg">
            <input
              type="checkbox"
              id="extra-checkbox"
              checked={extraChecked}
              onChange={(e) => setExtraChecked(e.target.checked)}
              className="w-4 h-4 cursor-pointer accent-red-500"
            />
            <label htmlFor="extra-checkbox" className="text-sm text-red-200 cursor-pointer flex-1">
              {extraLabel}
            </label>
          </div>
        )}

        {/* Buttons */}
        <div className="flex gap-3">
          <button
            onClick={() => closeModal(modalKey)}
            className="flex-1 px-4 py-2 bg-red-600/20 hover:bg-red-600/30 border border-red-700/50 rounded-lg text-red-300 font-medium transition-colors"
          >
            {cancelText || 'Cancel'}
          </button>
          <button
            onClick={handleConfirm}
            className={`flex-1 px-4 py-2 ${style.button} text-white font-medium rounded-lg transition-colors`}
          >
            {confirmText || 'Confirm'}
          </button>
        </div>
      </div>
    </div>
  );
}

