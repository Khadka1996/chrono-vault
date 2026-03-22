// src/app/admin/users/page.js
/**
 * USER MANAGEMENT PAGE
 * List all regular users with full admin capabilities
 * - Search & filter
 * - View user details with complete info
 * - Lock/unlock users
 * - Force logout
 * - View login history
 * - View audit trail
 * - Change user role (user ↔ moderator)
 * - View trusted devices
 * - Phone/address verification management
 */

'use client';

import Image from 'next/image';
import { useAuth } from '@/app/context/AuthContext';
import { useAdmin } from '../context/AdminContext';
import { useAdminRoute } from '../hooks/useAdminRoute';
import { useState, useEffect, useMemo, useRef } from 'react';
import {
  Users,
  Search,
  Filter,
  Download,
  RefreshCw,
  Lock,
  Unlock,
  LogOut,
  Eye,
  History,
  Shield,
  Phone,
  MapPin,
  Smartphone,
  Mail,
  Calendar,
  Globe,
  AlertCircle,
  CheckCircle,
  XCircle,
  UserPlus,
  MoreVertical,
  ChevronDown,
  ChevronUp,
  User,
  Clock,
  Activity,
  ShieldAlert,
  ArrowUp,
  ArrowDown,
  Copy,
  Edit,
  Trash2,
} from 'lucide-react';

