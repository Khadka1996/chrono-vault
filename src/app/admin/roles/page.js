// src/app/admin/roles/page.js
/**
 * ROLES & PERMISSIONS MANAGEMENT PAGE
 * Grant and manage permissions for moderators
 * - View available permissions grouped by category
 * - Search permissions
 * - Grant/revoke permissions to moderators
 * - Set expiry dates
 * - View permission expiry status
 */

'use client';

import { useAuth } from '@/app/context/AuthContext';
import { useAdmin } from '../context/AdminContext';
import { useAdminRoute } from '../hooks/useAdminRoute';
import { useState, useEffect, useMemo } from 'react';
import { useSearchParams, useRouter } from 'next/navigation';
import {
  Shield,
  Search,
  Save,
  X,
  ChevronDown,
  ChevronUp,
  CheckCircle2,
  Circle,
  Calendar,
  AlertCircle,
  ArrowLeft,
  Users,
  Zap,
  Layers,
  Package,
  ShoppingCart,
  Gavel,
} from 'lucide-react';

const CATEGORY_ICONS = {
  'User Management': Users,
  'Security & Audit': Shield,
  'Moderation': Shield,
  'Analytics': Zap,
  'Product Management': Package,
  'Order Management': ShoppingCart,
  'Auction Management': Gavel,
  'Product Management': Layers,
  'Order Management': Layers,
  'Auction Management': Layers,
};

