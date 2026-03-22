// src/app/admin/components/overlays/ProductEditModal.js
/**
 * PRODUCT EDIT MODAL
 * Create/edit product with form
 * Called globally from OverlayManager
 */

'use client';

import { useState, useEffect } from 'react';
import { useAdmin } from '../../context/AdminContext';
import { X, Upload } from 'lucide-react';

export default function ProductEditModal({ modalKey, product, onSave }) {
  const { closeModal, addNotification } = useAdmin();
  const [isLoading, setIsLoading] = useState(false);
  const [formData, setFormData] = useState({
    name: '',
    description: '',
    price: '',
    category: '',
    stock: '',
    condition: 'new',
  });

  useEffect(() => {
    if (product) {
      setFormData({
        name: product.name || '',
        description: product.description || '',
        price: product.price || '',
        category: product.category || '',
        stock: product.stock || '',
        condition: product.condition || 'new',
      });
    }
  }, [product]);

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const handleSave = async () => {
    setIsLoading(true);
    try {
      // Validation
      if (!formData.name || !formData.price || !formData.category) {
        addNotification({
          type: 'error',
          message: 'Please fill in all required fields',
        });
        setIsLoading(false);
        return;
      }

      // Call onSave callback
      if (onSave) {
        await onSave(formData);
      }

      closeModal(modalKey);
      addNotification({
        type: 'success',
        message: product ? 'Product updated successfully' : 'Product created successfully',
      });
    } catch (error) {
      addNotification({
        type: 'error',
        message: error.message || 'Failed to save product',
      });
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      {/* Backdrop */}
      <div
        className="absolute inset-0 bg-black/70 backdrop-blur-sm"
        onClick={() => closeModal(modalKey)}
      />

      {/* Modal */}
      <div className="relative bg-black/80 border border-red-700/30 rounded-2xl overflow-hidden w-full max-w-2xl backdrop-blur-xl shadow-2xl">
        {/* Header */}
        <div className="flex items-center justify-between p-6 border-b border-red-700/30 bg-red-600/10">
          <h2 className="text-xl font-bold text-red-50">
            {product ? 'Edit Product' : 'Create Product'}
          </h2>
          <button
            onClick={() => closeModal(modalKey)}
            className="p-2 hover:bg-red-600/20 rounded-lg transition-colors text-red-300"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Content */}
        <div className="p-6 space-y-4 max-h-[70vh] overflow-y-auto">
          {/* Name */}
          <div>
            <label className="block text-sm font-semibold text-red-200 mb-2">
              Product Name *
            </label>
            <input
              type="text"
              name="name"
              value={formData.name}
              onChange={handleInputChange}
              placeholder="Enter product name"
              className="w-full px-4 py-2 bg-black/40 border border-red-700/30 rounded-lg text-red-50 placeholder-red-900/50 focus:outline-none focus:border-red-600"
            />
          </div>

          {/* Description */}
          <div>
            <label className="block text-sm font-semibold text-red-200 mb-2">
              Description
            </label>
            <textarea
              name="description"
              value={formData.description}
              onChange={handleInputChange}
              placeholder="Enter product description"
              rows={4}
              className="w-full px-4 py-2 bg-black/40 border border-red-700/30 rounded-lg text-red-50 placeholder-red-900/50 focus:outline-none focus:border-red-600 resize-none"
            />
          </div>

          {/* Price & Category */}
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-semibold text-red-200 mb-2">
                Price *
              </label>
              <input
                type="number"
                name="price"
                value={formData.price}
                onChange={handleInputChange}
                placeholder="0.00"
                step="0.01"
                className="w-full px-4 py-2 bg-black/40 border border-red-700/30 rounded-lg text-red-50 placeholder-red-900/50 focus:outline-none focus:border-red-600"
              />
            </div>
            <div>
              <label className="block text-sm font-semibold text-red-200 mb-2">
                Category *
              </label>
              <select
                name="category"
                value={formData.category}
                onChange={handleInputChange}
                className="w-full px-4 py-2 bg-black/40 border border-red-700/30 rounded-lg text-red-50 focus:outline-none focus:border-red-600"
              >
                <option value="">Select category</option>
                <option value="jewelry">Jewelry</option>
                <option value="furniture">Furniture</option>
                <option value="art">Art</option>
                <option value="collectibles">Collectibles</option>
              </select>
            </div>
          </div>

          {/* Stock & Condition */}
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-semibold text-red-200 mb-2">
                Stock
              </label>
              <input
                type="number"
                name="stock"
                value={formData.stock}
                onChange={handleInputChange}
                placeholder="0"
                className="w-full px-4 py-2 bg-black/40 border border-red-700/30 rounded-lg text-red-50 placeholder-red-900/50 focus:outline-none focus:border-red-600"
              />
            </div>
            <div>
              <label className="block text-sm font-semibold text-red-200 mb-2">
                Condition
              </label>
              <select
                name="condition"
                value={formData.condition}
                onChange={handleInputChange}
                className="w-full px-4 py-2 bg-black/40 border border-red-700/30 rounded-lg text-red-50 focus:outline-none focus:border-red-600"
              >
                <option value="new">New</option>
                <option value="like-new">Like New</option>
                <option value="good">Good</option>
                <option value="fair">Fair</option>
              </select>
            </div>
          </div>
        </div>

        {/* Footer - Actions */}
        <div className="flex gap-3 p-6 border-t border-red-700/30 bg-black/40">
          <button
            onClick={() => closeModal(modalKey)}
            className="flex-1 px-4 py-2 bg-red-600/20 hover:bg-red-600/30 border border-red-700/50 rounded-lg text-red-300 font-medium transition-colors disabled:opacity-50"
            disabled={isLoading}
          >
            Cancel
          </button>
          <button
            onClick={handleSave}
            className="flex-1 px-4 py-2 bg-red-600 hover:bg-red-700 text-white font-medium rounded-lg transition-colors disabled:opacity-50"
            disabled={isLoading}
          >
            {isLoading ? 'Saving...' : 'Save Product'}
          </button>
        </div>
      </div>
    </div>
  );
}
