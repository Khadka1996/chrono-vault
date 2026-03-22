// src/app/admin/moderators/page.js
/**
 * MODERATOR MANAGEMENT PAGE
 * List all moderators with full admin capabilities
 * - Search & filter moderators
 * - Grant/revoke permissions
 * - View moderator permissions
 * - Set permission expiry
 * - Manage moderator access
 * - View moderator activity
 */

'use client';

import { useAuth } from '@/app/context/AuthContext';
import { useAdmin } from '../context/AdminContext';
import { useAdminRoute } from '../hooks/useAdminRoute';
import { useState, useEffect, useMemo } from 'react';
import {
  Shield,
  Search,
  Filter,
  Download,
  RefreshCw,
  Lock,
  Unlock,
  LogOut,
  Eye,
  History,
  Key,
  Calendar,
  Clock,
  CheckCircle,
  XCircle,
  AlertCircle,
  UserPlus,
  MoreVertical,
  ChevronDown,
  ChevronUp,
  Users,
  Activity,
  Settings,
  ShieldCheck,
  ShieldOff,
} from 'lucide-react';

export default function ModeratorsPage() {
  // Protected route - redirects to login if not authenticated/admin
  useAdminRoute('admin');
  
  const { user: currentUser } = useAuth();
  const { openModal, addNotification } = useAdmin();
  const [moderators, setModerators] = useState([]);
  const [filteredModerators, setFilteredModerators] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [selectedMod, setSelectedMod] = useState(null);
  const [modDetails, setModDetails] = useState(null);
  const [permissions, setPermissions] = useState([]);
  const [loadingDetails, setLoadingDetails] = useState(false);
  
  // Filters
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('all'); // all, active, inactive
  const [permissionFilter, setPermissionFilter] = useState('all'); // all, has-permissions, no-permissions
  const [expiryFilter, setExpiryFilter] = useState('all'); // all, active, expired, never
  const [sortBy, setSortBy] = useState('recent'); // recent, name, permissions, expiry
  const [sortOrder, setSortOrder] = useState('desc');
  const [showFilters, setShowFilters] = useState(false);

  // Fetch moderators on mount
  useEffect(() => {
    fetchModerators();
    fetchAvailablePermissions();
  }, []);

  // Apply filters whenever filter state changes
  useEffect(() => {
    applyFilters();
  }, [moderators, searchTerm, statusFilter, permissionFilter, expiryFilter, sortBy, sortOrder]);

  const fetchModerators = async () => {
    try {
      setLoading(true);
      // Fetch from backend API - get moderators with their permissions
      const response = await fetch(
        `${process.env.NEXT_PUBLIC_API_URL}/admin/moderators/with-permissions?limit=200`, 
        {
          credentials: 'include',
          headers: {
            'Content-Type': 'application/json',
          },
        }
      );

      if (!response.ok) {
        if (response.status === 401) {
          addNotification({
            type: 'error',
            message: 'Session expired. Please login again.',
          });
          return;
        }
        throw new Error('Failed to fetch moderators');
      }

      const data = await response.json();
      const modsList = data.data || [];
      
      setModerators(modsList);
    } catch (error) {
      console.error('Moderators fetch error:', error);
      addNotification({
        type: 'error',
        message: error.message || 'Failed to load moderators',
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
      setPermissions(data.data?.all || []);
    } catch (error) {
      console.error('Permissions fetch error:', error);
      addNotification({
        type: 'warning',
        message: 'Failed to load permissions list',
      });
    }
  };

  const fetchModeratorDetails = async (moderatorId) => {
    try {
      setLoadingDetails(true);
      const response = await fetch(
        `${process.env.NEXT_PUBLIC_API_URL}/admin/moderators/${moderatorId}/permissions`,
        {
          credentials: 'include',
          headers: {
            'Content-Type': 'application/json',
          },
        }
      );

      if (!response.ok) throw new Error('Failed to fetch moderator details');
      
      const data = await response.json();
      setModDetails(data.data);
    } catch (error) {
      console.error('Moderator details fetch error:', error);
      addNotification({
        type: 'error',
        message: 'Failed to load moderator details',
      });
    } finally {
      setLoadingDetails(false);
    }
  };

  const applyFilters = () => {
    let result = [...moderators];
    
    // Apply search filter
    if (searchTerm) {
      const term = searchTerm.toLowerCase();
      result = result.filter(
        (m) =>
          m.username?.toLowerCase().includes(term) ||
          m.email?.toLowerCase().includes(term) ||
          m.fullName?.toLowerCase().includes(term)
      );
    }
    
    // Apply status filter
    if (statusFilter !== 'all') {
      result = result.filter(m => 
        statusFilter === 'active' ? m.active : !m.active
      );
    }
    
    // Apply permission filter
    if (permissionFilter !== 'all') {
      if (permissionFilter === 'has-permissions') {
        result = result.filter(m => m.permissions?.length > 0);
      } else if (permissionFilter === 'no-permissions') {
        result = result.filter(m => !m.permissions || m.permissions.length === 0);
      }
    }
    
    // Apply expiry filter
    if (expiryFilter !== 'all') {
      result = result.filter(m => {
        if (!m.expiresAt) return expiryFilter === 'never';
        const now = new Date();
        const expiry = new Date(m.expiresAt);
        if (expiryFilter === 'active') return expiry > now;
        if (expiryFilter === 'expired') return expiry <= now;
        return true;
      });
    }
    
    // Apply sorting
    result.sort((a, b) => {
      let aValue, bValue;
      
      switch(sortBy) {
        case 'name':
          aValue = a.username?.toLowerCase() || '';
          bValue = b.username?.toLowerCase() || '';
          break;
        case 'permissions':
          aValue = a.permissions?.length || 0;
          bValue = b.permissions?.length || 0;
          break;
        case 'expiry':
          aValue = m.expiresAt ? new Date(m.expiresAt).getTime() : Infinity;
          bValue = m.expiresAt ? new Date(m.expiresAt).getTime() : Infinity;
          break;
        case 'recent':
        default:
          aValue = new Date(a.grantedAt || a.createdAt || 0).getTime();
          bValue = new Date(b.grantedAt || b.createdAt || 0).getTime();
          break;
      }
      
      return sortOrder === 'desc' ? bValue - aValue : aValue - bValue;
    });
    
    setFilteredModerators(result);
  };

  const handleRefresh = async () => {
    setRefreshing(true);
    await fetchModerators();
    setRefreshing(false);
    addNotification({
      type: 'success',
      message: 'Moderator list refreshed',
    });
  };

  const handleViewDetails = async (moderator) => {
    setSelectedMod(moderator);
    await fetchModeratorDetails(moderator.moderatorId || moderator._id);
    openModal('moderatorDetail', {
      moderator,
      details: modDetails,
      availablePermissions: permissions,
      onAction: async (action, data) => {
        switch(action) {
          case 'grant-permissions':
            await handleGrantPermissions(moderator, data.permissions, data.options);
            break;
          case 'revoke-permissions':
            await handleRevokePermissions(moderator, data.permissions, data.reason);
            break;
          case 'lock':
            await handleLockModerator(moderator);
            break;
          case 'force-logout':
            await handleForceLogout(moderator);
            break;
          case 'view-history':
            await handleViewLoginHistory(moderator);
            break;
          case 'view-audit':
            await handleViewAuditTrail(moderator);
            break;
          case 'demote-to-user':
            await handleDemoteToUser(moderator);
            break;
          case 'renew-permissions':
            await handleRenewPermissions(moderator, data.days);
            break;
          case 'view-permissions':
            await handleViewPermissions(moderator);
            break;
        }
      },
    });
  };

  const handleEditModerator = (moderator) => {
    const moderatorId = moderator.moderatorId || moderator._id;
    if (!moderatorId) {
      addNotification({
        type: 'error',
        message: 'Moderator ID is missing',
      });
      return;
    }
    
    // Open edit modal with moderator details
    openModal('editModerator', {
      user: moderator,
      onSave: async (updatedData) => {
        try {
          const response = await fetch(
            `${process.env.NEXT_PUBLIC_API_URL}/admin/users/${moderatorId}`,
            {
              method: 'PUT',
              credentials: 'include',
              headers: {
                'Content-Type': 'application/json',
              },
              body: JSON.stringify(updatedData),
            }
          );

          if (!response.ok) throw new Error('Failed to update moderator');

          addNotification({
            type: 'success',
            message: 'Moderator updated successfully',
          });

          // Update local state
          setModerators(prev => prev.map(m => (m.moderatorId || m._id) === moderatorId ? { ...m, ...updatedData } : m));
        } catch (error) {
          addNotification({
            type: 'error',
            message: 'Failed to update moderator',
          });
        }
      }
    });
  };

  const handleGrantPermissions = async (moderator, permissionList, options = {}) => {
    // Navigate to roles page for detailed permission management
    if (typeof window !== 'undefined') {
      window.location.href = `/admin/roles?moderatorId=${moderator.moderatorId || moderator._id}&username=${moderator.username}`;
    }
  };

  const handleRevokePermissions = async (moderator, permissionList, reason) => {
    if (!permissionList || permissionList.length === 0) {
      addNotification({
        type: 'warning',
        message: 'Select permissions to revoke',
      });
      return;
    }

    openModal('confirmation', {
      title: 'Revoke Permissions',
      message: `Are you sure you want to revoke ${permissionList.length} permission(s) from ${moderator.username}?`,
      type: 'warning',
      confirmText: 'Revoke Permissions',
      onConfirm: async () => {
        try {
          const response = await fetch(
            `${process.env.NEXT_PUBLIC_API_URL}/admin/moderators/${moderator.moderatorId || moderator._id}/permissions/revoke`,
            {
              method: 'DELETE',
              credentials: 'include',
              headers: {
                'Content-Type': 'application/json',
              },
              body: JSON.stringify({
                permissions: permissionList,
                reason: reason || 'Admin action',
              }),
            }
          );

          if (!response.ok) throw new Error('Failed to revoke permissions');

          addNotification({
            type: 'success',
            message: `Revoked ${permissionList.length} permission(s) from ${moderator.username}`,
          });
          
          fetchModerators();
        } catch (error) {
          addNotification({
            type: 'error',
            message: 'Failed to revoke permissions',
          });
        }
      },
    });
  };

  const handleLockModerator = async (moderator) => {
    openModal('confirmation', {
      title: `${moderator.active ? 'Lock' : 'Unlock'} Moderator`,
      message: `Are you sure you want to ${moderator.active ? 'lock' : 'unlock'} ${moderator.username}?`,
      type: 'warning',
      confirmText: moderator.active ? 'Lock Moderator' : 'Unlock Moderator',
      onConfirm: async () => {
        try {
          const response = await fetch(
            `${process.env.NEXT_PUBLIC_API_URL}/admin/users/${moderator.moderatorId || moderator._id}/lock`,
            {
              method: 'POST',
              credentials: 'include',
              headers: {
                'Content-Type': 'application/json',
              },
              body: JSON.stringify({
                lock: moderator.active,
                reason: prompt('Reason for action (optional):') || 'Admin action'
              }),
            }
          );

          if (!response.ok) throw new Error('Failed to update moderator status');

          addNotification({
            type: 'success',
            message: `Moderator ${moderator.active ? 'locked' : 'unlocked'} successfully`,
          });
          
          fetchModerators();
        } catch (error) {
          addNotification({
            type: 'error',
            message: 'Failed to update moderator status',
          });
        }
      },
    });
  };

  const handleForceLogout = async (moderator) => {
    openModal('confirmation', {
      title: 'Force Logout Moderator',
      message: `Are you sure you want to force logout ${moderator.username}? This will invalidate all their active sessions.`,
      type: 'danger',
      confirmText: 'Force Logout',
      showExtra: true,
      extraLabel: 'Also clear trusted devices?',
      onConfirm: async (shouldClearDevices) => {
        try {
          const response = await fetch(
            `${process.env.NEXT_PUBLIC_API_URL}/admin/users/${moderator.moderatorId || moderator._id}/force-logout`,
            {
              method: 'POST',
              credentials: 'include',
              headers: {
                'Content-Type': 'application/json',
              },
              body: JSON.stringify({
                clearDevices: shouldClearDevices || false,
                reason: 'Forced logout by admin'
              }),
            }
          );

          if (!response.ok) throw new Error('Failed to force logout');

          addNotification({
            type: 'success',
            message: `Moderator force logged out${shouldClearDevices ? ' and trusted devices cleared' : ''}`,
          });
        } catch (error) {
          addNotification({
            type: 'error',
            message: 'Failed to force logout moderator',
          });
        }
      },
    });
  };

  const handleViewLoginHistory = async (moderator) => {
    try {
      const response = await fetch(
        `${process.env.NEXT_PUBLIC_API_URL}/admin/users/${moderator.moderatorId || moderator._id}/login-history?limit=50`,
        {
          credentials: 'include',
          headers: {
            'Content-Type': 'application/json',
          },
        }
      );

      if (!response.ok) throw new Error('Failed to fetch login history');
      
      const data = await response.json();
      
      openModal('loginHistory', {
        user: moderator,
        history: data.data,
        pagination: data.pagination,
      });
    } catch (error) {
      addNotification({
        type: 'error',
        message: 'Failed to load login history',
      });
    }
  };

  const handleViewAuditTrail = async (moderator) => {
    try {
      console.log('Fetching audit trail for:', moderator);
      
      const response = await fetch(
        `${process.env.NEXT_PUBLIC_API_URL}/audit/user/${moderator.moderatorId || moderator._id}?limit=50`,
        {
          credentials: 'include',
          headers: {
            'Content-Type': 'application/json',
          },
        }
      );

      console.log('Audit trail response status:', response.status);

      if (!response.ok) {
        const errorData = await response.json();
        console.error('Error response:', errorData);
        throw new Error(errorData.message || `Failed to fetch audit trail (${response.status})`);
      }
      
      const data = await response.json();
      console.log('Audit trail data received:', data);
      
      openModal('auditTrailModerator', {
        user: moderator,
        auditTrail: data.auditTrail || [],
        statistics: {
          totalActions: data.statistics?.totalEvents || 0,
          lastAction: data.statistics?.activityTrend?.[data.statistics?.activityTrend?.length - 1]?.timestamp,
          highSeverity: data.statistics?.bySeverity?.find(s => s._id === 'high')?.count || 0,
        },
      });
    } catch (error) {
      console.error('Audit trail error:', error);
      addNotification({
        type: 'error',
        message: error.message || 'Failed to load audit trail',
      });
    }
  };

  const handleDemoteToUser = async (moderator) => {
    if (moderator.moderatorId === currentUser._id || moderator._id === currentUser._id) {
      addNotification({
        type: 'warning',
        message: 'Cannot demote yourself',
      });
      return;
    }

    openModal('confirmation', {
      title: 'Demote to Regular User',
      message: `Demote ${moderator.username} from moderator to regular user? This will revoke all their permissions.`,
      type: 'danger',
      confirmText: 'Demote to User',
      onConfirm: async () => {
        try {
          // First revoke all permissions
          const revokeResponse = await fetch(
            `${process.env.NEXT_PUBLIC_API_URL}/admin/moderators/${moderator.moderatorId || moderator._id}/permissions/revoke`,
            {
              method: 'DELETE',
              credentials: 'include',
              headers: {
                'Content-Type': 'application/json',
              },
              body: JSON.stringify({
                permissions: moderator.permissions || [],
                reason: 'Demoted to regular user',
              }),
            }
          );

          if (!revokeResponse.ok) throw new Error('Failed to revoke permissions');

          // Then change role to user
          const roleResponse = await fetch(
            `${process.env.NEXT_PUBLIC_API_URL}/admin/users/${moderator.moderatorId || moderator._id}/change-role`,
            {
              method: 'POST',
              credentials: 'include',
              headers: {
                'Content-Type': 'application/json',
              },
              body: JSON.stringify({ newRole: 'user', reason: 'Demoted to regular user' }),
            }
          );

          if (!roleResponse.ok) throw new Error('Failed to change role');

          addNotification({
            type: 'success',
            message: 'Moderator demoted to regular user successfully',
          });
          
          fetchModerators();
        } catch (error) {
          addNotification({
            type: 'error',
            message: 'Failed to demote moderator',
          });
        }
      },
    });
  };

  const handleRenewPermissions = async (moderator, days = 30) => {
    openModal('confirmation', {
      title: 'Renew Permissions',
      message: `Renew ${moderator.username}'s permissions for ${days} days?`,
      type: 'info',
      confirmText: 'Renew Permissions',
      onConfirm: async () => {
        try {
          const response = await fetch(
            `${process.env.NEXT_PUBLIC_API_URL}/admin/moderators/${moderator.moderatorId || moderator._id}/permissions/renew`,
            {
              method: 'POST',
              credentials: 'include',
              headers: {
                'Content-Type': 'application/json',
              },
              body: JSON.stringify({
                days: days,
                reason: 'Permission renewal',
              }),
            }
          );

          if (!response.ok) throw new Error('Failed to renew permissions');

          addNotification({
            type: 'success',
            message: `Permissions renewed for ${days} days`,
          });
          
          fetchModerators();
        } catch (error) {
          addNotification({
            type: 'error',
            message: 'Failed to renew permissions',
          });
        }
      },
    });
  };

  const handleViewPermissions = async (moderator) => {
    // Navigate to roles page to view and manage permissions
    if (typeof window !== 'undefined') {
      window.location.href = `/admin/roles?moderatorId=${moderator.moderatorId || moderator._id}&username=${moderator.username}`;
    }
  };

  const handleExportModerators = async () => {
    try {
      const response = await fetch(
        `${process.env.NEXT_PUBLIC_API_URL}/admin/moderators/export`,
        {
          method: 'POST',
          credentials: 'include',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({
            format: 'pdf',
            includePermissions: true,
          }),
        }
      );

      if (!response.ok) throw new Error('Failed to export moderators');

      // Open PDF in new tab
      const blob = await response.blob();
      const url = window.URL.createObjectURL(blob);
      window.open(url, '_blank');

      addNotification({
        type: 'success',
        message: 'Moderators report opened. Use Ctrl+P to save as PDF',
      });
    } catch (error) {
      addNotification({
        type: 'error',
        message: 'Failed to export moderators',
      });
    }
  };

  const handleAddModerator = () => {
    // TODO: Implement add moderator modal
    addNotification({
      type: 'info',
      message: 'Add moderator feature coming soon. Use the admin API for now.',
    });
  };

  // Statistics
  const stats = useMemo(() => {
    const total = moderators.length;
    const active = moderators.filter(m => m.active).length;
    const inactive = total - active;
    const withPermissions = moderators.filter(m => m.permissions?.length > 0).length;
    const expiredPermissions = moderators.filter(m => 
      m.expiresAt && new Date(m.expiresAt) <= new Date()
    ).length;
    const neverExpire = moderators.filter(m => !m.expiresAt).length;

    return {
      total,
      active,
      inactive,
      withPermissions,
      expiredPermissions,
      neverExpire,
    };
  }, [moderators]);

  return (
    <div className="px-6 py-8 space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="p-2 bg-blue-600/20 rounded-lg">
            <Shield className="w-6 h-6 text-blue-400" />
          </div>
          <div>
            <h1 className="text-2xl font-bold text-blue-50">Moderator Management</h1>
            <p className="text-sm text-blue-300">Manage moderators and their permissions</p>
          </div>
        </div>
        
        <div className="flex items-center gap-3">
          <button
            onClick={handleExportModerators}
            className="flex items-center gap-2 px-4 py-2 bg-blue-600/20 hover:bg-blue-600/30 text-blue-300 text-sm font-medium rounded-lg transition-colors border border-blue-700/30"
            title="Export Moderators"
          >
            <Download className="w-4 h-4" />
            Export
          </button>
          <button
            onClick={handleRefresh}
            disabled={refreshing}
            className="flex items-center gap-2 px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white text-sm font-semibold rounded-lg transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
          >
            <RefreshCw className={`w-4 h-4 ${refreshing ? 'animate-spin' : ''}`} />
            {refreshing ? 'Refreshing...' : 'Refresh'}
          </button>
        </div>
      </div>

      {/* Statistics Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-black/40 border border-blue-700/30 rounded-xl p-4">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-blue-400">Total Moderators</p>
              <p className="text-2xl font-bold text-blue-50">{stats.total}</p>
            </div>
            <Users className="w-8 h-8 text-blue-500/50" />
          </div>
          <div className="mt-2 text-xs text-blue-300">
            {stats.active} active • {stats.inactive} inactive
          </div>
        </div>
        
        <div className="bg-black/40 border border-blue-700/30 rounded-xl p-4">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-blue-400">With Permissions</p>
              <p className="text-2xl font-bold text-blue-50">{stats.withPermissions}</p>
            </div>
            <ShieldCheck className="w-8 h-8 text-green-500/50" />
          </div>
          <div className="mt-2 text-xs text-blue-300">
            {stats.total - stats.withPermissions} without permissions
          </div>
        </div>
        
        <div className="bg-black/40 border border-blue-700/30 rounded-xl p-4">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-blue-400">Expired Permissions</p>
              <p className="text-2xl font-bold text-blue-50">{stats.expiredPermissions}</p>
            </div>
            <ShieldOff className="w-8 h-8 text-red-500/50" />
          </div>
          <div className="mt-2 text-xs text-blue-300">
            {stats.neverExpire} never expire
          </div>
        </div>
        
        <div className="bg-black/40 border border-blue-700/30 rounded-xl p-4">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-blue-400">Last Updated</p>
              <p className="text-sm font-medium text-blue-50">
                {new Date().toLocaleTimeString()}
              </p>
            </div>
            <Calendar className="w-8 h-8 text-purple-500/50" />
          </div>
          <div className="mt-2 text-xs text-blue-300">
            Click refresh to update
          </div>
        </div>
      </div>

      {/* Search and Filter Bar */}
      <div className="space-y-4">
        <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-4 justify-between">
          <div className="flex-1 flex items-center gap-2 bg-black/40 border border-blue-700/30 rounded-lg px-4 py-3">
            <Search className="w-5 h-5 text-blue-400" />
            <input
              type="text"
              placeholder="Search moderators by username, email, or name..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="bg-transparent border-none outline-none flex-1 text-sm text-blue-50 placeholder-blue-500"
            />
          </div>
          
          <div className="flex items-center gap-3">
            <button
              onClick={() => setShowFilters(!showFilters)}
              className="flex items-center gap-2 px-4 py-3 bg-blue-600/20 hover:bg-blue-600/30 text-blue-300 text-sm font-medium rounded-lg transition-colors border border-blue-700/30"
            >
              <Filter className="w-4 h-4" />
              Filters
              {showFilters ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
            </button>
            <button
              onClick={handleAddModerator}
              className="flex items-center gap-2 px-4 py-3 bg-blue-600 hover:bg-blue-700 text-white text-sm font-semibold rounded-lg transition-colors"
            >
              <UserPlus className="w-4 h-4" />
              Add Moderator
            </button>
          </div>
        </div>

        {/* Advanced Filters (collapsible) */}
        {showFilters && (
          <div className="bg-black/40 border border-blue-700/30 rounded-xl p-4 space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
              {/* Status Filter */}
              <div>
                <label className="block text-sm font-medium text-blue-300 mb-2">Status</label>
                <select
                  value={statusFilter}
                  onChange={(e) => setStatusFilter(e.target.value)}
                  className="w-full bg-black/60 border border-blue-700/30 rounded-lg px-3 py-2 text-sm text-blue-50 focus:outline-none focus:ring-2 focus:ring-blue-500"
                >
                  <option value="all">All Status</option>
                  <option value="active">Active Only</option>
                  <option value="inactive">Inactive Only</option>
                </select>
              </div>
              
              {/* Permission Filter */}
              <div>
                <label className="block text-sm font-medium text-blue-300 mb-2">Permissions</label>
                <select
                  value={permissionFilter}
                  onChange={(e) => setPermissionFilter(e.target.value)}
                  className="w-full bg-black/60 border border-blue-700/30 rounded-lg px-3 py-2 text-sm text-blue-50 focus:outline-none focus:ring-2 focus:ring-blue-500"
                >
                  <option value="all">All Moderators</option>
                  <option value="has-permissions">With Permissions</option>
                  <option value="no-permissions">Without Permissions</option>
                </select>
              </div>
              
              {/* Expiry Filter */}
              <div>
                <label className="block text-sm font-medium text-blue-300 mb-2">Permission Expiry</label>
                <select
                  value={expiryFilter}
                  onChange={(e) => setExpiryFilter(e.target.value)}
                  className="w-full bg-black/60 border border-blue-700/30 rounded-lg px-3 py-2 text-sm text-blue-50 focus:outline-none focus:ring-2 focus:ring-blue-500"
                >
                  <option value="all">All</option>
                  <option value="active">Active (Not Expired)</option>
                  <option value="expired">Expired</option>
                  <option value="never">Never Expire</option>
                </select>
              </div>
              
              {/* Sort By */}
              <div>
                <label className="block text-sm font-medium text-blue-300 mb-2">Sort By</label>
                <div className="flex gap-2">
                  <select
                    value={sortBy}
                    onChange={(e) => setSortBy(e.target.value)}
                    className="flex-1 bg-black/60 border border-blue-700/30 rounded-lg px-3 py-2 text-sm text-blue-50 focus:outline-none focus:ring-2 focus:ring-blue-500"
                  >
                    <option value="recent">Most Recent</option>
                    <option value="name">Username</option>
                    <option value="permissions">Permission Count</option>
                    <option value="expiry">Expiry Date</option>
                  </select>
                  <button
                    onClick={() => setSortOrder(sortOrder === 'desc' ? 'asc' : 'desc')}
                    className="px-3 py-2 bg-blue-600/20 hover:bg-blue-600/30 text-blue-300 text-sm rounded-lg border border-blue-700/30"
                  >
                    {sortOrder === 'desc' ? '↓' : '↑'}
                  </button>
                </div>
              </div>
            </div>
            
            {/* Active Filters */}
            <div className="flex flex-wrap gap-2">
              {statusFilter !== 'all' && (
                <span className="inline-flex items-center gap-1 px-3 py-1 bg-blue-600/20 text-blue-300 text-xs rounded-full">
                  {statusFilter === 'active' ? 'Active' : 'Inactive'}
                  <button onClick={() => setStatusFilter('all')} className="hover:text-blue-200">×</button>
                </span>
              )}
              {permissionFilter !== 'all' && (
                <span className="inline-flex items-center gap-1 px-3 py-1 bg-blue-600/20 text-blue-300 text-xs rounded-full">
                  {permissionFilter === 'has-permissions' ? 'With Permissions' : 'Without Permissions'}
                  <button onClick={() => setPermissionFilter('all')} className="hover:text-blue-200">×</button>
                </span>
              )}
              {expiryFilter !== 'all' && (
                <span className="inline-flex items-center gap-1 px-3 py-1 bg-blue-600/20 text-blue-300 text-xs rounded-full">
                  {expiryFilter === 'active' ? 'Active Permissions' : 
                   expiryFilter === 'expired' ? 'Expired Permissions' : 'Never Expire'}
                  <button onClick={() => setExpiryFilter('all')} className="hover:text-blue-200">×</button>
                </span>
              )}
              {(statusFilter !== 'all' || permissionFilter !== 'all' || expiryFilter !== 'all') && (
                <button
                  onClick={() => {
                    setStatusFilter('all');
                    setPermissionFilter('all');
                    setExpiryFilter('all');
                  }}
                  className="text-xs text-blue-400 hover:text-blue-300"
                >
                  Clear all filters
                </button>
              )}
            </div>
          </div>
        )}
      </div>

      {/* Results Count */}
      <div className="flex items-center justify-between text-sm text-blue-300">
        <div>
          Showing <span className="font-semibold text-blue-50">{filteredModerators.length}</span> of{' '}
          <span className="font-semibold text-blue-50">{moderators.length}</span> moderators
        </div>
        {filteredModerators.length > 0 && (
          <div className="text-xs">
            Sorted by {sortBy} ({sortOrder})
          </div>
        )}
      </div>

      {/* Moderators Table */}
      <div className="bg-black/40 border border-blue-700/30 rounded-xl overflow-hidden hover:border-blue-700/50 transition-colors">
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="border-b border-blue-700/30 bg-blue-600/5">
                <th className="px-4 sm:px-6 py-4 text-left text-xs font-semibold text-blue-300">Moderator</th>
                <th className="px-4 sm:px-6 py-4 text-left text-xs font-semibold text-blue-300">Permissions</th>
                <th className="px-4 sm:px-6 py-4 text-left text-xs font-semibold text-blue-300">Status</th>
                <th className="px-4 sm:px-6 py-4 text-left text-xs font-semibold text-blue-300">Permission Expiry</th>
                <th className="px-4 sm:px-6 py-4 text-left text-xs font-semibold text-blue-300">Last Active</th>
                <th className="px-4 sm:px-6 py-4 text-right text-xs font-semibold text-blue-300">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-blue-700/20">
              {loading ? (
                <tr>
                  <td colSpan="6" className="px-6 py-12 text-center">
                    <div className="flex flex-col items-center justify-center gap-3">
                      <div className="animate-spin text-blue-500">⏳</div>
                      <p className="text-blue-300">Loading moderators...</p>
                    </div>
                  </td>
                </tr>
              ) : filteredModerators.length === 0 ? (
                <tr>
                  <td colSpan="6" className="px-6 py-12 text-center">
                    <div className="flex flex-col items-center justify-center gap-3">
                      <Shield className="w-12 h-12 text-blue-500/30" />
                      <div>
                        <p className="text-blue-300 font-medium">No moderators found</p>
                        <p className="text-blue-400 text-sm mt-1">
                          {searchTerm ? 'Try a different search term' : 'No moderators match the current filters'}
                        </p>
                      </div>
                      {searchTerm && (
                        <button
                          onClick={() => setSearchTerm('')}
                          className="text-sm text-blue-400 hover:text-blue-300"
                        >
                          Clear search
                        </button>
                      )}
                    </div>
                  </td>
                </tr>
              ) : (
                filteredModerators.map((mod) => (
                  <tr key={mod.moderatorId || mod._id} className="hover:bg-blue-600/5 transition-colors">
                    <td className="px-4 sm:px-6 py-4">
                      <div className="flex items-center gap-3">
                        <div className="relative">
                          {mod.avatar ? (
                            <img
                              src={mod.avatar}
                              alt={mod.username}
                              className="w-10 h-10 rounded-full border-2 border-blue-700/30"
                            />
                          ) : (
                            <div className="w-10 h-10 rounded-full bg-blue-600/20 border-2 border-blue-700/30 flex items-center justify-center">
                              <span className="text-blue-300 font-semibold">
                                {mod.username?.charAt(0).toUpperCase()}
                              </span>
                            </div>
                          )}
                          <div className={`absolute -bottom-1 -right-1 w-4 h-4 rounded-full border-2 border-black ${
                            mod.active ? 'bg-green-500' : 'bg-red-500'
                          }`} />
                        </div>
                        <div>
                          <p className="text-sm font-medium text-blue-50">{mod.username}</p>
                          <p className="text-xs text-blue-400">{mod.email}</p>
                          <p className="text-xs text-blue-500">
                            {mod.grantedAt ? `Added ${new Date(mod.grantedAt).toLocaleDateString()}` : ''}
                          </p>
                        </div>
                      </div>
                    </td>
                    <td className="px-4 sm:px-6 py-4">
                      <div className="space-y-2">
                        <div className="flex items-center gap-2">
                          <span className={`px-2 py-1 rounded text-xs font-semibold ${
                            mod.permissions?.length > 0 
                              ? 'bg-green-600/20 text-green-200' 
                              : 'bg-red-600/20 text-red-200'
                          }`}>
                            {mod.permissions?.length || 0} permissions
                          </span>
                          {mod.isActive !== undefined && (
                            <span className={`px-2 py-1 rounded text-xs font-semibold ${
                              mod.isActive 
                                ? 'bg-green-600/20 text-green-200' 
                                : 'bg-red-600/20 text-red-200'
                            }`}>
                              {mod.isActive ? 'Active' : 'Inactive'}
                            </span>
                          )}
                        </div>
                        {mod.permissions?.length > 0 && (
                          <div className="text-xs text-blue-400 truncate max-w-xs">
                            {mod.permissions.slice(0, 3).join(', ')}
                            {mod.permissions.length > 3 && '...'}
                          </div>
                        )}
                      </div>
                    </td>
                    <td className="px-4 sm:px-6 py-4">
                      <div className="space-y-2">
                        <span className={`px-2 py-1 rounded text-xs font-semibold ${
                          mod.active ? 'bg-green-600/20 text-green-200' : 'bg-red-600/20 text-red-200'
                        }`}>
                          {mod.active ? 'Active' : 'Inactive'}
                        </span>
                        {mod.lastLogin && (
                          <div className="text-xs text-blue-400">
                            {new Date(mod.lastLogin).toLocaleDateString()}
                          </div>
                        )}
                      </div>
                    </td>
                    <td className="px-4 sm:px-6 py-4">
                      <div className="space-y-1">
                        {mod.expiresAt ? (
                          <div className={`flex items-center gap-1 ${
                            new Date(mod.expiresAt) <= new Date() 
                              ? 'text-red-400' 
                              : 'text-blue-300'
                          }`}>
                            <Calendar className="w-3 h-3" />
                            <span className="text-sm">
                              {new Date(mod.expiresAt).toLocaleDateString()}
                            </span>
                          </div>
                        ) : (
                          <div className="flex items-center gap-1 text-blue-300">
                            <Clock className="w-3 h-3" />
                            <span className="text-sm">Never expires</span>
                          </div>
                        )}
                        {mod.expiresAt && (
                          <div className="text-xs text-blue-400">
                            {mod.daysUntilExpiry !== null ? (
                              mod.daysUntilExpiry > 0 ? (
                                <span className="text-green-400">{mod.daysUntilExpiry} days left</span>
                              ) : (
                                <span className="text-red-400">Expired</span>
                              )
                            ) : 'No expiry'}
                          </div>
                        )}
                      </div>
                    </td>
                    <td className="px-4 sm:px-6 py-4 text-sm text-blue-300">
                      {mod.lastLogin ? (
                        <div>
                          <div className="text-blue-50">
                            {new Date(mod.lastLogin).toLocaleDateString()}
                          </div>
                          <div className="text-xs text-blue-400">
                            {new Date(mod.lastLogin).toLocaleTimeString()}
                          </div>
                        </div>
                      ) : (
                        <span className="text-blue-400">Never</span>
                      )}
                    </td>
                    <td className="px-4 sm:px-6 py-4">
                      <div className="flex items-center justify-end gap-2">
                        {/* Quick Actions */}
                        {mod.permissions?.length > 0 ? (
                          <button
                            onClick={() => handleViewPermissions(mod)}
                            className="p-2 text-blue-400 hover:text-blue-300 hover:bg-blue-600/10 rounded transition-colors"
                            title="View Permissions"
                          >
                            <Key className="w-4 h-4" />
                          </button>
                        ) : (
                          <button
                            onClick={() => handleGrantPermissions(mod)}
                            className="p-2 text-blue-400 hover:text-blue-300 hover:bg-blue-600/10 rounded transition-colors"
                            title="Grant Permissions"
                          >
                            <ShieldCheck className="w-4 h-4" />
                          </button>
                        )}
                        
                        <button
                          onClick={() => handleLockModerator(mod)}
                          className="p-2 text-blue-400 hover:text-blue-300 hover:bg-blue-600/10 rounded transition-colors"
                          title={mod.active ? 'Lock Moderator' : 'Unlock Moderator'}
                        >
                          {mod.active ? (
                            <Lock className="w-4 h-4" />
                          ) : (
                            <Unlock className="w-4 h-4" />
                          )}
                        </button>
                        
                        {/* More Actions Dropdown */}
                        <div className="relative">
                          <button
                            onClick={(e) => {
                              e.stopPropagation();
                              setSelectedMod(mod);
                              document.getElementById(`mod-menu-${mod.moderatorId || mod._id}`)?.classList.toggle('hidden');
                            }}
                            className="p-2 text-blue-400 hover:text-blue-300 hover:bg-blue-600/10 rounded transition-colors"
                          >
                            <MoreVertical className="w-4 h-4" />
                          </button>
                          
                          <div
                            id={`mod-menu-${mod.moderatorId || mod._id}`}
                            className="hidden absolute right-0 mt-2 w-56 bg-black/95 border border-blue-700/50 rounded-lg shadow-lg z-10"
                          >
                            <div className="py-1">
                              <button
                                onClick={() => {
                                  handleViewDetails(mod);
                                  document.getElementById(`mod-menu-${mod.moderatorId || mod._id}`)?.classList.add('hidden');
                                }}
                                className="flex items-center gap-2 w-full px-4 py-2 text-sm text-blue-300 hover:bg-blue-600/20 hover:text-blue-100"
                              >
                                <Eye className="w-4 h-4" />
                                View Details
                              </button>

                              <button
                                onClick={() => {
                                  handleEditModerator(mod);
                                  document.getElementById(`mod-menu-${mod.moderatorId || mod._id}`)?.classList.add('hidden');
                                }}
                                className="flex items-center gap-2 w-full px-4 py-2 text-sm text-green-300 hover:bg-green-600/20 hover:text-green-100"
                              >
                                <Settings className="w-4 h-4" />
                                Edit Moderator
                              </button>
                              
                              {mod.permissions?.length > 0 ? (
                                <>
                                  <button
                                    onClick={() => {
                                      handleGrantPermissions(mod);
                                      document.getElementById(`mod-menu-${mod.moderatorId || mod._id}`)?.classList.add('hidden');
                                    }}
                                    className="flex items-center gap-2 w-full px-4 py-2 text-sm text-green-300 hover:bg-green-600/20 hover:text-green-100"
                                  >
                                    <ShieldCheck className="w-4 h-4" />
                                    Add More Permissions
                                  </button>
                                  
                                  <button
                                    onClick={() => {
                                      handleRevokePermissions(mod, mod.permissions, 'Admin action');
                                      document.getElementById(`mod-menu-${mod.moderatorId || mod._id}`)?.classList.add('hidden');
                                    }}
                                    className="flex items-center gap-2 w-full px-4 py-2 text-sm text-yellow-300 hover:bg-yellow-600/20 hover:text-yellow-100"
                                  >
                                    <ShieldOff className="w-4 h-4" />
                                    Revoke All Permissions
                                  </button>
                                  
                                  {mod.expiresAt && (
                                    <button
                                      onClick={() => {
                                        handleRenewPermissions(mod, 30);
                                        document.getElementById(`mod-menu-${mod.moderatorId || mod._id}`)?.classList.add('hidden');
                                      }}
                                      className="flex items-center gap-2 w-full px-4 py-2 text-sm text-purple-300 hover:bg-purple-600/20 hover:text-purple-100"
                                    >
                                      <Calendar className="w-4 h-4" />
                                      Renew Permissions (30 days)
                                    </button>
                                  )}
                                </>
                              ) : (
                                <button
                                  onClick={() => {
                                    handleGrantPermissions(mod);
                                    document.getElementById(`mod-menu-${mod.moderatorId || mod._id}`)?.classList.add('hidden');
                                  }}
                                  className="flex items-center gap-2 w-full px-4 py-2 text-sm text-green-300 hover:bg-green-600/20 hover:text-green-100"
                                >
                                  <ShieldCheck className="w-4 h-4" />
                                  Grant Initial Permissions
                                </button>
                              )}
                              
                              <div className="border-t border-blue-700/30 my-1"></div>
                              
                              <button
                                onClick={() => {
                                  handleViewLoginHistory(mod);
                                  document.getElementById(`mod-menu-${mod.moderatorId || mod._id}`)?.classList.add('hidden');
                                }}
                                className="flex items-center gap-2 w-full px-4 py-2 text-sm text-blue-300 hover:bg-blue-600/20 hover:text-blue-100"
                              >
                                <History className="w-4 h-4" />
                                Login History
                              </button>
                              
                              <button
                                onClick={() => {
                                  handleViewAuditTrail(mod);
                                  document.getElementById(`mod-menu-${mod.moderatorId || mod._id}`)?.classList.add('hidden');
                                }}
                                className="flex items-center gap-2 w-full px-4 py-2 text-sm text-blue-300 hover:bg-blue-600/20 hover:text-blue-100"
                              >
                                <Activity className="w-4 h-4" />
                                Audit Trail
                              </button>
                              
                              <button
                                onClick={() => {
                                  handleForceLogout(mod);
                                  document.getElementById(`mod-menu-${mod.moderatorId || mod._id}`)?.classList.add('hidden');
                                }}
                                className="flex items-center gap-2 w-full px-4 py-2 text-sm text-orange-300 hover:bg-orange-600/20 hover:text-orange-100"
                              >
                                <LogOut className="w-4 h-4" />
                                Force Logout
                              </button>
                              
                              <div className="border-t border-blue-700/30 my-1"></div>
                              
                              <button
                                onClick={() => {
                                  handleDemoteToUser(mod);
                                  document.getElementById(`mod-menu-${mod.moderatorId || mod._id}`)?.classList.add('hidden');
                                }}
                                className="flex items-center gap-2 w-full px-4 py-2 text-sm text-red-300 hover:bg-red-600/20 hover:text-red-100"
                              >
                                <Users className="w-4 h-4" />
                                Demote to Regular User
                              </button>
                            </div>
                          </div>
                        </div>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
      
      {/* Click outside to close dropdowns */}
      <div 
        className="fixed inset-0 z-0 hidden"
        onClick={() => {
          document.querySelectorAll('[id^="mod-menu-"]').forEach(el => el.classList.add('hidden'));
        }}
      />
    </div>
  );
}