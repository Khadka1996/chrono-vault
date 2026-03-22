'use client';

import { useState } from 'react';
import { motion } from 'framer-motion';
import { Key, Save, RefreshCw, CheckCircle, AlertCircle, Copy, Trash2, Plus } from 'lucide-react';

const containerVariants = {
  hidden: { opacity: 0, y: 12 },
  visible: { opacity: 1, y: 0, transition: { staggerChildren: 0.06 } },
};

const itemVariants = {
  hidden: { opacity: 0, y: 8 },
  visible: { opacity: 1, y: 0, transition: { duration: 0.3 } },
};

export default function APIManagementPage() {
  const [config, setConfig] = useState({
    rateLimitPerMinute: 100,
    rateLimitPerHour: 5000,
    enableApiKeys: true,
    enableOAuth: false,
    apiKeyExpiration: 365,
    logApiRequests: true,
    corsEnabled: true,
    corsOrigins: 'http://localhost:3000,https://chronovault.com',
  });

  const [keys, setKeys] = useState([
    { id: '1', name: 'Frontend Key', key: 'cv_pk_****...', created: '2024-01-15', lastUsed: '5 mins ago', active: true },
    { id: '2', name: 'Mobile App', key: 'cv_pk_****...', created: '2024-01-10', lastUsed: '2 hours ago', active: true },
  ]);

  const [loading, setLoading] = useState(false);
  const [generatingKey, setGeneratingKey] = useState(false);
  const [message, setMessage] = useState(null);

  const update = (key, value) => setConfig((s) => ({ ...s, [key]: value }));

  const save = async () => {
    setLoading(true);
    setMessage(null);
    try {
      const res = await fetch('/api/admin/advanced/api', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify(config),
      });
      if (!res.ok) throw new Error('Failed to save API config');
      setMessage({ type: 'success', text: 'API settings saved.' });
      setTimeout(() => setMessage(null), 3000);
    } catch (err) {
      setMessage({ type: 'error', text: err.message || 'Save failed' });
    } finally {
      setLoading(false);
    }
  };

  const generateKey = async () => {
    setGeneratingKey(true);
    setMessage(null);
    try {
      const res = await fetch('/api/admin/advanced/api/key', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
      });
      if (!res.ok) throw new Error('Failed to generate key');
      const data = await res.json();
      setKeys([...keys, data]);
      setMessage({ type: 'success', text: 'API key generated.' });
    } catch (err) {
      setMessage({ type: 'error', text: err.message || 'Key generation failed' });
    } finally {
      setGeneratingKey(false);
    }
  };

  const revokeKey = (id) => {
    setKeys(keys.filter(k => k.id !== id));
    setMessage({ type: 'success', text: 'API key revoked.' });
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
          <Key className="w-8 h-8 text-indigo-400" />
          <h1 className="text-3xl font-bold text-white">API Management</h1>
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

        {/* Rate Limiting */}
        <motion.div className="bg-slate-800/30 border border-slate-700 rounded-lg p-6 space-y-4 mb-6" variants={itemVariants}>
          <h2 className="text-lg font-semibold text-white">Rate Limiting</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-slate-300 text-sm mb-2">Per Minute</label>
              <input type="number" value={config.rateLimitPerMinute} onChange={(e) => update('rateLimitPerMinute', parseInt(e.target.value))} className="w-full px-4 py-2 bg-slate-700 border border-slate-600 rounded-lg text-white" />
            </div>
            <div>
              <label className="block text-slate-300 text-sm mb-2">Per Hour</label>
              <input type="number" value={config.rateLimitPerHour} onChange={(e) => update('rateLimitPerHour', parseInt(e.target.value))} className="w-full px-4 py-2 bg-slate-700 border border-slate-600 rounded-lg text-white" />
            </div>
          </div>
        </motion.div>

        {/* Security & Authentication */}
        <motion.div className="bg-slate-800/30 border border-slate-700 rounded-lg p-6 space-y-4 mb-6" variants={itemVariants}>
          <h2 className="text-lg font-semibold text-white">Security & Authentication</h2>
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <label className="text-slate-300">Enable API Keys</label>
              <button onClick={() => update('enableApiKeys', !config.enableApiKeys)} className={`px-3 py-2 rounded-lg ${config.enableApiKeys ? 'bg-green-600 text-white' : 'bg-slate-700 text-slate-300'}`}>
                {config.enableApiKeys ? 'ON' : 'OFF'}
              </button>
            </div>
            <div className="flex items-center justify-between">
              <label className="text-slate-300">Enable OAuth 2.0</label>
              <button onClick={() => update('enableOAuth', !config.enableOAuth)} className={`px-3 py-2 rounded-lg ${config.enableOAuth ? 'bg-green-600 text-white' : 'bg-slate-700 text-slate-300'}`}>
                {config.enableOAuth ? 'ON' : 'OFF'}
              </button>
            </div>
            <div>
              <label className="block text-slate-300 text-sm mb-2">API Key Expiration (days)</label>
              <input type="number" value={config.apiKeyExpiration} onChange={(e) => update('apiKeyExpiration', parseInt(e.target.value))} className="w-full px-4 py-2 bg-slate-700 border border-slate-600 rounded-lg text-white" />
            </div>
          </div>
        </motion.div>

        {/* CORS & Logging */}
        <motion.div className="bg-slate-800/30 border border-slate-700 rounded-lg p-6 space-y-4 mb-6" variants={itemVariants}>
          <h2 className="text-lg font-semibold text-white">CORS & Logging</h2>
          <div className="space-y-3">
            <div className="flex items-center justify-between mb-3">
              <label className="text-slate-300">Enable CORS</label>
              <button onClick={() => update('corsEnabled', !config.corsEnabled)} className={`px-3 py-2 rounded-lg ${config.corsEnabled ? 'bg-green-600 text-white' : 'bg-slate-700 text-slate-300'}`}>
                {config.corsEnabled ? 'ON' : 'OFF'}
              </button>
            </div>
            {config.corsEnabled && (
              <div>
                <label className="block text-slate-300 text-sm mb-2">Allowed Origins (comma-separated)</label>
                <textarea value={config.corsOrigins} onChange={(e) => update('corsOrigins', e.target.value)} className="w-full px-4 py-2 bg-slate-700 border border-slate-600 rounded-lg text-white" rows="2" />
              </div>
            )}
            <div className="flex items-center justify-between">
              <label className="text-slate-300">Log API Requests</label>
              <button onClick={() => update('logApiRequests', !config.logApiRequests)} className={`px-3 py-2 rounded-lg ${config.logApiRequests ? 'bg-blue-600 text-white' : 'bg-slate-700 text-slate-300'}`}>
                {config.logApiRequests ? 'ON' : 'OFF'}
              </button>
            </div>
          </div>
        </motion.div>

        {/* API Keys */}
        <motion.div className="bg-slate-800/30 border border-slate-700 rounded-lg p-6 mb-6" variants={itemVariants}>
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-lg font-semibold text-white">API Keys</h2>
            <button onClick={generateKey} disabled={generatingKey} className="flex items-center gap-2 px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white rounded-lg disabled:opacity-50">
              {generatingKey ? <RefreshCw className="w-4 h-4 animate-spin" /> : <Plus className="w-4 h-4" />} Generate Key
            </button>
          </div>
          <div className="space-y-3">
            {keys.map((k) => (
              <div key={k.id} className="flex items-center justify-between p-3 bg-slate-700/30 border border-slate-600/50 rounded-lg">
                <div className="flex-1">
                  <p className="text-white font-medium">{k.name}</p>
                  <p className="text-slate-400 text-sm">{k.key}</p>
                  <p className="text-slate-500 text-xs mt-1">Created: {k.created} | Last used: {k.lastUsed}</p>
                </div>
                <div className="flex gap-2">
                  <button className="p-2 hover:bg-slate-600 rounded-lg text-slate-300"><Copy size={16} /></button>
                  <button onClick={() => revokeKey(k.id)} className="p-2 hover:bg-red-600/20 rounded-lg text-red-400"><Trash2 size={16} /></button>
                </div>
              </div>
            ))}
          </div>
        </motion.div>

        {/* Save Button */}
        <motion.div className="flex justify-end" variants={itemVariants}>
          <button onClick={save} disabled={loading} className="flex items-center gap-2 px-6 py-3 bg-blue-600 hover:bg-blue-700 text-white rounded-lg disabled:opacity-50">
            {loading ? <RefreshCw className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4" />} Save Settings
          </button>
        </motion.div>
      </div>
    </motion.div>
  );
}
