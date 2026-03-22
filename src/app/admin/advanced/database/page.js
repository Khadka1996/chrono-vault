'use client';

import { useState } from 'react';
import { motion } from 'framer-motion';
import { Database, Save, RefreshCw, CheckCircle, AlertCircle, Download, Trash2, Play } from 'lucide-react';

const containerVariants = {
  hidden: { opacity: 0, y: 12 },
  visible: { opacity: 1, y: 0, transition: { staggerChildren: 0.06 } },
};

const itemVariants = {
  hidden: { opacity: 0, y: 8 },
  visible: { opacity: 1, y: 0, transition: { duration: 0.3 } },
};

export default function DatabaseManagementPage() {
  const [config, setConfig] = useState({
    connectionPoolSize: 20,
    connectionTimeout: 30,
    maxQueryTime: 300,
    autoBackup: true,
    backupFrequency: 'daily',
    backupRetentionDays: 30,
    enableQueryLogging: true,
    enableSlowQueryLog: true,
    slowQueryThreshold: 1000,
  });

  const [loading, setLoading] = useState(false);
  const [backingUp, setBackingUp] = useState(false);
  const [verifying, setVerifying] = useState(false);
  const [message, setMessage] = useState(null);
  const [stats, setStats] = useState({
    databaseSize: '2.4 GB',
    lastBackup: '2 hours ago',
    backupCount: 12,
    tableCount: 45,
  });

  const update = (key, value) => setConfig((s) => ({ ...s, [key]: value }));

  const save = async () => {
    setLoading(true);
    setMessage(null);
    try {
      const res = await fetch('/api/admin/advanced/database', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify(config),
      });
      if (!res.ok) throw new Error('Failed to save database config');
      setMessage({ type: 'success', text: 'Database settings saved.' });
      setTimeout(() => setMessage(null), 3000);
    } catch (err) {
      setMessage({ type: 'error', text: err.message || 'Save failed' });
    } finally {
      setLoading(false);
    }
  };

  const backup = async () => {
    setBackingUp(true);
    setMessage(null);
    try {
      const res = await fetch('/api/admin/advanced/database/backup', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
      });
      if (!res.ok) throw new Error('Backup failed');
      setMessage({ type: 'success', text: 'Database backup completed.' });
      setStats(prev => ({ ...prev, lastBackup: 'just now', backupCount: prev.backupCount + 1 }));
    } catch (err) {
      setMessage({ type: 'error', text: err.message || 'Backup failed' });
    } finally {
      setBackingUp(false);
    }
  };

  const verify = async () => {
    setVerifying(true);
    setMessage(null);
    try {
      const res = await fetch('/api/admin/advanced/database/verify', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
      });
      if (!res.ok) throw new Error('Verification failed');
      setMessage({ type: 'success', text: 'Database integrity verified.' });
    } catch (err) {
      setMessage({ type: 'error', text: err.message || 'Verification failed' });
    } finally {
      setVerifying(false);
    }
  };

  return (
    <motion.div
      className="min-h-screen bg-linear-to-br from-slate-900 via-slate-800 to-slate-900 p-6"
      variants={containerVariants}
      initial="hidden"
      animate="visible"
    >
      <div className="max-w-5xl mx-auto">
        <motion.div className="mb-6 flex items-center gap-3" variants={itemVariants}>
          <Database className="w-8 h-8 text-pink-400" />
          <h1 className="text-3xl font-bold text-white">Database Management</h1>
        </motion.div>

        {message && (
          <motion.div
            variants={itemVariants}
            className={`mb-4 p-3 rounded-lg border flex items-center gap-3 ${
              message.type === 'success'
                ? 'bg-green-900/30 border-green-700 text-green-200'
                : 'bg-red-900/30 border-red-700 text-red-200'
            }`}
          >
            {message.type === 'success' ? <CheckCircle className="w-5 h-5" /> : <AlertCircle className="w-5 h-5" />}
            <span>{message.text}</span>
          </motion.div>
        )}

        {/* Stats Grid */}
        <motion.div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6" variants={itemVariants}>
          {[
            { label: 'Database Size', value: stats.databaseSize },
            { label: 'Last Backup', value: stats.lastBackup },
            { label: 'Backup Count', value: stats.backupCount },
            { label: 'Tables', value: stats.tableCount },
          ].map((stat, i) => (
            <div key={i} className="bg-slate-800/30 border border-slate-700 rounded-lg p-4">
              <p className="text-slate-400 text-sm">{stat.label}</p>
              <p className="text-white font-bold text-lg">{stat.value}</p>
            </div>
          ))}
        </motion.div>

        {/* Connection Settings */}
        <motion.div className="bg-slate-800/30 border border-slate-700 rounded-lg p-6 space-y-4 mb-6" variants={itemVariants}>
          <h2 className="text-lg font-semibold text-white">Connection & Performance</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-slate-300 text-sm mb-2">Connection Pool Size</label>
              <input type="number" value={config.connectionPoolSize} onChange={(e) => update('connectionPoolSize', parseInt(e.target.value))} className="w-full px-4 py-2 bg-slate-700 border border-slate-600 rounded-lg text-white" />
            </div>
            <div>
              <label className="block text-slate-300 text-sm mb-2">Connection Timeout (sec)</label>
              <input type="number" value={config.connectionTimeout} onChange={(e) => update('connectionTimeout', parseInt(e.target.value))} className="w-full px-4 py-2 bg-slate-700 border border-slate-600 rounded-lg text-white" />
            </div>
            <div>
              <label className="block text-slate-300 text-sm mb-2">Max Query Time (sec)</label>
              <input type="number" value={config.maxQueryTime} onChange={(e) => update('maxQueryTime', parseInt(e.target.value))} className="w-full px-4 py-2 bg-slate-700 border border-slate-600 rounded-lg text-white" />
            </div>
            <div>
              <label className="block text-slate-300 text-sm mb-2">Slow Query Threshold (ms)</label>
              <input type="number" value={config.slowQueryThreshold} onChange={(e) => update('slowQueryThreshold', parseInt(e.target.value))} className="w-full px-4 py-2 bg-slate-700 border border-slate-600 rounded-lg text-white" />
            </div>
          </div>
        </motion.div>

        {/* Backup Settings */}
        <motion.div className="bg-slate-800/30 border border-slate-700 rounded-lg p-6 space-y-4 mb-6" variants={itemVariants}>
          <h2 className="text-lg font-semibold text-white">Backup Configuration</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="flex items-center justify-between">
              <label className="text-slate-300">Auto Backup</label>
              <button onClick={() => update('autoBackup', !config.autoBackup)} className={`px-3 py-2 rounded-lg ${config.autoBackup ? 'bg-green-600 text-white' : 'bg-slate-700 text-slate-300'}`}>
                {config.autoBackup ? 'ON' : 'OFF'}
              </button>
            </div>
            {config.autoBackup && (
              <div>
                <label className="block text-slate-300 text-sm mb-2">Backup Frequency</label>
                <select value={config.backupFrequency} onChange={(e) => update('backupFrequency', e.target.value)} className="w-full px-4 py-2 bg-slate-700 border border-slate-600 rounded-lg text-white">
                  <option value="hourly">Hourly</option>
                  <option value="daily">Daily</option>
                  <option value="weekly">Weekly</option>
                </select>
              </div>
            )}
            <div>
              <label className="block text-slate-300 text-sm mb-2">Backup Retention (days)</label>
              <input type="number" value={config.backupRetentionDays} onChange={(e) => update('backupRetentionDays', parseInt(e.target.value))} className="w-full px-4 py-2 bg-slate-700 border border-slate-600 rounded-lg text-white" />
            </div>
          </div>
        </motion.div>

        {/* Logging Settings */}
        <motion.div className="bg-slate-800/30 border border-slate-700 rounded-lg p-6 space-y-4 mb-6" variants={itemVariants}>
          <h2 className="text-lg font-semibold text-white">Query Logging</h2>
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <label className="text-slate-300">Enable Query Logging</label>
              <button onClick={() => update('enableQueryLogging', !config.enableQueryLogging)} className={`px-3 py-2 rounded-lg ${config.enableQueryLogging ? 'bg-blue-600 text-white' : 'bg-slate-700 text-slate-300'}`}>
                {config.enableQueryLogging ? 'ON' : 'OFF'}
              </button>
            </div>
            <div className="flex items-center justify-between">
              <label className="text-slate-300">Enable Slow Query Log</label>
              <button onClick={() => update('enableSlowQueryLog', !config.enableSlowQueryLog)} className={`px-3 py-2 rounded-lg ${config.enableSlowQueryLog ? 'bg-orange-600 text-white' : 'bg-slate-700 text-slate-300'}`}>
                {config.enableSlowQueryLog ? 'ON' : 'OFF'}
              </button>
            </div>
          </div>
        </motion.div>

        {/* Action Buttons */}
        <motion.div className="flex flex-wrap gap-3 justify-end" variants={itemVariants}>
          <button onClick={verify} disabled={verifying} className="flex items-center gap-2 px-4 py-2 bg-cyan-600 hover:bg-cyan-700 text-white rounded-lg disabled:opacity-50">
            {verifying ? <RefreshCw className="w-4 h-4 animate-spin" /> : <Play className="w-4 h-4" />} Verify Integrity
          </button>
          <button onClick={backup} disabled={backingUp} className="flex items-center gap-2 px-4 py-2 bg-green-600 hover:bg-green-700 text-white rounded-lg disabled:opacity-50">
            {backingUp ? <RefreshCw className="w-4 h-4 animate-spin" /> : <Download className="w-4 h-4" />} Backup Now
          </button>
          <button onClick={save} disabled={loading} className="flex items-center gap-2 px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg disabled:opacity-50">
            {loading ? <RefreshCw className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4" />} Save Settings
          </button>
        </motion.div>
      </div>
    </motion.div>
  );
}
