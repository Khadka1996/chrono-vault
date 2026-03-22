'use client';

import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { useAdmin } from '../context/AdminContext';
import { adminAPI } from '@/app/utils/api';
import {
  Settings,
  Save,
  AlertCircle,
  CheckCircle,
  Bell,
  Lock,
  MessageSquare,
  Shield,
  Mail,
  Smartphone,
  Globe,
  Key,
  Database,
  Clock,
  RefreshCw,
  X,
  Trash2,
} from 'lucide-react';

const containerVariants = {
  hidden: { opacity: 0, y: 20 },
  visible: { opacity: 1, y: 0, transition: { staggerChildren: 0.08 } },
};

const itemVariants = {
  hidden: { opacity: 0, y: 8 },
  visible: { opacity: 1, y: 0, transition: { duration: 0.4 } },
};

export default function AdminSettingsPage() {
  const { addNotification } = useAdmin();
  const [settings, setSettings] = useState({
    // System Settings
    siteName: 'Chronovault',
    siteDescription: 'Premium Auction Platform',
    maintenanceMode: false,

    // Security Settings
    twoFactorRequired: false,
    twoFactorMethod: 'authenticator',
    maxLoginAttempts: 5,
    loginLockoutDuration: 30,

    // Verification Requirements
    phoneRequired: true,
    addressRequired: true,
    emailVerificationRequired: true,

    // WhatsApp Integration
    whatsappEnabled: false,
    whatsappNumber: '',
    whatsappBusinessId: '',

    // Email Notifications
    emailNotificationsEnabled: true,
    sendLoginAlerts: true,
    sendSecurityAlerts: true,
    sendAnomalousActivityAlerts: true,

    // Session Settings
    sessionTimeout: 30,
    rememberMeDuration: 7,

    // API Settings
    apiRateLimitPerMinute: 100,
    apiRateLimitPerHour: 5000,

    // Data Retention
    auditLogRetention: 90,
    backupRetention: 30,
  });

  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [clearingLogs, setClearingLogs] = useState(false);
  const [clearingRoutes, setClearingRoutes] = useState(false);
  const [message, setMessage] = useState(null);
  const [changes, setChanges] = useState({});

  const handleSettingChange = (key, value) => {
    setSettings(prev => ({ ...prev, [key]: value }));
    setChanges(prev => ({ ...prev, [key]: value }));
  };

  const saveSettings = async () => {
    setSaving(true);
    setMessage(null);
    try {
      const res = await fetch('/api/admin/settings', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(changes),
        credentials: 'include',
      });

      if (!res.ok) throw new Error('Failed to save settings');
      
      setMessage({ type: 'success', text: 'Settings saved successfully!' });
      setChanges({});
      setTimeout(() => setMessage(null), 3000);
    } catch (err) {
      setMessage({ type: 'error', text: err.message || 'Failed to save settings' });
    } finally {
      setSaving(false);
    }
  };

  const clearAuditLogs = async () => {
    if (!window.confirm('⚠️ This will permanently delete all audit logs older than 90 days. This cannot be undone. Continue?')) {
      return;
    }
    
    setClearingLogs(true);
    setMessage(null);
    try {
      const response = await adminAPI.clearAuditLogs(90);
      if (response.success) {
        addNotification({
          message: `✅ Cleared ${response.deletedCount} audit logs`,
          type: 'success'
        });
        setMessage({ type: 'success', text: `Cleared ${response.deletedCount} audit logs` });
        setTimeout(() => setMessage(null), 3000);
      }
    } catch (error) {
      console.error('Error clearing audit logs:', error);
      addNotification({
        message: '❌ Failed to clear audit logs',
        type: 'error'
      });
      setMessage({ type: 'error', text: 'Failed to clear audit logs' });
    } finally {
      setClearingLogs(false);
    }
  };

  const clearRouteMonitoring = async () => {
    if (!window.confirm('⚠️ This will permanently delete all route monitoring logs. This cannot be undone. Continue?')) {
      return;
    }

    setClearingRoutes(true);
    setMessage(null);
    try {
      const response = await adminAPI.clearRouteMonitoringLogs();
      if (response.success) {
        addNotification({
          message: `✅ Cleared ${response.deletedCount} route monitoring logs`,
          type: 'success'
        });
        setMessage({ type: 'success', text: `Cleared ${response.deletedCount} route monitoring logs` });
        setTimeout(() => setMessage(null), 3000);
      }
    } catch (error) {
      console.error('Error clearing route monitoring:', error);
      addNotification({
        message: '❌ Failed to clear route monitoring logs',
        type: 'error'
      });
      setMessage({ type: 'error', text: 'Failed to clear route monitoring logs' });
    } finally {
      setClearingRoutes(false);
    }
  };

  const resetChanges = () => {
    setChanges({});
    setMessage(null);
  };

  return (
    <motion.div
      className="min-h-screen bg-linear-to-br from-slate-900 via-slate-800 to-slate-900 p-6"
      variants={containerVariants}
      initial="hidden"
      animate="visible"
    >
      <div className="max-w-6xl mx-auto">
        {/* Header */}
        <motion.div className="mb-8 flex items-center justify-between" variants={itemVariants}>
          <div className="flex items-center gap-3">
            <Settings className="w-8 h-8 text-blue-400" />
            <h1 className="text-4xl font-bold text-white">Admin Settings</h1>
          </div>
        </motion.div>

        {/* Messages */}
        {message && (
          <motion.div
            className={`mb-6 p-4 rounded-lg border flex items-center gap-3 ${
              message.type === 'success'
                ? 'bg-green-900/30 border-green-700 text-green-200'
                : 'bg-red-900/30 border-red-700 text-red-200'
            }`}
            variants={itemVariants}
          >
            {message.type === 'success' ? (
              <CheckCircle className="w-5 h-5 flex-shrink-0" />
            ) : (
              <AlertCircle className="w-5 h-5 flex-shrink-0" />
            )}
            {message.text}
          </motion.div>
        )}

        {/* Settings Sections */}
        <div className="space-y-6">
          {/* System Settings */}
          <motion.div
            className="bg-slate-800/30 border border-slate-700 rounded-lg p-6"
            variants={itemVariants}
          >
            <div className="flex items-center gap-3 mb-4">
              <Globe className="w-5 h-5 text-blue-400" />
              <h2 className="text-xl font-semibold text-white">System Settings</h2>
            </div>
            <div className="space-y-4">
              <div>
                <label className="block text-slate-300 text-sm mb-2">Site Name</label>
                <input
                  type="text"
                  value={settings.siteName}
                  onChange={(e) => handleSettingChange('siteName', e.target.value)}
                  className="w-full px-4 py-2 bg-slate-700 border border-slate-600 rounded-lg text-white focus:outline-none focus:border-blue-500"
                />
              </div>
              <div>
                <label className="block text-slate-300 text-sm mb-2">Site Description</label>
                <textarea
                  value={settings.siteDescription}
                  onChange={(e) => handleSettingChange('siteDescription', e.target.value)}
                  className="w-full px-4 py-2 bg-slate-700 border border-slate-600 rounded-lg text-white focus:outline-none focus:border-blue-500"
                  rows="3"
                />
              </div>
              <div className="flex items-center justify-between">
                <label className="text-slate-300">Maintenance Mode</label>
                <button
                  onClick={() => handleSettingChange('maintenanceMode', !settings.maintenanceMode)}
                  className={`px-4 py-2 rounded-lg transition ${
                    settings.maintenanceMode
                      ? 'bg-red-600 text-white'
                      : 'bg-slate-700 text-slate-300'
                  }`}
                >
                  {settings.maintenanceMode ? 'ON' : 'OFF'}
                </button>
              </div>
            </div>
          </motion.div>

          {/* Security Settings */}
          <motion.div
            className="bg-slate-800/30 border border-slate-700 rounded-lg p-6"
            variants={itemVariants}
          >
            <div className="flex items-center gap-3 mb-4">
              <Shield className="w-5 h-5 text-yellow-400" />
              <h2 className="text-xl font-semibold text-white">Security Settings</h2>
            </div>
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <label className="text-slate-300">Require 2FA</label>
                <button
                  onClick={() => handleSettingChange('twoFactorRequired', !settings.twoFactorRequired)}
                  className={`px-4 py-2 rounded-lg transition ${
                    settings.twoFactorRequired
                      ? 'bg-green-600 text-white'
                      : 'bg-slate-700 text-slate-300'
                  }`}
                >
                  {settings.twoFactorRequired ? 'ON' : 'OFF'}
                </button>
              </div>
              <div>
                <label className="block text-slate-300 text-sm mb-2">2FA Method</label>
                <select
                  value={settings.twoFactorMethod}
                  onChange={(e) => handleSettingChange('twoFactorMethod', e.target.value)}
                  className="w-full px-4 py-2 bg-slate-700 border border-slate-600 rounded-lg text-white focus:outline-none focus:border-blue-500"
                >
                  <option value="authenticator">Authenticator App</option>
                  <option value="sms">SMS</option>
                </select>
              </div>
              <div>
                <label className="block text-slate-300 text-sm mb-2">Max Login Attempts</label>
                <input
                  type="number"
                  value={settings.maxLoginAttempts}
                  onChange={(e) => handleSettingChange('maxLoginAttempts', parseInt(e.target.value))}
                  className="w-full px-4 py-2 bg-slate-700 border border-slate-600 rounded-lg text-white focus:outline-none focus:border-blue-500"
                />
              </div>
              <div>
                <label className="block text-slate-300 text-sm mb-2">Login Lockout Duration (minutes)</label>
                <input
                  type="number"
                  value={settings.loginLockoutDuration}
                  onChange={(e) => handleSettingChange('loginLockoutDuration', parseInt(e.target.value))}
                  className="w-full px-4 py-2 bg-slate-700 border border-slate-600 rounded-lg text-white focus:outline-none focus:border-blue-500"
                />
              </div>
            </div>
          </motion.div>

          {/* Verification Requirements */}
          <motion.div
            className="bg-slate-800/30 border border-slate-700 rounded-lg p-6"
            variants={itemVariants}
          >
            <div className="flex items-center gap-3 mb-4">
              <Smartphone className="w-5 h-5 text-green-400" />
              <h2 className="text-xl font-semibold text-white">Verification Requirements</h2>
            </div>
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <label className="text-slate-300">Require Phone Verification</label>
                <button
                  onClick={() => handleSettingChange('phoneRequired', !settings.phoneRequired)}
                  className={`px-4 py-2 rounded-lg transition ${
                    settings.phoneRequired
                      ? 'bg-green-600 text-white'
                      : 'bg-slate-700 text-slate-300'
                  }`}
                >
                  {settings.phoneRequired ? 'ON' : 'OFF'}
                </button>
              </div>
              <div className="flex items-center justify-between">
                <label className="text-slate-300">Require Address Verification</label>
                <button
                  onClick={() => handleSettingChange('addressRequired', !settings.addressRequired)}
                  className={`px-4 py-2 rounded-lg transition ${
                    settings.addressRequired
                      ? 'bg-green-600 text-white'
                      : 'bg-slate-700 text-slate-300'
                  }`}
                >
                  {settings.addressRequired ? 'ON' : 'OFF'}
                </button>
              </div>
              <div className="flex items-center justify-between">
                <label className="text-slate-300">Require Email Verification</label>
                <button
                  onClick={() => handleSettingChange('emailVerificationRequired', !settings.emailVerificationRequired)}
                  className={`px-4 py-2 rounded-lg transition ${
                    settings.emailVerificationRequired
                      ? 'bg-green-600 text-white'
                      : 'bg-slate-700 text-slate-300'
                  }`}
                >
                  {settings.emailVerificationRequired ? 'ON' : 'OFF'}
                </button>
              </div>
            </div>
          </motion.div>

          {/* WhatsApp Integration */}
          <motion.div
            className="bg-slate-800/30 border border-slate-700 rounded-lg p-6"
            variants={itemVariants}
          >
            <div className="flex items-center gap-3 mb-4">
              <MessageSquare className="w-5 h-5 text-green-400" />
              <h2 className="text-xl font-semibold text-white">WhatsApp Integration</h2>
            </div>
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <label className="text-slate-300">Enable WhatsApp</label>
                <button
                  onClick={() => handleSettingChange('whatsappEnabled', !settings.whatsappEnabled)}
                  className={`px-4 py-2 rounded-lg transition ${
                    settings.whatsappEnabled
                      ? 'bg-green-600 text-white'
                      : 'bg-slate-700 text-slate-300'
                  }`}
                >
                  {settings.whatsappEnabled ? 'ON' : 'OFF'}
                </button>
              </div>
              {settings.whatsappEnabled && (
                <>
                  <div>
                    <label className="block text-slate-300 text-sm mb-2">WhatsApp Number</label>
                    <input
                      type="tel"
                      value={settings.whatsappNumber}
                      onChange={(e) => handleSettingChange('whatsappNumber', e.target.value)}
                      placeholder="+1234567890"
                      className="w-full px-4 py-2 bg-slate-700 border border-slate-600 rounded-lg text-white focus:outline-none focus:border-blue-500"
                    />
                  </div>
                  <div>
                    <label className="block text-slate-300 text-sm mb-2">Business Account ID</label>
                    <input
                      type="text"
                      value={settings.whatsappBusinessId}
                      onChange={(e) => handleSettingChange('whatsappBusinessId', e.target.value)}
                      className="w-full px-4 py-2 bg-slate-700 border border-slate-600 rounded-lg text-white focus:outline-none focus:border-blue-500"
                    />
                  </div>
                </>
              )}
            </div>
          </motion.div>

          {/* Email Notifications */}
          <motion.div
            className="bg-slate-800/30 border border-slate-700 rounded-lg p-6"
            variants={itemVariants}
          >
            <div className="flex items-center gap-3 mb-4">
              <Mail className="w-5 h-5 text-purple-400" />
              <h2 className="text-xl font-semibold text-white">Email Notifications</h2>
            </div>
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <label className="text-slate-300">Enable Email Notifications</label>
                <button
                  onClick={() => handleSettingChange('emailNotificationsEnabled', !settings.emailNotificationsEnabled)}
                  className={`px-4 py-2 rounded-lg transition ${
                    settings.emailNotificationsEnabled
                      ? 'bg-green-600 text-white'
                      : 'bg-slate-700 text-slate-300'
                  }`}
                >
                  {settings.emailNotificationsEnabled ? 'ON' : 'OFF'}
                </button>
              </div>
              {settings.emailNotificationsEnabled && (
                <>
                  <div className="flex items-center justify-between">
                    <label className="text-slate-300">Send Login Alerts</label>
                    <button
                      onClick={() => handleSettingChange('sendLoginAlerts', !settings.sendLoginAlerts)}
                      className={`px-4 py-2 rounded-lg transition ${
                        settings.sendLoginAlerts ? 'bg-blue-600 text-white' : 'bg-slate-700 text-slate-300'
                      }`}
                    >
                      {settings.sendLoginAlerts ? 'ON' : 'OFF'}
                    </button>
                  </div>
                  <div className="flex items-center justify-between">
                    <label className="text-slate-300">Send Security Alerts</label>
                    <button
                      onClick={() => handleSettingChange('sendSecurityAlerts', !settings.sendSecurityAlerts)}
                      className={`px-4 py-2 rounded-lg transition ${
                        settings.sendSecurityAlerts ? 'bg-red-600 text-white' : 'bg-slate-700 text-slate-300'
                      }`}
                    >
                      {settings.sendSecurityAlerts ? 'ON' : 'OFF'}
                    </button>
                  </div>
                  <div className="flex items-center justify-between">
                    <label className="text-slate-300">Send Anomalous Activity Alerts</label>
                    <button
                      onClick={() => handleSettingChange('sendAnomalousActivityAlerts', !settings.sendAnomalousActivityAlerts)}
                      className={`px-4 py-2 rounded-lg transition ${
                        settings.sendAnomalousActivityAlerts ? 'bg-orange-600 text-white' : 'bg-slate-700 text-slate-300'
                      }`}
                    >
                      {settings.sendAnomalousActivityAlerts ? 'ON' : 'OFF'}
                    </button>
                  </div>
                </>
              )}
            </div>
          </motion.div>

          {/* Session Settings */}
          <motion.div
            className="bg-slate-800/30 border border-slate-700 rounded-lg p-6"
            variants={itemVariants}
          >
            <div className="flex items-center gap-3 mb-4">
              <Clock className="w-5 h-5 text-cyan-400" />
              <h2 className="text-xl font-semibold text-white">Session Settings</h2>
            </div>
            <div className="space-y-4">
              <div>
                <label className="block text-slate-300 text-sm mb-2">Session Timeout (minutes)</label>
                <input
                  type="number"
                  value={settings.sessionTimeout}
                  onChange={(e) => handleSettingChange('sessionTimeout', parseInt(e.target.value))}
                  className="w-full px-4 py-2 bg-slate-700 border border-slate-600 rounded-lg text-white focus:outline-none focus:border-blue-500"
                />
              </div>
              <div>
                <label className="block text-slate-300 text-sm mb-2">Remember Me Duration (days)</label>
                <input
                  type="number"
                  value={settings.rememberMeDuration}
                  onChange={(e) => handleSettingChange('rememberMeDuration', parseInt(e.target.value))}
                  className="w-full px-4 py-2 bg-slate-700 border border-slate-600 rounded-lg text-white focus:outline-none focus:border-blue-500"
                />
              </div>
            </div>
          </motion.div>

          {/* API Settings */}
          <motion.div
            className="bg-slate-800/30 border border-slate-700 rounded-lg p-6"
            variants={itemVariants}
          >
            <div className="flex items-center gap-3 mb-4">
              <Key className="w-5 h-5 text-indigo-400" />
              <h2 className="text-xl font-semibold text-white">API Settings</h2>
            </div>
            <div className="space-y-4">
              <div>
                <label className="block text-slate-300 text-sm mb-2">Rate Limit Per Minute</label>
                <input
                  type="number"
                  value={settings.apiRateLimitPerMinute}
                  onChange={(e) => handleSettingChange('apiRateLimitPerMinute', parseInt(e.target.value))}
                  className="w-full px-4 py-2 bg-slate-700 border border-slate-600 rounded-lg text-white focus:outline-none focus:border-blue-500"
                />
              </div>
              <div>
                <label className="block text-slate-300 text-sm mb-2">Rate Limit Per Hour</label>
                <input
                  type="number"
                  value={settings.apiRateLimitPerHour}
                  onChange={(e) => handleSettingChange('apiRateLimitPerHour', parseInt(e.target.value))}
                  className="w-full px-4 py-2 bg-slate-700 border border-slate-600 rounded-lg text-white focus:outline-none focus:border-blue-500"
                />
              </div>
            </div>
          </motion.div>

          {/* Data Retention */}
          <motion.div
            className="bg-slate-800/30 border border-slate-700 rounded-lg p-6"
            variants={itemVariants}
          >
            <div className="flex items-center gap-3 mb-4">
              <Database className="w-5 h-5 text-pink-400" />
              <h2 className="text-xl font-semibold text-white">Data Retention</h2>
            </div>
            <div className="space-y-4">
              <div>
                <label className="block text-slate-300 text-sm mb-2">Audit Log Retention (days)</label>
                <input
                  type="number"
                  value={settings.auditLogRetention}
                  onChange={(e) => handleSettingChange('auditLogRetention', parseInt(e.target.value))}
                  className="w-full px-4 py-2 bg-slate-700 border border-slate-600 rounded-lg text-white focus:outline-none focus:border-blue-500"
                />
              </div>
              <div>
                <label className="block text-slate-300 text-sm mb-2">Backup Retention (days)</label>
                <input
                  type="number"
                  value={settings.backupRetention}
                  onChange={(e) => handleSettingChange('backupRetention', parseInt(e.target.value))}
                  className="w-full px-4 py-2 bg-slate-700 border border-slate-600 rounded-lg text-white focus:outline-none focus:border-blue-500"
                />
              </div>
            </div>
          </motion.div>

          {/* Dangerous Operations */}
          <motion.div
            className="bg-red-900/10 border border-red-900/30 rounded-lg p-6"
            variants={itemVariants}
          >
            <div className="flex items-center gap-3 mb-4">
              <AlertCircle className="w-5 h-5 text-red-400" />
              <h2 className="text-xl font-semibold text-red-100">Dangerous Operations</h2>
            </div>
            <p className="text-red-200/70 text-sm mb-6">Permanently delete data. These actions cannot be undone.</p>
            
            <div className="space-y-4">
              {/* Clear Audit Logs */}
              <div className="flex items-center justify-between p-4 bg-red-950/20 border border-red-900/20 rounded-lg">
                <div>
                  <h3 className="text-white font-medium">Clear Audit Logs</h3>
                  <p className="text-red-200/60 text-sm">Delete all audit logs older than 90 days</p>
                </div>
                <button
                  onClick={clearAuditLogs}
                  disabled={clearingLogs}
                  className="flex items-center gap-2 px-4 py-2 bg-red-600 hover:bg-red-700 text-white rounded-lg transition disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  {clearingLogs ? (
                    <>
                      <RefreshCw className="w-4 h-4 animate-spin" /> Clearing...
                    </>
                  ) : (
                    <>
                      <Trash2 className="w-4 h-4" /> Clear Logs
                    </>
                  )}
                </button>
              </div>

              {/* Clear Route Monitoring */}
              <div className="flex items-center justify-between p-4 bg-red-950/20 border border-red-900/20 rounded-lg">
                <div>
                  <h3 className="text-white font-medium">Clear Route Monitoring</h3>
                  <p className="text-red-200/60 text-sm">Delete all route monitoring and performance logs</p>
                </div>
                <button
                  onClick={clearRouteMonitoring}
                  disabled={clearingRoutes}
                  className="flex items-center gap-2 px-4 py-2 bg-red-600 hover:bg-red-700 text-white rounded-lg transition disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  {clearingRoutes ? (
                    <>
                      <RefreshCw className="w-4 h-4 animate-spin" /> Clearing...
                    </>
                  ) : (
                    <>
                      <Trash2 className="w-4 h-4" /> Clear Monitoring
                    </>
                  )}
                </button>
              </div>
            </div>
          </motion.div>
        </div>

        {/* Action Buttons */}
        {Object.keys(changes).length > 0 && (
          <motion.div
            className="mt-8 flex gap-4 justify-end"
            variants={itemVariants}
          >
            <button
              onClick={resetChanges}
              className="flex items-center gap-2 px-6 py-3 bg-slate-700 hover:bg-slate-600 text-white rounded-lg transition"
            >
              <X className="w-4 h-4" /> Reset
            </button>
            <button
              onClick={saveSettings}
              disabled={saving}
              className="flex items-center gap-2 px-6 py-3 bg-blue-600 hover:bg-blue-700 text-white rounded-lg transition disabled:opacity-50"
            >
              {saving ? (
                <>
                  <RefreshCw className="w-4 h-4 animate-spin" /> Saving...
                </>
              ) : (
                <>
                  <Save className="w-4 h-4" /> Save Settings
                </>
              )}
            </button>
          </motion.div>
        )}
      </div>
    </motion.div>
  );
}
