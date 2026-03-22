// src/app/admin/backup/page.js
/**
 * BACKUP & RESTORE MANAGEMENT DASHBOARD
 * - Database backup status and management
 * - Schedule automated backups
 * - View backup history and logs
 * - Restore from previous backups
 * - Storage management and cleanup
 * - Backup encryption and security
 * - Backup integrity verification
 */

'use client';

import { useAuth } from '@/app/context/AuthContext';
import { useAdmin } from '../context/AdminContext';
import { useAdminRoute } from '../hooks/useAdminRoute';
import { useState, useEffect, useCallback } from 'react';
import {
  Database,
  AlertCircle,
  CheckCircle,
  XCircle,
  AlertTriangle,
  RefreshCw,
  Download,
  Upload,
  Trash2,
  Clock,
  HardDrive,
  Shield,
  Lock,
  Zap,
  Calendar,
  BarChart3,
  Archive,
  FileText,
  Eye,
  EyeOff,
  Cloud,
} from 'lucide-react';

export default function BackupPage() {
  useAdminRoute('admin');
  
  const { user } = useAuth();
  const { addNotification } = useAdmin();
  
  // Utility function to format file size
  const formatFileSize = (bytes) => {
    if (bytes === 0) return '0 Bytes';
    const k = 1024;
    const sizes = ['Bytes', 'KB', 'MB', 'GB', 'TB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return Math.round(bytes / Math.pow(k, i) * 100) / 100 + ' ' + sizes[i];
  };
  
  // Backup state
  const [backups, setBackups] = useState([]);
  const [loading, setLoading] = useState(true);
  const [backing, setBacking] = useState(false);
  const [schedule, setSchedule] = useState('weekly');
  const [encryption, setEncryption] = useState(true);
  const [compression, setCompression] = useState(true);
  const [showScheduleModal, setShowScheduleModal] = useState(false);
  const [expandedBackup, setExpandedBackup] = useState(null);
  const [selectedBackup, setSelectedBackup] = useState(null);
  const [restoreConfirm, setRestoreConfirm] = useState(false);
  const [showGDriveModal, setShowGDriveModal] = useState(false);
  const [gdriveConfig, setGdriveConfig] = useState(null);
  const [gdriveCredentials, setGdriveCredentials] = useState({ clientId: '', clientSecret: '', refreshToken: '' });
  const [autoSyncConfig, setAutoSyncConfig] = useState({ enabled: false, cron: '0 2 * * *' });
  const [showAutoSyncModal, setShowAutoSyncModal] = useState(false);
  const [showRestoreModeModal, setShowRestoreModeModal] = useState(false);
  const [restoreMode, setRestoreMode] = useState('upsert');
  const [restoreDryRun, setRestoreDryRun] = useState(false);
  const [backupType, setBackupType] = useState('db');
  const [metrics, setMetrics] = useState(null);

  // Storage state
  const [storage, setStorage] = useState({
    backupCount: 0,
    totalSize: 0,
    totalSizeFormatted: '0 B',
  });

  const loadBackups = useCallback(async () => {
    try {
      setLoading(true);
      const apiUrl = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000/api';
      
      const response = await fetch(`${apiUrl}/backup/list`, {
        method: 'GET',
        headers: {
          'Content-Type': 'application/json',
        },
        credentials: 'include',
      });

      if (!response.ok) {
        const error = await response.json().catch(() => ({}));
        throw new Error(error.message || `HTTP ${response.status}`);
      }

      const data = await response.json();
      
      setBackups(data.data?.backups || []);
      setStorage(data.data?.storage || {
        backupCount: 0,
        totalSize: 0,
        totalSizeFormatted: '0 B',
      });
      
      setLoading(false);
    } catch (error) {
      console.error('Error loading backups:', error);
      addNotification({
        type: 'error',
        message: `Failed to load backup data: ${error.message}`,
      });
      setLoading(false);
    }
  }, [addNotification]);

  // Load initial data
  useEffect(() => {
    loadBackups();
    loadGdriveConfig();
    loadAutoSyncConfig();
    loadMetrics();
  }, [loadBackups]);

  const loadGdriveConfig = async () => {
    try {
      const apiUrl = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000/api';
      const response = await fetch(`${apiUrl}/backup/gdrive/config`, {
        credentials: 'include',
      });
      if (response.ok) {
        const data = await response.json();
        setGdriveConfig(data.data || {});
      }
    } catch (err) {
      console.error('Failed to load GDrive config:', err);
    }
  };

  const loadAutoSyncConfig = async () => {
    try {
      const apiUrl = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000/api';
      const response = await fetch(`${apiUrl}/backup/files/autosync`, {
        credentials: 'include',
      });
      if (response.ok) {
        const data = await response.json();
        setAutoSyncConfig(data.data || { enabled: false, cron: '0 2 * * *' });
      }
    } catch (err) {
      console.error('Failed to load auto-sync config:', err);
    }
  };

  const loadMetrics = async () => {
    try {
      const apiUrl = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000/api';
      const response = await fetch(`${apiUrl}/backup/metrics`, {
        credentials: 'include',
      });
      if (response.ok) {
        const data = await response.text();
        setMetrics(data);
      }
    } catch (err) {
      console.error('Failed to load metrics:', err);
    }
  };

  const createBackup = async () => {
    try {
      setBacking(true);
      const apiUrl = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000/api';
      const endpoint = backupType === 'files' ? '/backup/files/create' : backupType === 'mongodump' ? '/backup/db/create' : '/backup/create';
      
      const response = await fetch(`${apiUrl}${endpoint}`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        credentials: 'include',
        body: JSON.stringify({
          encryption,
          compression,
        }),
      });

      if (!response.ok) {
        const error = await response.json().catch(() => ({}));
        throw new Error(error.message || `HTTP ${response.status}`);
      }

      const data = await response.json();
      const newBackup = data.backup || data.data;
      // Avoid duplicates - only add if not already in list
      setBackups(prevBackups => {
        const exists = prevBackups.some(b => b._id === newBackup._id);
        return exists ? prevBackups : [newBackup, ...prevBackups];
      });
      
      addNotification({
        type: 'success',
        message: `${backupType.toUpperCase()} backup created successfully!`,
      });
      
      setBacking(false);
      // Refresh after 2 seconds to get updated statistics from backend
      setTimeout(loadBackups, 2000);
    } catch (error) {
      console.error('Error creating backup:', error);
      addNotification({
        type: 'error',
        message: `Failed to create backup: ${error.message}`,
      });
      setBacking(false);
    }
  };

  const uploadGdriveCredentials = async () => {
    try {
      setBacking(true);
      const apiUrl = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000/api';
      
      const response = await fetch(`${apiUrl}/backup/gdrive/credentials`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        credentials: 'include',
        body: JSON.stringify(gdriveCredentials),
      });

      if (!response.ok) {
        const error = await response.json().catch(() => ({}));
        throw new Error(error.message || `HTTP ${response.status}`);
      }

      addNotification({
        type: 'success',
        message: 'Google Drive credentials saved successfully!',
      });
      
      setShowGDriveModal(false);
      setGdriveCredentials({ clientId: '', clientSecret: '', refreshToken: '' });
      loadGdriveConfig();
      setBacking(false);
    } catch (error) {
      console.error('Error uploading credentials:', error);
      addNotification({
        type: 'error',
        message: `Failed to save credentials: ${error.message}`,
      });
      setBacking(false);
    }
  };

  const connectGDrive = async () => {
    try {
      setBacking(true);
      const apiUrl = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000/api';
      const resp = await fetch(`${apiUrl}/backup/gdrive/oauth/start`, {
        method: 'GET',
        credentials: 'include',
      });
      if (!resp.ok) {
        const err = await resp.json().catch(() => ({}));
        throw new Error(err.message || `HTTP ${resp.status}`);
      }
      const data = await resp.json();
      if (data.url) {
        // Open consent URL in new window/tab
        window.open(data.url, '_blank');
        addNotification({ type: 'info', message: 'Opened Google consent page. Complete consent to finish setup.' });
      } else {
        throw new Error('No consent URL returned');
      }
      setBacking(false);
    } catch (err) {
      console.error('Connect GDrive error:', err);
      addNotification({ type: 'error', message: `Failed to start OAuth: ${err.message}` });
      setBacking(false);
    }
  };

  const updateAutoSyncConfig = async (enabled, cron) => {
    try {
      setBacking(true);
      const apiUrl = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000/api';
      
      const response = await fetch(`${apiUrl}/backup/files/autosync`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        credentials: 'include',
        body: JSON.stringify({ enabled, cron }),
      });

      if (!response.ok) {
        const error = await response.json().catch(() => ({}));
        throw new Error(error.message || `HTTP ${response.status}`);
      }

      addNotification({
        type: 'success',
        message: 'Auto-sync configuration updated!',
      });
      
      setShowAutoSyncModal(false);
      loadAutoSyncConfig();
      setBacking(false);
    } catch (error) {
      console.error('Error updating auto-sync:', error);
      addNotification({
        type: 'error',
        message: `Failed to update auto-sync: ${error.message}`,
      });
      setBacking(false);
    }
  };

  const triggerAutoSync = async () => {
    try {
      setBacking(true);
      const apiUrl = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000/api';
      
      const response = await fetch(`${apiUrl}/backup/files/autosync/trigger`, {
        method: 'POST',
        credentials: 'include',
      });

      if (!response.ok) {
        const error = await response.json().catch(() => ({}));
        throw new Error(error.message || `HTTP ${response.status}`);
      }

      addNotification({
        type: 'success',
        message: 'Files backup sync triggered!',
      });
      
      setBacking(false);
      loadBackups();
    } catch (error) {
      console.error('Error triggering auto-sync:', error);
      addNotification({
        type: 'error',
        message: `Failed to trigger sync: ${error.message}`,
      });
      setBacking(false);
    }
  };

  const enforceRetention = async () => {
    try {
      setBacking(true);
      const apiUrl = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000/api';
      
      const response = await fetch(`${apiUrl}/backup/retention/enforce`, {
        method: 'POST',
        credentials: 'include',
      });

      if (!response.ok) {
        const error = await response.json().catch(() => ({}));
        throw new Error(error.message || `HTTP ${response.status}`);
      }

      const data = await response.json();
      addNotification({
        type: 'success',
        message: `Removed ${data.data?.removed || 0} expired backups!`,
      });
      
      setBacking(false);
      loadBackups();
    } catch (error) {
      console.error('Error enforcing retention:', error);
      addNotification({
        type: 'error',
        message: `Failed to enforce retention: ${error.message}`,
      });
      setBacking(false);
    }
  };

  const deleteBackup = async (backupId) => {
    try {
      const apiUrl = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000/api';
      const response = await fetch(`${apiUrl}/backup/${backupId}`, {
        method: 'DELETE',
        headers: {
          'Content-Type': 'application/json',
        },
        credentials: 'include',
      });

      if (!response.ok) {
        const error = await response.json().catch(() => ({}));
        throw new Error(error.message || `HTTP ${response.status}`);
      }

      setBackups(backups.filter(b => b._id !== backupId));
      addNotification({
        type: 'success',
        message: 'Backup deleted successfully',
      });
    } catch (error) {
      console.error('Error deleting backup:', error);
      addNotification({
        type: 'error',
        message: `Failed to delete backup: ${error.message}`,
      });
    }
  };

  const restoreBackup = async (backupId, options = {}) => {
    try {
      setBacking(true);
      const apiUrl = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000/api';
      
      const response = await fetch(`${apiUrl}/backup/restore/${backupId}?mode=${options.mode || 'upsert'}&dryRun=${options.dryRun || false}`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        credentials: 'include',
        body: JSON.stringify({
          notes: options.notes || 'Restore from admin dashboard',
          mode: options.mode || 'upsert',
          dryRun: options.dryRun || false,
        }),
      });

      if (!response.ok) {
        const error = await response.json().catch(() => ({}));
        throw new Error(error.message || `HTTP ${response.status}`);
      }

      const result = await response.json();
      setRestoreConfirm(false);
      addNotification({
        type: 'success',
        message: options.dryRun 
          ? `Dry-run completed: ${result.result?.filesProcessed || result.result?.documentsProcessed} items would be processed`
          : 'Restore completed successfully. System restarted.',
      });
      
      setBacking(false);
      loadBackups(); // Refresh list
    } catch (error) {
      console.error('Error restoring backup:', error);
      addNotification({
        type: 'error',
        message: `Failed to restore backup: ${error.message}`,
      });
      setBacking(false);
    }
  };

  const downloadBackup = (backupId) => {
    // Trigger download via API
    const apiUrl = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000/api';
    window.location.href = `${apiUrl}/backup/download/${backupId}`;
  };

  const syncBackupsFromFilesystem = async () => {
    try {
      setBacking(true);
      const apiUrl = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000/api';
      
      const response = await fetch(`${apiUrl}/backup/sync`, {
        method: 'GET',
        headers: {
          'Content-Type': 'application/json',
        },
        credentials: 'include',
      });

      if (!response.ok) {
        const error = await response.json().catch(() => ({}));
        throw new Error(error.message || `HTTP ${response.status}`);
      }

      const data = await response.json();
      
      addNotification({
        type: 'success',
        message: `Successfully synced ${data.synced || 0} backup(s) from filesystem`,
      });
      
      setBacking(false);
      loadBackups(); // Refresh list to show newly synced backups
    } catch (error) {
      console.error('Error syncing backups:', error);
      addNotification({
        type: 'error',
        message: `Failed to sync backups: ${error.message}`,
      });
      setBacking(false);
    }
  };

  const getStatusColor = (status) => {
    switch (status) {
      case 'success':
        return 'text-green-400';
      case 'failed':
        return 'text-red-400';
      case 'pending':
        return 'text-yellow-400';
      default:
        return 'text-gray-400';
    }
  };

  const getStatusBg = (status) => {
    switch (status) {
      case 'success':
        return 'bg-green-900/20 border-green-700/50';
      case 'failed':
        return 'bg-red-900/20 border-red-700/50';
      case 'pending':
        return 'bg-yellow-900/20 border-yellow-700/50';
      default:
        return 'bg-gray-900/20 border-gray-700/50';
    }
  };

  return (
    <div className="min-h-screen bg-linear-to-b from-black via-black to-red-950/20 py-8 px-6">
      <div className="max-w-7xl mx-auto space-y-8">
        {/* HEADER */}
        <div className="space-y-2">
          <div className="flex items-center gap-3">
            <Archive className="w-8 h-8 text-red-500" />
            <h1 className="text-4xl font-bold text-red-50">Backup & Restore</h1>
          </div>
          <p className="text-red-300">Manage database backups, encryption, and disaster recovery</p>
        </div>

        {/* QUICK ACTIONS */}
        <div className="flex flex-wrap items-center gap-4">
          <select
            value={backupType}
            onChange={(e) => setBackupType(e.target.value)}
            className="px-4 py-3 bg-black/40 border border-red-700/50 text-red-50 rounded-lg"
          >
            <option value="db">Full DB Backup</option>
            <option value="files">Files Only Backup</option>
            <option value="mongodump">Mongodump Archive</option>
          </select>

          <button
            onClick={createBackup}
            disabled={backing}
            className="flex items-center gap-2 px-6 py-3 bg-red-700 hover:bg-red-600 disabled:opacity-50 disabled:cursor-not-allowed text-white rounded-lg transition-colors font-medium"
          >
            <Database className={`w-4 h-4 ${backing ? 'animate-spin' : ''}`} />
            {backing ? 'Creating Backup...' : 'Create Backup Now'}
          </button>

          <button
            onClick={triggerAutoSync}
            disabled={backing}
            className="flex items-center gap-2 px-6 py-3 bg-purple-700 hover:bg-purple-600 disabled:opacity-50 disabled:cursor-not-allowed text-white rounded-lg transition-colors font-medium"
          >
            <RefreshCw className={`w-4 h-4 ${backing ? 'animate-spin' : ''}`} />
            {backing ? 'Syncing...' : 'Sync Files Now'}
          </button>

          <button
            onClick={() => setShowGDriveModal(true)}
            className="flex items-center gap-2 px-6 py-3 bg-blue-700 hover:bg-blue-600 text-white rounded-lg transition-colors font-medium"
          >
            <Cloud className="w-4 h-4" />
            {gdriveConfig?.clientId ? 'Google Drive ✓' : 'Setup Google Drive'}
          </button>

          <button
            onClick={() => setShowAutoSyncModal(true)}
            className="flex items-center gap-2 px-6 py-3 bg-green-700 hover:bg-green-600 text-white rounded-lg transition-colors font-medium"
          >
            <Zap className="w-4 h-4" />
            Auto-Sync {autoSyncConfig?.enabled ? '✓' : ''}
          </button>

          <button
            onClick={() => setShowScheduleModal(true)}
            className="flex items-center gap-2 px-6 py-3 bg-red-700/20 border border-red-700/50 hover:border-red-600 text-red-50 rounded-lg transition-colors font-medium"
          >
            <Calendar className="w-4 h-4" />
            Schedule
          </button>

          <button
            onClick={enforceRetention}
            disabled={backing}
            className="flex items-center gap-2 px-6 py-3 bg-orange-700/20 border border-orange-700/50 hover:border-orange-600 text-orange-50 rounded-lg transition-colors font-medium"
          >
            <Trash2 className="w-4 h-4" />
            Enforce Retention
          </button>

          <button
            onClick={loadBackups}
            className="flex items-center gap-2 px-6 py-3 bg-red-700/20 border border-red-700/50 hover:border-red-600 text-red-50 rounded-lg transition-colors font-medium"
          >
            <RefreshCw className="w-4 h-4" />
            Refresh
          </button>
        </div>

        {/* STORAGE INFO */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          <div className="bg-black/40 border border-red-700/30 rounded-lg p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-red-400 text-sm font-medium">Total Backup Size</p>
                <p className="text-3xl font-bold text-red-50 mt-2">{storage.totalSizeFormatted}</p>
              </div>
              <HardDrive className="w-8 h-8 text-red-600/40" />
            </div>
          </div>

          <div className="bg-black/40 border border-red-700/30 rounded-lg p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-red-400 text-sm font-medium">Backup Count</p>
                <p className="text-3xl font-bold text-red-50 mt-2">{storage.backupCount}</p>
                <p className="text-xs text-red-400 mt-1">Total backups stored</p>
              </div>
              <Archive className="w-8 h-8 text-blue-600/40" />
            </div>
          </div>

          <div className="bg-black/40 border border-red-700/30 rounded-lg p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-red-400 text-sm font-medium">Status</p>
                <p className="text-3xl font-bold text-green-400 mt-2">Active</p>
                <p className="text-xs text-green-400 mt-1">System operational</p>
              </div>
              <CheckCircle className="w-8 h-8 text-green-600/40" />
            </div>
          </div>
        </div>

        {/* SECURITY SETTINGS */}
        <div className="bg-black/40 border border-red-700/30 rounded-xl p-6">
          <h2 className="text-xl font-bold text-red-50 mb-4 flex items-center gap-2">
            <Shield className="w-5 h-5" />
            Backup Settings
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {/* Encryption */}
            <div className="space-y-3">
              <label className="flex items-center gap-3 cursor-pointer">
                <input
                  type="checkbox"
                  checked={encryption}
                  onChange={(e) => setEncryption(e.target.checked)}
                  className="w-5 h-5 rounded"
                />
                <div>
                  <p className="text-red-50 font-medium">Encryption</p>
                  <p className="text-red-400 text-xs">AES-256 encryption</p>
                </div>
              </label>
              {encryption && (
                <div className="ml-8 p-3 bg-green-900/20 border border-green-700/30 rounded-lg">
                  <p className="text-green-400 text-xs flex items-center gap-1">
                    <CheckCircle className="w-4 h-4" /> Enabled
                  </p>
                </div>
              )}
            </div>

            {/* Compression */}
            <div className="space-y-3">
              <label className="flex items-center gap-3 cursor-pointer">
                <input
                  type="checkbox"
                  checked={compression}
                  onChange={(e) => setCompression(e.target.checked)}
                  className="w-5 h-5 rounded"
                />
                <div>
                  <p className="text-red-50 font-medium">Compression</p>
                  <p className="text-red-400 text-xs">GZIP compression</p>
                </div>
              </label>
              {compression && (
                <div className="ml-8 p-3 bg-green-900/20 border border-green-700/30 rounded-lg">
                  <p className="text-green-400 text-xs flex items-center gap-1">
                    <CheckCircle className="w-4 h-4" /> Saves ~65% space
                  </p>
                </div>
              )}
            </div>

            {/* Schedule */}
            <div className="space-y-3">
              <div className="flex items-center gap-3">
                <Calendar className="w-5 h-5 text-red-400" />
                <div>
                  <p className="text-red-50 font-medium">Schedule</p>
                  <p className="text-red-400 text-xs capitalize">{schedule}</p>
                </div>
              </div>
              <div className="ml-8 p-3 bg-blue-900/20 border border-blue-700/30 rounded-lg">
                <p className="text-blue-400 text-xs flex items-center gap-1">
                  <Clock className="w-4 h-4" /> Automatic {schedule}
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* BACKUP LIST */}
        <div className="space-y-4">
          <h2 className="text-2xl font-bold text-red-50 flex items-center gap-2">
            <Archive className="w-6 h-6" />
            Backup History
          </h2>

          {loading ? (
            <div className="bg-black/40 border border-red-700/30 rounded-xl p-12 text-center animate-pulse">
              <Database className="w-12 h-12 text-red-400/30 mx-auto mb-3" />
              <p className="text-red-300">Loading backups...</p>
            </div>
          ) : backups.length === 0 ? (
            <div className="bg-black/40 border border-red-700/30 rounded-xl p-12 text-center">
              <Archive className="w-12 h-12 text-red-400/30 mx-auto mb-3" />
              <p className="text-red-300">No backups found</p>
            </div>
          ) : (
            <div className="space-y-3">
              {backups.map((backup, idx) => (
                <div
                  key={backup._id}
                  className={`border rounded-lg transition-all ${
                    expandedBackup === idx
                      ? 'bg-red-900/20 border-red-600'
                      : 'bg-black/40 border-red-700/30 hover:border-red-600/50'
                  }`}
                >
                  {/* Backup Header */}
                  <div
                    className="p-4 cursor-pointer"
                    onClick={() => setExpandedBackup(expandedBackup === idx ? null : idx)}
                  >
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-4 flex-1">
                        <div className={`w-3 h-3 rounded-full ${
                          backup.status === 'success' ? 'bg-green-500' :
                          backup.status === 'failed' ? 'bg-red-500' : 'bg-yellow-500'
                        }`} />
                        <div className="flex-1">
                          <h3 className="font-semibold text-red-50">{backup.name}</h3>
                          <p className="text-xs text-red-400 mt-1">
                            {new Date(backup.createdAt).toLocaleString()} • {formatFileSize(backup.size?.compressed || 0)}
                            {backup.compressed && ` (compressed from ${formatFileSize(backup.size?.original || 0)})`}
                          </p>
                        </div>
                      </div>

                      <div className="flex items-center gap-2 ml-4">
                        {backup.encrypted && (
                          <Lock className="w-4 h-4 text-green-400" title="Encrypted" />
                        )}
                        {backup.integrity?.status === 'verified' && (
                          <CheckCircle className="w-4 h-4 text-green-400" title="Verified" />
                        )}
                        <span className={`text-xs font-bold capitalize ${getStatusColor(backup.status)}`}>
                          {backup.status}
                        </span>
                      </div>
                    </div>
                  </div>

                  {/* Backup Details */}
                  {expandedBackup === idx && (
                    <div className="border-t border-red-700/30 p-4 space-y-4">
                      {/* Data Summary */}
                      <div>
                        <p className="text-red-400 text-sm font-medium mb-3">Data Summary</p>
                        <div className="grid grid-cols-2 md:grid-cols-5 gap-3">
                          {backup.statistics && Object.keys(backup.statistics).length > 0 ? (
                            Object.entries(backup.statistics).map(([key, value]) => (
                              <div key={key} className="bg-black/40 rounded-lg p-3 border border-red-700/20">
                                <p className="text-red-400 text-xs capitalize">{key.replace(/([A-Z])/g, ' $1')}</p>
                                <p className="text-red-50 font-bold text-lg">{typeof value === 'number' ? value?.toLocaleString?.() || value : value || '-'}</p>
                              </div>
                            ))
                          ) : (
                            <div className="col-span-2 md:col-span-5 bg-black/40 rounded-lg p-4 border border-red-700/20 text-center">
                              {backup.status === 'in-progress' ? (
                                <p className="text-yellow-400 text-sm font-medium flex items-center justify-center gap-2">
                                  <RefreshCw className="w-4 h-4 animate-spin" />
                                  Processing backup - statistics will appear when complete
                                </p>
                              ) : (
                                <p className="text-red-300 text-sm">No data available for this backup</p>
                              )}
                            </div>
                          )}
                        </div>
                      </div>

                      {/* Actions */}
                      <div className="flex gap-3 pt-4 border-t border-red-700/30">
                        <button
                          onClick={() => downloadBackup(backup._id)}
                          className="flex items-center gap-2 px-4 py-2 bg-blue-700/20 border border-blue-700/50 hover:border-blue-600 text-blue-300 rounded-lg transition-colors text-sm"
                        >
                          <Download className="w-4 h-4" />
                          Download
                        </button>

                        <button
                          onClick={() => {
                            setSelectedBackup(backup);
                            setShowRestoreModeModal(true);
                          }}
                          className="flex items-center gap-2 px-4 py-2 bg-yellow-700/20 border border-yellow-700/50 hover:border-yellow-600 text-yellow-300 rounded-lg transition-colors text-sm"
                        >
                          <Upload className="w-4 h-4" />
                          Restore
                        </button>

                        <button
                          onClick={() => deleteBackup(backup._id)}
                          className="flex items-center gap-2 px-4 py-2 bg-red-700/20 border border-red-700/50 hover:border-red-600 text-red-300 rounded-lg transition-colors text-sm ml-auto"
                        >
                          <Trash2 className="w-4 h-4" />
                          Delete
                        </button>
                      </div>
                    </div>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>

        {/* BACKUP BEST PRACTICES */}
        <div className="bg-blue-900/20 border border-blue-700/50 rounded-xl p-6">
          <h3 className="text-lg font-bold text-blue-50 flex items-center gap-2 mb-4">
            <AlertTriangle className="w-5 h-5" />
            Backup Best Practices
          </h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 text-blue-100 text-sm">
            <ul className="space-y-2">
              <li>✓ Maintain multiple backup copies</li>
              <li>✓ Test restore procedures regularly</li>
              <li>✓ Store offsite backups securely</li>
              <li>✓ Monitor backup completion status</li>
            </ul>
            <ul className="space-y-2">
              <li>✓ Verify backup integrity regularly</li>
              <li>✓ Document recovery procedures</li>
              <li>✓ Use encryption for sensitive data</li>
              <li>✓ Schedule during low-traffic hours</li>
            </ul>
          </div>
        </div>
      </div>

      {/* RESTORE MODE MODAL */}
      {showRestoreModeModal && selectedBackup && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-black border border-red-700/50 rounded-xl p-8 max-w-lg w-full space-y-6">
            <div className="flex items-center gap-3">
              <AlertTriangle className="w-6 h-6 text-yellow-400" />
              <h2 className="text-xl font-bold text-red-50">Restore with Conflict Mode</h2>
            </div>

            <div className="bg-yellow-900/20 border border-yellow-700/30 rounded-lg p-4 space-y-2">
              <p className="text-yellow-100 text-sm font-medium">Select how to handle existing data:</p>
            </div>

            <div className="space-y-3">
              <label className="flex items-center gap-3 cursor-pointer p-3 border border-red-700/30 rounded-lg hover:border-red-600 transition-colors">
                <input
                  type="radio"
                  name="restoreMode"
                  value="overwrite"
                  checked={restoreMode === 'overwrite'}
                  onChange={(e) => setRestoreMode(e.target.value)}
                  className="w-4 h-4"
                />
                <div>
                  <p className="text-red-50 font-medium">Overwrite</p>
                  <p className="text-red-400 text-xs">Replace all data with backup contents</p>
                </div>
              </label>

              <label className="flex items-center gap-3 cursor-pointer p-3 border border-red-700/30 rounded-lg hover:border-red-600 transition-colors">
                <input
                  type="radio"
                  name="restoreMode"
                  value="skip-existing"
                  checked={restoreMode === 'skip-existing'}
                  onChange={(e) => setRestoreMode(e.target.value)}
                  className="w-4 h-4"
                />
                <div>
                  <p className="text-red-50 font-medium">Skip Existing</p>
                  <p className="text-red-400 text-xs">Keep current data, only restore missing items</p>
                </div>
              </label>

              <label className="flex items-center gap-3 cursor-pointer p-3 border border-red-700/30 rounded-lg hover:border-red-600 transition-colors">
                <input
                  type="radio"
                  name="restoreMode"
                  value="upsert"
                  checked={restoreMode === 'upsert'}
                  onChange={(e) => setRestoreMode(e.target.value)}
                  className="w-4 h-4"
                />
                <div>
                  <p className="text-red-50 font-medium">Upsert (Merge)</p>
                  <p className="text-red-400 text-xs">Merge backup data with current data (recommended)</p>
                </div>
              </label>
            </div>

            <label className="flex items-center gap-3 cursor-pointer p-3 border border-blue-700/30 rounded-lg hover:border-blue-600 transition-colors">
              <input
                type="checkbox"
                checked={restoreDryRun}
                onChange={(e) => setRestoreDryRun(e.target.checked)}
                className="w-4 h-4"
              />
              <div>
                <p className="text-blue-50 font-medium">Dry Run</p>
                <p className="text-blue-400 text-xs">Preview changes without applying them</p>
              </div>
            </label>

            <div className="bg-yellow-900/20 border border-yellow-700/30 rounded-lg p-4 space-y-2">
              <p className="text-yellow-100 text-sm font-medium">This action will:</p>
              <ul className="text-yellow-200 text-xs space-y-1 ml-4">
                <li>• Restore from {selectedBackup.name}</li>
                {!restoreDryRun && <>
                  <li>• Replace current database with backup data</li>
                  <li>• Restart system services</li>
                  <li>• All changes after this backup will be lost</li>
                </>}
                {restoreDryRun && <li>• Preview changes (no actual restore)</li>}
              </ul>
            </div>

            <div className="flex gap-3">
              <button
                onClick={() => setShowRestoreModeModal(false)}
                className="flex-1 px-4 py-2 bg-gray-700 hover:bg-gray-600 text-white rounded-lg transition-colors font-medium"
              >
                Cancel
              </button>
              <button
                onClick={() => {
                  restoreBackup(selectedBackup._id, { mode: restoreMode, dryRun: restoreDryRun });
                  setShowRestoreModeModal(false);
                }}
                className="flex-1 px-4 py-2 bg-red-700 hover:bg-red-600 text-white rounded-lg transition-colors font-medium"
                disabled={backing}
              >
                {backing ? 'Processing...' : restoreDryRun ? 'Preview Restore' : 'Confirm Restore'}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* RESTORE CONFIRMATION MODAL (legacy, can be removed) */}
      {restoreConfirm && selectedBackup && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-black border border-red-700/50 rounded-xl p-8 max-w-md w-full space-y-6">
            <div className="flex items-center gap-3">
              <AlertTriangle className="w-6 h-6 text-yellow-400" />
              <h2 className="text-xl font-bold text-red-50">Restore Backup?</h2>
            </div>

            <div className="bg-yellow-900/20 border border-yellow-700/30 rounded-lg p-4 space-y-2">
              <p className="text-yellow-100 text-sm font-medium">This action will:</p>
              <ul className="text-yellow-200 text-xs space-y-1 ml-4">
                <li>• Replace current database with backup data</li>
                <li>• Restore from {selectedBackup.name}</li>
                <li>• Restart system services</li>
                <li>• All changes after this backup will be lost</li>
              </ul>
            </div>

            <div className="flex gap-3">
              <button
                onClick={() => setRestoreConfirm(false)}
                className="flex-1 px-4 py-2 bg-gray-700 hover:bg-gray-600 text-white rounded-lg transition-colors font-medium"
              >
                Cancel
              </button>
              <button
                onClick={() => restoreBackup(selectedBackup._id)}
                className="flex-1 px-4 py-2 bg-red-700 hover:bg-red-600 text-white rounded-lg transition-colors font-medium"
                disabled={backing}
              >
                {backing ? 'Restoring...' : 'Confirm Restore'}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* SCHEDULE MODAL */}
      {showScheduleModal && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-black border border-red-700/50 rounded-xl p-8 max-w-md w-full space-y-6">
            <div className="flex items-center gap-3">
              <Calendar className="w-6 h-6 text-red-400" />
              <h2 className="text-xl font-bold text-red-50">Backup Schedule</h2>
            </div>

            <div className="space-y-3">
              {['never', 'daily', 'weekly', 'monthly'].map(option => (
                <label key={option} className="flex items-center gap-3 cursor-pointer p-3 border border-red-700/20 rounded-lg hover:border-red-700/50 transition-colors">
                  <input
                    type="radio"
                    name="schedule"
                    value={option}
                    checked={schedule === option}
                    onChange={(e) => setSchedule(e.target.value)}
                    className="w-4 h-4"
                  />
                  <span className="text-red-50 capitalize font-medium">{option}</span>
                </label>
              ))}
            </div>

            <button
              onClick={() => {
                setShowScheduleModal(false);
                addNotification({
                  type: 'success',
                  message: `Backup schedule set to ${schedule}`,
                });
              }}
              className="w-full px-4 py-2 bg-red-700 hover:bg-red-600 text-white rounded-lg transition-colors font-medium"
            >
              Save Schedule
            </button>
          </div>
        </div>
      )}
{/* GOOGLE DRIVE MODAL */}
      {showGDriveModal && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-black border border-blue-700/50 rounded-xl p-8 max-w-md w-full space-y-6">
            <div className="flex items-center gap-3">
              <Cloud className="w-6 h-6 text-blue-400" />
              <h2 className="text-xl font-bold text-red-50">Google Drive Credentials</h2>
            </div>

            <div className="bg-blue-900/20 border border-blue-700/30 rounded-lg p-4">
              <p className="text-blue-100 text-sm">Enter your Google Drive OAuth credentials for off-site backup storage.</p>
            </div>

            <div className="space-y-4">
              <div>
                <label className="block text-red-300 text-sm font-medium mb-2">Client ID</label>
                <input
                  type="text"
                  value={gdriveCredentials.clientId}
                  onChange={(e) => setGdriveCredentials({ ...gdriveCredentials, clientId: e.target.value })}
                  className="w-full px-4 py-2 bg-black/40 border border-red-700/50 rounded-lg text-red-50"
                  placeholder="Your Google Client ID"
                />
              </div>

              <div>
                <label className="block text-red-300 text-sm font-medium mb-2">Client Secret</label>
                <input
                  type="password"
                  value={gdriveCredentials.clientSecret}
                  onChange={(e) => setGdriveCredentials({ ...gdriveCredentials, clientSecret: e.target.value })}
                  className="w-full px-4 py-2 bg-black/40 border border-red-700/50 rounded-lg text-red-50"
                  placeholder="Your Google Client Secret"
                />
              </div>

              <div>
                <label className="block text-red-300 text-sm font-medium mb-2">Refresh Token</label>
                <input
                  type="password"
                  value={gdriveCredentials.refreshToken}
                  onChange={(e) => setGdriveCredentials({ ...gdriveCredentials, refreshToken: e.target.value })}
                  className="w-full px-4 py-2 bg-black/40 border border-red-700/50 rounded-lg text-red-50"
                  placeholder="Your Google Refresh Token"
                />
              </div>
            </div>

            <div className="flex gap-3">
              <button
                onClick={() => setShowGDriveModal(false)}
                className="flex-1 px-4 py-2 bg-gray-700 hover:bg-gray-600 text-white rounded-lg transition-colors font-medium"
              >
                Cancel
              </button>
              <button
                onClick={connectGDrive}
                className="px-4 py-2 bg-blue-700 hover:bg-blue-600 text-white rounded-lg transition-colors font-medium"
                disabled={backing}
              >
                {backing ? 'Opening...' : 'Connect with Google'}
              </button>
              <button
                onClick={uploadGdriveCredentials}
                className="flex-1 px-4 py-2 bg-blue-700 hover:bg-blue-600 text-white rounded-lg transition-colors font-medium"
                disabled={backing}
              >
                {backing ? 'Saving...' : 'Save Credentials'}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* AUTO-SYNC MODAL */}
      {showAutoSyncModal && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-black border border-green-700/50 rounded-xl p-8 max-w-md w-full space-y-6">
            <div className="flex items-center gap-3">
              <Zap className="w-6 h-6 text-green-400" />
              <h2 className="text-xl font-bold text-red-50">Auto-Sync Configuration</h2>
            </div>

            <label className="flex items-center gap-3 cursor-pointer p-3 border border-green-700/30 rounded-lg hover:border-green-600 transition-colors">
              <input
                type="checkbox"
                checked={autoSyncConfig.enabled}
                onChange={(e) => setAutoSyncConfig({ ...autoSyncConfig, enabled: e.target.checked })}
                className="w-4 h-4"
              />
              <div>
                <p className="text-red-50 font-medium">Enable Auto-Sync</p>
                <p className="text-red-400 text-xs">Automatically backup files on schedule</p>
              </div>
            </label>

            {autoSyncConfig.enabled && (
              <div>
                <label className="block text-red-300 text-sm font-medium mb-2">Cron Schedule</label>
                <input
                  type="text"
                  value={autoSyncConfig.cron}
                  onChange={(e) => setAutoSyncConfig({ ...autoSyncConfig, cron: e.target.value })}
                  className="w-full px-4 py-2 bg-black/40 border border-red-700/50 rounded-lg text-red-50"
                  placeholder="0 2 * * * (daily at 02:00)"
                />
                <p className="text-red-400 text-xs mt-1">Format: minute hour day month weekday</p>
              </div>
            )}

            <div className="flex gap-3">
              <button
                onClick={() => setShowAutoSyncModal(false)}
                className="flex-1 px-4 py-2 bg-gray-700 hover:bg-gray-600 text-white rounded-lg transition-colors font-medium"
              >
                Cancel
              </button>
              <button
                onClick={() => updateAutoSyncConfig(autoSyncConfig.enabled, autoSyncConfig.cron)}
                className="flex-1 px-4 py-2 bg-green-700 hover:bg-green-600 text-white rounded-lg transition-colors font-medium"
                disabled={backing}
              >
                {backing ? 'Saving...' : 'Save Config'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
