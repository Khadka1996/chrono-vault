'use client';

import { useState } from 'react';
import { motion } from 'framer-motion';
import { Clock, Save, RefreshCw, CheckCircle, AlertCircle, Plus, Trash2, Play, Pause } from 'lucide-react';

const containerVariants = {
  hidden: { opacity: 0, y: 12 },
  visible: { opacity: 1, y: 0, transition: { staggerChildren: 0.06 } },
};

const itemVariants = {
  hidden: { opacity: 0, y: 8 },
  visible: { opacity: 1, y: 0, transition: { duration: 0.3 } },
};

export default function CronJobsPage() {
  const [jobs, setJobs] = useState([
    { id: '1', name: 'Database Backup', schedule: '0 2 * * *', status: 'active', lastRun: '2 hours ago', nextRun: 'in 22 hours', logs: 5 },
    { id: '2', name: 'Clean Cache', schedule: '*/30 * * * *', status: 'active', lastRun: '5 mins ago', nextRun: 'in 25 mins', logs: 42 },
    { id: '3', name: 'Analytics Sync', schedule: '0 */6 * * *', status: 'paused', lastRun: '12 hours ago', nextRun: 'paused', logs: 8 },
  ]);

  const [newJob, setNewJob] = useState({ name: '', schedule: '' });
  const [loading, setLoading] = useState(false);
  const [creating, setCreating] = useState(false);
  const [message, setMessage] = useState(null);

  const createJob = async () => {
    if (!newJob.name || !newJob.schedule) return setMessage({ type: 'error', text: 'Name and schedule required.' });
    setCreating(true);
    setMessage(null);
    try {
      const res = await fetch('/api/admin/advanced/cron', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify(newJob),
      });
      if (!res.ok) throw new Error('Failed to create job');
      const data = await res.json();
      setJobs([...jobs, { ...newJob, id: data.id, status: 'active', lastRun: 'never', nextRun: 'pending', logs: 0 }]);
      setNewJob({ name: '', schedule: '' });
      setMessage({ type: 'success', text: 'Cron job created.' });
    } catch (err) {
      setMessage({ type: 'error', text: err.message || 'Creation failed' });
    } finally {
      setCreating(false);
    }
  };

  const toggleJob = async (id) => {
    setJobs(
      jobs.map((j) =>
        j.id === id ? { ...j, status: j.status === 'active' ? 'paused' : 'active' } : j
      )
    );
    try {
      await fetch(`/api/admin/advanced/cron/${id}/toggle`, {
        method: 'POST',
        credentials: 'include',
      });
    } catch (err) {
      setMessage({ type: 'error', text: 'Toggle failed' });
    }
  };

  const deleteJob = (id) => {
    setJobs(jobs.filter((j) => j.id !== id));
    setMessage({ type: 'success', text: 'Job deleted.' });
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
          <Clock className="w-8 h-8 text-cyan-400" />
          <h1 className="text-3xl font-bold text-white">Cron Jobs</h1>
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

        {/* Create New Job */}
        <motion.div className="bg-slate-800/30 border border-slate-700 rounded-lg p-6 space-y-4 mb-6" variants={itemVariants}>
          <h2 className="text-lg font-semibold text-white">Create Cron Job</h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <input
              placeholder="Job name"
              value={newJob.name}
              onChange={(e) => setNewJob({ ...newJob, name: e.target.value })}
              className="px-4 py-2 bg-slate-700 border border-slate-600 rounded-lg text-white"
            />
            <input
              placeholder="Cron schedule (0 2 * * *)"
              value={newJob.schedule}
              onChange={(e) => setNewJob({ ...newJob, schedule: e.target.value })}
              className="px-4 py-2 bg-slate-700 border border-slate-600 rounded-lg text-white"
            />
            <button onClick={createJob} disabled={creating} className="flex items-center gap-2 px-4 py-2 bg-cyan-600 hover:bg-cyan-700 text-white rounded-lg disabled:opacity-50">
              {creating ? <RefreshCw className="w-4 h-4 animate-spin" /> : <Plus className="w-4 h-4" />} Create
            </button>
          </div>
        </motion.div>

        {/* Jobs List */}
        <motion.div className="space-y-3" variants={itemVariants}>
          {jobs.map((job) => (
            <div key={job.id} className="bg-slate-800/30 border border-slate-700 rounded-lg p-4 flex items-start justify-between">
              <div className="flex-1">
                <div className="flex items-center gap-3 mb-2">
                  <h3 className="text-white font-semibold">{job.name}</h3>
                  <span className={`px-2 py-1 text-xs rounded-full ${job.status === 'active' ? 'bg-green-600/30 text-green-200' : 'bg-red-600/30 text-red-200'}`}>
                    {job.status.toUpperCase()}
                  </span>
                </div>
                <p className="text-slate-400 text-sm mb-2">Schedule: <code className="bg-slate-900 px-2 py-1 rounded text-slate-300">{job.schedule}</code></p>
                <div className="flex gap-4 text-xs text-slate-400">
                  <span>Last run: {job.lastRun}</span>
                  <span>Next run: {job.nextRun}</span>
                  <span>{job.logs} logs</span>
                </div>
              </div>
              <div className="flex gap-2 ml-4">
                <button onClick={() => toggleJob(job.id)} className={`p-2 rounded-lg ${job.status === 'active' ? 'bg-green-600/20 hover:bg-green-600/30 text-green-400' : 'bg-red-600/20 hover:bg-red-600/30 text-red-400'}`}>
                  {job.status === 'active' ? <Pause size={16} /> : <Play size={16} />}
                </button>
                <button onClick={() => deleteJob(job.id)} className="p-2 hover:bg-red-600/20 rounded-lg text-red-400">
                  <Trash2 size={16} />
                </button>
              </div>
            </div>
          ))}
        </motion.div>
      </div>
    </motion.div>
  );
}
