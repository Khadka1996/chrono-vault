"use client";

import { useEffect, useState } from 'react';
import { X, Loader } from 'lucide-react';
import { useAdmin } from '../context/AdminContext';

export default function CategoryModal({ modalKey, category = null, parentCategories = [], onSubmit }) {
  const { closeModal, addNotification } = useAdmin();
  const [formData, setFormData] = useState({
    name: '',
    description: '',
    parentCategory: '',
    slug: '',
    isActive: true,
    color: ''
  });
  const [loading, setLoading] = useState(false);
  const [errors, setErrors] = useState({});

  useEffect(() => {
    if (category) {
      setFormData({
        name: category.name || '',
        description: category.description || '',
        parentCategory: category.parentCategory?._id || '',
        slug: category.slug || '',
        isActive: category.isActive !== false,
        color: category.color || ''
      });
    } else {
      setFormData({
        name: '',
        description: '',
        parentCategory: '',
        slug: '',
        isActive: true,
        color: ''
      });
    }
  }, [category]);

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: type === 'checkbox' ? checked : value
    }));
  };

  const generateSlug = () => {
    const slug = formData.name
      .toLowerCase()
      .trim()
      .replace(/[^\w\s-]/g, '')
      .replace(/\s+/g, '-')
      .replace(/-+/g, '-');
    setFormData(prev => ({ ...prev, slug }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);

    try {
      const endpoint = category
        ? `/admin/categories/${category._id}`
        : '/admin/categories';

      const method = category ? 'PATCH' : 'POST';

      // Prepare payload - exclude parentCategory on edit since categories can't change parent
      const payload = { ...formData };
      if (category) {
        delete payload.parentCategory;
      }

      const response = await fetch(
        `${process.env.NEXT_PUBLIC_API_URL}${endpoint}`,
        {
          method,
          credentials: 'include',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(payload)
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
      addNotification({ type: 'success', message: category ? 'Category updated' : 'Category created' });
      if (onSubmit) await onSubmit();
      closeModal(modalKey);
    } catch (err) {
      addNotification({ type: 'error', message: err.message || 'Failed to save category' });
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
            {category ? 'Edit Category' : 'Create Category'}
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
            <label className="block text-sm text-slate-400 mb-2">Category Name *</label>
            <input
              type="text"
              name="name"
              value={formData.name}
              onChange={handleChange}
              placeholder="e.g., Vintage Jewelry"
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
            <label className="block text-sm text-slate-400 mb-2">Slug *</label>
            <div className="flex gap-2">
              <div className="flex-1">
                <input
                  type="text"
                  name="slug"
                  value={formData.slug}
                  onChange={handleChange}
                  placeholder="vintage-jewelry"
                  className={`w-full px-4 py-2 bg-slate-800 border rounded-lg focus:border-red-500 outline-none text-white transition ${
                    getFieldError('slug') ? 'border-red-500 bg-red-950 bg-opacity-20' : 'border-slate-700'
                  }`}
                  required
                />
                {getFieldError('slug') && (
                  <p className="text-red-400 text-xs mt-1">{getFieldError('slug')}</p>
                )}
              </div>
              <button
                type="button"
                onClick={generateSlug}
                className="px-3 py-2 bg-slate-700 hover:bg-slate-600 rounded-lg text-sm transition"
              >
                Auto
              </button>
            </div>
          </div>

          <div>
            <label className="block text-sm text-slate-400 mb-2">Description</label>
            <textarea
              name="description"
              value={formData.description}
              onChange={handleChange}
              placeholder="Brief description of the category"
              rows="3"
              className={`w-full px-4 py-2 bg-slate-800 border rounded-lg focus:border-red-500 outline-none text-white resize-none transition ${
                getFieldError('description') ? 'border-red-500 bg-red-950 bg-opacity-20' : 'border-slate-700'
              }`}
            />
            {getFieldError('description') && (
              <p className="text-red-400 text-xs mt-1">{getFieldError('description')}</p>
            )}
          </div>

          <div>
            <label className="block text-sm text-slate-400 mb-2">Parent Category</label>
            <select
              name="parentCategory"
              value={formData.parentCategory}
              onChange={handleChange}
              className={`w-full px-4 py-2 bg-slate-800 border rounded-lg focus:border-red-500 outline-none text-white transition ${
                getFieldError('parentCategory') ? 'border-red-500 bg-red-950 bg-opacity-20' : 'border-slate-700'
              }`}
            >
              <option value="">No Parent (Top Level)</option>
              {parentCategories.filter(c => c._id !== category?._id).map(cat => (
                <option key={cat._id} value={cat._id}>{cat.name}</option>
              ))}
            </select>
            {getFieldError('parentCategory') && (
              <p className="text-red-400 text-xs mt-1">{getFieldError('parentCategory')}</p>
            )}
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm text-slate-400 mb-2">Color</label>
              <div className="flex items-center gap-3">
                <input
                  type="color"
                  name="color"
                  value={formData.color || '#FFFFFF'}
                  onChange={handleChange}
                  className={`h-12 w-20 border rounded cursor-pointer transition ${
                    getFieldError('color') ? 'border-red-500' : 'border-slate-700'
                  }`}
                />
                <div className="flex-1">
                  <input
                    type="text"
                    name="color"
                    value={formData.color}
                    onChange={handleChange}
                    placeholder="#FFFFFF"
                    className={`w-full px-4 py-2 bg-slate-800 border rounded-lg focus:border-red-500 outline-none text-white font-mono transition ${
                      getFieldError('color') ? 'border-red-500 bg-red-950 bg-opacity-20' : 'border-slate-700'
                    }`}
                  />
                </div>
              </div>
              {getFieldError('color') && (
                <p className="text-red-400 text-xs mt-1">{getFieldError('color')}</p>
              )}
            </div>

            <div>
              <label className="block text-sm text-slate-400 mb-2">Active</label>
              <div className="flex items-center gap-3">
                <input
                  type="checkbox"
                  name="isActive"
                  checked={formData.isActive}
                  onChange={handleChange}
                  className="w-4 h-4"
                />
                <span className="text-slate-300">Active</span>
              </div>
              {getFieldError('isActive') && (
                <p className="text-red-400 text-xs mt-1">{getFieldError('isActive')}</p>
              )}
            </div>
          </div>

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
                'Save Category'
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
