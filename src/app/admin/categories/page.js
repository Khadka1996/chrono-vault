// src/app/admin/categories/page.js
/**
 * CATEGORY MANAGEMENT PAGE
 * List all categories with actions
 * - Search & filter
 * - Create/Edit category modal
 * - Delete confirmation
 * - Bulk operations (enable/disable/delete)
 */

'use client';

import { useAuth } from '@/app/context/AuthContext';
import { useAdmin } from '../context/AdminContext';
import { useAdminRoute } from '../hooks/useAdminRoute';
import { useState, useEffect } from 'react';
import {
  FolderOpen,
  Search,
  Plus,
  Edit,
  Trash2,
  ToggleRight,
  ToggleLeft,
} from 'lucide-react';

export default function CategoriesPage() {
  // Protected route - redirects to login if not authenticated/admin
  useAdminRoute('admin');
  
  const { user } = useAuth();
  const { openModal, addNotification } = useAdmin();
  const [categories, setCategories] = useState([]);
  const [filteredCategories, setFilteredCategories] = useState([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [loading, setLoading] = useState(true);
  const [selectedCategory, setSelectedCategory] = useState(null);

  useEffect(() => {
    fetchCategories();
  }, []);

  useEffect(() => {
    if (!searchTerm) {
      setFilteredCategories(categories);
    } else {
      const term = searchTerm.toLowerCase();
      setFilteredCategories(
        categories.filter((c) =>
          c.name?.toLowerCase().includes(term) ||
          c.description?.toLowerCase().includes(term)
        )
      );
    }
  }, [searchTerm, categories]);

  const fetchCategories = async () => {
    try {
      setLoading(true);
      // Prefer admin listing when logged-in as admin; fallback to public if it fails
      let fetchedCategories = [];
      const adminEndpoint = `${process.env.NEXT_PUBLIC_API_URL}/admin/categories`;
      const publicEndpoint = `${process.env.NEXT_PUBLIC_API_URL}/categories`;

      if (user && user.role === 'admin') {
        try {
          const res = await fetch(adminEndpoint, { method: 'GET', credentials: 'include', headers: { 'Content-Type': 'application/json' } });
          if (res.ok) {
            const data = await res.json();
            fetchedCategories = data.data || [];
          } else {
            // fallback to public
            const res2 = await fetch(publicEndpoint, { method: 'GET', credentials: 'include', headers: { 'Content-Type': 'application/json' } });
            const data2 = await res2.json();
            fetchedCategories = data2.data || [];
          }
        } catch (err) {
          // fallback to public
          const res2 = await fetch(publicEndpoint, { method: 'GET', credentials: 'include', headers: { 'Content-Type': 'application/json' } });
          const data2 = await res2.json();
          fetchedCategories = data2.data || [];
        }
      } else {
        const res = await fetch(publicEndpoint, { method: 'GET', credentials: 'include', headers: { 'Content-Type': 'application/json' } });
        const data = await res.json();
        fetchedCategories = data.data || [];
      }
      
      setCategories(fetchedCategories);
      setFilteredCategories(fetchedCategories);
    } catch (error) {
      console.error('Fetch categories error:', error);
      addNotification({
        type: 'error',
        message: 'Failed to load categories',
      });
    } finally {
      setLoading(false);
    }
  };

  const handleCreateCategory = () => {
    setSelectedCategory(null);
    openModal('categoryForm', { category: null, parentCategories: categories });
  };

  const handleEditCategory = (category) => {
    setSelectedCategory(category);
    openModal('categoryForm', { category, parentCategories: categories });
  };

  const handleDeleteCategory = (category) => {
    openModal('confirmation', {
      title: 'Delete Category',
      message: `Are you sure you want to delete "${category.name}"? This action cannot be undone.`,
      type: 'danger',
      onConfirm: async () => {
        try {
          // Backend supports disable (soft-delete) endpoint; use it for safe delete
          const response = await fetch(
            `${process.env.NEXT_PUBLIC_API_URL}/admin/categories/${category._id}/disable`,
            {
              method: 'POST',
              credentials: 'include',
              headers: { 'Content-Type': 'application/json' }
            }
          );

          if (!response.ok) throw new Error('Delete (disable) failed');

          addNotification({ type: 'success', message: 'Category deleted successfully' });
          fetchCategories();
        } catch (error) {
          console.error('Delete error:', error);
          addNotification({
            type: 'error',
            message: 'Failed to delete category',
          });
        }
      },
    });
  };

  const handleToggleStatus = (category) => {
    openModal('confirmation', {
      title: `${category.isActive ? 'Disable' : 'Enable'} Category`,
      message: `Are you sure you want to ${category.isActive ? 'disable' : 'enable'} "${category.name}"?`,
      type: 'warning',
      onConfirm: async () => {
        try {
          // Use admin enable/disable endpoints
          const endpoint = category.isActive
            ? `${process.env.NEXT_PUBLIC_API_URL}/admin/categories/${category._id}/disable`
            : `${process.env.NEXT_PUBLIC_API_URL}/admin/categories/${category._id}/enable`;

          const response = await fetch(endpoint, {
            method: 'POST',
            credentials: 'include',
            headers: { 'Content-Type': 'application/json' }
          });

          if (!response.ok) throw new Error('Update failed');

          addNotification({
            type: 'success',
            message: `Category ${category.isActive ? 'disabled' : 'enabled'} successfully`,
          });
          fetchCategories();
        } catch (error) {
          console.error('Toggle error:', error);
          addNotification({
            type: 'error',
            message: `Failed to ${category.isActive ? 'disable' : 'enable'} category`,
          });
        }
      },
    });
  };

  return (
    <div className="px-6 py-8 space-y-6">
      {/* Header Section */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 mb-6">
        <div>
          <h1 className="text-3xl font-bold text-red-50 flex items-center gap-2">
            <FolderOpen className="w-8 h-8" />
            Category Management
          </h1>
          <p className="text-red-300 mt-1 text-sm sm:text-base">Manage product categories and hierarchy</p>
        </div>
        <button
          onClick={handleCreateCategory}
          className="flex items-center justify-center gap-2 px-4 py-3 bg-red-600 hover:bg-red-700 text-white text-sm font-semibold rounded-lg transition-colors whitespace-nowrap"
        >
          <Plus className="w-4 h-4" />
          New Category
        </button>
      </div>

      {/* Search Bar */}
      <div className="relative">
        <Search className="absolute left-4 top-3 w-5 h-5 text-red-400 pointer-events-none" />
        <input
          type="text"
          placeholder="Search by name or description..."
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          className="w-full pl-12 pr-4 py-3 bg-black/40 border border-red-700/30 rounded-lg text-red-50 placeholder-red-500 focus:outline-none focus:border-red-600 transition-colors"
        />
      </div>

      {/* Categories Table */}
      <div className="bg-black/40 border border-red-700/30 rounded-xl overflow-hidden">
        {loading ? (
          <div className="p-12 text-center text-red-300">Loading categories...</div>
        ) : filteredCategories.length === 0 ? (
          <div className="p-12 text-center text-red-300">
            No categories found. {categories.length === 0 && <span>Create your first category!</span>}
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead className="bg-red-600/10 border-b border-red-700/30">
                <tr>
                  <th className="px-6 py-4 text-left text-red-200 font-semibold">Name</th>
                  <th className="px-6 py-4 text-left text-red-200 font-semibold">Description</th>
                  <th className="px-6 py-4 text-left text-red-200 font-semibold">Products</th>
                  <th className="px-6 py-4 text-left text-red-200 font-semibold">Status</th>
                  <th className="px-6 py-4 text-left text-red-200 font-semibold">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-red-700/30">
                {filteredCategories.map((category) => (
                  <tr key={category._id} className="hover:bg-red-600/5 transition-colors">
                    <td className="px-6 py-4 text-red-50 font-medium">{category.name}</td>
                    <td className="px-6 py-4 text-red-200 text-sm">
                      {category.description || '—'}
                    </td>
                    <td className="px-6 py-4 text-red-200">
                      <span className="font-semibold">{category.productCount || 0}</span> products
                    </td>
                    <td className="px-6 py-4">
                      <span
                        className={`inline-block px-3 py-1 rounded-full text-xs font-semibold ${
                          category.isActive
                            ? 'bg-green-600/20 border border-green-700/50 text-green-300'
                            : 'bg-gray-600/20 border border-gray-700/50 text-gray-300'
                        }`}
                      >
                        {category.isActive ? 'Active' : 'Inactive'}
                      </span>
                    </td>
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-2">
                        <button
                          onClick={() => handleToggleStatus(category)}
                          className="p-2 hover:bg-red-600/20 rounded-lg transition-colors text-red-400"
                          title={category.isActive ? 'Disable' : 'Enable'}
                        >
                          {category.isActive ? (
                            <ToggleRight className="w-4 h-4" />
                          ) : (
                            <ToggleLeft className="w-4 h-4" />
                          )}
                        </button>
                        <button
                          onClick={() => handleEditCategory(category)}
                          className="p-2 hover:bg-red-600/20 rounded-lg transition-colors text-red-400"
                          title="Edit category"
                        >
                          <Edit className="w-4 h-4" />
                        </button>
                        <button
                          onClick={() => handleDeleteCategory(category)}
                          className="p-2 hover:bg-red-600/20 rounded-lg transition-colors text-red-400"
                          title="Delete category"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
