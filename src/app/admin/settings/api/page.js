'use client';

import { useState } from 'react';
import { motion } from 'framer-motion';
import {
  Key,
  Save,
  AlertCircle,
  CheckCircle,
  Plus,
  Trash2,
  Eye,
  EyeOff,
  RefreshCw,
  Copy,
  Lock,
  Zap,
  Globe,
  Shield,
  Clock,
  BarChart3,
  X,
} from 'lucide-react';

const containerVariants = {
  hidden: { opacity: 0, y: 20 },
  visible: { opacity: 1, y: 0, transition: { staggerChildren: 0.08 } },
};

const itemVariants = {
  hidden: { opacity: 0, y: 8 },
  visible: { opacity: 1, y: 0, transition: { duration: 0.4 } },
};

export default function APISettingsPage() {
  const [settings, setSettings] = useState({
    // Rate Limiting
    rateLimitPerMinute: 100,
    rateLimitPerHour: 5000,
    rateLimitPerDay: 100000,
    
    // API Keys
    apiKeys: [
      { id: 1, name: 'Production Key', key: 'pk_live_51234567890', created: '2025-01-15', lastUsed: '2026-01-30', active: true },
      { id: 2, name: 'Development Key', key: 'pk_test_98765432100', created: '2025-01-15', lastUsed: '2026-01-29', active: true },
    ],
    
    // CORS Settings
    corsEnabled: true,
    corsOrigins: ['http://localhost:3000', 'https://chronovault.com', 'https://app.chronovault.com'],
    
    // Authentication
    enableApiKeyAuth: true,
    enableBearerAuth: true,
    enableBasicAuth: false,
    enableOAuth2: false,
    
    // Logging & Monitoring
    logApiCalls: true,
    logResponseTime: true,
    logFailedRequests: true,
    retentionDays: 30,
    
    // API Versions
    currentVersion: 'v1',
    deprecatedVersions: ['v0'],
    enableVersioning: true,
    
    // Throttling
    enableThrottling: true,
    throttleByIP: true,
    throttleByUser: true,
  });

  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState(null);
  const [changes, setChanges] = useState({});
  const [newKeyName, setNewKeyName] = useState('');
  const [newCorsOrigin, setNewCorsOrigin] = useState('');
  const [showKey, setShowKey] = useState({});

  const handleSettingChange = (key, value) => {
    setSettings(prev => ({ ...prev, [key]: value }));
    setChanges(prev => ({ ...prev, [key]: value }));
  };

  const addApiKey = () => {
    if (!newKeyName.trim()) {
      setMessage({ type: 'error', text: 'Please enter a key name' });
      return;
    }
    const newKey = {
      id: Math.max(...settings.apiKeys.map(k => k.id), 0) + 1,
      name: newKeyName,
      key: `pk_${Math.random().toString(36).substring(2, 15)}`,
      created: new Date().toISOString().split('T')[0],
      lastUsed: 'Never',
      active: true,
    };
    setSettings(prev => ({ ...prev, apiKeys: [...prev.apiKeys, newKey] }));
    setNewKeyName('');
    setMessage({ type: 'success', text: 'API key generated successfully!' });
    setTimeout(() => setMessage(null), 3000);
  };

  const deleteApiKey = (id) => {
    setSettings(prev => ({ ...prev, apiKeys: prev.apiKeys.filter(k => k.id !== id) }));
  };

  const addCorsOrigin = () => {
    if (!newCorsOrigin.trim()) {
      setMessage({ type: 'error', text: 'Please enter a valid origin' });
      return;
    }
    if (settings.corsOrigins.includes(newCorsOrigin)) {
      setMessage({ type: 'error', text: 'This origin already exists' });
      return;
    }
    setSettings(prev => ({ ...prev, corsOrigins: [...prev.corsOrigins, newCorsOrigin] }));
    setNewCorsOrigin('');
    setMessage({ type: 'success', text: 'CORS origin added successfully!' });
    setTimeout(() => setMessage(null), 3000);
  };

  const removeCorsOrigin = (origin) => {
    setSettings(prev => ({ ...prev, corsOrigins: prev.corsOrigins.filter(o => o !== origin) }));
  };

  const copyToClipboard = (text) => {
    navigator.clipboard.writeText(text);
    setMessage({ type: 'success', text: 'Copied to clipboard!' });
    setTimeout(() => setMessage(null), 2000);
  };

  const saveSettings = async () => {
    setSaving(true);
    setMessage(null);
    try {
      const res = await fetch('/api/admin/settings/api', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(changes),
        credentials: 'include',
      });

      if (!res.ok) throw new Error('Failed to save API settings');
      
      setMessage({ type: 'success', text: 'API settings saved successfully!' });
      setChanges({});
      setTimeout(() => setMessage(null), 3000);
    } catch (err) {
      setMessage({ type: 'error', text: err.message || 'Failed to save settings' });
    } finally {
      setSaving(false);
    }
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
        <motion.div className="mb-8 flex items-center gap-3" variants={itemVariants}>
          <Key className="w-8 h-8 text-blue-400" />
          <h1 className="text-4xl font-bold text-white">API Settings</h1>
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

        <div className="space-y-6">
          {/* Rate Limiting */}
          <motion.div
            className="bg-slate-800/30 border border-slate-700 rounded-lg p-6"
            variants={itemVariants}
          >
            <div className="flex items-center gap-3 mb-4">
              <Zap className="w-5 h-5 text-yellow-400" />
              <h2 className="text-xl font-semibold text-white">Rate Limiting</h2>
            </div>
            <div className="grid md:grid-cols-3 gap-4">
              <div>
                <label className="block text-slate-300 text-sm mb-2">Per Minute</label>
                <input
                  type="number"
                  value={settings.rateLimitPerMinute}
                  onChange={(e) => handleSettingChange('rateLimitPerMinute', parseInt(e.target.value))}
                  className="w-full px-4 py-2 bg-slate-700 border border-slate-600 rounded-lg text-white focus:outline-none focus:border-blue-500"
                />
              </div>
              <div>
                <label className="block text-slate-300 text-sm mb-2">Per Hour</label>
                <input
                  type="number"
                  value={settings.rateLimitPerHour}
                  onChange={(e) => handleSettingChange('rateLimitPerHour', parseInt(e.target.value))}
                  className="w-full px-4 py-2 bg-slate-700 border border-slate-600 rounded-lg text-white focus:outline-none focus:border-blue-500"
                />
              </div>
              <div>
                <label className="block text-slate-300 text-sm mb-2">Per Day</label>
                <input
                  type="number"
                  value={settings.rateLimitPerDay}
                  onChange={(e) => handleSettingChange('rateLimitPerDay', parseInt(e.target.value))}
                  className="w-full px-4 py-2 bg-slate-700 border border-slate-600 rounded-lg text-white focus:outline-none focus:border-blue-500"
                />
              </div>
            </div>
          </motion.div>

          {/* API Keys Management */}
          <motion.div
            className="bg-slate-800/30 border border-slate-700 rounded-lg p-6"
            variants={itemVariants}
          >
            <div className="flex items-center gap-3 mb-4">
              <Lock className="w-5 h-5 text-purple-400" />
              <h2 className="text-xl font-semibold text-white">API Keys</h2>
            </div>
            
            <div className="mb-6 p-4 bg-slate-700/30 rounded-lg border border-slate-600">
              <div className="flex gap-2 mb-2">
                <input
                  type="text"
                  value={newKeyName}
                  onChange={(e) => setNewKeyName(e.target.value)}
                  placeholder="Key name (e.g., 'Production Key')"
                  className="flex-1 px-4 py-2 bg-slate-700 border border-slate-600 rounded-lg text-white placeholder-slate-400 focus:outline-none focus:border-blue-500"
                />
                <button
                  onClick={addApiKey}
                  className="flex items-center gap-2 px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg transition"
                >
                  <Plus className="w-4 h-4" /> Generate
                </button>
              </div>
            </div>

            <div className="space-y-3">
              {settings.apiKeys.map(key => (
                <div key={key.id} className="p-4 bg-slate-700/30 rounded-lg border border-slate-600 flex items-center justify-between">
                  <div className="flex-1">
                    <div className="flex items-center gap-2 mb-2">
                      <h3 className="font-semibold text-white">{key.name}</h3>
                      <span className={`px-2 py-1 rounded text-xs font-semibold ${key.active ? 'bg-green-900 text-green-200' : 'bg-red-900 text-red-200'}`}>
                        {key.active ? 'Active' : 'Inactive'}
                      </span>
                    </div>
                    <div className="flex items-center gap-2 text-sm text-slate-400">
                      <span className="font-mono">{showKey[key.id] ? key.key : key.key.replace(/./g, '*')}</span>
                      <button
                        onClick={() => setShowKey(prev => ({ ...prev, [key.id]: !prev[key.id] }))}
                        className="p-1 hover:bg-slate-700 rounded transition"
                      >
                        {showKey[key.id] ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                      </button>
                      <button
                        onClick={() => copyToClipboard(key.key)}
                        className="p-1 hover:bg-slate-700 rounded transition"
                      >
                        <Copy className="w-4 h-4" />
                      </button>
                    </div>
                    <div className="text-xs text-slate-400 mt-2">
                      Created: {key.created} | Last used: {key.lastUsed}
                    </div>
                  </div>
                  <button
                    onClick={() => deleteApiKey(key.id)}
                    className="ml-4 p-2 hover:bg-red-900/30 text-red-400 rounded transition"
                  >
                    <Trash2 className="w-5 h-5" />
                  </button>
                </div>
              ))}
            </div>
          </motion.div>

          {/* Authentication Methods */}
          <motion.div
            className="bg-slate-800/30 border border-slate-700 rounded-lg p-6"
            variants={itemVariants}
          >
            <div className="flex items-center gap-3 mb-4">
              <Shield className="w-5 h-5 text-green-400" />
              <h2 className="text-xl font-semibold text-white">Authentication Methods</h2>
            </div>
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <label className="text-slate-300">API Key Authentication</label>
                <button
                  onClick={() => handleSettingChange('enableApiKeyAuth', !settings.enableApiKeyAuth)}
                  className={`px-4 py-2 rounded-lg transition ${
                    settings.enableApiKeyAuth ? 'bg-green-600 text-white' : 'bg-slate-700 text-slate-300'
                  }`}
                >
                  {settings.enableApiKeyAuth ? 'ON' : 'OFF'}
                </button>
              </div>
              <div className="flex items-center justify-between">
                <label className="text-slate-300">Bearer Token (JWT) Authentication</label>
                <button
                  onClick={() => handleSettingChange('enableBearerAuth', !settings.enableBearerAuth)}
                  className={`px-4 py-2 rounded-lg transition ${
                    settings.enableBearerAuth ? 'bg-green-600 text-white' : 'bg-slate-700 text-slate-300'
                  }`}
                >
                  {settings.enableBearerAuth ? 'ON' : 'OFF'}
                </button>
              </div>
              <div className="flex items-center justify-between">
                <label className="text-slate-300">Basic Authentication</label>
                <button
                  onClick={() => handleSettingChange('enableBasicAuth', !settings.enableBasicAuth)}
                  className={`px-4 py-2 rounded-lg transition ${
                    settings.enableBasicAuth ? 'bg-green-600 text-white' : 'bg-slate-700 text-slate-300'
                  }`}
                >
                  {settings.enableBasicAuth ? 'ON' : 'OFF'}
                </button>
              </div>
              <div className="flex items-center justify-between">
                <label className="text-slate-300">OAuth 2.0</label>
                <button
                  onClick={() => handleSettingChange('enableOAuth2', !settings.enableOAuth2)}
                  className={`px-4 py-2 rounded-lg transition ${
                    settings.enableOAuth2 ? 'bg-green-600 text-white' : 'bg-slate-700 text-slate-300'
                  }`}
                >
                  {settings.enableOAuth2 ? 'ON' : 'OFF'}
                </button>
              </div>
            </div>
          </motion.div>

          {/* CORS Configuration */}
          <motion.div
            className="bg-slate-800/30 border border-slate-700 rounded-lg p-6"
            variants={itemVariants}
          >
            <div className="flex items-center gap-3 mb-4">
              <Globe className="w-5 h-5 text-cyan-400" />
              <h2 className="text-xl font-semibold text-white">CORS Configuration</h2>
            </div>
            
            <div className="mb-4 flex items-center justify-between">
              <label className="text-slate-300">Enable CORS</label>
              <button
                onClick={() => handleSettingChange('corsEnabled', !settings.corsEnabled)}
                className={`px-4 py-2 rounded-lg transition ${
                  settings.corsEnabled ? 'bg-green-600 text-white' : 'bg-slate-700 text-slate-300'
                }`}
              >
                {settings.corsEnabled ? 'ON' : 'OFF'}
              </button>
            </div>

            {settings.corsEnabled && (
              <>
                <div className="mb-6 p-4 bg-slate-700/30 rounded-lg border border-slate-600">
                  <div className="flex gap-2 mb-2">
                    <input
                      type="text"
                      value={newCorsOrigin}
                      onChange={(e) => setNewCorsOrigin(e.target.value)}
                      placeholder="https://example.com"
                      className="flex-1 px-4 py-2 bg-slate-700 border border-slate-600 rounded-lg text-white placeholder-slate-400 focus:outline-none focus:border-blue-500"
                    />
                    <button
                      onClick={addCorsOrigin}
                      className="flex items-center gap-2 px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg transition"
                    >
                      <Plus className="w-4 h-4" /> Add
                    </button>
                  </div>
                </div>

                <div className="space-y-2">
                  {settings.corsOrigins.map((origin, idx) => (
                    <div key={idx} className="flex items-center justify-between p-3 bg-slate-700/30 rounded-lg border border-slate-600">
                      <span className="font-mono text-slate-300">{origin}</span>
                      <button
                        onClick={() => removeCorsOrigin(origin)}
                        className="p-1 hover:bg-red-900/30 text-red-400 rounded transition"
                      >
                        <X className="w-4 h-4" />
                      </button>
                    </div>
                  ))}
                </div>
              </>
            )}
          </motion.div>

          {/* Logging & Monitoring */}
          <motion.div
            className="bg-slate-800/30 border border-slate-700 rounded-lg p-6"
            variants={itemVariants}
          >
            <div className="flex items-center gap-3 mb-4">
              <BarChart3 className="w-5 h-5 text-pink-400" />
              <h2 className="text-xl font-semibold text-white">Logging & Monitoring</h2>
            </div>
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <label className="text-slate-300">Log API Calls</label>
                <button
                  onClick={() => handleSettingChange('logApiCalls', !settings.logApiCalls)}
                  className={`px-4 py-2 rounded-lg transition ${
                    settings.logApiCalls ? 'bg-green-600 text-white' : 'bg-slate-700 text-slate-300'
                  }`}
                >
                  {settings.logApiCalls ? 'ON' : 'OFF'}
                </button>
              </div>
              <div className="flex items-center justify-between">
                <label className="text-slate-300">Log Response Time</label>
                <button
                  onClick={() => handleSettingChange('logResponseTime', !settings.logResponseTime)}
                  className={`px-4 py-2 rounded-lg transition ${
                    settings.logResponseTime ? 'bg-green-600 text-white' : 'bg-slate-700 text-slate-300'
                  }`}
                >
                  {settings.logResponseTime ? 'ON' : 'OFF'}
                </button>
              </div>
              <div className="flex items-center justify-between">
                <label className="text-slate-300">Log Failed Requests</label>
                <button
                  onClick={() => handleSettingChange('logFailedRequests', !settings.logFailedRequests)}
                  className={`px-4 py-2 rounded-lg transition ${
                    settings.logFailedRequests ? 'bg-green-600 text-white' : 'bg-slate-700 text-slate-300'
                  }`}
                >
                  {settings.logFailedRequests ? 'ON' : 'OFF'}
                </button>
              </div>
              <div>
                <label className="block text-slate-300 text-sm mb-2">Log Retention (days)</label>
                <input
                  type="number"
                  value={settings.retentionDays}
                  onChange={(e) => handleSettingChange('retentionDays', parseInt(e.target.value))}
                  className="w-full px-4 py-2 bg-slate-700 border border-slate-600 rounded-lg text-white focus:outline-none focus:border-blue-500"
                />
              </div>
            </div>
          </motion.div>

          {/* API Versioning */}
          <motion.div
            className="bg-slate-800/30 border border-slate-700 rounded-lg p-6"
            variants={itemVariants}
          >
            <div className="flex items-center gap-3 mb-4">
              <RefreshCw className="w-5 h-5 text-indigo-400" />
              <h2 className="text-xl font-semibold text-white">API Versioning</h2>
            </div>
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <label className="text-slate-300">Enable Versioning</label>
                <button
                  onClick={() => handleSettingChange('enableVersioning', !settings.enableVersioning)}
                  className={`px-4 py-2 rounded-lg transition ${
                    settings.enableVersioning ? 'bg-green-600 text-white' : 'bg-slate-700 text-slate-300'
                  }`}
                >
                  {settings.enableVersioning ? 'ON' : 'OFF'}
                </button>
              </div>
              {settings.enableVersioning && (
                <>
                  <div>
                    <label className="block text-slate-300 text-sm mb-2">Current Version</label>
                    <input
                      type="text"
                      value={settings.currentVersion}
                      onChange={(e) => handleSettingChange('currentVersion', e.target.value)}
                      className="w-full px-4 py-2 bg-slate-700 border border-slate-600 rounded-lg text-white focus:outline-none focus:border-blue-500"
                    />
                  </div>
                  <div>
                    <label className="block text-slate-300 text-sm mb-2">Deprecated Versions (comma-separated)</label>
                    <input
                      type="text"
                      value={settings.deprecatedVersions.join(', ')}
                      onChange={(e) => handleSettingChange('deprecatedVersions', e.target.value.split(',').map(v => v.trim()))}
                      className="w-full px-4 py-2 bg-slate-700 border border-slate-600 rounded-lg text-white focus:outline-none focus:border-blue-500"
                    />
                  </div>
                </>
              )}
            </div>
          </motion.div>

          {/* Throttling */}
          <motion.div
            className="bg-slate-800/30 border border-slate-700 rounded-lg p-6"
            variants={itemVariants}
          >
            <div className="flex items-center gap-3 mb-4">
              <Clock className="w-5 h-5 text-orange-400" />
              <h2 className="text-xl font-semibold text-white">Throttling</h2>
            </div>
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <label className="text-slate-300">Enable Throttling</label>
                <button
                  onClick={() => handleSettingChange('enableThrottling', !settings.enableThrottling)}
                  className={`px-4 py-2 rounded-lg transition ${
                    settings.enableThrottling ? 'bg-green-600 text-white' : 'bg-slate-700 text-slate-300'
                  }`}
                >
                  {settings.enableThrottling ? 'ON' : 'OFF'}
                </button>
              </div>
              {settings.enableThrottling && (
                <>
                  <div className="flex items-center justify-between">
                    <label className="text-slate-300">Throttle by IP Address</label>
                    <button
                      onClick={() => handleSettingChange('throttleByIP', !settings.throttleByIP)}
                      className={`px-4 py-2 rounded-lg transition ${
                        settings.throttleByIP ? 'bg-green-600 text-white' : 'bg-slate-700 text-slate-300'
                      }`}
                    >
                      {settings.throttleByIP ? 'ON' : 'OFF'}
                    </button>
                  </div>
                  <div className="flex items-center justify-between">
                    <label className="text-slate-300">Throttle by User</label>
                    <button
                      onClick={() => handleSettingChange('throttleByUser', !settings.throttleByUser)}
                      className={`px-4 py-2 rounded-lg transition ${
                        settings.throttleByUser ? 'bg-green-600 text-white' : 'bg-slate-700 text-slate-300'
                      }`}
                    >
                      {settings.throttleByUser ? 'ON' : 'OFF'}
                    </button>
                  </div>
                </>
              )}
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
              onClick={() => setChanges({})}
              className="flex items-center gap-2 px-6 py-3 bg-slate-700 hover:bg-slate-600 text-white rounded-lg transition"
            >
              <X className="w-4 h-4" /> Discard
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
                  <Save className="w-4 h-4" /> Save API Settings
                </>
              )}
            </button>
          </motion.div>
        )}
      </div>
    </motion.div>
  );
}
