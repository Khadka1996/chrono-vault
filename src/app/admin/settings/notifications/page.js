'use client';

import { useState } from 'react';
import { motion } from 'framer-motion';
import { Bell, Save, RefreshCw, CheckCircle, AlertCircle, Mail, Smartphone, MessageSquare } from 'lucide-react';

const containerVariants = {
  hidden: { opacity: 0, y: 12 },
  visible: { opacity: 1, y: 0, transition: { staggerChildren: 0.06 } },
};

const itemVariants = {
  hidden: { opacity: 0, y: 8 },
  visible: { opacity: 1, y: 0, transition: { duration: 0.3 } },
};

export default function AdminNotificationSettingsPage() {
  const [config, setConfig] = useState({
    enableInApp: true,
    enableEmail: true,
    enableSMS: false,
    enableWhatsApp: false,
    emailTemplateLogin: 'login_alert',
    emailTemplateSecurity: 'security_alert',
    smsProvider: 'twilio',
    pushProvider: '',
  });

  const [loading, setLoading] = useState(false);
  const [testing, setTesting] = useState(false);
  const [message, setMessage] = useState(null);
  const [testTarget, setTestTarget] = useState('');
  const [testChannel, setTestChannel] = useState('email');

  const update = (key, value) => setConfig((s) => ({ ...s, [key]: value }));

  const save = async () => {
    setLoading(true);
    setMessage(null);
    try {
      const res = await fetch('/api/admin/settings/notifications', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify(config),
      });
      if (!res.ok) throw new Error('Failed to save notification settings');
      setMessage({ type: 'success', text: 'Notification settings saved.' });
      setTimeout(() => setMessage(null), 3000);
    } catch (err) {
      setMessage({ type: 'error', text: err.message || 'Save failed' });
    } finally {
      setLoading(false);
    }
  };

  const sendTest = async () => {
    if (!testTarget) return setMessage({ type: 'error', text: 'Enter a recipient (email/phone/user id).' });
    setTesting(true);
    setMessage(null);
    try {
      const res = await fetch('/api/admin/settings/notifications/test', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify({ to: testTarget, channel: testChannel }),
      });
      if (!res.ok) throw new Error('Test notification failed');
      setMessage({ type: 'success', text: `Test ${testChannel} sent successfully.` });
      setTestTarget('');
    } catch (err) {
      setMessage({ type: 'error', text: err.message || 'Test failed' });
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
          <Bell className="w-8 h-8 text-yellow-400" />
          <h1 className="text-3xl font-bold text-white">Notification Settings</h1>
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
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="flex items-center justify-between">
              <label className="text-slate-300">Enable In-App Notifications</label>
              <button onClick={() => update('enableInApp', !config.enableInApp)} className={`px-3 py-2 rounded-lg ${config.enableInApp ? 'bg-green-600 text-white' : 'bg-slate-700 text-slate-300'}`}>{config.enableInApp ? 'ON' : 'OFF'}</button>
            </div>

            <div className="flex items-center justify-between">
              <label className="text-slate-300">Enable Email Notifications</label>
              <button onClick={() => update('enableEmail', !config.enableEmail)} className={`px-3 py-2 rounded-lg ${config.enableEmail ? 'bg-green-600 text-white' : 'bg-slate-700 text-slate-300'}`}>{config.enableEmail ? 'ON' : 'OFF'}</button>
            </div>

            <div className="flex items-center justify-between">
              <label className="text-slate-300">Enable SMS</label>
              <button onClick={() => update('enableSMS', !config.enableSMS)} className={`px-3 py-2 rounded-lg ${config.enableSMS ? 'bg-green-600 text-white' : 'bg-slate-700 text-slate-300'}`}>{config.enableSMS ? 'ON' : 'OFF'}</button>
            </div>

            <div className="flex items-center justify-between">
              <label className="text-slate-300">Enable WhatsApp</label>
              <button onClick={() => update('enableWhatsApp', !config.enableWhatsApp)} className={`px-3 py-2 rounded-lg ${config.enableWhatsApp ? 'bg-green-600 text-white' : 'bg-slate-700 text-slate-300'}`}>{config.enableWhatsApp ? 'ON' : 'OFF'}</button>
            </div>
          </div>

          <div>
            <label className="block text-slate-300 text-sm mb-2">Email Templates</label>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              <input value={config.emailTemplateLogin} onChange={(e) => update('emailTemplateLogin', e.target.value)} className="w-full px-4 py-2 bg-slate-700 border border-slate-600 rounded-lg text-white" />
              <input value={config.emailTemplateSecurity} onChange={(e) => update('emailTemplateSecurity', e.target.value)} className="w-full px-4 py-2 bg-slate-700 border border-slate-600 rounded-lg text-white" />
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-slate-300 text-sm mb-2">SMS Provider</label>
              <select value={config.smsProvider} onChange={(e) => update('smsProvider', e.target.value)} className="w-full px-4 py-2 bg-slate-700 border border-slate-600 rounded-lg text-white">
                <option value="twilio">Twilio</option>
                <option value="nexmo">Nexmo</option>
                <option value="custom">Custom</option>
              </select>
            </div>
            <div>
              <label className="block text-slate-300 text-sm mb-2">Push Provider (optional)</label>
              <input value={config.pushProvider} onChange={(e) => update('pushProvider', e.target.value)} className="w-full px-4 py-2 bg-slate-700 border border-slate-600 rounded-lg text-white" />
            </div>
          </div>

          <div className="pt-4 border-t border-slate-700" />

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 items-end">
            <div className="md:col-span-2">
              <label className="block text-slate-300 text-sm mb-2">Test Target (email / phone / user id)</label>
              <input value={testTarget} onChange={(e) => setTestTarget(e.target.value)} placeholder="admin@example.com or +1234567890 or userId" className="w-full px-4 py-2 bg-slate-700 border border-slate-600 rounded-lg text-white" />
            </div>
            <div className="flex gap-3 md:justify-end">
              <select value={testChannel} onChange={(e) => setTestChannel(e.target.value)} className="px-3 py-2 bg-slate-700 border border-slate-600 rounded-lg text-white">
                <option value="email">Email</option>
                <option value="sms">SMS</option>
                <option value="whatsapp">WhatsApp</option>
                <option value="inapp">In-App</option>
              </select>
              <button onClick={sendTest} disabled={testing} className="flex items-center gap-2 px-4 py-2 bg-yellow-600 hover:bg-yellow-700 text-white rounded-lg disabled:opacity-50">
                {testing ? <RefreshCw className="w-4 h-4 animate-spin" /> : <MessageSquare className="w-4 h-4" />} Test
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
