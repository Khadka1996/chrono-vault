'use client';

import { useEffect, useState } from 'react';
import { useRouter, useParams } from 'next/navigation';
import { useAuth } from '@/app/context/AuthContext';
import { moderatorAPI } from '@/app/utils/api';
import {
  ArrowLeft, CheckCircle, Clock, AlertCircle, Loader,
  Calendar, User, FileText, Send
} from 'lucide-react';

export default function TaskDetailPage() {
  const router = useRouter();
  const params = useParams();
  const { isLoggedIn } = useAuth();
  const [task, setTask] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [updating, setUpdating] = useState(false);
  const [notes, setNotes] = useState('');
  const [status, setStatus] = useState('');

  // Load task details
  useEffect(() => {
    const loadTask = async () => {
      if (!isLoggedIn) return;

      try {
        setLoading(true);
        setError('');

        const response = await moderatorAPI.getTaskDetail(params.id);
        setTask(response.data);
        setStatus(response.data?.status || '');
        setNotes(response.data?.notes || '');
      } catch (err) {
        console.error('Failed to load task:', err);
        setError(err.message || 'Failed to load task');
      } finally {
        setLoading(false);
      }
    };

    loadTask();
  }, [isLoggedIn, params.id]);

  const handleUpdateStatus = async () => {
    if (!status) {
      setError('Please select a status');
      return;
    }

    try {
      setUpdating(true);
      setError('');

      await moderatorAPI.updateTaskStatus(params.id, status, notes);
      alert('Task updated successfully!');
      // Refresh task
      const response = await moderatorAPI.getTaskDetail(params.id);
      setTask(response.data);
    } catch (err) {
      setError(err.message || 'Failed to update task');
    } finally {
      setUpdating(false);
    }
  };

  if (loading) {
    return (
      <main className="p-6 flex items-center justify-center min-h-screen">
        <div className="text-center">
          <Loader className="w-12 h-12 animate-spin text-red-300 mx-auto mb-4" />
          <p className="text-red-200">Loading task details...</p>
        </div>
      </main>
    );
  }

  if (!task) {
    return (
      <main className="p-6">
        <button
          onClick={() => router.back()}
          className="flex items-center gap-2 mb-6 px-4 py-2 bg-red-600/30 hover:bg-red-600/50 border border-red-600/50 rounded-lg text-red-300 transition"
        >
          <ArrowLeft className="w-4 h-4" />
          Back
        </button>
        <div className="bg-red-500/20 border border-red-500/50 rounded-lg p-4 text-red-300">
          Task not found
        </div>
      </main>
    );
  }

  return (
    <main className="p-6">
      {/* Back Button */}
      <button
        onClick={() => router.back()}
        className="flex items-center gap-2 mb-6 px-4 py-2 bg-red-600/30 hover:bg-red-600/50 border border-red-600/50 rounded-lg text-red-300 transition"
      >
        <ArrowLeft className="w-4 h-4" />
        Back to Tasks
      </button>

      {error && (
        <div className="mb-6 p-4 bg-red-500/20 border border-red-500/50 rounded-lg text-red-300 flex items-center gap-2">
          <AlertCircle className="w-5 h-5" />
          {error}
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Main Content */}
        <div className="lg:col-span-2">
          <div className="bg-red-950/40 backdrop-blur-xl border border-red-700/50 rounded-2xl p-8">
            {/* Title and Status */}
            <div className="mb-6">
              <div className="flex items-start justify-between gap-4 mb-4">
                <div>
                  <h1 className="text-3xl font-bold text-red-50 mb-2">{task.title}</h1>
                  <div className="flex items-center gap-3">
                    <span className={`inline-flex items-center gap-1 px-3 py-1 rounded-lg text-sm border ${getStatusColor(
                      task.status
                    )}`}>
                      {getStatusIcon(task.status)}
                      {task.status}
                    </span>
                    <span className={`inline-flex items-center gap-1 px-3 py-1 rounded-lg text-sm border ${getPriorityColor(
                      task.priority
                    )}`}>
                      {task.priority} priority
                    </span>
                  </div>
                </div>
              </div>
            </div>

            {/* Description */}
            <div className="mb-8 pb-8 border-b border-red-700/30">
              <h2 className="text-lg font-semibold text-red-100 mb-3 flex items-center gap-2">
                <FileText className="w-5 h-5" />
                Description
              </h2>
              <p className="text-red-200">{task.description}</p>
            </div>

            {/* Details */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-8 pb-8 border-b border-red-700/30">
              {task.dueDate && (
                <div>
                  <h3 className="text-sm font-semibold text-red-100 mb-2 flex items-center gap-2">
                    <Calendar className="w-4 h-4" />
                    Due Date
                  </h3>
                  <p className="text-red-200">{new Date(task.dueDate).toLocaleDateString()}</p>
                </div>
              )}

              {task.assignedBy && (
                <div>
                  <h3 className="text-sm font-semibold text-red-100 mb-2 flex items-center gap-2">
                    <User className="w-4 h-4" />
                    Assigned By
                  </h3>
                  <p className="text-red-200">{task.assignedBy}</p>
                </div>
              )}

              {task.assignedDate && (
                <div>
                  <h3 className="text-sm font-semibold text-red-100 mb-2 flex items-center gap-2">
                    <Clock className="w-4 h-4" />
                    Assigned Date
                  </h3>
                  <p className="text-red-200">{new Date(task.assignedDate).toLocaleDateString()}</p>
                </div>
              )}

              {task.completedDate && (
                <div>
                  <h3 className="text-sm font-semibold text-red-100 mb-2 flex items-center gap-2">
                    <CheckCircle className="w-4 h-4" />
                    Completed Date
                  </h3>
                  <p className="text-red-200">{new Date(task.completedDate).toLocaleDateString()}</p>
                </div>
              )}
            </div>

            {/* Feedback */}
            {task.feedback && (
              <div className="mb-8 pb-8 border-b border-red-700/30">
                <h2 className="text-lg font-semibold text-red-100 mb-3">Admin Feedback</h2>
                <div className="p-4 bg-red-800/30 rounded-lg border border-red-700/30">
                  <p className="text-red-200">{task.feedback}</p>
                </div>
              </div>
            )}

            {/* Update Form */}
            {task.status !== 'completed' && (
              <div className="bg-red-900/30 rounded-lg p-6 border border-red-700/30">
                <h2 className="text-lg font-semibold text-red-100 mb-4">Update Task</h2>

                <div className="space-y-4">
                  <div>
                    <label className="block text-sm font-medium text-red-100 mb-2">
                      Status
                    </label>
                    <select
                      value={status}
                      onChange={(e) => setStatus(e.target.value)}
                      className="w-full px-4 py-2 bg-red-950/50 border border-red-700/50 rounded-lg text-red-100 focus:outline-none focus:border-red-500"
                    >
                      <option value="">Select Status</option>
                      <option value="pending">Pending</option>
                      <option value="in-progress">In Progress</option>
                      <option value="completed">Completed</option>
                    </select>
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-red-100 mb-2">
                      Notes / Progress
                    </label>
                    <textarea
                      value={notes}
                      onChange={(e) => setNotes(e.target.value)}
                      placeholder="Add your progress notes or comments..."
                      className="w-full px-4 py-2 bg-red-950/50 border border-red-700/50 rounded-lg text-red-100 placeholder-red-600 focus:outline-none focus:border-red-500"
                      rows={4}
                    />
                  </div>

                  <button
                    onClick={handleUpdateStatus}
                    disabled={updating || !status}
                    className="w-full flex items-center justify-center gap-2 px-4 py-2 bg-red-600 hover:bg-red-700 disabled:opacity-50 disabled:cursor-not-allowed rounded-lg text-red-50 font-semibold transition"
                  >
                    {updating ? (
                      <>
                        <Loader className="w-4 h-4 animate-spin" />
                        Updating...
                      </>
                    ) : (
                      <>
                        <Send className="w-4 h-4" />
                        Update Task
                      </>
                    )}
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Sidebar Info */}
        <div>
          <div className="bg-red-950/40 backdrop-blur-xl border border-red-700/50 rounded-2xl p-6 sticky top-24">
            <h3 className="text-lg font-semibold text-red-50 mb-4">Task Summary</h3>

            <div className="space-y-4">
              <div>
                <p className="text-xs text-red-400 uppercase tracking-wider">Status</p>
                <p className="text-red-100 font-semibold capitalize mt-1">{task.status}</p>
              </div>

              <div>
                <p className="text-xs text-red-400 uppercase tracking-wider">Priority</p>
                <p className="text-red-100 font-semibold capitalize mt-1">{task.priority}</p>
              </div>

              <div>
                <p className="text-xs text-red-400 uppercase tracking-wider">Task ID</p>
                <p className="text-red-100 font-mono text-sm mt-1">{task._id}</p>
              </div>

              {task.dueDate && (
                <div>
                  <p className="text-xs text-red-400 uppercase tracking-wider">Days Left</p>
                  <p className="text-red-100 font-semibold mt-1">
                    {Math.ceil((new Date(task.dueDate) - new Date()) / (1000 * 60 * 60 * 24))} days
                  </p>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </main>
  );
}

function getStatusColor(status) {
  switch (status) {
    case 'completed':
      return 'bg-green-500/20 border-green-500/50 text-green-300';
    case 'in-progress':
      return 'bg-blue-500/20 border-blue-500/50 text-blue-300';
    case 'pending':
      return 'bg-amber-500/20 border-amber-500/50 text-amber-300';
    default:
      return 'bg-gray-500/20 border-gray-500/50 text-gray-300';
  }
}

function getPriorityColor(priority) {
  switch (priority) {
    case 'high':
      return 'bg-red-500/20 border-red-500/50 text-red-300';
    case 'medium':
      return 'bg-amber-500/20 border-amber-500/50 text-amber-300';
    case 'low':
      return 'bg-green-500/20 border-green-500/50 text-green-300';
    default:
      return 'bg-gray-500/20 border-gray-500/50 text-gray-300';
  }
}

function getStatusIcon(status) {
  switch (status) {
    case 'completed':
      return <CheckCircle className="w-4 h-4" />;
    case 'in-progress':
      return <Clock className="w-4 h-4" />;
    case 'pending':
      return <AlertCircle className="w-4 h-4" />;
    default:
      return <AlertCircle className="w-4 h-4" />;
  }
}
