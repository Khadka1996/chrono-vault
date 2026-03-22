'use client';

import { useState } from 'react';
import { motion } from 'framer-motion';
import { AlertTriangle, Save, RefreshCw, CheckCircle, AlertCircle, Calendar, Info } from 'lucide-react';

const containerVariants = {
  hidden: { opacity: 0, y: 12 },
  visible: { opacity: 1, y: 0, transition: { staggerChildren: 0.06 } },
};

const itemVariants = {
  hidden: { opacity: 0, y: 8 },
  visible: { opacity: 1, y: 0, transition: { duration: 0.3 } },
};

export default function MaintenanceModePage() {
  const [config, setConfig] = useState({
    enabled: false,
    title: 'System Maintenance',
    message: 'We are performing scheduled maintenance. Please check back soon.',
    scheduledStart: '',
    scheduledEnd: '',
    allowAdminAccess: true,
    showCountdown: true,
    customTitle: '',
  });

  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState(null);

  const update = (key, value) => setConfig((s) => ({ ...s, [key]: value }));

  const save = async () => {
    setLoading(true);
    setMessage(null);
    try {
      const res = await fetch('/api/admin/advanced/maintenance', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify(config),
      });
      if (!res.ok) throw new Error('Failed to save maintenance config');
      setMessage({ type: 'success', text: 'Maintenance settings saved.' });
      setTimeout(() => setMessage(null), 3000);
    } catch (err) {
      setMessage({ type: 'error', text: err.message || 'Save failed' });
    } finally {
      setLoading(false);
    }
  };

  return (
    <motion.div
      className="min-h-screen bg-linear-to-br from-slate-900 via-slate-800 to-slate-900 p-6"
      variants={containerVariants}
      initial="hidden"
      animate="visible"
    >
      <div className="max-w-4xl mx-auto">
        <motion.div className="mb-6 flex items-center gap-3" variants={itemVariants}>
          <AlertTriangle className="w-8 h-8 text-orange-400" />
          <h1 className="text-3xl font-bold text-white">Maintenance Mode</h1>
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

        {/* Warning Banner */}
        {config.enabled && (
          <motion.div
            variants={itemVariants}
            className="mb-6 p-4 bg-orange-900/30 border border-orange-700/50 rounded-lg flex items-start gap-3"
          >
            <AlertTriangle className="w-5 h-5 text-orange-400 flex-shrink-0 mt-0.5" />
            <div>
              <p className="text-orange-200 font-semibold">⚠ Maintenance Mode is ACTIVE</p>
              <p className="text-orange-300 text-sm mt-1">Users will see the maintenance page. Only admins can access the system.</p>
            </div>
          </motion.div>
        )}

        {/* Main Settings */}
        <motion.div className="bg-slate-800/30 border border-slate-700 rounded-lg p-6 space-y-4 mb-6" variants={itemVariants}>
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-lg font-semibold text-white">Enable Maintenance Mode</h2>
              <p className="text-slate-400 text-sm mt-1">Block public access and show maintenance page</p>
            </div>
            <button
              onClick={() => update('enabled', !config.enabled)}
              className={`px-6 py-3 rounded-lg font-semibold transition ${
                config.enabled
                  ? 'bg-red-600 hover:bg-red-700 text-white'
                  : 'bg-slate-700 hover:bg-slate-600 text-slate-300'
              }`}
            >
              {config.enabled ? 'ON' : 'OFF'}
            </button>
          </div>
        </motion.div>

        {config.enabled && (
          <>
            {/* Maintenance Message */}
            <motion.div className="bg-slate-800/30 border border-slate-700 rounded-lg p-6 space-y-4 mb-6" variants={itemVariants}>
              <h2 className="text-lg font-semibold text-white">Maintenance Message</h2>
              <div>
                <label className="block text-slate-300 text-sm mb-2">Title</label>
                <input
                  value={config.title}
                  onChange={(e) => update('title', e.target.value)}
                  className="w-full px-4 py-2 bg-slate-700 border border-slate-600 rounded-lg text-white"
                />
              </div>
              <div>
                <label className="block text-slate-300 text-sm mb-2">Message</label>
                <textarea
                  value={config.message}
                  onChange={(e) => update('message', e.target.value)}
                  className="w-full px-4 py-2 bg-slate-700 border border-slate-600 rounded-lg text-white"
                  rows="4"
                />
              </div>
            </motion.div>

            {/* Schedule */}
            <motion.div className="bg-slate-800/30 border border-slate-700 rounded-lg p-6 space-y-4 mb-6" variants={itemVariants}>
              <h2 className="text-lg font-semibold text-white">Scheduled Downtime</h2>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-slate-300 text-sm mb-2">Start Time</label>
                  <input
                    type="datetime-local"
                    value={config.scheduledStart}
                    onChange={(e) => update('scheduledStart', e.target.value)}
                    className="w-full px-4 py-2 bg-slate-700 border border-slate-600 rounded-lg text-white"
                  />
                </div>
                <div>
                  <label className="block text-slate-300 text-sm mb-2">End Time</label>
                  <input
                    type="datetime-local"
                    value={config.scheduledEnd}
                    onChange={(e) => update('scheduledEnd', e.target.value)}
                    className="w-full px-4 py-2 bg-slate-700 border border-slate-600 rounded-lg text-white"
                  />
                </div>
              </div>
              <div className="flex items-center gap-2">
                <Calendar className="w-4 h-4 text-slate-400" />
                <p className="text-slate-400 text-sm">Auto-disable maintenance mode at scheduled end time</p>
              </div>
            </motion.div>

            {/* Options */}
            <motion.div className="bg-slate-800/30 border border-slate-700 rounded-lg p-6 space-y-4 mb-6" variants={itemVariants}>
              <h2 className="text-lg font-semibold text-white">Options</h2>
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <label className="text-slate-300">Allow Admin Access</label>
                  <button
                    onClick={() => update('allowAdminAccess', !config.allowAdminAccess)}
                    className={`px-3 py-2 rounded-lg ${config.allowAdminAccess ? 'bg-green-600 text-white' : 'bg-slate-700 text-slate-300'}`}
                  >
                    {config.allowAdminAccess ? 'ON' : 'OFF'}
                  </button>
                </div>
                <div className="flex items-center justify-between">
                  <label className="text-slate-300">Show Countdown Timer</label>
                  <button
                    onClick={() => update('showCountdown', !config.showCountdown)}
                    className={`px-3 py-2 rounded-lg ${config.showCountdown ? 'bg-blue-600 text-white' : 'bg-slate-700 text-slate-300'}`}
                  >
                    {config.showCountdown ? 'ON' : 'OFF'}
                  </button>
                </div>
              </div>
            </motion.div>

            {/* Preview */}
            <motion.div className="bg-slate-800/30 border border-slate-700 rounded-lg p-6 mb-6" variants={itemVariants}>
              <h2 className="text-lg font-semibold text-white mb-4">Preview</h2>
              <div className="bg-slate-900/50 rounded-lg p-8 text-center border border-slate-700/50">
                <h3 className="text-white text-2xl font-bold mb-3">{config.title}</h3>
                <p className="text-slate-300 mb-4">{config.message}</p>
                {config.showCountdown && config.scheduledEnd && (
                  <p className="text-slate-400 text-sm">Estimated return: {new Date(config.scheduledEnd).toLocaleString()}</p>
                )}
              </div>
            </motion.div>
          </>
        )}

        {/* Save Button */}
        <motion.div className="flex justify-end" variants={itemVariants}>
          <button
            onClick={save}
            disabled={loading}
            className="flex items-center gap-2 px-6 py-3 bg-blue-600 hover:bg-blue-700 text-white rounded-lg disabled:opacity-50"
          >
            {loading ? <RefreshCw className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4" />} Save Settings
          </button>
        </motion.div>
      </div>
    </motion.div>
  );
}
