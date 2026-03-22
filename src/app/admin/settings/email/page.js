'use client';

import { useState } from 'react';
import { motion } from 'framer-motion';
import { Mail, Save, RefreshCw, CheckCircle, AlertCircle, Eye, EyeOff } from 'lucide-react';

const containerVariants = {
  hidden: { opacity: 0, y: 12 },
  visible: { opacity: 1, y: 0, transition: { staggerChildren: 0.06 } },
};

const itemVariants = {
  hidden: { opacity: 0, y: 8 },
  visible: { opacity: 1, y: 0, transition: { duration: 0.3 } },
};

export default function AdminEmailSettingsPage() {
  const [config, setConfig] = useState({
    provider: 'smtp',
    host: '',
    port: 587,
    secure: false,
    username: '',
    password: '',
    fromName: 'Chronovault',
    fromEmail: 'no-reply@chronovault.com',
  });

  const [loading, setLoading] = useState(false);
  const [testing, setTesting] = useState(false);
  const [message, setMessage] = useState(null);
  const [showPassword, setShowPassword] = useState(false);
  const [testEmail, setTestEmail] = useState('');

  const update = (key, value) => setConfig((s) => ({ ...s, [key]: value }));

  const save = async () => {
    setLoading(true);
    setMessage(null);
    try {
      const res = await fetch('/api/admin/settings/email', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify(config),
      });
      if (!res.ok) throw new Error('Failed to save email settings');
      setMessage({ type: 'success', text: 'Email settings saved.' });
      setTimeout(() => setMessage(null), 3000);
    } catch (err) {
      setMessage({ type: 'error', text: err.message || 'Save failed' });
    } finally {
      setLoading(false);
    }
  };

  const sendTest = async () => {
    if (!testEmail) return setMessage({ type: 'error', text: 'Enter a test recipient email.' });
    setTesting(true);
    setMessage(null);
    try {
      const res = await fetch('/api/admin/settings/email/test', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify({ to: testEmail, config }),
      });
      if (!res.ok) throw new Error('Test send failed');
      setMessage({ type: 'success', text: 'Test email sent successfully.' });
      setTestEmail('');
    } catch (err) {
      setMessage({ type: 'error', text: err.message || 'Test send failed' });
    } finally {
      setTesting(false);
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
          <Mail className="w-8 h-8 text-purple-400" />
          <h1 className="text-3xl font-bold text-white">Email Settings</h1>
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

        <motion.div className="bg-slate-800/30 border border-slate-700 rounded-lg p-6 space-y-4" variants={itemVariants}>
          <div>
            <label className="block text-slate-300 text-sm mb-2">Provider</label>
            <select
              value={config.provider}
              onChange={(e) => update('provider', e.target.value)}
              className="w-full px-4 py-2 bg-slate-700 border border-slate-600 rounded-lg text-white"
            >
              <option value="smtp">SMTP</option>
              <option value="sendgrid">SendGrid</option>
              <option value="ses">AWS SES</option>
            </select>
          </div>

          <div>
            <label className="block text-slate-300 text-sm mb-2">From Name</label>
            <input value={config.fromName} onChange={(e) => update('fromName', e.target.value)} className="w-full px-4 py-2 bg-slate-700 border border-slate-600 rounded-lg text-white" />
          </div>

          <div>
            <label className="block text-slate-300 text-sm mb-2">From Email</label>
            <input value={config.fromEmail} onChange={(e) => update('fromEmail', e.target.value)} className="w-full px-4 py-2 bg-slate-700 border border-slate-600 rounded-lg text-white" />
          </div>

          {config.provider === 'smtp' && (
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div>
                <label className="block text-slate-300 text-sm mb-2">SMTP Host</label>
                <input value={config.host} onChange={(e) => update('host', e.target.value)} className="w-full px-4 py-2 bg-slate-700 border border-slate-600 rounded-lg text-white" />
              </div>
              <div>
                <label className="block text-slate-300 text-sm mb-2">Port</label>
                <input type="number" value={config.port} onChange={(e) => update('port', parseInt(e.target.value || 0))} className="w-full px-4 py-2 bg-slate-700 border border-slate-600 rounded-lg text-white" />
              </div>
              <div className="flex items-center gap-3">
                <div className="flex-1">
                  <label className="block text-slate-300 text-sm mb-2">Username</label>
                  <input value={config.username} onChange={(e) => update('username', e.target.value)} className="w-full px-4 py-2 bg-slate-700 border border-slate-600 rounded-lg text-white" />
                </div>
                <div className="flex-1 relative">
                  <label className="block text-slate-300 text-sm mb-2">Password</label>
                  <div className="relative">
                    <input type={showPassword ? 'text' : 'password'} value={config.password} onChange={(e) => update('password', e.target.value)} className="w-full px-4 py-2 bg-slate-700 border border-slate-600 rounded-lg text-white pr-10" />
                    <button type="button" onClick={() => setShowPassword(!showPassword)} className="absolute right-2 top-2 text-slate-300">
                      {showPassword ? <Eye size={18} /> : <EyeOff size={18} />}
                    </button>
                  </div>
                </div>
              </div>
              <div className="md:col-span-3 flex items-center gap-3">
                <label className="text-slate-300">Secure (TLS)</label>
                <button onClick={() => update('secure', !config.secure)} className={`px-3 py-2 rounded-lg ${config.secure ? 'bg-green-600 text-white' : 'bg-slate-700 text-slate-300'}`}>
                  {config.secure ? 'ON' : 'OFF'}
                </button>
              </div>
            </div>
          )}

          <div className="pt-4 border-t border-slate-700" />

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 items-end">
            <div className="md:col-span-2">
              <label className="block text-slate-300 text-sm mb-2">Test Recipient Email</label>
              <input value={testEmail} onChange={(e) => setTestEmail(e.target.value)} placeholder="admin@example.com" className="w-full px-4 py-2 bg-slate-700 border border-slate-600 rounded-lg text-white" />
            </div>
            <div className="flex gap-3 md:justify-end">
              <button onClick={sendTest} disabled={testing} className="flex items-center gap-2 px-4 py-2 bg-purple-600 hover:bg-purple-700 text-white rounded-lg disabled:opacity-50">
                {testing ? <RefreshCw className="w-4 h-4 animate-spin" /> : <Mail className="w-4 h-4" />} Test Send
              </button>
              <button onClick={save} disabled={loading} className="flex items-center gap-2 px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg disabled:opacity-50">
                {loading ? <RefreshCw className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4" />} Save
              </button>
            </div>
          </div>
        </motion.div>
      </div>
    </motion.div>
  );
}