export default function UsersPage() {
  // Protected route - redirects to login if not authenticated/admin
  useAdminRoute('admin');
  
  const { user: currentUser } = useAuth();
  const { openModal, addNotification, modals } = useAdmin();
  const [users, setUsers] = useState([]);
  const [filteredUsers, setFilteredUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [selectedUser, setSelectedUser] = useState(null);
  const [userDetails, setUserDetails] = useState(null);
  const [loadingDetails, setLoadingDetails] = useState(false);
  const [openDropdown, setOpenDropdown] = useState(null);
  const [roleCounts, setRoleCounts] = useState({ admins: 0, moderators: 0 });
  
  // Pagination
  const [currentPage, setCurrentPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [pageSize, setPageSize] = useState(20);
  
  // Filters
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('all'); // all, active, inactive
  const [phoneFilter, setPhoneFilter] = useState('all'); // all, verified, unverified
  const [sortBy, setSortBy] = useState('recent'); // recent, name, lastLogin
  const [sortOrder, setSortOrder] = useState('desc');
  const [showFilters, setShowFilters] = useState(false);

  const dropdownRef = useRef(null);
  const tableRef = useRef(null);
  const scrollContainerRef = useRef(null);

  // Close dropdown when clicking outside - IMPROVED VERSION
  useEffect(() => {
    const handleClickOutside = (event) => {
      // Close dropdown if clicking outside .relative containers (dropdown toggles)
      const isDropdownToggle = event.target.closest('.relative');
      if (!isDropdownToggle) {
        setOpenDropdown(null);
      }
    };
    document.addEventListener('click', handleClickOutside);
    return () => document.removeEventListener('click', handleClickOutside);
  }, []);

  // Fetch users when page or page size changes
  useEffect(() => {
    const loadUsers = async () => {
      try {
        setLoading(true);
        
        // Build query params - always filter to regular users (role: user)
        const params = new URLSearchParams({
          page: currentPage,
          limit: pageSize,
          role: 'user', // Always show only regular users
          ...(searchTerm && { search: searchTerm }),
          ...(statusFilter !== 'all' && { active: statusFilter === 'active' })
        });

        // Fetch from backend API - uses new /all endpoint
        const response = await fetch(
          `${process.env.NEXT_PUBLIC_API_URL}/admin/users/all?${params}`,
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
            // Handle logout
            return;
          }
          throw new Error('Failed to fetch users');
        }

        const data = await response.json();
        const usersList = data.data || data.users || [];
        
        setUsers(usersList);
        setTotalPages(data.pagination?.pages || 1);
      } catch (error) {
        console.error('Users fetch error:', error);
        addNotification({
          type: 'error',
          message: error.message || 'Failed to load users',
        });
      } finally {
        setLoading(false);
      }
    };
    
    loadUsers();
  }, [currentPage, pageSize, searchTerm, statusFilter, addNotification]);

  // Fetch role counts (admins and moderators)
  useEffect(() => {
    const fetchRoleCounts = async () => {
      try {
        // Fetch admin count
        const adminRes = await fetch(
          `${process.env.NEXT_PUBLIC_API_URL}/admin/users/all?role=admin&limit=1&page=1`,
          {
            credentials: 'include',
            headers: {
            },
          }
        );
        const adminData = adminRes.ok ? await adminRes.json() : { pagination: { total: 0 } };

        // Fetch moderator count
        const modRes = await fetch(
          `${process.env.NEXT_PUBLIC_API_URL}/admin/users/all?role=moderator&limit=1&page=1`,
          {
            credentials: 'include',
            headers: {
            },
          }
        );
        const modData = modRes.ok ? await modRes.json() : { pagination: { total: 0 } };

        setRoleCounts({
          admins: adminData.pagination?.total || 0,
          moderators: modData.pagination?.total || 0
        });
      } catch (error) {
        console.error('Error fetching role counts:', error);
      }
    };

    fetchRoleCounts();
  }, []);

  // Apply client-side filters (sorting and phone verification filter)
  useEffect(() => {
    let result = [...users];
    
    // Apply phone filter (client-side)
    if (phoneFilter !== 'all') {
      result = result.filter(u => 
        phoneFilter === 'verified' ? u.phoneVerified === true : u.phoneVerified === false
      );
    }
    
    // Apply sorting
    result.sort((a, b) => {
      let aValue, bValue;
      
      switch(sortBy) {
        case 'name':
          aValue = a.username?.toLowerCase() || '';
          bValue = b.username?.toLowerCase() || '';
          break;
        case 'lastLogin':
          aValue = new Date(a.lastLogin || 0).getTime();
          bValue = new Date(b.lastLogin || 0).getTime();
          break;
        case 'created':
          aValue = new Date(a.createdAt || 0).getTime();
          bValue = new Date(b.createdAt || 0).getTime();
          break;
        case 'recent':
        default:
          aValue = new Date(a.lastLogin || a.createdAt || 0).getTime();
          bValue = new Date(b.lastLogin || b.createdAt || 0).getTime();
          break;
      }
      
      return sortOrder === 'desc' ? bValue - aValue : aValue - bValue;
    });
    
    setFilteredUsers(result);
  }, [users, phoneFilter, sortBy, sortOrder]);

  const fetchUserDetails = async (userId) => {
    try {
      setLoadingDetails(true);
      setUserDetails(null); // Clear previous details
      const response = await fetch(
        `${process.env.NEXT_PUBLIC_API_URL}/admin/users/${userId}/details`,
        {
          credentials: 'include',
          headers: {
            'Content-Type': 'application/json',
          },
        }
      );

      if (!response.ok) throw new Error('Failed to fetch user details');
      
      const data = await response.json();
      setUserDetails(data.data || data.user);
      return data.data || data.user;
    } catch (error) {
      console.error('User details fetch error:', error);
      addNotification({
        type: 'error',
        message: 'Failed to load user details',
      });
      throw error;
    } finally {
      setLoadingDetails(false);
    }
  };

  const handleRefresh = async () => {
    setRefreshing(true);
    setCurrentPage(1);
    // Trigger re-fetch by changing page
    setTimeout(() => setRefreshing(false), 1000);
    addNotification({
      type: 'success',
      message: 'User list refreshed',
    });
  };

  const handleScrollToTop = () => {
    if (scrollContainerRef.current) {
      scrollContainerRef.current.scrollTo({ top: 0, behavior: 'smooth' });
    } else if (tableRef.current) {
      tableRef.current.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  const handleScrollToBottom = () => {
    if (scrollContainerRef.current) {
      scrollContainerRef.current.scrollTo({ 
        top: scrollContainerRef.current.scrollHeight, 
        behavior: 'smooth' 
      });
    } else if (tableRef.current) {
      tableRef.current.scrollIntoView({ behavior: 'smooth', block: 'end' });
    }
  };

  const copyToClipboard = (text) => {
    navigator.clipboard.writeText(text);
    addNotification({
      type: 'success',
      message: 'User ID copied to clipboard',
    });
  };

  const handleViewDetails = (user) => {
    setSelectedUser(user);
    
    // Open modal immediately with basic user info
    openModal('userDetail', {
      user,
      details: user,
    });
  };

  const handleLockUser = (user) => {
    const action = user.active ? 'lock' : 'unlock';
    const actionText = user.active ? 'Lock' : 'Unlock';
    
    openModal('confirmation', {
      title: `${actionText} User`,
      message: `Are you sure you want to ${action} ${user.username}?`,
      type: 'warning',
      confirmText: `${actionText} User`,
      onConfirm: async () => {
        try {
          const response = await fetch(
            `${process.env.NEXT_PUBLIC_API_URL}/admin/users/${user.id || user._id}/lock`,
            {
              method: 'POST',
              credentials: 'include',
              headers: {
                'Content-Type': 'application/json',
              },
              body: JSON.stringify({
                lock: user.active,
                reason: 'Admin action'
              }),
            }
          );

          if (!response.ok) {
            const data = await response.json();
            throw new Error(data.message || `Failed to ${action} user`);
          }

          addNotification({
            type: 'success',
            message: `User ${action}ed successfully`,
          });
          
          // Update local state
          setUsers(prev => prev.map(u => 
            (u.id || u._id) === (user.id || user._id) ? { ...u, active: !user.active } : u
          ));
          
          // Refresh details if open
          if (selectedUser && (selectedUser._id === user._id || selectedUser.id === user.id) && userDetails) {
            fetchUserDetails(user.id || user._id);
          }
        } catch (error) {
          addNotification({
            type: 'error',
            message: error.message || `Failed to ${action} user`,
          });
        }
      },
    });
  };

  const handleForceLogout = (user) => {
    openModal('confirmation', {
      title: 'Force Logout',
      message: `Are you sure you want to force logout ${user.username}? This will invalidate all their active sessions.`,
      type: 'danger',
      confirmText: 'Force Logout',
      onConfirm: async () => {
        try {
          const clearDevices = window.confirm('Also clear trusted devices?');
          const response = await fetch(
            `${process.env.NEXT_PUBLIC_API_URL}/admin/users/${user.id || user._id}/force-logout`,
            {
              method: 'POST',
              credentials: 'include',
              headers: {
                'Content-Type': 'application/json',
              },
              body: JSON.stringify({
                clearDevices,
                reason: prompt('Reason for action (optional):') || 'Admin action'
              }),
            }
          );

          if (!response.ok) throw new Error('Failed to force logout');

          addNotification({
            type: 'success',
            message: 'User force logged out successfully',
          });
        } catch (error) {
          addNotification({
            type: 'error',
            message: 'Failed to force logout user',
          });
        }
      },
    });
  };

  const handleViewLoginHistory = (user) => {
    setSelectedUser(user);
    
    // Open modal immediately
    openModal('loginHistory', {
      user,
      history: [],
    });
    
    // Fetch history in background
    (async () => {
      try {
        const response = await fetch(
          `${process.env.NEXT_PUBLIC_API_URL}/admin/users/${user.id || user._id}/login-history?limit=50`,
          {
            credentials: 'include',
            headers: {
              'Content-Type': 'application/json',
            },
          }
        );

        if (!response.ok) throw new Error('Failed to fetch login history');
        
        const data = await response.json();
      } catch (error) {
        addNotification({
          type: 'error',
          message: 'Failed to load login history',
        });
      }
    })();
  };

  const handleViewAuditTrail = (user) => {
    setSelectedUser(user);
    
    // Open modal immediately
    openModal('auditTrail', {
      user,
      auditTrail: [],
      statistics: {},
    });
    
    // Fetch audit trail in background
    (async () => {
      try {
        const response = await fetch(
          `${process.env.NEXT_PUBLIC_API_URL}/admin/users/${user.id || user._id}/audit-trail?limit=50`,
          {
            credentials: 'include',
            headers: {
              'Content-Type': 'application/json',
            },
          }
        );

        if (!response.ok) throw new Error('Failed to fetch audit trail');
        
        const data = await response.json();
      } catch (error) {
        addNotification({
          type: 'error',
          message: 'Failed to load audit trail',
        });
      }
    })();
  };

  const handleChangeRole = (user, newRole) => {
    if ((user._id || user.id) === currentUser._id) {
      addNotification({
        type: 'warning',
        message: 'Cannot change your own role',
      });
      return;
    }

    openModal('confirmation', {
      title: 'Change User Role',
      message: `Change ${user.username}'s role from ${user.role} to ${newRole}?`,
      type: 'warning',
      confirmText: 'Change Role',
      onConfirm: async () => {
        try {
          const response = await fetch(
            `${process.env.NEXT_PUBLIC_API_URL}/admin/users/${user.id || user._id}/change-role`,
            {
              method: 'POST',
              credentials: 'include',
              headers: {
                'Content-Type': 'application/json',
              },
              body: JSON.stringify({ newRole, reason: 'Admin action' }),
            }
          );

          if (!response.ok) {
            const data = await response.json();
            throw new Error(data.message || 'Failed to change role');
          }

          addNotification({
            type: 'success',
            message: `User role changed to ${newRole} successfully`,
          });
          
          // Update local state
          setUsers(prev => prev.map(u => 
            (u._id || u.id) === (user._id || user.id) ? { ...u, role: newRole } : u
          ));
          
          // Refresh details if open
          if (selectedUser && (selectedUser._id === user._id || selectedUser.id === user.id) && userDetails) {
            fetchUserDetails(user.id || user._id);
          }
        } catch (error) {
          addNotification({
            type: 'error',
            message: 'Failed to change user role',
          });
        }
      },
    });
  };

  const handleViewTrustedDevices = (user) => {
    setSelectedUser(user);
    
    // Open modal immediately
    openModal('trustedDevices', {
      user,
      devices: [],
    });
    
    // Fetch devices in background
    (async () => {
      try {
        const response = await fetch(
          `${process.env.NEXT_PUBLIC_API_URL}/admin/users/${user.id || user._id}/devices`,
          {
            credentials: 'include',
            headers: {
              'Content-Type': 'application/json',
            },
          }
        );

        if (!response.ok) throw new Error('Failed to fetch trusted devices');
        
        const data = await response.json();
      } catch (error) {
        addNotification({
          type: 'error',
          message: 'Failed to load trusted devices',
        });
      }
    })();
  };

  const handleVerifyPhone = (user) => {
    openModal('confirmation', {
      title: 'Verify Phone Number',
      message: `Manually verify ${user.username}'s phone number ${user.phone || '(not set)'}?`,
      type: 'info',
      confirmText: 'Verify Phone',
      onConfirm: async () => {
        try {
          const response = await fetch(
            `${process.env.NEXT_PUBLIC_API_URL}/admin/users/${user.id || user._id}/verify-phone`,
            {
              method: 'POST',
              credentials: 'include',
              headers: {
                'Content-Type': 'application/json',
              },
              body: JSON.stringify({
                reason: prompt('Verification reason (optional):') || 'Admin manual verification'
              }),
            }
          );

          if (!response.ok) throw new Error('Failed to verify phone');

          addNotification({
            type: 'success',
            message: 'Phone number verified successfully',
          });
          
          // Update local state
          setUsers(prev => prev.map(u => 
            u._id === user._id ? { ...u, phoneVerified: true } : u
          ));
          
          // Refresh details if open
          if (selectedUser?._id === user._id && userDetails) {
            fetchUserDetails(user._id);
          }
        } catch (error) {
          addNotification({
            type: 'error',
            message: 'Failed to verify phone number',
          });
        }
      },
    });
  };

  const handleVerifyAddress = (user, addressId) => {
    openModal('confirmation', {
      title: 'Verify Address',
      message: 'Manually verify this address?',
      type: 'info',
      confirmText: 'Verify Address',
      onConfirm: async () => {
        try {
          const response = await fetch(
            `${process.env.NEXT_PUBLIC_API_URL}/admin/users/${user.id || user._id}/verify-address`,
            {
              method: 'POST',
              credentials: 'include',
              headers: {
                'Content-Type': 'application/json',
              },
              body: JSON.stringify({
                addressId,
                verifiedBy: currentUser._id,
                notes: prompt('Verification notes (optional):') || 'Admin manual verification'
              }),
            }
          );

          if (!response.ok) throw new Error('Failed to verify address');

          addNotification({
            type: 'success',
            message: 'Address verified successfully',
          });
          
          // Refresh details if open
          if (selectedUser?._id === user._id && userDetails) {
            fetchUserDetails(user._id);
          }
        } catch (error) {
          addNotification({
            type: 'error',
            message: 'Failed to verify address',
          });
        }
      },
    });
  };

  const handleSendPhoneVerification = (user) => {
    if (!user.phone) {
      addNotification({
        type: 'warning',
        message: 'User has no phone number set',
      });
      return;
    }

    openModal('confirmation', {
      title: 'Send Verification Code',
      message: `Send SMS verification code to ${user.phone}?`,
      type: 'info',
      confirmText: 'Send Code',
      onConfirm: async () => {
        try {
          const response = await fetch(
            `${process.env.NEXT_PUBLIC_API_URL}/admin/users/${user._id}/send-phone-verification`,
            {
              method: 'POST',
              credentials: 'include',
              headers: {
                'Content-Type': 'application/json',
              },
            }
          );

          if (!response.ok) throw new Error('Failed to send verification code');

          addNotification({
            type: 'success',
            message: 'Verification code sent successfully',
          });
        } catch (error) {
          addNotification({
            type: 'error',
            message: 'Failed to send verification code',
          });
        }
      },
    });
  };

  const handleExportUsers = async () => {
    try {
      const response = await fetch(
        `${process.env.NEXT_PUBLIC_API_URL}/admin/users/export`,
        {
          method: 'POST',
          credentials: 'include',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({
            format: 'pdf',
            includeSensitive: confirm('Include sensitive data (phone, addresses)?'),
          }),
        }
      );

      if (!response.ok) throw new Error('Failed to export users');

      const blob = await response.blob();
      const url = window.URL.createObjectURL(blob);
      
      // Open in new tab to display the report (print dialog will auto-show)
      const newWindow = window.open(url, '_blank');
      
      // Clean up after a short delay
      setTimeout(() => {
        window.URL.revokeObjectURL(url);
      }, 5000);

      addNotification({
        type: 'success',
        message: 'Users report opened. Use Ctrl+P to save as PDF',
      });
    } catch (error) {
      addNotification({
        type: 'error',
        message: 'Failed to export users',
      });
    }
  };

  const handleEditUser = (user) => {
    const userId = user._id || user.id;
    if (!userId) {
      addNotification({
        type: 'error',
        message: 'User ID is missing',
      });
      return;
    }
    
    // Open edit modal with user details
    openModal('editUser', {
      user,
      onSave: async (updatedData) => {
        try {
          const response = await fetch(
            `${process.env.NEXT_PUBLIC_API_URL}/admin/users/${userId}`,
            {
              method: 'PUT',
              credentials: 'include',
              headers: {
                'Content-Type': 'application/json',
              },
              body: JSON.stringify(updatedData),
            }
          );

          if (!response.ok) throw new Error('Failed to update user');

          addNotification({
            type: 'success',
            message: 'User updated successfully',
          });

          // Update local state
          setUsers(prev => prev.map(u => (u._id || u.id) === userId ? { ...u, ...updatedData } : u));
        } catch (error) {
          addNotification({
            type: 'error',
            message: 'Failed to update user',
          });
        }
      }
    });
  };

  const handleDeleteUser = (user) => {
    const userId = user._id || user.id;
    if (!userId) {
      addNotification({
        type: 'error',
        message: 'User ID is missing',
      });
      return;
    }
    
    openModal('confirmation', {
      title: 'Delete User',
      message: `Are you sure you want to delete user ${user.username}? This action cannot be undone.`,
      type: 'danger',
      confirmText: 'Delete User',
      onConfirm: async () => {
        try {
          const response = await fetch(
            `${process.env.NEXT_PUBLIC_API_URL}/admin/users/${userId}`,
            {
              method: 'DELETE',
              credentials: 'include',
              headers: {
                'Content-Type': 'application/json',
              },
              body: JSON.stringify({
                reason: prompt('Deletion reason (optional):') || 'Admin action'
              }),
            }
          );

          if (!response.ok) throw new Error('Failed to delete user');

          addNotification({
            type: 'success',
            message: 'User deleted successfully',
          });

          // Remove from local state
          setUsers(prev => prev.filter(u => (u._id || u.id) !== userId));
          setCurrentPage(1);
        } catch (error) {
          addNotification({
            type: 'error',
            message: 'Failed to delete user',
          });
        }
      }
    });
  };

  const handleAddUser = () => {
    openModal('addUser', {
      onSuccess: (newUser) => {
        addNotification({
          type: 'success',
          message: 'User added successfully',
        });
        // Refresh users list
        setCurrentPage(1);
      },
    });
  };

  // Statistics
  const stats = useMemo(() => {
    const total = users.length;
    const active = users.filter(u => u.active === true).length;
    const inactive = users.filter(u => u.active === false).length;
    const phoneVerified = users.filter(u => u.phoneVerified === true).length;
    const regularUsers = users.filter(u => u.role === 'user').length;

    return {
      total,
      active,
      inactive,
      phoneVerified,
      admins: roleCounts.admins,
      moderators: roleCounts.moderators,
      regularUsers,
      locked: inactive, // Alias for clarity
    };
  }, [users, roleCounts]);

  const toggleDropdown = (userId, event) => {
    if (event) {
      event.stopPropagation();
      event.preventDefault();
    }
    setOpenDropdown(openDropdown === userId ? null : userId);
  };

  // Handle page click to close dropdowns
  const handlePageClick = () => {
    setOpenDropdown(null);
  };

  return (
    <div className="px-6 py-8 space-y-6" onClick={handlePageClick}>
      {/* Header */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="p-2 bg-red-600/20 rounded-lg">
            <Users className="w-6 h-6 text-red-400" />
          </div>
          <div>
            <h1 className="text-2xl font-bold text-red-50">User Management</h1>
            <p className="text-sm text-red-300">Manage all system users and roles</p>
          </div>
        </div>
        
        <div className="flex items-center gap-3">
          <button
            onClick={handleExportUsers}
            className="flex items-center gap-2 px-4 py-2 bg-red-600/20 hover:bg-red-600/30 text-red-300 text-sm font-medium rounded-lg transition-colors border border-red-700/30"
            title="Export Users"
          >
            <Download className="w-4 h-4" />
            Export
          </button>
          <button
            onClick={handleRefresh}
            disabled={refreshing}
            className="flex items-center gap-2 px-4 py-2 bg-red-600 hover:bg-red-700 text-white text-sm font-semibold rounded-lg transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
          >
            <RefreshCw className={`w-4 h-4 ${refreshing ? 'animate-spin' : ''}`} />
            {refreshing ? 'Refreshing...' : 'Refresh'}
          </button>
        </div>
      </div>

      {/* Statistics Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-black/40 border border-red-700/30 rounded-xl p-4">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-red-400">Total Users</p>
              <p className="text-2xl font-bold text-red-50">{stats.total}</p>
            </div>
            <Users className="w-8 h-8 text-red-500/50" />
          </div>
          <div className="mt-2 text-xs text-red-300">
            <span className="text-green-400">{stats.active} active</span> • 
            <span className="text-red-400"> {stats.locked} locked</span>
          </div>
        </div>
        
        <div className="bg-black/40 border border-red-700/30 rounded-xl p-4">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-red-400">Other Roles</p>
              <div className="flex items-center gap-4 mt-2">
                <button
                  onClick={() => window.location.href = '/admin/moderators'}
                  className="hover:bg-blue-600/20 px-3 py-1 rounded transition-colors text-center"
                  title="View all moderators"
                >
                  <p className="text-lg font-bold text-blue-50">{stats.moderators}</p>
                  <p className="text-xs text-blue-300">Moderators</p>
                </button>
                <button
                  onClick={() => window.location.href = '/admin/admin'}
                  className="hover:bg-purple-600/20 px-3 py-1 rounded transition-colors text-center"
                  title="View all admins"
                >
                  <p className="text-lg font-bold text-purple-50">{stats.admins || 0}</p>
                  <p className="text-xs text-purple-300">Admins</p>
                </button>
              </div>
            </div>
            <Shield className="w-8 h-8 text-blue-500/50" />
          </div>
        </div>
        
        <div className="bg-black/40 border border-red-700/30 rounded-xl p-4">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-red-400">Phone Verification</p>
              <p className="text-2xl font-bold text-red-50">{stats.phoneVerified}</p>
            </div>
            <Phone className="w-8 h-8 text-green-500/50" />
          </div>
          <div className="mt-2 text-xs text-red-300">
            <span className="text-green-400">{stats.phoneVerified} verified</span> • 
            <span className="text-yellow-400"> {stats.total - stats.phoneVerified} pending</span>
          </div>
        </div>
        
        <div className="bg-black/40 border border-red-700/30 rounded-xl p-4">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-red-400">Last Updated</p>
              <p className="text-lg font-bold text-red-50">
                {new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
              </p>
            </div>
            <Calendar className="w-8 h-8 text-purple-500/50" />
          </div>
          <div className="mt-2 text-xs text-red-300">
            {filteredUsers.length} users filtered
          </div>
        </div>
      </div>

      {/* Search and Filter Bar */}
      <div className="space-y-4">
        <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-4 justify-between">
          <div className="flex-1 flex items-center gap-2 bg-black/40 border border-red-700/30 rounded-lg px-4 py-3">
            <Search className="w-5 h-5 text-red-400" />
            <input
              type="text"
              placeholder="Search by username, email, phone, or name..."
              value={searchTerm}
              onChange={(e) => {
                setSearchTerm(e.target.value);
                setCurrentPage(1);
              }}
              className="bg-transparent border-none outline-none flex-1 text-sm text-red-50 placeholder-red-500"
            />
            {searchTerm && (
              <button
                onClick={() => {
                  setSearchTerm('');
                  setCurrentPage(1);
                }}
                className="text-red-400 hover:text-red-300"
              >
                ✕
              </button>
            )}
          </div>
          
          <div className="flex items-center gap-3">
            <button
              onClick={() => setShowFilters(!showFilters)}
              className="flex items-center gap-2 px-4 py-3 bg-red-600/20 hover:bg-red-600/30 text-red-300 text-sm font-medium rounded-lg transition-colors border border-red-700/30"
            >
              <Filter className="w-4 h-4" />
              Filters
              {showFilters ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
            </button>
            <button
              onClick={handleAddUser}
              className="flex items-center gap-2 px-4 py-3 bg-red-600 hover:bg-red-700 text-white text-sm font-semibold rounded-lg transition-colors"
            >
              <UserPlus className="w-4 h-4" />
              Add User
            </button>
          </div>
        </div>

        {/* Advanced Filters (collapsible) */}
        {showFilters && (
          <div className="bg-black/40 border border-red-700/30 rounded-xl p-4 space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
              {/* Status Filter */}
              <div>
                <label className="block text-sm font-medium text-red-300 mb-2">Status</label>
                <select
                  value={statusFilter}
                  onChange={(e) => {
                    setStatusFilter(e.target.value);
                    setCurrentPage(1);
                  }}
                  className="w-full bg-black/60 border border-red-700/30 rounded-lg px-3 py-2 text-sm text-red-50 focus:outline-none focus:ring-2 focus:ring-red-500"
                >
                  <option value="all">All Status</option>
                  <option value="active">Active Only</option>
                  <option value="inactive">Locked Only</option>
                </select>
              </div>
              
              {/* Phone Verification Filter */}
              <div>
                <label className="block text-sm font-medium text-red-300 mb-2">Phone Verification</label>
                <select
                  value={phoneFilter}
                  onChange={(e) => setPhoneFilter(e.target.value)}
                  className="w-full bg-black/60 border border-red-700/30 rounded-lg px-3 py-2 text-sm text-red-50 focus:outline-none focus:ring-2 focus:ring-red-500"
                >
                  <option value="all">All</option>
                  <option value="verified">Verified Only</option>
                  <option value="unverified">Unverified Only</option>
                </select>
              </div>
              
              {/* Sort By */}
              <div>
                <label className="block text-sm font-medium text-red-300 mb-2">Sort By</label>
                <div className="flex gap-2">
                  <select
                    value={sortBy}
                    onChange={(e) => setSortBy(e.target.value)}
                    className="flex-1 bg-black/60 border border-red-700/30 rounded-lg px-3 py-2 text-sm text-red-50 focus:outline-none focus:ring-2 focus:ring-red-500"
                  >
                    <option value="recent">Most Recent</option>
                    <option value="name">Username (A-Z)</option>
                    <option value="lastLogin">Last Login</option>
                    <option value="created">Created Date</option>
                  </select>
                  <button
                    onClick={() => setSortOrder(sortOrder === 'desc' ? 'asc' : 'desc')}
                    className="px-3 py-2 bg-red-600/20 hover:bg-red-600/30 text-red-300 text-sm rounded-lg border border-red-700/30"
                  >
                    {sortOrder === 'desc' ? '↓' : '↑'}
                  </button>
                </div>
              </div>
            </div>
            
            {/* Active Filters */}
            <div className="flex flex-wrap items-center gap-2">
              <span className="text-xs text-red-400">Active filters:</span>
              {statusFilter !== 'all' && (
                <span className="inline-flex items-center gap-1 px-3 py-1 bg-red-600/20 text-red-300 text-xs rounded-full">
                  {statusFilter === 'active' ? 'Active' : 'Locked'}
                  <button onClick={() => setStatusFilter('all')} className="hover:text-red-200">×</button>
                </span>
              )}
              {phoneFilter !== 'all' && (
                <span className="inline-flex items-center gap-1 px-3 py-1 bg-red-600/20 text-red-300 text-xs rounded-full">
                  {phoneFilter === 'verified' ? 'Phone Verified' : 'Phone Unverified'}
                  <button onClick={() => setPhoneFilter('all')} className="hover:text-red-200">×</button>
                </span>
              )}
              {(statusFilter !== 'all' || phoneFilter !== 'all') && (
                <button
                  onClick={() => {
                    setStatusFilter('all');
                    setPhoneFilter('all');
                  }}
                  className="text-xs text-red-400 hover:text-red-300 underline"
                >
                  Clear all
                </button>
              )}
            </div>
          </div>
        )}
      </div>

      {/* Results Count */}
      <div className="flex items-center justify-between text-sm text-red-300">
        <div>
          Showing <span className="font-semibold text-red-50">{filteredUsers.length}</span> of{' '}
          <span className="font-semibold text-red-50">{users.length}</span> users on page{' '}
          <span className="font-semibold text-red-50">{currentPage}</span> of{' '}
          <span className="font-semibold text-red-50">{totalPages}</span>
        </div>
        <div className="flex items-center gap-2">
          {filteredUsers.length > 0 && (
            <div className="text-xs">
              Sorted by {sortBy.replace(/([A-Z])/g, ' $1').toLowerCase()} ({sortOrder === 'desc' ? 'descending' : 'ascending'})
            </div>
          )}
        </div>
      </div>

      {/* Users Table */}
      <div className="bg-black/40 border border-red-700/30 rounded-xl overflow-hidden hover:border-red-700/50 transition-colors">
        {/* Scroll Controls */}
        <div className="flex items-center justify-between px-6 py-3 bg-red-600/5 border-b border-red-700/30">
          <div className="flex items-center gap-2">
            <button
              onClick={handleScrollToTop}
              title="Scroll to top"
              className="p-2 text-red-400 hover:text-red-300 hover:bg-red-600/10 rounded transition-colors"
            >
              <ArrowUp className="w-4 h-4" />
            </button>
            <button
              onClick={handleScrollToBottom}
              title="Scroll to bottom"
              className="p-2 text-red-400 hover:text-red-300 hover:bg-red-600/10 rounded transition-colors"
            >
              <ArrowDown className="w-4 h-4" />
            </button>
          </div>
          <div className="text-xs text-red-400">
            Page {currentPage} of {totalPages}
          </div>
        </div>
        
        <div className="overflow-x-auto" ref={scrollContainerRef}>
          <table className="w-full">
            <thead>
              <tr className="border-b border-red-700/30 bg-red-600/5">
                <th className="px-4 sm:px-6 py-4 text-left text-xs font-semibold text-red-300 uppercase tracking-wider">S.No</th>
                <th className="px-4 sm:px-6 py-4 text-left text-xs font-semibold text-red-300 uppercase tracking-wider">User ID & Name</th>
                <th className="px-4 sm:px-6 py-4 text-left text-xs font-semibold text-red-300 uppercase tracking-wider">Contact</th>
                <th className="px-4 sm:px-6 py-4 text-left text-xs font-semibold text-red-300 uppercase tracking-wider">Status</th>
                <th className="px-4 sm:px-6 py-4 text-left text-xs font-semibold text-red-300 uppercase tracking-wider">Last Login</th>
                <th className="px-4 sm:px-6 py-4 text-left text-xs font-semibold text-red-300 uppercase tracking-wider">Verification</th>
                <th className="px-4 sm:px-6 py-4 text-right text-xs font-semibold text-red-300 uppercase tracking-wider">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-red-700/20">
              {loading ? (
                <tr>
                  <td colSpan="7" className="px-6 py-12 text-center">
                    <div className="flex flex-col items-center justify-center gap-3">
                      <div className="animate-spin text-red-500">⏳</div>
                      <p className="text-red-300">Loading users...</p>
                    </div>
                  </td>
                </tr>
              ) : filteredUsers.length === 0 ? (
                <tr>
                  <td colSpan="7" className="px-6 py-12 text-center">
                    <div className="flex flex-col items-center justify-center gap-3">
                      <Users className="w-12 h-12 text-red-500/30" />
                      <div>
                        <p className="text-red-300 font-medium">No users found</p>
                        <p className="text-red-400 text-sm mt-1">
                          {searchTerm ? 'Try a different search term' : 'No users match the current filters'}
                        </p>
                      </div>
                      {(searchTerm || statusFilter !== 'all' || phoneFilter !== 'all') && (
                        <button
                          onClick={() => {
                            setSearchTerm('');
                            setStatusFilter('all');
                            setPhoneFilter('all');
                            setCurrentPage(1);
                          }}
                          className="text-sm text-red-400 hover:text-red-300 underline"
                        >
                          Clear all filters
                        </button>
                      )}
                    </div>
                  </td>
                </tr>
              ) : (
                filteredUsers.map((userItem, index) => (
                  <tr key={userItem.id || userItem._id} className="hover:bg-red-600/5 transition-colors group">
                    <td className="px-4 sm:px-6 py-4 text-center">
                      <span className="text-sm font-semibold text-red-300">
                        {(currentPage - 1) * pageSize + index + 1}
                      </span>
                    </td>
                    <td className="px-4 sm:px-6 py-4">
                      <div className="flex items-center gap-3">
                        <div className="relative">
                          {userItem.avatar ? (
                            <Image
                              src={userItem.avatar}
                              alt={userItem.username}
                              width={40}
                              height={40}
                              className="w-10 h-10 rounded-full border-2 border-red-700/30"
                              onError={(e) => {
                                e.target.style.display = 'none';
                                e.target.nextElementSibling.style.display = 'flex';
                              }}
                            />
                          ) : null}
                          <div className={`${userItem.avatar ? 'hidden' : 'flex'} w-10 h-10 rounded-full border-2 border-red-700/30 items-center justify-center`}
                               style={{ backgroundColor: userItem.active ? '#22c55e20' : '#ef444420' }}>
                            <span className="text-red-300 font-semibold">
                              {userItem.username?.charAt(0).toUpperCase() || 'U'}
                            </span>
                          </div>
                          <div className={`absolute -bottom-1 -right-1 w-4 h-4 rounded-full border-2 border-black ${
                            userItem.active ? 'bg-green-500' : 'bg-red-500'
                          }`} />
                        </div>
                        <div className="flex-1">
                          <div className="flex items-center gap-2">
                            <p className="text-sm font-medium text-red-50">{userItem.username}</p>
                            <span className={`px-2 py-0.5 text-xs font-semibold rounded ${
                              userItem.role === 'admin' 
                                ? 'bg-purple-600/20 text-purple-200 border border-purple-700/30' 
                                : userItem.role === 'moderator'
                                ? 'bg-blue-600/20 text-blue-200 border border-blue-700/30'
                                : 'bg-red-600/20 text-red-200 border border-red-700/30'
                            }`}>
                              {userItem.role}
                            </span>
                          </div>
                          <div className="flex items-center gap-2 text-xs text-red-400 mt-1">
                            <span className="font-mono">{userItem.id || userItem._id}</span>
                            <button
                              onClick={(e) => {
                                e.stopPropagation();
                                copyToClipboard(userItem.id || userItem._id);
                              }}
                              className="p-1 hover:text-red-300 hover:bg-red-600/10 rounded transition-colors"
                              title="Copy ID"
                            >
                              <Copy className="w-3 h-3" />
                            </button>
                          </div>
                        </div>
                      </div>
                    </td>
                    <td className="px-4 sm:px-6 py-4">
                      <div className="space-y-1">
                        <div className="flex items-center gap-2 text-sm text-red-300">
                          <Mail className="w-3 h-3" />
                          <span className="truncate">{userItem.email}</span>
                        </div>
                        {userItem.phone && (
                          <div className="flex items-center gap-2 text-sm text-red-300">
                            <Phone className="w-3 h-3" />
                            <span className="truncate">{userItem.phone}</span>
                          </div>
                        )}
                      </div>
                    </td>
                    <td className="px-4 sm:px-6 py-4">
                      <span className={`px-2 py-1 rounded text-xs font-semibold ${
                        userItem.active ? 'bg-green-600/20 text-green-200' : 'bg-red-600/20 text-red-200'
                      }`}>
                        {userItem.active ? 'Active' : 'Locked'}
                      </span>
                    </td>
                    <td className="px-4 sm:px-6 py-4">
                      {userItem.lastLogin ? (
                        <div className="space-y-1">
                          <div className="text-sm text-red-50">
                            {new Date(userItem.lastLogin).toLocaleDateString()}
                          </div>
                          <div className="text-xs text-red-400 flex items-center gap-1">
                            <Clock className="w-3 h-3" />
                            {new Date(userItem.lastLogin).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                          </div>
                        </div>
                      ) : (
                        <span className="text-red-400 text-sm">Never logged in</span>
                      )}
                    </td>
                    <td className="px-4 sm:px-6 py-4">
                      <div className="flex flex-wrap gap-2">
                        {userItem.phoneVerified ? (
                          <div className="flex items-center gap-1 px-2 py-1 bg-green-600/20 text-green-200 text-xs rounded border border-green-700/30">
                            <CheckCircle className="w-3 h-3" />
                            Phone
                          </div>
                        ) : userItem.phone ? (
                          <div className="flex items-center gap-1 px-2 py-1 bg-yellow-600/20 text-yellow-200 text-xs rounded border border-yellow-700/30">
                            <AlertCircle className="w-3 h-3" />
                            Unverified
                          </div>
                        ) : (
                          <div className="flex items-center gap-1 px-2 py-1 bg-red-600/20 text-red-200 text-xs rounded border border-red-700/30">
                            <XCircle className="w-3 h-3" />
                            No Phone
                          </div>
                        )}
                        
                        {userItem.twoFactorAuth?.enabled && (
                          <div className="flex items-center gap-1 px-2 py-1 bg-purple-600/20 text-purple-200 text-xs rounded border border-purple-700/30">
                            <Shield className="w-3 h-3" />
                            2FA
                          </div>
                        )}
                        
                        {userItem.emailVerified && (
                          <div className="flex items-center gap-1 px-2 py-1 bg-blue-600/20 text-blue-200 text-xs rounded border border-blue-700/30">
                            <Mail className="w-3 h-3" />
                            Email
                          </div>
                        )}
                      </div>
                    </td>
                    <td className="px-4 sm:px-6 py-4">
                      <div className="flex items-center justify-end gap-2">
                        {/* Quick Actions */}
                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                            handleLockUser(userItem);
                          }}
                          className="p-2 text-red-400 hover:text-red-300 hover:bg-red-600/10 rounded transition-colors"
                          title={userItem.active ? 'Lock User' : 'Unlock User'}
                        >
                          {userItem.active ? (
                            <Lock className="w-4 h-4" />
                          ) : (
                            <Unlock className="w-4 h-4" />
                          )}
                        </button>
                        
                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                            handleForceLogout(userItem);
                          }}
                          className="p-2 text-red-400 hover:text-red-300 hover:bg-red-600/10 rounded transition-colors"
                          title="Force Logout"
                        >
                          <LogOut className="w-4 h-4" />
                        </button>
                        
                        {/* More Actions Dropdown */}
                        <div className="relative" onClick={(e) => e.stopPropagation()}>
                          <button
                            onClick={(e) => {
                              e.stopPropagation();
                              toggleDropdown(userItem.id || userItem._id);
                            }}
                            className="p-2 text-red-400 hover:text-red-300 hover:bg-red-600/10 rounded transition-colors"
                            title="More actions"
                          >
                            <MoreVertical className="w-4 h-4" />
                          </button>
                          
                          {openDropdown === (userItem.id || userItem._id) && (
                            <div 
                              className="absolute right-0 mt-2 w-56 bg-black border border-red-700/50 rounded-lg shadow-xl z-50 dropdown-menu"
                              onClick={(e) => e.stopPropagation()}
                            >
                              <div className="py-1">
                                <button
                                  onClick={() => {
                                    handleViewDetails(userItem);
                                    setOpenDropdown(null);
                                  }}
                                  className="flex items-center gap-3 w-full px-4 py-3 text-sm text-red-300 hover:bg-red-600/20 hover:text-red-100 transition-colors"
                                >
                                  <Eye className="w-4 h-4" />
                                  <div className="text-left">
                                    <div className="font-medium">View Details</div>
                                    <div className="text-xs text-red-400">Complete user information</div>
                                  </div>
                                </button>
                                
                                <button
                                  onClick={() => {
                                    handleViewLoginHistory(userItem);
                                    setOpenDropdown(null);
                                  }}
                                  className="flex items-center gap-3 w-full px-4 py-3 text-sm text-red-300 hover:bg-red-600/20 hover:text-red-100 transition-colors"
                                >
                                  <History className="w-4 h-4" />
                                  <div className="text-left">
                                    <div className="font-medium">Login History</div>
                                    <div className="text-xs text-red-400">View all login attempts</div>
                                  </div>
                                </button>
                                
                                <button
                                  onClick={() => {
                                    handleViewAuditTrail(userItem);
                                    setOpenDropdown(null);
                                  }}
                                  className="flex items-center gap-3 w-full px-4 py-3 text-sm text-red-300 hover:bg-red-600/20 hover:text-red-100 transition-colors"
                                >
                                  <ShieldAlert className="w-4 h-4" />
                                  <div className="text-left">
                                    <div className="font-medium">Audit Trail</div>
                                    <div className="text-xs text-red-400">User activity logs</div>
                                  </div>
                                </button>
                                
                                <div className="border-t border-red-700/30 my-1"></div>
                                
                                <button
                                  onClick={() => {
                                    handleViewTrustedDevices(userItem);
                                    setOpenDropdown(null);
                                  }}
                                  className="flex items-center gap-3 w-full px-4 py-3 text-sm text-red-300 hover:bg-red-600/20 hover:text-red-100 transition-colors"
                                >
                                  <Smartphone className="w-4 h-4" />
                                  <div className="text-left">
                                    <div className="font-medium">Trusted Devices</div>
                                    <div className="text-xs text-red-400">Manage device access</div>
                                  </div>
                                </button>
                                
                                <div className="border-t border-red-700/30 my-1"></div>
                                
                                {userItem.role === 'user' ? (
                                  <button
                                    onClick={() => {
                                      handleChangeRole(userItem, 'moderator');
                                      setOpenDropdown(null);
                                    }}
                                    className="flex items-center gap-3 w-full px-4 py-3 text-sm text-blue-300 hover:bg-blue-600/20 hover:text-blue-100 transition-colors"
                                  >
                                    <Shield className="w-4 h-4" />
                                    <div className="text-left">
                                      <div className="font-medium">Promote to Moderator</div>
                                      <div className="text-xs text-blue-400">Grant moderator privileges</div>
                                    </div>
                                  </button>
                                ) : userItem.role === 'moderator' ? (
                                  <>
                                    <button
                                      onClick={() => {
                                        handleChangeRole(userItem, 'admin');
                                        setOpenDropdown(null);
                                      }}
                                      className="flex items-center gap-3 w-full px-4 py-3 text-sm text-purple-300 hover:bg-purple-600/20 hover:text-purple-100 transition-colors"
                                    >
                                      <Shield className="w-4 h-4" />
                                      <div className="text-left">
                                        <div className="font-medium">Promote to Admin</div>
                                        <div className="text-xs text-purple-400">Grant admin privileges</div>
                                      </div>
                                    </button>
                                    <button
                                      onClick={() => {
                                        handleChangeRole(userItem, 'user');
                                        setOpenDropdown(null);
                                      }}
                                      className="flex items-center gap-3 w-full px-4 py-3 text-sm text-yellow-300 hover:bg-yellow-600/20 hover:text-yellow-100 transition-colors"
                                    >
                                      <User className="w-4 h-4" />
                                      <div className="text-left">
                                        <div className="font-medium">Demote to User</div>
                                        <div className="text-xs text-yellow-400">Remove moderator privileges</div>
                                      </div>
                                    </button>
                                  </>
                                ) : (
                                  <button
                                    onClick={() => {
                                      handleChangeRole(userItem, 'moderator');
                                      setOpenDropdown(null);
                                    }}
                                    className="flex items-center gap-3 w-full px-4 py-3 text-sm text-yellow-300 hover:bg-yellow-600/20 hover:text-yellow-100 transition-colors"
                                  >
                                    <User className="w-4 h-4" />
                                    <div className="text-left">
                                      <div className="font-medium">Demote to Moderator</div>
                                      <div className="text-xs text-yellow-400">Remove admin privileges</div>
                                    </div>
                                  </button>
                                )}
                                
                                {userItem.phone && !userItem.phoneVerified && (
                                  <>
                                    <div className="border-t border-red-700/30 my-1"></div>
                                    <button
                                      onClick={() => {
                                        handleSendPhoneVerification(userItem);
                                        setOpenDropdown(null);
                                      }}
                                      className="flex items-center gap-3 w-full px-4 py-3 text-sm text-green-300 hover:bg-green-600/20 hover:text-green-100 transition-colors"
                                    >
                                      <Phone className="w-4 h-4" />
                                      <div className="text-left">
                                        <div className="font-medium">Send Verification</div>
                                        <div className="text-xs text-green-400">Send SMS verification code</div>
                                      </div>
                                    </button>
                                    
                                    <button
                                      onClick={() => {
                                        handleVerifyPhone(userItem);
                                        setOpenDropdown(null);
                                      }}
                                      className="flex items-center gap-3 w-full px-4 py-3 text-sm text-green-300 hover:bg-green-600/20 hover:text-green-100 transition-colors"
                                    >
                                      <CheckCircle className="w-4 h-4" />
                                      <div className="text-left">
                                        <div className="font-medium">Verify Phone Manually</div>
                                        <div className="text-xs text-green-400">Skip SMS verification</div>
                                      </div>
                                    </button>
                                  </>
                                )}
                                
                                <div className="border-t border-red-700/30 my-1"></div>
                                
                                <button
                                  onClick={() => {
                                    handleEditUser(userItem);
                                    setOpenDropdown(null);
                                  }}
                                  className="flex items-center gap-3 w-full px-4 py-3 text-sm text-yellow-300 hover:bg-yellow-600/20 hover:text-yellow-100 transition-colors"
                                >
                                  <Edit className="w-4 h-4" />
                                  <div className="text-left">
                                    <div className="font-medium">Edit User</div>
                                    <div className="text-xs text-yellow-400">Update user information</div>
                                  </div>
                                </button>
                                
                                <button
                                  onClick={() => {
                                    handleDeleteUser(userItem);
                                    setOpenDropdown(null);
                                  }}
                                  className="flex items-center gap-3 w-full px-4 py-3 text-sm text-red-400 hover:bg-red-600/20 hover:text-red-200 transition-colors"
                                >
                                  <Trash2 className="w-4 h-4" />
                                  <div className="text-left">
                                    <div className="font-medium">Delete User</div>
                                    <div className="text-xs text-red-500">Permanently remove user</div>
                                  </div>
                                </button>
                              </div>
                            </div>
                          )}
                        </div>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
        
        {/* Pagination Controls */}
        {filteredUsers.length > 0 && (
          <div className="flex flex-col sm:flex-row items-center justify-between px-6 py-4 bg-red-600/5 border-t border-red-700/30 gap-4">
            <div className="flex items-center gap-2">
              <label className="text-sm text-red-300">Items per page:</label>
              <select
                value={pageSize}
                onChange={(e) => {
                  setPageSize(parseInt(e.target.value));
                  setCurrentPage(1);
                }}
                className="bg-black/60 border border-red-700/30 rounded-lg px-3 py-2 text-sm text-red-50 focus:outline-none focus:ring-2 focus:ring-red-500"
              >
                <option value={10}>10</option>
                <option value={20}>20</option>
                <option value={50}>50</option>
                <option value={100}>100</option>
              </select>
            </div>
            
            <div className="flex items-center gap-2">
              <button
                onClick={() => setCurrentPage(prev => Math.max(1, prev - 1))}
                disabled={currentPage === 1}
                className="px-4 py-2 bg-red-600/20 hover:bg-red-600/30 disabled:bg-red-600/10 disabled:text-red-500 text-red-300 text-sm rounded-lg border border-red-700/30 transition-colors"
              >
                ← Previous
              </button>
              
              <div className="px-4 py-2 bg-red-600/10 text-red-300 text-sm rounded-lg border border-red-700/30">
                Page <span className="font-semibold">{currentPage}</span> of <span className="font-semibold">{totalPages}</span>
              </div>
              
              <button
                onClick={() => setCurrentPage(prev => Math.min(totalPages, prev + 1))}
                disabled={currentPage >= totalPages}
                className="px-4 py-2 bg-red-600/20 hover:bg-red-600/30 disabled:bg-red-600/10 disabled:text-red-500 text-red-300 text-sm rounded-lg border border-red-700/30 transition-colors"
              >
                Next →
              </button>
            </div>
            
            <div className="text-sm text-red-400">
              Total users: <span className="font-semibold text-red-50">{users.length || 0}</span>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}