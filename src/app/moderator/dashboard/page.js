'use client';

import { useEffect, useState } from 'react';
import { useAuth } from '@/app/context/AuthContext';
import { moderatorAPI } from '@/app/utils/api';
import {
  Users, AlertCircle, Activity,
  Loader, Search, Ban, CheckCircle, Clock
} from 'lucide-react';

export default function ModeratorDashboard() {
  const { isLoggedIn } = useAuth();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [users, setUsers] = useState([]);
  const [filteredUsers, setFilteredUsers] = useState([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [roleFilter, setRoleFilter] = useState('');
  const [activeFilter, setActiveFilter] = useState('');
  const [securitySummary, setSecuritySummary] = useState(null);
  const [auditLogs, setAuditLogs] = useState([]);

  // Load dashboard data
  useEffect(() => {
    const loadDashboard = async () => {
      if (!isLoggedIn) return;

      try {
        setLoading(true);
        setError('');

        // Load security summary
        const securityResponse = await moderatorAPI.getSecuritySummary();
        setSecuritySummary(securityResponse.data);

        // Load audit logs
        const logsResponse = await moderatorAPI.getAuditLogs(1, 10);
        setAuditLogs(logsResponse.data || []);

        // Load users with filters
        const usersResponse = await moderatorAPI.listUsers(1, 50, searchTerm, roleFilter, activeFilter);
        setUsers(usersResponse.data || []);
        setFilteredUsers(usersResponse.data || []);
      } catch (err) {
        console.error('Failed to load dashboard:', err);
        setError(err.message || 'Failed to load dashboard');
      } finally {
        setLoading(false);
      }
    };

    loadDashboard();
  }, [isLoggedIn]);

  // Apply filters
  useEffect(() => {
    let filtered = users;

    if (searchTerm) {
      const term = searchTerm.toLowerCase();
      filtered = filtered.filter(
        (u) =>
          u.username.toLowerCase().includes(term) ||
          u.email.toLowerCase().includes(term)
      );
    }

    setFilteredUsers(filtered);
  }, [searchTerm, users]);

  const handleDeactivateUser = async (userId) => {
    const reason = prompt('Enter deactivation reason:');
    if (!reason) return;

    try {
      await moderatorAPI.deactivateUser(userId, reason);
      alert('User deactivated successfully');
      // Refresh user list
      const usersResponse = await moderatorAPI.listUsers(1, 50, searchTerm, roleFilter, activeFilter);
      setUsers(usersResponse.data || []);
    } catch (err) {
      setError(err.message || 'Failed to deactivate user');
    }
  };

  const handleReactivateUser = async (userId) => {
    const reason = prompt('Enter reactivation reason:');
    if (!reason) return;

    try {
      await moderatorAPI.reactivateUser(userId, reason);
      alert('User reactivated successfully');
      // Refresh user list
      const usersResponse = await moderatorAPI.listUsers(1, 50, searchTerm, roleFilter, activeFilter);
      setUsers(usersResponse.data || []);
    } catch (err) {
      setError(err.message || 'Failed to reactivate user');
    }
  };

  return (
    <main className="p-6">
        {error && (
        <div className="mb-6 p-4 bg-red-500/20 border border-red-500/50 rounded-lg text-red-300 flex items-center gap-2">
          <AlertCircle className="w-5 h-5" />
          {error}
        </div>
      )}

      {/* Security Summary */}
      {securitySummary && (
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-8">
          <StatCard
            icon={<AlertCircle className="w-6 h-6" />}
            label="Reported Content"
            value={securitySummary.reportedContent || 0}
            color="red"
          />
          <StatCard
            icon={<Ban className="w-6 h-6" />}
            label="Deactivated Users"
            value={securitySummary.deactivatedUsers || 0}
            color="amber"
          />
          <StatCard
            icon={<Activity className="w-6 h-6" />}
            label="Recent Activity"
            value={securitySummary.recentActivity || 0}
            color="blue"
          />
          <StatCard
            icon={<Users className="w-6 h-6" />}
            label="Total Users"
            value={securitySummary.totalUsers || 0}
            color="emerald"
          />
        </div>
      )}

      {/* User Monitoring */}
      <div className="bg-amber-950/40 backdrop-blur-xl border border-amber-700/50 rounded-2xl p-6 mb-8">
        <div className="mb-6">
          <h2 className="text-2xl font-serif font-bold text-amber-50 mb-4 flex items-center gap-2">
            <Users className="w-6 h-6" />
            User Monitoring
          </h2>

          {/* Filters */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="relative">
              <Search className="absolute left-3 top-3 w-4 h-4 text-amber-600" />
              <input
                type="text"
                placeholder="Search username or email..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full pl-10 pr-4 py-2 bg-amber-950/50 border border-amber-700/50 rounded-lg text-amber-100 placeholder-amber-600 focus:outline-none focus:border-amber-500"
              />
            </div>

            <select
              value={roleFilter}
              onChange={(e) => setRoleFilter(e.target.value)}
              className="px-4 py-2 bg-amber-950/50 border border-amber-700/50 rounded-lg text-amber-100 focus:outline-none focus:border-amber-500"
            >
              <option value="">All Roles</option>
              <option value="user">User</option>
              <option value="moderator">Moderator</option>
              <option value="admin">Admin</option>
            </select>

            <select
              value={activeFilter}
              onChange={(e) => setActiveFilter(e.target.value)}
              className="px-4 py-2 bg-amber-950/50 border border-amber-700/50 rounded-lg text-amber-100 focus:outline-none focus:border-amber-500"
            >
              <option value="">All Status</option>
              <option value="true">Active</option>
              <option value="false">Inactive</option>
            </select>
          </div>
        </div>

        {loading ? (
          <div className="flex items-center justify-center py-12">
            <Loader className="w-8 h-8 animate-spin text-amber-300" />
          </div>
        ) : filteredUsers.length === 0 ? (
          <div className="text-center py-12">
            <p className="text-amber-200">No users found matching your filters.</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead className="bg-amber-900/50 border-b border-amber-700/50">
                <tr>
                  <th className="px-4 py-3 text-left text-amber-100">User</th>
                  <th className="px-4 py-3 text-left text-amber-100">Email</th>
                  <th className="px-4 py-3 text-left text-amber-100">Role</th>
                  <th className="px-4 py-3 text-left text-amber-100">Status</th>
                  <th className="px-4 py-3 text-left text-amber-100">Last Login</th>
                  <th className="px-4 py-3 text-left text-amber-100">Actions</th>
                </tr>
              </thead>
              <tbody>
                {filteredUsers.map((usr) => (
                  <tr key={usr._id} className="border-b border-amber-700/30 hover:bg-amber-900/20">
                    <td className="px-4 py-3 text-amber-100">{usr.username}</td>
                    <td className="px-4 py-3 text-amber-200 text-sm">{usr.email}</td>
                    <td className="px-4 py-3">
                      <span className="px-2 py-1 bg-amber-700/30 border border-amber-700/50 rounded text-amber-200 text-xs capitalize">
                        {usr.role}
                      </span>
                    </td>
                    <td className="px-4 py-3">
                      <span
                        className={`px-2 py-1 rounded text-xs inline-flex items-center gap-1 ${
                          usr.active
                            ? 'bg-green-500/20 border border-green-500/50 text-green-300'
                            : 'bg-red-500/20 border border-red-500/50 text-red-300'
                        }`}
                      >
                        {usr.active ? (
                          <>
                            <CheckCircle className="w-3 h-3" />
                            Active
                          </>
                        ) : (
                          <>
                            <Ban className="w-3 h-3" />
                            Inactive
                          </>
                        )}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-amber-200 text-xs">
                      {usr.lastLogin
                        ? new Date(usr.lastLogin).toLocaleDateString()
                        : 'Never'}
                    </td>
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-2">
                        {usr.active ? (
                          <button
                            onClick={() => handleDeactivateUser(usr._id)}
                            className="px-3 py-1 bg-red-700/30 hover:bg-red-700/50 border border-red-700/50 rounded text-red-200 text-xs transition flex items-center gap-1"
                          >
                            <Ban className="w-3 h-3" />
                            Deactivate
                          </button>
                        ) : (
                          <button
                            onClick={() => handleReactivateUser(usr._id)}
                            className="px-3 py-1 bg-green-700/30 hover:bg-green-700/50 border border-green-700/50 rounded text-green-200 text-xs transition flex items-center gap-1"
                          >
                            <CheckCircle className="w-3 h-3" />
                            Reactivate
                          </button>
                        )}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Recent Audit Logs */}
      {auditLogs.length > 0 && (
        <div className="bg-amber-950/40 backdrop-blur-xl border border-amber-700/50 rounded-2xl p-6">
          <h2 className="text-2xl font-serif font-bold text-amber-50 mb-4 flex items-center gap-2">
            <Clock className="w-6 h-6" />
            Recent Activity Logs
          </h2>
          <div className="space-y-3">
            {auditLogs.slice(0, 10).map((log, idx) => (
              <div key={idx} className="p-3 bg-amber-900/30 rounded-lg">
                <div className="flex items-start justify-between">
                  <div>
                    <p className="text-amber-100 font-medium capitalize">
                      {log.action?.replace(/_/g, ' ')}
                    </p>
                    <p className="text-amber-300 text-sm mt-1">{log.details}</p>
                  </div>
                  <span className="text-xs text-amber-400">
                    {log.timestamp ? new Date(log.timestamp).toLocaleString() : ''}
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </main>
  );
}

function StatCard({ icon, label, value, color = 'amber' }) {
  const colorMap = {
    red: 'from-red-600 to-red-700',
    amber: 'from-amber-600 to-amber-700',
    blue: 'from-blue-600 to-blue-700',
    emerald: 'from-emerald-600 to-emerald-700',
  };

  return (
    <div className={`bg-gradient-to-br ${colorMap[color]} bg-opacity-20 border border-${color}-500/30 rounded-xl p-6`}>
      <div className="flex items-center gap-3 mb-3">
        <div className={`text-${color}-400`}>{icon}</div>
        <p className="text-sm text-amber-200">{label}</p>
      </div>
      <p className="text-3xl font-bold text-amber-50">{value}</p>
    </div>
  );
}