export default function RolesPage() {
  // Protected route - redirects to login if not authenticated/admin
  useAdminRoute('admin');
  
  const { user: currentUser } = useAuth();
  const { addNotification } = useAdmin();
  const router = useRouter();
  const searchParams = useSearchParams();
  const moderatorId = searchParams.get('moderatorId');
  const moderatorUsername = searchParams.get('username');

  // State
  const [moderator, setModerator] = useState(null);
  const [availablePermissions, setAvailablePermissions] = useState({});
  const [currentPermissions, setCurrentPermissions] = useState([]);
  const [selectedPermissions, setSelectedPermissions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  const [expandedCategories, setExpandedCategories] = useState({});
  const [expiryDate, setExpiryDate] = useState('');
  const [notes, setNotes] = useState('');

  // Fetch data on mount
  useEffect(() => {
    if (moderatorId) {
      fetchModerator();
      fetchAvailablePermissions();
    } else {
      addNotification({
        type: 'error',
        message: 'No moderator selected',
      });
      router.push('/admin/moderators');
    }
  }, [moderatorId]);

  const fetchModerator = async () => {
    try {
      setLoading(true);
      const response = await fetch(
        `${process.env.NEXT_PUBLIC_API_URL}/admin/users/${moderatorId}/details`,
        {
          credentials: 'include',
          headers: {
            'Content-Type': 'application/json',
          },
        }
      );

      if (!response.ok) throw new Error('Failed to fetch moderator');

      const data = await response.json();
      setModerator(data.data);

      // Fetch moderator's current permissions
      const permResponse = await fetch(
        `${process.env.NEXT_PUBLIC_API_URL}/admin/moderators/${moderatorId}/permissions`,
        {
          credentials: 'include',
          headers: {
            'Content-Type': 'application/json',
          },
        }
      );

      if (permResponse.ok) {
        const permData = await permResponse.json();
        setCurrentPermissions(permData.data?.permissions || []);
        setSelectedPermissions(permData.data?.permissions || []);
      }
    } catch (error) {
      console.error('Error fetching moderator:', error);
      addNotification({
        type: 'error',
        message: 'Failed to load moderator details',
      });
    } finally {
      setLoading(false);
    }
  };

  const fetchAvailablePermissions = async () => {
    try {
      const response = await fetch(
        `${process.env.NEXT_PUBLIC_API_URL}/admin/permissions/available`,
        {
          credentials: 'include',
          headers: {
            'Content-Type': 'application/json',
          },
        }
      );

      if (!response.ok) throw new Error('Failed to fetch permissions');

      const data = await response.json();
      setAvailablePermissions(data.data?.byCategory || {});
      // Expand all categories by default
      const categories = data.data?.byCategory || {};
      setExpandedCategories(
        Object.keys(categories).reduce((acc, cat) => {
          acc[cat] = true;
          return acc;
        }, {})
      );
    } catch (error) {
      console.error('Error fetching permissions:', error);
      addNotification({
        type: 'warning',
        message: 'Failed to load available permissions',
      });
    }
  };

  const handleSavePermissions = async () => {
    try {
      setSaving(true);

      // Check if permissions changed
      const added = selectedPermissions.filter(p => !currentPermissions.includes(p));
      const removed = currentPermissions.filter(p => !selectedPermissions.includes(p));

      // Grant new permissions
      if (added.length > 0) {
        const grantBody = {
          permissions: added,
        };
        // Only include expiresAt if it has a value
        if (expiryDate) {
          grantBody.expiresAt = expiryDate;
        }
        // Only include notes if it has a value
        if (notes) {
          grantBody.notes = notes;
        }

        const grantResponse = await fetch(
          `${process.env.NEXT_PUBLIC_API_URL}/admin/moderators/${moderatorId}/permissions/grant`,
          {
            method: 'POST',
            credentials: 'include',
            headers: {
              'Content-Type': 'application/json',
            },
            body: JSON.stringify(grantBody),
          }
        );

        if (!grantResponse.ok) throw new Error('Failed to grant permissions');
      }

      // Revoke removed permissions
      if (removed.length > 0) {
        const revokeBody = {
          permissions: removed,
        };
        // Only include reason if notes has a value
        if (notes) {
          revokeBody.reason = notes;
        }

        const revokeResponse = await fetch(
          `${process.env.NEXT_PUBLIC_API_URL}/admin/moderators/${moderatorId}/permissions/revoke`,
          {
            method: 'DELETE',
            credentials: 'include',
            headers: {
              'Content-Type': 'application/json',
            },
            body: JSON.stringify(revokeBody),
          }
        );

        if (!revokeResponse.ok) throw new Error('Failed to revoke permissions');
      }

      if (added.length === 0 && removed.length === 0) {
        addNotification({
          type: 'info',
          message: 'No changes made',
        });
      } else {
        addNotification({
          type: 'success',
          message: `✓ Permissions updated: +${added.length} granted, -${removed.length} revoked`,
        });
      }

      // Refresh and go back
      setTimeout(() => {
        router.push('/admin/moderators');
      }, 1000);
    } catch (error) {
      console.error('Error saving permissions:', error);
      addNotification({
        type: 'error',
        message: 'Failed to save permissions',
      });
    } finally {
      setSaving(false);
    }
  };

  const togglePermission = (permissionKey) => {
    setSelectedPermissions(prev => {
      if (prev.includes(permissionKey)) {
        return prev.filter(p => p !== permissionKey);
      } else {
        return [...prev, permissionKey];
      }
    });
  };

  const toggleCategory = (category) => {
    setExpandedCategories(prev => ({
      ...prev,
      [category]: !prev[category],
    }));
  };

  const toggleSelectAll = () => {
    const totalPerms = Object.values(availablePermissions).reduce((total, permsArray) => 
      total + (Array.isArray(permsArray) ? permsArray.length : 0), 0);
    
    if (selectedPermissions.length === totalPerms) {
      setSelectedPermissions([]);
    } else {
      const allPermissions = [];
      Object.values(availablePermissions).forEach(permsArray => {
        if (Array.isArray(permsArray)) {
          permsArray.forEach(perm => {
            allPermissions.push(perm.permission || perm);
          });
        }
      });
      setSelectedPermissions(allPermissions);
    }
  };

  // Filter permissions by search term
  const filteredPermissions = useMemo(() => {
    if (!searchTerm) return availablePermissions;

    const filtered = {};
    Object.entries(availablePermissions).forEach(([category, permsArray]) => {
      const categoryMatches = category.toLowerCase().includes(searchTerm.toLowerCase());
      
      const filteredPerms = Array.isArray(permsArray) 
        ? permsArray.filter(perm => {
            const permKey = perm.permission || '';
            const permDesc = perm.description || '';
            return permKey.toLowerCase().includes(searchTerm.toLowerCase()) || 
                   permDesc.toLowerCase().includes(searchTerm.toLowerCase());
          })
        : [];

      if (categoryMatches || filteredPerms.length > 0) {
        filtered[category] = categoryMatches ? permsArray : filteredPerms;
      }
    });
    return filtered;
  }, [availablePermissions, searchTerm]);

  // Calculate totals - must be before early returns
  const totalPermissions = useMemo(() => {
    return Object.values(availablePermissions).reduce((total, permsArray) => {
      return total + (Array.isArray(permsArray) ? permsArray.length : 0);
    }, 0);
  }, [availablePermissions]);
  
  const allSelected = selectedPermissions.length === totalPermissions;
  const hasChanges = selectedPermissions.sort().join(',') !== currentPermissions.sort().join(',');

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-900 via-blue-900 to-slate-900 flex items-center justify-center">
        <div className="text-center space-y-4">
          <div className="animate-spin text-blue-500">⏳</div>
          <p className="text-blue-300">Loading permissions...</p>
        </div>
      </div>
    );
  }

  if (!moderator) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-900 via-blue-900 to-slate-900 flex items-center justify-center p-4">
        <div className="text-center space-y-4 bg-black/40 border border-red-700/30 rounded-xl p-8">
          <AlertCircle className="w-12 h-12 text-red-500 mx-auto" />
          <div>
            <p className="text-red-300 font-semibold">Moderator not found</p>
            <p className="text-red-400 text-sm mt-1">Please select a valid moderator</p>
          </div>
          <button
            onClick={() => router.push('/admin/moderators')}
            className="mt-4 px-6 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg transition-colors inline-flex items-center gap-2"
          >
            <ArrowLeft className="w-4 h-4" />
            Back to Moderators
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-blue-900 to-slate-900">
      {/* Fixed Header */}
      <div className="sticky top-0 z-40 bg-black/80 backdrop-blur-xl border-b border-blue-700/20">
        <div className="px-6 py-4 max-w-7xl mx-auto">
          <div className="flex items-center justify-between gap-4">
            <div className="flex items-center gap-3 min-w-0">
              <button
                onClick={() => router.push('/admin/moderators')}
                className="p-2 hover:bg-blue-600/20 rounded-lg transition-colors text-blue-400 flex-shrink-0"
                title="Back to Moderators"
              >
                <ArrowLeft className="w-5 h-5" />
              </button>
              <div className="p-2.5 bg-gradient-to-br from-blue-600 to-blue-700 rounded-lg flex-shrink-0 shadow-lg">
                <Shield className="w-5 h-5 text-blue-50" />
              </div>
              <div className="min-w-0">
                <h1 className="text-xl font-bold text-blue-50">Manage Permissions</h1>
                <p className="text-xs text-blue-300 truncate">
                  <span className="font-semibold text-blue-100">{moderator.username}</span> - {moderator.email}
                </p>
              </div>
            </div>

            <div className="flex items-center gap-2 flex-shrink-0">
              <button
                onClick={handleSavePermissions}
                disabled={!hasChanges || saving}
                className="flex items-center gap-2 px-4 py-2 bg-gradient-to-r from-green-600 to-green-700 hover:from-green-700 hover:to-green-800 text-white text-sm font-semibold rounded-lg transition-all disabled:opacity-50 disabled:cursor-not-allowed shadow-lg"
              >
                <Save className="w-4 h-4" />
                {saving ? 'Saving...' : 'Save'}
              </button>
              <button
                onClick={() => router.push('/admin/moderators')}
                className="p-2 hover:bg-red-600/20 rounded-lg transition-colors text-red-300"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Main Content */}
      <div className="px-6 py-8 max-w-7xl mx-auto space-y-6">
        {/* Statistics Cards */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <div className="bg-gradient-to-br from-blue-600/20 to-blue-600/10 border border-blue-700/40 rounded-xl p-4 hover:border-blue-700/60 transition-colors">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-xs text-blue-400 font-semibold uppercase tracking-wide">Total</p>
                <p className="text-3xl font-bold text-blue-50 mt-2">{totalPermissions}</p>
              </div>
              <Shield className="w-10 h-10 text-blue-500/30" />
            </div>
          </div>

          <div className="bg-gradient-to-br from-green-600/20 to-green-600/10 border border-green-700/40 rounded-xl p-4 hover:border-green-700/60 transition-colors">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-xs text-green-400 font-semibold uppercase tracking-wide">Selected</p>
                <p className="text-3xl font-bold text-green-50 mt-2">{selectedPermissions.length}</p>
              </div>
              <CheckCircle2 className="w-10 h-10 text-green-500/30" />
            </div>
          </div>

          <div className="bg-gradient-to-br from-yellow-600/20 to-yellow-600/10 border border-yellow-700/40 rounded-xl p-4 hover:border-yellow-700/60 transition-colors">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-xs text-yellow-400 font-semibold uppercase tracking-wide">Status</p>
                <p className="text-sm font-semibold text-yellow-50 mt-2">{hasChanges ? '⚠ Modified' : '✓ No Changes'}</p>
              </div>
              <Zap className="w-10 h-10 text-yellow-500/30" />
            </div>
          </div>

          <div className="bg-gradient-to-br from-purple-600/20 to-purple-600/10 border border-purple-700/40 rounded-xl p-4 hover:border-purple-700/60 transition-colors">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-xs text-purple-400 font-semibold uppercase tracking-wide">Coverage</p>
                <p className="text-3xl font-bold text-purple-50 mt-2">
                  {totalPermissions > 0 ? Math.round((selectedPermissions.length / totalPermissions) * 100) : 0}%
                </p>
              </div>
              <Users className="w-10 h-10 text-purple-500/30" />
            </div>
          </div>
        </div>

        {/* Controls */}
        <div className="space-y-4">
          <div className="flex flex-col gap-4 lg:flex-row">
            {/* Search Bar */}
            <div className="flex-1 flex items-center gap-3 bg-black/40 border border-blue-700/30 rounded-lg px-4 py-3 hover:border-blue-700/50 transition-colors">
              <Search className="w-5 h-5 text-blue-400 flex-shrink-0" />
              <input
                type="text"
                placeholder="Search permissions by name or description..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="bg-transparent border-none outline-none flex-1 text-sm text-blue-50 placeholder-blue-400"
              />
              {searchTerm && (
                <button
                  onClick={() => setSearchTerm('')}
                  className="text-blue-400 hover:text-blue-300 transition-colors"
                >
                  <X className="w-4 h-4" />
                </button>
              )}
            </div>

            {/* Expiry Date */}
            <div className="flex items-center gap-3 bg-black/40 border border-blue-700/30 rounded-lg px-4 py-3 hover:border-blue-700/50 transition-colors">
              <Calendar className="w-5 h-5 text-blue-400 flex-shrink-0" />
              <input
                type="date"
                value={expiryDate}
                onChange={(e) => setExpiryDate(e.target.value)}
                className="bg-transparent border-none outline-none text-sm text-blue-50"
              />
            </div>
          </div>

          {/* Notes */}
          <div className="bg-black/40 border border-blue-700/30 rounded-lg p-4 hover:border-blue-700/50 transition-colors">
            <label className="text-xs font-semibold text-blue-300 uppercase tracking-wide mb-2 block">Optional Notes</label>
            <textarea
              placeholder="Add notes about these permission changes..."
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              className="w-full bg-transparent border-none outline-none text-sm text-blue-50 placeholder-blue-400 resize-none"
              rows="2"
            />
          </div>
        </div>

        {/* Select All Button */}
        <div className="bg-gradient-to-r from-blue-600/10 to-blue-600/5 border border-blue-700/30 rounded-lg p-4 flex items-center justify-between hover:border-blue-700/50 transition-colors">
          <button
            onClick={toggleSelectAll}
            className="flex items-center gap-3 text-blue-300 hover:text-blue-200 transition-colors group"
          >
            {allSelected ? (
              <CheckCircle2 className="w-5 h-5 text-green-500 group-hover:text-green-400 transition-colors" />
            ) : (
              <Circle className="w-5 h-5 text-blue-400 group-hover:text-blue-300 transition-colors" />
            )}
            <span className="text-sm font-semibold">
              {allSelected ? 'Deselect All Permissions' : 'Select All Permissions'}
            </span>
          </button>
          <span className="text-xs text-blue-400 bg-blue-600/20 px-3 py-1.5 rounded-full font-medium">
            {selectedPermissions.length}/{totalPermissions}
          </span>
        </div>

        {/* Permissions List */}
        <div className="space-y-4 max-h-[calc(100vh-500px)] overflow-y-auto pr-2">
          {Object.entries(filteredPermissions).length === 0 ? (
            <div className="bg-black/40 border border-blue-700/30 rounded-xl p-12 text-center">
              <AlertCircle className="w-12 h-12 text-blue-400/30 mx-auto mb-3" />
              <p className="text-blue-300">No permissions found matching your search</p>
            </div>
          ) : (
            Object.entries(filteredPermissions).map(([category, permissions]) => {
              const IconComponent = CATEGORY_ICONS[category] || Shield;
              return (
                <div
                  key={category}
                  className="bg-black/40 border border-blue-700/30 rounded-xl overflow-hidden hover:border-blue-700/50 transition-colors"
                >
                  {/* Category Header */}
                  <button
                    onClick={() => toggleCategory(category)}
                    className="w-full flex items-center justify-between p-4 hover:bg-blue-600/10 transition-colors group"
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      <IconComponent className="w-5 h-5 text-blue-400 flex-shrink-0 group-hover:text-blue-300 transition-colors" />
                      <span className="font-semibold text-blue-100 group-hover:text-blue-50 transition-colors truncate">
                        {category}
                      </span>
                      <span className="text-xs text-blue-400 bg-blue-600/20 px-2 py-0.5 rounded-full flex-shrink-0">
                        {permissions.length}
                      </span>
                    </div>
                    {expandedCategories[category] ? (
                      <ChevronUp className="w-5 h-5 text-blue-400 flex-shrink-0" />
                    ) : (
                      <ChevronDown className="w-5 h-5 text-blue-400 flex-shrink-0" />
                    )}
                  </button>

                  {/* Category Permissions */}
                  {expandedCategories[category] && (
                    <div className="border-t border-blue-700/30 divide-y divide-blue-700/30">
                      {permissions.map((perm) => {
                        // Handle both string and object formats
                        const permissionKey = perm.permission || perm;
                        const permissionDesc = perm.description || '';
                        
                        const isSelected = selectedPermissions.includes(permissionKey);

                        return (
                          <button
                            key={`${category}-${permissionKey}`}
                            onClick={() => togglePermission(permissionKey)}
                            className="w-full flex items-start gap-3 p-4 hover:bg-blue-600/10 transition-colors text-left group"
                          >
                            <div className="mt-1 flex-shrink-0">
                              {isSelected ? (
                                <CheckCircle2 className="w-5 h-5 text-green-500 group-hover:text-green-400 transition-colors" />
                              ) : (
                                <Circle className="w-5 h-5 text-blue-400 group-hover:text-blue-300 transition-colors" />
                              )}
                            </div>
                            <div className="flex-1 min-w-0">
                              <p className="text-sm font-medium text-blue-100 break-words group-hover:text-blue-50 transition-colors">
                                {permissionKey}
                              </p>
                              {permissionDesc && (
                                <p className="text-xs text-blue-400 mt-1">
                                  {permissionDesc}
                                </p>
                              )}
                            </div>
                          </button>
                        );
                      })}
                    </div>
                  )}
                </div>
              );
            })
          )}
        </div>

        {/* Footer Actions */}
        <div className="sticky bottom-0 bg-gradient-to-t from-slate-900 via-slate-900 to-transparent pt-6 pb-4 flex gap-3 justify-between">
          <button
            onClick={() => router.push('/admin/moderators')}
            className="px-6 py-2.5 bg-blue-600/20 hover:bg-blue-600/30 text-blue-300 text-sm font-medium rounded-lg transition-colors border border-blue-700/30"
          >
            Cancel
          </button>
          <button
            onClick={handleSavePermissions}
            disabled={!hasChanges || saving}
            className="px-6 py-2.5 bg-gradient-to-r from-green-600 to-green-700 hover:from-green-700 hover:to-green-800 text-white text-sm font-semibold rounded-lg transition-all disabled:opacity-50 disabled:cursor-not-allowed shadow-lg"
          >
            {saving ? 'Saving Changes...' : 'Save Changes'}
          </button>
        </div>
      </div>
    </div>
  );
}
