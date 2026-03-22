// src/app/admin/components/overlays/EditModeratorModal.js
/**
 * EDIT MODERATOR MODAL
 * Edit moderator details: username, email, phone, address
 * Called globally from OverlayManager
 */

'use client';

import { useState, useEffect, useRef } from 'react';
import { useAdmin } from '../../context/AdminContext';
import { X } from 'lucide-react';

export default function EditModeratorModal({ modalKey, user, onSave }) {
  const { closeModal, addNotification } = useAdmin();
  const [isLoading, setIsLoading] = useState(false);
  const [formData, setFormData] = useState({
    username: '',
    email: '',
    phone: '',
    address: '',
    firstName: '',
    lastName: '',
  });
  const formRef = useRef(null);
  const firstInputRef = useRef(null);

  useEffect(() => {
    if (user) {
      setFormData({
        username: user.username || '',
        email: user.email || '',
        phone: user.phone || '',
        address: user.address || '',
        firstName: user.firstName || '',
        lastName: user.lastName || '',
      });
      
      // Auto-focus first input when modal opens
      setTimeout(() => {
        firstInputRef.current?.focus();
      }, 0);
    }
  }, [user]);

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const handleKeyDown = (e) => {
    // Submit on Ctrl+S or Cmd+S
    if ((e.ctrlKey || e.metaKey) && e.key === 's') {
      e.preventDefault();
      handleSave();
    }
    // Close on Escape
    if (e.key === 'Escape') {
      e.preventDefault();
      closeModal(modalKey);
    }
  };

  const handleSave = async () => {
    setIsLoading(true);
    try {
      // Validation
      if (!formData.username || !formData.email) {
        addNotification({
          type: 'error',
          message: 'Username and Email are required',
        });
        setIsLoading(false);
        return;
      }

      // Email validation
      const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
      if (!emailRegex.test(formData.email)) {
        addNotification({
          type: 'error',
          message: 'Please enter a valid email address',
        });
        setIsLoading(false);
        return;
      }

      // Call onSave callback
      if (onSave) {
        await onSave(formData);
      }

      closeModal(modalKey);
    } catch (error) {
      addNotification({
        type: 'error',
        message: error.message || 'Failed to update moderator',
      });
    } finally {
      setIsLoading(false);
    }
  };

  const handleFormSubmit = (e) => {
    e.preventDefault();
    handleSave();
  };

  if (!user) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      {/* Backdrop */}
      <div
        className="absolute inset-0 bg-black/70 backdrop-blur-sm"
        onClick={() => closeModal(modalKey)}
      />

      {/* Modal */}
      <div className="relative bg-black/80 border border-blue-700/30 rounded-2xl overflow-hidden w-full max-w-2xl backdrop-blur-xl shadow-2xl">
        {/* Header */}
        <div className="flex items-center justify-between p-6 border-b border-blue-700/30 bg-blue-600/10">
          <h2 className="text-xl font-bold text-blue-50">Edit Moderator: {user.username}</h2>
          <button
            onClick={() => closeModal(modalKey)}
            className="p-2 hover:bg-blue-600/20 rounded-lg transition-colors text-blue-300"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Form */}
        <form
          ref={formRef}
          onSubmit={handleFormSubmit}
          onKeyDown={handleKeyDown}
          className="contents"
        >
          {/* Content */}
          <div className="p-6 space-y-4 max-h-[70vh] overflow-y-auto">
          {/* Name Fields */}
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-semibold text-blue-200 mb-2">
                First Name
              </label>
              <input
                ref={firstInputRef}
                type="text"
                name="firstName"
                value={formData.firstName}
                onChange={handleInputChange}
                placeholder="Enter first name"
                className="w-full px-4 py-2 bg-black/40 border border-blue-700/30 rounded-lg text-blue-50 placeholder-blue-900/50 focus:outline-none focus:border-blue-600"
              />
            </div>
            <div>
              <label className="block text-sm font-semibold text-blue-200 mb-2">
                Last Name
              </label>
              <input
                type="text"
                name="lastName"
                value={formData.lastName}
                onChange={handleInputChange}
                placeholder="Enter last name"
                className="w-full px-4 py-2 bg-black/40 border border-blue-700/30 rounded-lg text-blue-50 placeholder-blue-900/50 focus:outline-none focus:border-blue-600"
              />
            </div>
          </div>

          {/* Username */}
          <div>
            <label className="block text-sm font-semibold text-blue-200 mb-2">
              Username *
            </label>
            <input
              type="text"
              name="username"
              value={formData.username}
              onChange={handleInputChange}
              placeholder="Enter username"
              className="w-full px-4 py-2 bg-black/40 border border-blue-700/30 rounded-lg text-blue-50 placeholder-blue-900/50 focus:outline-none focus:border-blue-600"
            />
          </div>

          {/* Email */}
          <div>
            <label className="block text-sm font-semibold text-blue-200 mb-2">
              Email *
            </label>
            <input
              type="email"
              name="email"
              value={formData.email}
              onChange={handleInputChange}
              placeholder="Enter email address"
              className="w-full px-4 py-2 bg-black/40 border border-blue-700/30 rounded-lg text-blue-50 placeholder-blue-900/50 focus:outline-none focus:border-blue-600"
            />
          </div>

          {/* Phone */}
          <div>
            <label className="block text-sm font-semibold text-blue-200 mb-2">
              Phone
            </label>
            <input
              type="tel"
              name="phone"
              value={formData.phone}
              onChange={handleInputChange}
              placeholder="Enter phone number"
              className="w-full px-4 py-2 bg-black/40 border border-blue-700/30 rounded-lg text-blue-50 placeholder-blue-900/50 focus:outline-none focus:border-blue-600"
            />
          </div>

          {/* Address */}
          <div>
            <label className="block text-sm font-semibold text-blue-200 mb-2">
              Address
            </label>
            <textarea
              name="address"
              value={formData.address}
              onChange={handleInputChange}
              placeholder="Enter address"
              rows={3}
              className="w-full px-4 py-2 bg-black/40 border border-blue-700/30 rounded-lg text-blue-50 placeholder-blue-900/50 focus:outline-none focus:border-blue-600 resize-none"
            />
          </div>
          </div>

          {/* Footer - Actions */}
          <div className="flex gap-3 p-6 border-t border-blue-700/30 bg-black/40">
            <button
              type="button"
              onClick={() => closeModal(modalKey)}
              className="flex-1 px-4 py-2 bg-blue-600/20 hover:bg-blue-600/30 border border-blue-700/50 rounded-lg text-blue-300 font-medium transition-colors disabled:opacity-50"
              disabled={isLoading}
            >
              Cancel
            </button>
            <button
              type="submit"
              className="flex-1 px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white font-medium rounded-lg transition-colors disabled:opacity-50"
              disabled={isLoading}
            >
              {isLoading ? 'Saving...' : 'Save Changes'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
