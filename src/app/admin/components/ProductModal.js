'use client';

import { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { X, Upload, Loader } from 'lucide-react';

const modalVariants = {
  hidden: { opacity: 0, scale: 0.95 },
  visible: { opacity: 1, scale: 1 },
  exit: { opacity: 0, scale: 0.95 }
};

export default function ProductModal({ isOpen, onClose, onSubmit, product = null, categories = [], tags = [] }) {
  const [formData, setFormData] = useState({
    title: '',
    slug: '',
    description: '',
    shortDescription: '',
    price: '',
    currency: 'USD',
    quantity: '',
    taxRate: '',
    shippingCost: '',
    discountPercentage: '',
    category: '',
    subcategory: '',
    tags: [],
    status: 'draft',
    isFeatured: false,
    primaryImage: null,
    secondaryImages: []
  });
  const [loading, setLoading] = useState(false);
  const [errors, setErrors] = useState({});
  const [dragActive, setDragActive] = useState(null);
  const [previewImages, setPreviewImages] = useState({
    primary: null,
    secondary: []
  });

  useEffect(() => {
    if (product) {
      setFormData({
        title: product.title || '',
        slug: product.slug || '',
        description: product.description || '',
        shortDescription: product.shortDescription || '',
        price: product.price || '',
        currency: product.currency || 'USD',
        quantity: product.quantity || '',
        category: product.category?._id || '',
        subcategory: product.subcategory?._id || '',
        tags: product.tags?.map(t => t._id) || [],
        status: product.status || 'draft',
        isFeatured: product.isFeatured || false,
        taxRate: product.taxRate != null ? product.taxRate : '',
        shippingCost: product.shippingCost != null ? product.shippingCost : '',
        discountPercentage: product.discountPercentage != null ? product.discountPercentage : '',
        primaryImage: product.primaryImage || null,
        secondaryImages: product.secondaryImages || []
      });
    }
  }, [product, isOpen]);

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: type === 'checkbox' ? checked : value
    }));
  };

  const handleTagToggle = (tagId) => {
    setFormData(prev => ({
      ...prev,
      tags: prev.tags.includes(tagId)
        ? prev.tags.filter(t => t !== tagId)
        : [...prev.tags, tagId]
    }));
  };

  const generateSlug = () => {
    const slug = formData.title
      .toLowerCase()
      .trim()
      .replace(/[^\w\s-]/g, '')
      .replace(/\s+/g, '-')
      .replace(/-+/g, '-');
    setFormData(prev => ({ ...prev, slug }));
  };

  const handleImageDrag = (e, type) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === 'dragenter' || e.type === 'dragover') {
      setDragActive(type);
    } else if (e.type === 'dragleave') {
      setDragActive(null);
    }
  };

  const processImageFile = (file, type) => {
    if (!file.type.startsWith('image/')) {
      alert('Please drop an image file');
      return;
    }
    if (file.size > 5 * 1024 * 1024) {
      alert('Image must be less than 5MB');
      return;
    }

    const reader = new FileReader();
    reader.onload = (e) => {
      if (type === 'primary') {
        setPreviewImages(prev => ({ ...prev, primary: e.target.result }));
        setFormData(prev => ({
          ...prev,
          primaryImage: {
            file,
            preview: e.target.result,
            key: file.name
          }
        }));
      } else {
        setPreviewImages(prev => ({
          ...prev,
          secondary: [...prev.secondary, e.target.result]
        }));
        setFormData(prev => ({
          ...prev,
          secondaryImages: [
            ...prev.secondaryImages,
            {
              file,
              preview: e.target.result,
              key: file.name
            }
          ]
        }));
      }
    };
    reader.readAsDataURL(file);
  };

  const handleImageDrop = (e, type) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(null);

    const files = e.dataTransfer.files;
    if (files.length > 0) {
      const file = files[0];
      processImageFile(file, type);
    }
  };

  const handleImageSelect = (e, type) => {
    const files = e.target.files;
    if (files.length > 0) {
      const file = files[0];
      processImageFile(file, type);
    }
  };

  const removeSecondaryImage = (index) => {
    setFormData(prev => ({
      ...prev,
      secondaryImages: prev.secondaryImages.filter((_, i) => i !== index)
    }));
    setPreviewImages(prev => ({
      ...prev,
      secondary: prev.secondary.filter((_, i) => i !== index)
    }));
  };

  const removePrimaryImage = () => {
    setFormData(prev => ({ ...prev, primaryImage: null }));
    setPreviewImages(prev => ({ ...prev, primary: null }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    // Client-side validation
    const newErrors = {};
    if (!formData.title || formData.title.trim().length < 3) {
      newErrors.title = 'Title must be at least 3 characters';
    }
    if (!formData.description || formData.description.trim().length < 10) {
      newErrors.description = 'Description must be at least 10 characters';
    }
    if (formData.price === '' || isNaN(Number(formData.price)) || Number(formData.price) <= 0) {
      newErrors.price = 'Price must be a positive number';
    }
    if (formData.quantity === '' || isNaN(Number(formData.quantity)) || parseInt(formData.quantity, 10) < 0) {
      newErrors.quantity = 'Quantity must be an integer >= 0';
    }
    if (formData.taxRate !== '' && (isNaN(Number(formData.taxRate)) || Number(formData.taxRate) < 0 || Number(formData.taxRate) > 100)) {
      newErrors.taxRate = 'Tax rate must be between 0 and 100';
    }
    if (formData.shippingCost !== '' && (isNaN(Number(formData.shippingCost)) || Number(formData.shippingCost) < 0)) {
      newErrors.shippingCost = 'Shipping cost must be non-negative';
    }
    if (formData.discountPercentage !== '' && (isNaN(Number(formData.discountPercentage)) || Number(formData.discountPercentage) < 0 || Number(formData.discountPercentage) > 100)) {
      newErrors.discountPercentage = 'Discount must be between 0 and 100';
    }
    if (!formData.category) {
      newErrors.category = 'Category is required';
    }
    // Primary image required for create
    if (!product && !formData.primaryImage) {
      newErrors.primaryImage = 'Primary image is required';
    }

    if (Object.keys(newErrors).length > 0) {
      setErrors(newErrors);
      return;
    }

    setLoading(true);

    try {
      const endpoint = product
        ? `/admin/products/${product._id}`
        : '/admin/products';

      const method = product ? 'PATCH' : 'POST';

      // Prepare payload - convert string numbers to actual numbers and filter invalid fields
      const payload = { ...formData };
      
      // Ensure currency is valid, default to USD
      if (!payload.currency || !['USD', 'EUR', 'GBP', 'NPR'].includes(payload.currency)) {
        payload.currency = 'USD';
      }
      
      // Convert numeric strings to numbers
      if (payload.price) payload.price = parseFloat(payload.price);
      if (payload.quantity) payload.quantity = parseInt(payload.quantity, 10);
      if (payload.taxRate !== undefined && payload.taxRate !== '') payload.taxRate = parseFloat(payload.taxRate);
      if (payload.shippingCost !== undefined && payload.shippingCost !== '') payload.shippingCost = parseFloat(payload.shippingCost);
      if (payload.discountPercentage !== undefined && payload.discountPercentage !== '') payload.discountPercentage = parseFloat(payload.discountPercentage);
      
      // Handle empty subcategory
      if (!payload.subcategory || payload.subcategory === '') {
        delete payload.subcategory;
      }
      
      // Handle images - convert File objects to base64 strings
      if (payload.primaryImage) {
        if (payload.primaryImage.file) {
          // New file was selected, convert to base64
          const reader = new FileReader();
          const base64Promise = new Promise((resolve) => {
            reader.onload = () => {
              const base64 = reader.result;
              resolve({
                key: payload.primaryImage.file.name,
                data: base64,
                type: payload.primaryImage.file.type,
                size: payload.primaryImage.file.size
              });
            };
            reader.readAsDataURL(payload.primaryImage.file);
          });
          payload.primaryImage = await base64Promise;
        } else if (payload.primaryImage.thumbnail) {
          // Existing image from database - keep as is
          payload.primaryImage = {
            key: payload.primaryImage.key,
            thumbnail: payload.primaryImage.thumbnail
          };
        } else {
          // Invalid primary image, remove it
          delete payload.primaryImage;
        }
      }

      // Handle secondary images
      if (payload.secondaryImages && Array.isArray(payload.secondaryImages)) {
        const processedSecondary = [];
        for (const img of payload.secondaryImages) {
          if (img.file) {
            // New file was selected, convert to base64
            const reader = new FileReader();
            const base64Promise = new Promise((resolve) => {
              reader.onload = () => {
                const base64 = reader.result;
                resolve({
                  key: img.file.name,
                  data: base64,
                  type: img.file.type,
                  size: img.file.size
                });
              };
              reader.readAsDataURL(img.file);
            });
            processedSecondary.push(await base64Promise);
          } else if (img.thumbnail) {
            // Existing image from database - keep as is
            processedSecondary.push({
              key: img.key,
              thumbnail: img.thumbnail
            });
          }
        }
        payload.secondaryImages = processedSecondary;
      }
      
      // On edit, remove non-updateable fields
      if (product) {
        delete payload.slug;
        delete payload.quantity;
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
        const mapped = {};

        if (error && error.errors && Array.isArray(error.errors)) {
          error.errors.forEach((it) => {
            try {
              const rawPath = it && it.path ? String(it.path) : '';
              const key = rawPath ? rawPath.split('.').pop() : 'form';
              mapped[key] = it.message || 'Validation error';
            } catch (e) {
              mapped.form = it.message || 'Validation error';
            }
          });
        } else if (error && error.errors && typeof error.errors === 'object') {
          for (const k of Object.keys(error.errors)) {
            const v = error.errors[k];
            mapped[k] = v && v.message ? v.message : String(v);
          }
        } else if (error && error.message) {
          mapped.form = error.message;
        } else {
          mapped.form = 'Failed to save product';
        }

        setErrors(mapped);
        throw new Error(mapped.form || 'Failed to save product');
      }

      onSubmit();
      onClose();
    } catch (err) {
      alert(`Error: ${err.message}`);
    } finally {
      setLoading(false);
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
      <motion.div
        variants={modalVariants}
        initial="hidden"
        animate="visible"
        exit="exit"
        className="bg-slate-900 rounded-lg max-w-2xl w-full max-h-[90vh] overflow-y-auto border border-slate-800"
      >
              {/* Header */}
        <div className="sticky top-0 bg-slate-800 border-b border-slate-700 px-6 py-4 flex items-center justify-between">
          <h2 className="text-xl font-bold">
            {product ? 'Edit Product' : 'Create Product'}
          </h2>
          <button
            onClick={onClose}
            className="p-1 hover:bg-slate-700 rounded transition"
          >
            <X size={20} />
          </button>
        </div>

        {/* Top-level server/form error banner */}
        {errors.form && (
          <div className="m-6">
            <div className="p-3 bg-red-700/10 border border-red-600 text-red-300 rounded">
              {errors.form}
            </div>
          </div>
        )}

        {/* Form */}
        <form onSubmit={handleSubmit} className="p-6 space-y-6">
          {/* Basic Info */}
          <div className="space-y-4">
            <h3 className="text-lg font-semibold text-slate-200">Basic Information</h3>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm text-slate-400 mb-2">Title *</label>
                <input
                  type="text"
                  name="title"
                  value={formData.title}
                  onChange={handleChange}
                  placeholder="Product title"
                  className="w-full px-4 py-2 bg-slate-800 border border-slate-700 rounded-lg focus:border-red-500 outline-none text-white"
                  required
                />
              </div>

              <div>
                <label className="block text-sm text-slate-400 mb-2">Slug *</label>
                <div className="flex gap-2">
                  <input
                    type="text"
                    name="slug"
                    value={formData.slug}
                    onChange={handleChange}
                    placeholder="product-slug"
                    className="flex-1 px-4 py-2 bg-slate-800 border border-slate-700 rounded-lg focus:border-red-500 outline-none text-white"
                    required
                  />
                  <button
                    type="button"
                    onClick={generateSlug}
                    className="px-3 py-2 bg-slate-700 hover:bg-slate-600 rounded-lg text-sm transition"
                  >
                    Auto
                  </button>
                </div>
              </div>
            </div>

            <div>
              <label className="block text-sm text-slate-400 mb-2">Short Description</label>
              <input
                type="text"
                name="shortDescription"
                value={formData.shortDescription}
                onChange={handleChange}
                placeholder="Brief description (up to 100 chars)"
                maxLength="100"
                className="w-full px-4 py-2 bg-slate-800 border border-slate-700 rounded-lg focus:border-red-500 outline-none text-white"
              />
            </div>

            <div>
              <label className="block text-sm text-slate-400 mb-2">Description</label>
              <textarea
                name="description"
                value={formData.description}
                onChange={handleChange}
                placeholder="Full product description"
                rows="4"
                className="w-full px-4 py-2 bg-slate-800 border border-slate-700 rounded-lg focus:border-red-500 outline-none text-white resize-none"
              />
                {errors.description && (
                  <p className="text-xs text-red-400 mt-1">{errors.description}</p>
                )}
            </div>
          </div>

          {/* Pricing & Inventory */}
          <div className="space-y-4">
            <h3 className="text-lg font-semibold text-slate-200">Pricing & Inventory</h3>

            <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
              <div>
                <label className="block text-sm text-slate-400 mb-2">Price *</label>
                <input
                  type="number"
                  name="price"
                  value={formData.price}
                  onChange={handleChange}
                  placeholder="0.00"
                  step="0.01"
                  min="0"
                  className="w-full px-4 py-2 bg-slate-800 border border-slate-700 rounded-lg focus:border-red-500 outline-none text-white"
                  required
                />
                  {errors.price && (
                    <p className="text-xs text-red-400 mt-1">{errors.price}</p>
                  )}
                </div>

              <div>
                <label className="block text-sm text-slate-400 mb-2">Tax Rate (%)</label>
                <input
                  type="number"
                  name="taxRate"
                  value={formData.taxRate}
                  onChange={handleChange}
                  placeholder="0"
                  step="0.01"
                  min="0"
                  max="100"
                  className="w-full px-4 py-2 bg-slate-800 border border-slate-700 rounded-lg focus:border-red-500 outline-none text-white"
                />
                {errors.taxRate && (
                  <p className="text-xs text-red-400 mt-1">{errors.taxRate}</p>
                )}
              </div>

              <div>
                <label className="block text-sm text-slate-400 mb-2">Shipping Cost</label>
                <input
                  type="number"
                  name="shippingCost"
                  value={formData.shippingCost}
                  onChange={handleChange}
                  placeholder="0.00"
                  step="0.01"
                  min="0"
                  className="w-full px-4 py-2 bg-slate-800 border border-slate-700 rounded-lg focus:border-red-500 outline-none text-white"
                />
                {errors.shippingCost && (
                  <p className="text-xs text-red-400 mt-1">{errors.shippingCost}</p>
                )}
              </div>

              <div>
                <label className="block text-sm text-slate-400 mb-2">Discount %</label>
                <input
                  type="number"
                  name="discountPercentage"
                  value={formData.discountPercentage}
                  onChange={handleChange}
                  placeholder="0"
                  step="0.01"
                  min="0"
                  max="100"
                  className="w-full px-4 py-2 bg-slate-800 border border-slate-700 rounded-lg focus:border-red-500 outline-none text-white"
                />
                {errors.discountPercentage && (
                  <p className="text-xs text-red-400 mt-1">{errors.discountPercentage}</p>
                )}
              </div>

              <div>
                <label className="block text-sm text-slate-400 mb-2">Currency</label>
                <select
                  name="currency"
                  value={formData.currency}
                  onChange={handleChange}
                  className="w-full px-4 py-2 bg-slate-800 border border-slate-700 rounded-lg focus:border-red-500 outline-none text-white"
                >
                  <option value="USD">USD</option>
                  <option value="EUR">EUR</option>
                  <option value="GBP">GBP</option>
                  <option value="NPR">NPR</option>
                </select>
                  {errors.quantity && (
                    <p className="text-xs text-red-400 mt-1">{errors.quantity}</p>
                  )}
              </div>

              <div>
                <label className="block text-sm text-slate-400 mb-2">Quantity *</label>
                <input
                  type="number"
                  name="quantity"
                  value={formData.quantity}
                  onChange={handleChange}
                  placeholder="0"
                  min="0"
                  className="w-full px-4 py-2 bg-slate-800 border border-slate-700 rounded-lg focus:border-red-500 outline-none text-white"
                  required
                />
              </div>
            </div>
          </div>

          {/* Classification */}
          <div className="space-y-4">
            <h3 className="text-lg font-semibold text-slate-200">Classification</h3>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm text-slate-400 mb-2">Category *</label>
                <select
                  name="category"
                  value={formData.category}
                  onChange={handleChange}
                  className="w-full px-4 py-2 bg-slate-800 border border-slate-700 rounded-lg focus:border-red-500 outline-none text-white"
                  required
                >
                  <option value="">Select category</option>
                  {categories.map(cat => (
                    <option key={cat._id} value={cat._id}>{cat.name}</option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-sm text-slate-400 mb-2">Status</label>
                <select
                  name="status"
                  value={formData.status}
                  onChange={handleChange}
                  className="w-full px-4 py-2 bg-slate-800 border border-slate-700 rounded-lg focus:border-red-500 outline-none text-white"
                >
                  <option value="draft">Draft</option>
                  <option value="pending">Pending Review</option>
                  <option value="available">Available</option>
                  <option value="archived">Archived</option>
                </select>
                {errors.category && (
                  <p className="text-xs text-red-400 mt-1">{errors.category}</p>
                )}
              </div>
            </div>

              {errors.primaryImage && (
                <p className="text-xs text-red-400 mt-1">{errors.primaryImage}</p>
              )}
            {/* Tags */}
            <div>
              <label className="block text-sm text-slate-400 mb-2">Tags</label>
              <div className="flex flex-wrap gap-2">
                {tags.map(tag => (
                  <button
                    key={tag._id}
                    type="button"
                    onClick={() => handleTagToggle(tag._id)}
                    className={`px-3 py-1 rounded-full text-sm transition ${
                      formData.tags.includes(tag._id)
                        ? 'bg-red-600 text-white'
                        : 'bg-slate-800 text-slate-400 hover:bg-slate-700'
                    }`}
                  >
                    {tag.name}
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* Options */}
          <div className="space-y-4">
            <h3 className="text-lg font-semibold text-slate-200">Images</h3>

            {/* Primary Image */}
            <div>
              <label className="block text-sm text-slate-400 mb-2">Primary Image</label>
              {(previewImages.primary || formData.primaryImage?.thumbnail) && (
                <div className="mb-3 flex items-center gap-3">
                  <div className="relative">
                    <img
                      src={previewImages.primary || formData.primaryImage?.thumbnail}
                      alt="Primary"
                      className="w-20 h-20 rounded object-cover border border-slate-700"
                    />
                    <button
                      type="button"
                      onClick={removePrimaryImage}
                      className="absolute -top-2 -right-2 bg-red-600 rounded-full p-1 hover:bg-red-700 transition"
                    >
                      <X size={14} />
                    </button>
                  </div>
                  <div className="flex-1">
                    <p className="text-sm text-slate-300">{formData.primaryImage?.key || 'New image'}</p>
                    <p className="text-xs text-slate-500">Ready to upload</p>
                  </div>
                </div>
              )}
              <div
                onDragEnter={(e) => handleImageDrag(e, 'primary')}
                onDragLeave={(e) => handleImageDrag(e, 'primary')}
                onDragOver={(e) => handleImageDrag(e, 'primary')}
                onDrop={(e) => handleImageDrop(e, 'primary')}
                className={`border-2 border-dashed rounded-lg p-6 text-center cursor-pointer transition ${
                  dragActive === 'primary'
                    ? 'border-red-500 bg-red-600/10'
                    : 'border-slate-700 hover:border-red-600 hover:bg-red-600/5'
                }`}
              >
                <input
                  type="file"
                  accept="image/*"
                  onChange={(e) => handleImageSelect(e, 'primary')}
                  className="hidden"
                  id="primary-image-input"
                />
                <label htmlFor="primary-image-input" className="cursor-pointer block">
                  <Upload className="w-8 h-8 mx-auto text-slate-400 mb-2" />
                  <p className="text-sm text-slate-300 font-medium">Drag and drop image here</p>
                  <p className="text-xs text-slate-500 mt-1">or click to browse</p>
                  <p className="text-xs text-slate-600 mt-2">JPG, PNG up to 5MB</p>
                </label>
              </div>
            </div>

            {/* Secondary Images */}
            <div>
              <label className="block text-sm text-slate-400 mb-2">Secondary Images</label>
              {(previewImages.secondary.length > 0 || formData.secondaryImages?.length > 0) && (
                <div className="mb-3 grid grid-cols-4 gap-2">
                  {previewImages.secondary.map((img, idx) => (
                    <div key={idx} className="relative">
                      <img
                        src={img}
                        alt={`Secondary ${idx + 1}`}
                        className="w-full h-16 rounded object-cover border border-slate-700"
                      />
                      <button
                        type="button"
                        onClick={() => removeSecondaryImage(idx)}
                        className="absolute -top-2 -right-2 bg-red-600 rounded-full p-1 hover:bg-red-700 transition"
                      >
                        <X size={14} />
                      </button>
                    </div>
                  ))}
                  {formData.secondaryImages?.map((img, idx) => 
                    !previewImages.secondary[idx] && (
                      <div key={`existing-${idx}`} className="relative">
                        <img
                          src={img.thumbnail}
                          alt={`Secondary ${idx + 1}`}
                          className="w-full h-16 rounded object-cover border border-slate-700"
                        />
                        <button
                          type="button"
                          onClick={() => removeSecondaryImage(idx)}
                          className="absolute -top-2 -right-2 bg-red-600 rounded-full p-1 hover:bg-red-700 transition"
                        >
                          <X size={14} />
                        </button>
                      </div>
                    )
                  )}
                </div>
              )}
              <div
                onDragEnter={(e) => handleImageDrag(e, 'secondary')}
                onDragLeave={(e) => handleImageDrag(e, 'secondary')}
                onDragOver={(e) => handleImageDrag(e, 'secondary')}
                onDrop={(e) => handleImageDrop(e, 'secondary')}
                className={`border-2 border-dashed rounded-lg p-6 text-center cursor-pointer transition ${
                  dragActive === 'secondary'
                    ? 'border-red-500 bg-red-600/10'
                    : 'border-slate-700 hover:border-red-600 hover:bg-red-600/5'
                }`}
              >
                <input
                  type="file"
                  accept="image/*"
                  onChange={(e) => handleImageSelect(e, 'secondary')}
                  className="hidden"
                  id="secondary-image-input"
                />
                <label htmlFor="secondary-image-input" className="cursor-pointer block">
                  <Upload className="w-8 h-8 mx-auto text-slate-400 mb-2" />
                  <p className="text-sm text-slate-300 font-medium">Drag and drop images here</p>
                  <p className="text-xs text-slate-500 mt-1">or click to browse</p>
                  <p className="text-xs text-slate-600 mt-2">JPG, PNG up to 5MB each</p>
                </label>
              </div>
            </div>
          </div>

          {/* Options */}
          <div className="space-y-4">
            <h3 className="text-lg font-semibold text-slate-200">Options</h3>

            <label className="flex items-center gap-3 cursor-pointer">
              <input
                type="checkbox"
                name="isFeatured"
                checked={formData.isFeatured}
                onChange={handleChange}
                className="w-4 h-4"
              />
              <span className="text-slate-300">Featured Product</span>
            </label>
          </div>

          {/* Actions */}
          <div className="flex gap-3 pt-6 border-t border-slate-700">
            <button
              type="button"
              onClick={onClose}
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
                'Save Product'
              )}
            </button>
          </div>
        </form>
      </motion.div>
    </div>
  );
}
