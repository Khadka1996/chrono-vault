// src/app/admin/admins/page.js
/**
 * ADMINS MANAGEMENT PAGE
 * List all admin users with full admin capabilities
 * - Search & filter admins
 * - Edit admin details
 * - View admin permissions
 * - View admin activity
 * - Lock/unlock accounts
 * - Demote to moderator/user
 * - Force logout
 * - View audit trail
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
  MoreVertical,
  ChevronDown,
  ChevronUp,
  Users,
  Activity,
  Settings,
  ShieldCheck,
  ArrowDown,
} from 'lucide-react';

export default function AdminsPage() {
  // Protected route - redirects to login if not authenticated/admin
  useAdminRoute('admin');
  
  const { user: currentUser } = useAuth();
  const { openModal, addNotification } = useAdmin();
  const [admins, setAdmins] = useState([]);
  const [filteredAdmins, setFilteredAdmins] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  
  // Filters
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('all'); // all, active, inactive
  const [sortBy, setSortBy] = useState('recent'); // recent, name, active
  const [sortOrder, setSortOrder] = useState('desc');
  const [showFilters, setShowFilters] = useState(false);
  const [expandedAdmin, setExpandedAdmin] = useState(null);

  // Fetch admins on mount
  useEffect(() => {
    fetchAdmins();
  }, []);

  // Apply filters whenever filter state changes
  useEffect(() => {
    applyFilters();
  }, [admins, searchTerm, statusFilter, sortBy, sortOrder]);

  const fetchAdmins = async () => {
    try {
      setLoading(true);
      const response = await fetch(
        `${process.env.NEXT_PUBLIC_API_URL}/admin/users/list-admins?limit=100`, 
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
        throw new Error('Failed to fetch admins');
      }

      const data = await response.json();
      const adminsList = data.data || [];
      
      setAdmins(adminsList);
    } catch (error) {
      console.error('Admins fetch error:', error);
      addNotification({
        type: 'error',
        message: error.message || 'Failed to load admins',
      });
    } finally {
      setLoading(false);
    }
  };

  const applyFilters = () => {
    let result = [...admins];
    
    // Search filter
    if (searchTerm) {
      result = result.filter(admin => 
        admin.username.toLowerCase().includes(searchTerm.toLowerCase()) ||
        admin.email.toLowerCase().includes(searchTerm.toLowerCase()) ||
        (admin.fullName && admin.fullName.toLowerCase().includes(searchTerm.toLowerCase()))
      );
    }

    // Status filter
    if (statusFilter !== 'all') {
      const isActive = statusFilter === 'active';
      result = result.filter(admin => admin.active === isActive);
    }

    // Sorting
    result.sort((a, b) => {
      let compareValue = 0;
      
      switch(sortBy) {
        case 'name':
          compareValue = (a.username || '').localeCompare(b.username || '');
          break;
        case 'active':
          compareValue = (a.active === b.active) ? 0 : a.active ? -1 : 1;
          break;
        case 'recent':
        default:
          compareValue = new Date(b.createdAt) - new Date(a.createdAt);
      }
      
      return sortOrder === 'desc' ? compareValue : -compareValue;
    });

    setFilteredAdmins(result);
  };

  const handleViewDetails = async (admin) => {
    openModal('adminDetail', {
      admin,
      onAction: async (action, data) => {
        switch(action) {
          case 'edit':
            // TODO: Implement edit
            break;
          case 'demote':
            await handleDemote(admin);
            break;
          case 'view-audit':
            await handleViewAuditTrail(admin);
            break;
          case 'lock':
            await handleToggleLock(admin);
            break;
          case 'force-logout':
            await handleForceLogout(admin);
            break;
          case 'view-history':
            await handleViewLoginHistory(admin);
            break;
        }
      },
    });
  };

  const handleToggleLock = async (admin) => {
    openModal('confirmation', {
      title: admin.active ? 'Lock Admin Account' : 'Unlock Admin Account',
      message: `Are you sure you want to ${admin.active ? 'lock' : 'unlock'} ${admin.username}'s account?`,
      type: admin.active ? 'warning' : 'info',
      confirmText: admin.active ? 'Lock Account' : 'Unlock Account',
      onConfirm: async () => {
        try {
          const response = await fetch(
            `${process.env.NEXT_PUBLIC_API_URL}/admin/users/${admin._id}/lock`,
            {
              method: 'POST',
              credentials: 'include',
              headers: {
                'Content-Type': 'application/json',
              },
              body: JSON.stringify({
                shouldLock: admin.active,
                reason: 'Admin action'
              }),
            }
          );

          if (!response.ok) throw new Error('Failed to toggle lock');

          addNotification({
            type: 'success',
            message: `Admin ${admin.active ? 'locked' : 'unlocked'} successfully`,
          });
          
          fetchAdmins();
        } catch (error) {
          addNotification({
            type: 'error',
            message: 'Failed to toggle lock',
          });
        }
      },
    });
  };

  const handleForceLogout = async (admin) => {
    openModal('confirmation', {
      title: 'Force Logout Admin',
      message: `Are you sure you want to force logout ${admin.username}?`,
      type: 'danger',
      confirmText: 'Force Logout',
      showExtra: true,
      extraLabel: 'Also clear trusted devices?',
      onConfirm: async (shouldClearDevices) => {
        try {
          const response = await fetch(
            `${process.env.NEXT_PUBLIC_API_URL}/admin/users/${admin._id}/force-logout`,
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
            message: `Admin force logged out${shouldClearDevices ? ' and trusted devices cleared' : ''}`,
          });
        } catch (error) {
          addNotification({
            type: 'error',
            message: 'Failed to force logout',
          });
        }
      },
    });
  };

  const handleViewLoginHistory = async (admin) => {
    try {
      const response = await fetch(
        `${process.env.NEXT_PUBLIC_API_URL}/admin/users/${admin._id}/login-history?limit=50`,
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
        user: admin,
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

  const handleViewAuditTrail = async (admin) => {
    try {
      console.log('Fetching audit trail for admin:', admin);
      
      const response = await fetch(
        `${process.env.NEXT_PUBLIC_API_URL}/audit/user/${admin._id}?limit=50`,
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
        user: admin,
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

  const handleDemote = async (admin) => {
    if (admin._id === currentUser._id) {
      addNotification({
        type: 'warning',
        message: 'Cannot demote yourself',
      });
      return;
    }

    openModal('confirmation', {
      title: 'Demote Admin',
      message: `Demote ${admin.username} from admin to moderator? They will lose admin privileges.`,
      type: 'danger',
      confirmText: 'Demote to Moderator',
      onConfirm: async () => {
        try {
          const response = await fetch(
            `${process.env.NEXT_PUBLIC_API_URL}/admin/users/${admin._id}/change-role`,
            {
              method: 'POST',
              credentials: 'include',
              headers: {
                'Content-Type': 'application/json',
              },
              body: JSON.stringify({ newRole: 'moderator', reason: 'Demoted by admin' }),
            }
          );

          if (!response.ok) throw new Error('Failed to demote');

          addNotification({
            type: 'success',
            message: 'Admin demoted to moderator successfully',
          });
          
          fetchAdmins();
        } catch (error) {
          addNotification({
            type: 'error',
            message: 'Failed to demote admin',
          });
        }
      },
    });
  };

  const stats = useMemo(() => ({
    total: admins.length,
    active: admins.filter(a => a.active).length,
    inactive: admins.filter(a => !a.active).length,
  }), [admins]);

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-900 via-purple-900 to-slate-900 flex items-center justify-center">
        <div className="text-center space-y-4">
          <div className="animate-spin text-purple-500">⏳</div>
          <p className="text-purple-300">Loading admins...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-purple-900 to-slate-900">
      {/* Header */}
      <div className="sticky top-0 z-30 bg-black/80 backdrop-blur-xl border-b border-purple-700/20">
        <div className="px-6 py-4 max-w-7xl mx-auto">
          <div className="flex items-center justify-between gap-4">
            <div>
              <h1 className="text-3xl font-bold text-purple-50 flex items-center gap-2">
                <ShieldCheck className="w-8 h-8" />
                Admin Management
              </h1>
              <p className="text-sm text-purple-300 mt-1">Manage administrator accounts and permissions</p>
            </div>
            <button
              onClick={fetchAdmins}
              disabled={refreshing}
              className="flex items-center gap-2 px-4 py-2 bg-purple-600 hover:bg-purple-700 text-white font-medium rounded-lg transition-colors disabled:opacity-50"
            >
              <RefreshCw className={`w-4 h-4 ${refreshing ? 'animate-spin' : ''}`} />
              Refresh
            </button>
          </div>
        </div>
      </div>

      {/* Stats */}
      <div className="px-6 py-6 max-w-7xl mx-auto">
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div className="bg-gradient-to-br from-purple-600/20 to-purple-600/10 border border-purple-700/40 rounded-xl p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-xs text-purple-400 font-semibold uppercase">Total Admins</p>
                <p className="text-3xl font-bold text-purple-50 mt-2">{stats.total}</p>
              </div>
              <Users className="w-10 h-10 text-purple-500/30" />
            </div>
          </div>

          <div className="bg-gradient-to-br from-green-600/20 to-green-600/10 border border-green-700/40 rounded-xl p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-xs text-green-400 font-semibold uppercase">Active</p>
                <p className="text-3xl font-bold text-green-50 mt-2">{stats.active}</p>
              </div>
              <CheckCircle className="w-10 h-10 text-green-500/30" />
            </div>
          </div>

          <div className="bg-gradient-to-br from-red-600/20 to-red-600/10 border border-red-700/40 rounded-xl p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-xs text-red-400 font-semibold uppercase">Inactive</p>
                <p className="text-3xl font-bold text-red-50 mt-2">{stats.inactive}</p>
              </div>
              <XCircle className="w-10 h-10 text-red-500/30" />
            </div>
          </div>
        </div>
      </div>

      {/* Controls */}
      <div className="px-6 max-w-7xl mx-auto space-y-4">
        <div className="flex flex-col gap-4 lg:flex-row">
          {/* Search */}
          <div className="flex-1 flex items-center gap-3 bg-black/40 border border-purple-700/30 rounded-lg px-4 py-3 hover:border-purple-700/50 transition-colors">
            <Search className="w-5 h-5 text-purple-400 flex-shrink-0" />
            <input
              type="text"
              placeholder="Search admins by name, username, or email..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="bg-transparent border-none outline-none flex-1 text-sm text-purple-50 placeholder-purple-400"
            />
            {searchTerm && (
              <button
                onClick={() => setSearchTerm('')}
                className="text-purple-400 hover:text-purple-300"
              >
                ✕
              </button>
            )}
          </div>

          {/* Filter Button */}
          <button
            onClick={() => setShowFilters(!showFilters)}
            className="flex items-center gap-2 px-4 py-3 bg-purple-600/20 hover:bg-purple-600/30 border border-purple-700/30 text-purple-300 font-medium rounded-lg transition-colors"
          >
            <Filter className="w-4 h-4" />
            Filters
          </button>
        </div>

        {/* Filters Panel */}
        {showFilters && (
          <div className="bg-black/40 border border-purple-700/30 rounded-lg p-4 space-y-3">
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
              <select
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value)}
                className="px-3 py-2 bg-purple-600/20 border border-purple-700/30 rounded text-sm text-purple-50"
              >
                <option value="all">All Status</option>
                <option value="active">Active</option>
                <option value="inactive">Inactive</option>
              </select>

              <select
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value)}
                className="px-3 py-2 bg-purple-600/20 border border-purple-700/30 rounded text-sm text-purple-50"
              >
                <option value="recent">Recent</option>
                <option value="name">Name</option>
                <option value="active">Activity</option>
              </select>

              <select
                value={sortOrder}
                onChange={(e) => setSortOrder(e.target.value)}
                className="px-3 py-2 bg-purple-600/20 border border-purple-700/30 rounded text-sm text-purple-50"
              >
                <option value="desc">Descending</option>
                <option value="asc">Ascending</option>
              </select>
            </div>
          </div>
        )}
      </div>

      {/* Admins List */}
      <div className="px-6 py-6 max-w-7xl mx-auto space-y-4">
        {filteredAdmins.length === 0 ? (
          <div className="bg-black/40 border border-purple-700/30 rounded-xl p-12 text-center">
            <AlertCircle className="w-12 h-12 text-purple-400/30 mx-auto mb-3" />
            <p className="text-purple-300">No admins found</p>
          </div>
        ) : (
          filteredAdmins.map((admin) => (
            <div
              key={admin._id}
              className="bg-black/40 border border-purple-700/30 rounded-lg hover:border-purple-700/50 transition-colors"
            >
              {/* Row */}
              <div className="flex items-center justify-between p-4">
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-3">
                    <Shield className="w-5 h-5 text-purple-400 flex-shrink-0" />
                    <div className="min-w-0">
                      <h3 className="font-semibold text-purple-50 truncate">{admin.username}</h3>
                      <p className="text-xs text-purple-400 truncate">{admin.email}</p>
                    </div>
                  </div>
                </div>

                <div className="flex items-center gap-4 flex-shrink-0 ml-4">
                  <span className={`inline-block px-2 py-1 rounded text-xs font-semibold ${
                    admin.active
                      ? 'bg-green-600/30 text-green-200'
                      : 'bg-red-600/30 text-red-200'
                  }`}>
                    {admin.active ? '✓ Active' : '✗ Inactive'}
                  </span>

                  <button
                    onClick={() => handleViewDetails(admin)}
                    className="p-2 hover:bg-purple-600/20 rounded transition-colors text-purple-300"
                  >
                    <Eye className="w-4 h-4" />
                  </button>

                  <button
                    onClick={() => setExpandedAdmin(expandedAdmin === admin._id ? null : admin._id)}
                    className="p-2 hover:bg-purple-600/20 rounded transition-colors text-purple-300"
                  >
                    {expandedAdmin === admin._id ? (
                      <ChevronUp className="w-4 h-4" />
                    ) : (
                      <ChevronDown className="w-4 h-4" />
                    )}
                  </button>
                </div>
              </div>

              {/* Expanded Details */}
              {expandedAdmin === admin._id && (
                <div className="border-t border-purple-700/30 bg-purple-600/5 p-4 space-y-3">
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs">
                    <div>
                      <p className="text-purple-400">Full Name</p>
                      <p className="text-purple-50 font-medium">{admin.fullName || '-'}</p>
                    </div>
                    <div>
                      <p className="text-purple-400">Joined</p>
                      <p className="text-purple-50 font-medium">
                        {admin.createdAt ? new Date(admin.createdAt).toLocaleDateString() : '-'}
                      </p>
                    </div>
                    <div>
                      <p className="text-purple-400">Last Login</p>
                      <p className="text-purple-50 font-medium">
                        {admin.lastLogin ? new Date(admin.lastLogin).toLocaleDateString() : 'Never'}
                      </p>
                    </div>
                    <div>
                      <p className="text-purple-400">Role</p>
                      <p className="text-purple-50 font-medium capitalize">{admin.role}</p>
                    </div>
                  </div>

                  {/* Action Buttons */}
                  <div className="flex flex-wrap gap-2 pt-3 border-t border-purple-700/30">
                    <button
                      onClick={() => handleViewAuditTrail(admin)}
                      className="flex items-center gap-2 px-3 py-1.5 bg-blue-600/20 hover:bg-blue-600/30 text-blue-300 text-xs font-medium rounded transition-colors border border-blue-700/30"
                    >
                      <History className="w-3 h-3" />
                      Audit Trail
                    </button>

                    <button
                      onClick={() => handleViewLoginHistory(admin)}
                      className="flex items-center gap-2 px-3 py-1.5 bg-cyan-600/20 hover:bg-cyan-600/30 text-cyan-300 text-xs font-medium rounded transition-colors border border-cyan-700/30"
                    >
                      <Clock className="w-3 h-3" />
                      Login History
                    </button>

                    {admin._id !== currentUser._id && (
                      <>
                        <button
                          onClick={() => handleToggleLock(admin)}
                          className={`flex items-center gap-2 px-3 py-1.5 text-xs font-medium rounded transition-colors border ${
                            admin.active
                              ? 'bg-yellow-600/20 hover:bg-yellow-600/30 text-yellow-300 border-yellow-700/30'
                              : 'bg-green-600/20 hover:bg-green-600/30 text-green-300 border-green-700/30'
                          }`}
                        >
                          {admin.active ? (
                            <>
                              <Lock className="w-3 h-3" />
                              Lock
                            </>
                          ) : (
                            <>
                              <Unlock className="w-3 h-3" />
                              Unlock
                            </>
                          )}
                        </button>

                        <button
                          onClick={() => handleForceLogout(admin)}
                          className="flex items-center gap-2 px-3 py-1.5 bg-red-600/20 hover:bg-red-600/30 text-red-300 text-xs font-medium rounded transition-colors border border-red-700/30"
                        >
                          <LogOut className="w-3 h-3" />
                          Force Logout
                        </button>

                        <button
                          onClick={() => handleDemote(admin)}
                          className="flex items-center gap-2 px-3 py-1.5 bg-orange-600/20 hover:bg-orange-600/30 text-orange-300 text-xs font-medium rounded transition-colors border border-orange-700/30"
                        >
                          <ArrowDown className="w-3 h-3" />
                          Demote
                        </button>
                      </>
                    )}
                  </div>
                </div>
              )}
            </div>
          ))
        )}
      </div>
    </div>
  );
}
