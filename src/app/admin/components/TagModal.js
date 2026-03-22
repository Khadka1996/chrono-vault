'use client';

import { useEffect, useState } from 'react';
import { X, Loader } from 'lucide-react';
import { useAdmin } from '../context/AdminContext';

export default function TagModal({ modalKey, tag = null, onSubmit }) {
  const { closeModal, addNotification } = useAdmin();
  const [formData, setFormData] = useState({
    name: '',
    color: '#DC2626',
    isActive: true
  });
  const [loading, setLoading] = useState(false);
  const [errors, setErrors] = useState({});

  useEffect(() => {
    if (tag) {
      setFormData({
        name: tag.name || '',
        color: tag.color || '#DC2626',
        isActive: tag.isActive !== false
      });
    } else {
      setFormData({
        name: '',
        color: '#DC2626',
        isActive: true
      });
    }
  }, [tag]);

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: type === 'checkbox' ? checked : value
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);

    try {
      // Use admin endpoints
      const endpoint = tag
        ? `/admin/tags/${tag._id}`
        : '/admin/tags';

      const method = tag ? 'PATCH' : 'POST';

      const response = await fetch(
        `${process.env.NEXT_PUBLIC_API_URL}${endpoint}`,
        {
          method,
          credentials: 'include',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(formData)
        }
      );

      if (!response.ok) {
        const error = await response.json().catch(() => ({}));
        // Map array of errors to field-level errors
        if (Array.isArray(error.errors)) {
          const fieldErrors = {};
          error.errors.forEach(err => {
            fieldErrors[err.path] = err.message;
          });
          setErrors(fieldErrors);
        } else {
          setErrors(error.errors || {});
        }
        throw new Error(error.message || 'Validation failed. Please check your inputs.');
      }

      setErrors({});
      addNotification({ type: 'success', message: tag ? 'Tag updated' : 'Tag created' });
      if (onSubmit) await onSubmit();
      closeModal(modalKey);
    } catch (err) {
      addNotification({ type: 'error', message: err.message || 'Failed to save tag' });
    } finally {
      setLoading(false);
    }
  };

  const getFieldError = (fieldName) => {
    return errors[fieldName] || null;
  };

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
      <div className="bg-slate-900 rounded-lg max-w-lg w-full border border-slate-800">
        {/* Header */}
        <div className="bg-slate-800 border-b border-slate-700 px-6 py-4 flex items-center justify-between">
          <h2 className="text-xl font-bold">
            {tag ? 'Edit Tag' : 'Create Tag'}
          </h2>
          <button
            onClick={() => closeModal(modalKey)}
            className="p-1 hover:bg-slate-700 rounded transition"
          >
            <X size={20} />
          </button>
        </div>

        {/* Form */}
        <form onSubmit={handleSubmit} className="p-6 space-y-4">
          <div>
            <label className="block text-sm text-slate-400 mb-2">Tag Name *</label>
            <input
              type="text"
              name="name"
              value={formData.name}
              onChange={() => { handleChange(event); setErrors(prev => ({ ...prev, name: null })); }}
              placeholder="e.g., Rare, Collectible, Featured"
              className={`w-full px-4 py-2 bg-slate-800 border rounded-lg focus:border-red-500 outline-none text-white transition ${
                getFieldError('name') ? 'border-red-500 bg-red-950 bg-opacity-20' : 'border-slate-700'
              }`}
              required
            />
            {getFieldError('name') && (
              <p className="text-red-400 text-xs mt-1">{getFieldError('name')}</p>
            )}
          </div>

          <div>
            <label className="block text-sm text-slate-400 mb-2">Color</label>
            <div className="flex items-center gap-3">
              <input
                type="color"
                name="color"
                value={formData.color}
                onChange={() => { handleChange(event); setErrors(prev => ({ ...prev, color: null })); }}
                className={`h-12 w-20 border rounded cursor-pointer transition ${
                  getFieldError('color') ? 'border-red-500' : 'border-slate-700'
                }`}
              />
              <div className="flex-1">
                <input
                  type="text"
                  value={formData.color}
                  onChange={() => { handleChange(event); setErrors(prev => ({ ...prev, color: null })); }}
                  name="color"
                  placeholder="#DC2626"
                  className={`w-full px-4 py-2 bg-slate-800 border rounded-lg focus:border-red-500 outline-none text-white font-mono transition ${
                    getFieldError('color') ? 'border-red-500 bg-red-950 bg-opacity-20' : 'border-slate-700'
                  }`}
                />
              </div>
            </div>
            {getFieldError('color') && (
              <p className="text-red-400 text-xs mt-1">{getFieldError('color')}</p>
            )}
            <p className="text-xs text-slate-500 mt-2">Choose a color to visually distinguish this tag</p>
          </div>

          <label className="flex items-center gap-3 cursor-pointer">
            <input
              type="checkbox"
              name="isActive"
              checked={formData.isActive}
              onChange={handleChange}
              className="w-4 h-4"
            />
            <span className="text-slate-300">Active</span>
          </label>
          {getFieldError('isActive') && (
            <p className="text-red-400 text-xs mt-1">{getFieldError('isActive')}</p>
          )}

          {/* Actions */}
          <div className="flex gap-3 pt-6 border-t border-slate-700">
            <button
              type="button"
              onClick={() => closeModal(modalKey)}
              className="flex-1 px-4 py-2 bg-slate-800 hover:bg-slate-700 rounded-lg transition"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={loading}
              className="flex-1 px-4 py-2 bg-red-600 hover:bg-red-700 disabled:opacity-50 disabled:cursor-not-allowed rounded-lg transition flex items-center justify-center gap-2"
            >
              {loading ? (
                <>
                  <Loader size={18} className="animate-spin" />
                  Saving...
                </>
              ) : (
                'Save Tag'
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
