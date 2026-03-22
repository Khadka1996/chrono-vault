// src/app/admin/tags/page.js
/**
 * TAGS MANAGEMENT PAGE
 * List all tags with actions
 * - Search & filter
 * - Create/Edit tag modal
 * - Delete confirmation
 * - Bulk operations (enable/disable/delete)
 */

'use client';

import { useAuth } from '@/app/context/AuthContext';
import { useAdmin } from '../context/AdminContext';
import { useAdminRoute } from '../hooks/useAdminRoute';
import { useState, useEffect } from 'react';
import {
  Tag as TagIcon,
  Search,
  Plus,
  Edit,
  Trash2,
  ToggleRight,
  ToggleLeft,
} from 'lucide-react';

export default function TagsPage() {
  // Protected route - redirects to login if not authenticated/admin
  useAdminRoute('admin');
  
  const { user } = useAuth();
  const { openModal, addNotification } = useAdmin();
  const [tags, setTags] = useState([]);
  const [filteredTags, setFilteredTags] = useState([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [loading, setLoading] = useState(true);
  const [selectedTag, setSelectedTag] = useState(null);

  useEffect(() => {
    fetchTags();
  }, []);

  useEffect(() => {
    if (!searchTerm) {
      setFilteredTags(tags);
    } else {
      const term = searchTerm.toLowerCase();
      setFilteredTags(
        tags.filter((t) =>
          t.name?.toLowerCase().includes(term)
        )
      );
    }
  }, [searchTerm, tags]);

  const fetchTags = async () => {
    try {
      setLoading(true);
      // Use admin listing when user is admin so we can show inactive tags too
      const endpoint = user && user.role === 'admin'
        ? `${process.env.NEXT_PUBLIC_API_URL}/admin/tags?cacheBuster=${Date.now()}`
        : `${process.env.NEXT_PUBLIC_API_URL}/tags?cacheBuster=${Date.now()}`;

      const response = await fetch(endpoint, {
        method: 'GET',
        credentials: 'include',
        headers: {
          'Content-Type': 'application/json'
        }
      });

      if (!response.ok) {
        throw new Error(`Failed to fetch tags: ${response.status}`);
      }

      const data = await response.json();
      const fetchedTags = data.data || [];
      
      setTags(fetchedTags);
      setFilteredTags(fetchedTags);
    } catch (error) {
      console.error('Fetch tags error:', error);
      addNotification({
        type: 'error',
        message: 'Failed to load tags',
      });
    } finally {
      setLoading(false);
    }
  };

  const handleCreateTag = () => {
    setSelectedTag(null);
    // pass explicit tag:null so OverlayManager renders TagModal with correct props
    openModal('tagForm', { tag: null });
  };

  const handleEditTag = (tag) => {
    setSelectedTag(tag);
    // pass the tag to the modal via admin modal system
    openModal('tagForm', { tag });
  };

  const handleDeleteTag = (tag) => {
    openModal('confirmation', {
      title: 'Delete Tag',
      message: `Are you sure you want to permanently delete "${tag.name}"? This action cannot be undone.`,
      type: 'danger',
      onConfirm: async () => {
        try {
          const response = await fetch(
            `${process.env.NEXT_PUBLIC_API_URL}/admin/tags/${tag._id}`,
            {
              method: 'DELETE',
              credentials: 'include',
              headers: { 'Content-Type': 'application/json' }
            }
          );

          if (!response.ok) throw new Error('Delete failed');

          addNotification({
            type: 'success',
            message: 'Tag deleted permanently',
          });
          fetchTags();
        } catch (error) {
          console.error('Delete error:', error);
          addNotification({
            type: 'error',
            message: 'Failed to delete tag',
          });
        }
      },
    });
  };

  const handleToggleStatus = (tag) => {
    openModal('confirmation', {
      title: `${tag.isActive ? 'Disable' : 'Enable'} Tag`,
      message: `Are you sure you want to ${tag.isActive ? 'disable' : 'enable'} "${tag.name}"?`,
      type: 'warning',
      onConfirm: async () => {
        try {
          // Use admin enable/disable endpoints instead of PATCH on public route
          const endpoint = tag.isActive
            ? `${process.env.NEXT_PUBLIC_API_URL}/admin/tags/${tag._id}/disable`
            : `${process.env.NEXT_PUBLIC_API_URL}/admin/tags/${tag._id}/enable`;

          const response = await fetch(endpoint, {
            method: 'POST',
            credentials: 'include',
            headers: { 'Content-Type': 'application/json' }
          });

          if (!response.ok) throw new Error('Update failed');

          addNotification({
            type: 'success',
            message: `Tag ${tag.isActive ? 'disabled' : 'enabled'} successfully`,
          });
          fetchTags();
        } catch (error) {
          console.error('Toggle error:', error);
          addNotification({
            type: 'error',
            message: `Failed to ${tag.isActive ? 'disable' : 'enable'} tag`,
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
            <TagIcon className="w-8 h-8" />
            Tag Management
          </h1>
          <p className="text-red-300 mt-1 text-sm sm:text-base">Manage product tags and labels</p>
        </div>
        <button
          onClick={handleCreateTag}
          className="flex items-center justify-center gap-2 px-4 py-3 bg-red-600 hover:bg-red-700 text-white text-sm font-semibold rounded-lg transition-colors whitespace-nowrap"
        >
          <Plus className="w-4 h-4" />
          New Tag
        </button>
      </div>

      {/* Search Bar */}
      <div className="relative">
        <Search className="absolute left-4 top-3 w-5 h-5 text-red-400 pointer-events-none" />
        <input
          type="text"
          placeholder="Search tags..."
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          className="w-full pl-12 pr-4 py-3 bg-black/40 border border-red-700/30 rounded-lg text-red-50 placeholder-red-500 focus:outline-none focus:border-red-600 transition-colors"
        />
      </div>

      {/* Tags Table */}
      <div className="bg-black/40 border border-red-700/30 rounded-xl overflow-hidden">
        {loading ? (
          <div className="p-12 text-center text-red-300">Loading tags...</div>
        ) : filteredTags.length === 0 ? (
          <div className="p-12 text-center text-red-300">
            No tags found. {tags.length === 0 && <span>Create your first tag!</span>}
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead className="bg-red-600/10 border-b border-red-700/30">
                <tr>
                  <th className="px-6 py-4 text-left text-red-200 font-semibold">Name</th>
                  <th className="px-6 py-4 text-left text-red-200 font-semibold">Color</th>
                  <th className="px-6 py-4 text-left text-red-200 font-semibold">Products</th>
                  <th className="px-6 py-4 text-left text-red-200 font-semibold">Status</th>
                  <th className="px-6 py-4 text-left text-red-200 font-semibold">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-red-700/30">
                {filteredTags.map((tag) => (
                  <tr key={tag._id} className="hover:bg-red-600/5 transition-colors">
                    <td className="px-6 py-4 text-red-50 font-medium">{tag.name}</td>
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-2">
                        {tag.color && (
                          <div
                            className="w-6 h-6 rounded"
                            style={{ backgroundColor: tag.color }}
                          />
                        )}
                        <span className="text-red-200 text-sm">{tag.color || 'None'}</span>
                      </div>
                    </td>
                    <td className="px-6 py-4 text-red-200">
                      <span className="font-semibold">{tag.productCount || 0}</span> products
                    </td>
                    <td className="px-6 py-4">
                      <span
                        className={`inline-block px-3 py-1 rounded-full text-xs font-semibold ${
                          tag.isActive
                            ? 'bg-green-600/20 border border-green-700/50 text-green-300'
                            : 'bg-gray-600/20 border border-gray-700/50 text-gray-300'
                        }`}
                      >
                        {tag.isActive ? 'Active' : 'Inactive'}
                      </span>
                    </td>
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-2">
                        <button
                          onClick={() => handleToggleStatus(tag)}
                          className="p-2 hover:bg-red-600/20 rounded-lg transition-colors text-red-400"
                          title={tag.isActive ? 'Disable' : 'Enable'}
                        >
                          {tag.isActive ? (
                            <ToggleRight className="w-4 h-4" />
                          ) : (
                            <ToggleLeft className="w-4 h-4" />
                          )}
                        </button>
                        <button
                          onClick={() => handleEditTag(tag)}
                          className="p-2 hover:bg-red-600/20 rounded-lg transition-colors text-red-400"
                          title="Edit tag"
                        >
                          <Edit className="w-4 h-4" />
                        </button>
                        <button
                          onClick={() => handleDeleteTag(tag)}
                          className="p-2 hover:bg-red-600/20 rounded-lg transition-colors text-red-400"
                          title="Delete tag"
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
