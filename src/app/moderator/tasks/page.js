'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/app/context/AuthContext';
import { moderatorAPI } from '@/app/utils/api';
import {
  CheckCircle, Clock, AlertCircle, Loader, Filter, Search,
  ChevronRight, Trash2, Eye
} from 'lucide-react';

export default function ModeratorTasks() {
  const router = useRouter();
  const { isLoggedIn } = useAuth();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [tasks, setTasks] = useState([]);
  const [filteredTasks, setFilteredTasks] = useState([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [priorityFilter, setPriorityFilter] = useState('');

  // Load tasks
  useEffect(() => {
    const loadTasks = async () => {
      if (!isLoggedIn) return;

      try {
        setLoading(true);
        setError('');

        // Fetch assigned tasks
        const response = await moderatorAPI.getAssignedTasks();
        setTasks(response.data || []);
        setFilteredTasks(response.data || []);
      } catch (err) {
        console.error('Failed to load tasks:', err);
        setError(err.message || 'Failed to load tasks');
      } finally {
        setLoading(false);
      }
    };

    loadTasks();
  }, [isLoggedIn]);

  // Apply filters
  useEffect(() => {
    let filtered = tasks;

    if (searchTerm) {
      const term = searchTerm.toLowerCase();
      filtered = filtered.filter(
        (t) =>
          t.title.toLowerCase().includes(term) ||
          t.description.toLowerCase().includes(term)
      );
    }

    if (statusFilter) {
      filtered = filtered.filter((t) => t.status === statusFilter);
    }

    if (priorityFilter) {
      filtered = filtered.filter((t) => t.priority === priorityFilter);
    }

    setFilteredTasks(filtered);
  }, [searchTerm, statusFilter, priorityFilter, tasks]);

  const handleCompleteTask = async (taskId) => {
    const feedback = prompt('Enter completion feedback (optional):');
    if (feedback === null) return;

    try {
      await moderatorAPI.completeTask(taskId, feedback);
      // Refresh tasks
      const response = await moderatorAPI.getAssignedTasks();
      setTasks(response.data || []);
      alert('Task marked as completed!');
    } catch (err) {
      setError(err.message || 'Failed to complete task');
    }
  };

  const handleDeleteTask = async (taskId) => {
    if (!confirm('Are you sure you want to delete this task?')) return;

    try {
      await moderatorAPI.deleteTask(taskId);
      // Refresh tasks
      const response = await moderatorAPI.getAssignedTasks();
      setTasks(response.data || []);
      alert('Task deleted successfully!');
    } catch (err) {
      setError(err.message || 'Failed to delete task');
    }
  };

  const getStatusColor = (status) => {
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
  };

  const getPriorityColor = (priority) => {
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
  };

  const getStatusIcon = (status) => {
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
  };

  return (
    <main className="p-6">
      {error && (
        <div className="mb-6 p-4 bg-red-500/20 border border-red-500/50 rounded-lg text-red-300 flex items-center gap-2">
          <AlertCircle className="w-5 h-5" />
          {error}
        </div>
      )}

      {/* Header */}
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-red-50 mb-2">Assigned Tasks</h1>
        <p className="text-red-200">Manage tasks assigned to you by administrators</p>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-8">
        <StatCard
          icon={<CheckCircle className="w-6 h-6" />}
          label="Completed"
          value={tasks.filter((t) => t.status === 'completed').length}
          color="green"
        />
        <StatCard
          icon={<Clock className="w-6 h-6" />}
          label="In Progress"
          value={tasks.filter((t) => t.status === 'in-progress').length}
          color="blue"
        />
        <StatCard
          icon={<AlertCircle className="w-6 h-6" />}
          label="Pending"
          value={tasks.filter((t) => t.status === 'pending').length}
          color="amber"
        />
        <StatCard
          icon={<Filter className="w-6 h-6" />}
          label="Total Tasks"
          value={tasks.length}
          color="red"
        />
      </div>

      {/* Filters */}
      <div className="bg-red-950/40 backdrop-blur-xl border border-red-700/50 rounded-2xl p-6 mb-8">
        <h2 className="text-lg font-bold text-red-50 mb-4">Filters</h2>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="relative">
            <Search className="absolute left-3 top-3 w-4 h-4 text-red-600" />
            <input
              type="text"
              placeholder="Search tasks..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-10 pr-4 py-2 bg-red-950/50 border border-red-700/50 rounded-lg text-red-100 placeholder-red-600 focus:outline-none focus:border-red-500"
            />
          </div>

          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="px-4 py-2 bg-red-950/50 border border-red-700/50 rounded-lg text-red-100 focus:outline-none focus:border-red-500"
          >
            <option value="">All Status</option>
            <option value="pending">Pending</option>
            <option value="in-progress">In Progress</option>
            <option value="completed">Completed</option>
          </select>

          <select
            value={priorityFilter}
            onChange={(e) => setPriorityFilter(e.target.value)}
            className="px-4 py-2 bg-red-950/50 border border-red-700/50 rounded-lg text-red-100 focus:outline-none focus:border-red-500"
          >
            <option value="">All Priority</option>
            <option value="high">High</option>
            <option value="medium">Medium</option>
            <option value="low">Low</option>
          </select>
        </div>
      </div>

      {/* Tasks List */}
      <div className="bg-red-950/40 backdrop-blur-xl border border-red-700/50 rounded-2xl p-6">
        {loading ? (
          <div className="flex items-center justify-center py-12">
            <Loader className="w-8 h-8 animate-spin text-red-300" />
          </div>
        ) : filteredTasks.length === 0 ? (
          <div className="text-center py-12">
            <p className="text-red-200 mb-2">
              {tasks.length === 0 ? 'No tasks assigned yet' : 'No tasks matching your filters'}
            </p>
          </div>
        ) : (
          <div className="space-y-4">
            {filteredTasks.map((task) => (
              <div
                key={task._id}
                className="bg-red-900/30 border border-red-700/50 rounded-xl p-5 hover:bg-red-900/40 transition"
              >
                <div className="flex items-start justify-between gap-4">
                  <div className="flex-1">
                    <div className="flex items-center gap-3 mb-2">
                      <h3 className="text-lg font-semibold text-red-50">{task.title}</h3>
                      <span
                        className={`inline-flex items-center gap-1 px-2 py-1 rounded text-xs border ${getStatusColor(
                          task.status
                        )}`}
                      >
                        {getStatusIcon(task.status)}
                        {task.status}
                      </span>
                      <span
                        className={`inline-flex items-center gap-1 px-2 py-1 rounded text-xs border ${getPriorityColor(
                          task.priority
                        )}`}
                      >
                        {task.priority} priority
                      </span>
                    </div>

                    <p className="text-red-200 text-sm mb-3">{task.description}</p>

                    <div className="flex items-center gap-4 text-xs text-red-400">
                      {task.dueDate && (
                        <div className="flex items-center gap-1">
                          <Clock className="w-3 h-3" />
                          Due: {new Date(task.dueDate).toLocaleDateString()}
                        </div>
                      )}
                      {task.assignedBy && (
                        <div>Assigned by: {task.assignedBy}</div>
                      )}
                    </div>

                    {task.feedback && (
                      <div className="mt-3 p-3 bg-red-800/30 rounded border border-red-700/30">
                        <p className="text-xs text-red-400 font-semibold mb-1">Feedback:</p>
                        <p className="text-xs text-red-200">{task.feedback}</p>
                      </div>
                    )}
                  </div>

                  <div className="flex items-center gap-2">
                    <button
                      onClick={() => router.push(`/moderator/tasks/${task._id}`)}
                      className="p-2 bg-blue-600/30 hover:bg-blue-600/50 border border-blue-600/50 rounded-lg text-blue-300 transition"
                      title="View details"
                    >
                      <Eye className="w-4 h-4" />
                    </button>

                    {task.status !== 'completed' && (
                      <button
                        onClick={() => handleCompleteTask(task._id)}
                        className="p-2 bg-green-600/30 hover:bg-green-600/50 border border-green-600/50 rounded-lg text-green-300 transition"
                        title="Mark as completed"
                      >
                        <CheckCircle className="w-4 h-4" />
                      </button>
                    )}

                    <button
                      onClick={() => handleDeleteTask(task._id)}
                      className="p-2 bg-red-600/30 hover:bg-red-600/50 border border-red-600/50 rounded-lg text-red-300 transition"
                      title="Delete task"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </main>
  );
}

function StatCard({ icon, label, value, color = 'red' }) {
  const colorMap = {
    red: 'from-red-600 to-red-700',
    green: 'from-green-600 to-green-700',
    blue: 'from-blue-600 to-blue-700',
    amber: 'from-amber-600 to-amber-700',
  };

  return (
    <div className={`bg-gradient-to-br ${colorMap[color]} bg-opacity-20 border border-${color}-500/30 rounded-xl p-6`}>
      <div className="flex items-center gap-3 mb-3">
        <div className={`text-${color}-400`}>{icon}</div>
        <p className="text-sm text-red-200">{label}</p>
      </div>
      <p className="text-3xl font-bold text-red-50">{value}</p>
    </div>
  );
}
