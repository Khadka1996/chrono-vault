// src/app/admin/components/overlays/AuditTrailModeratorModal.js
/**
 * MODERATOR AUDIT TRAIL MODAL
 * Shows admin actions and security events for a moderator
 * Uses blue theme to match moderator styling
 */

'use client';

import { useAdmin } from '../../context/AdminContext';
import { X, AlertCircle, Shield, Clock, User, TrendingUp } from 'lucide-react';

export default function AuditTrailModeratorModal({ modalKey, user, auditTrail = [], statistics }) {
  const { closeModal } = useAdmin();

  if (!user) return null;

  const getCategoryColor = (category) => {
    switch(category?.toLowerCase()) {
      case 'security':
        return 'bg-red-600/20 text-red-300 border-red-600/50';
      case 'authentication':
        return 'bg-blue-600/20 text-blue-300 border-blue-600/50';
      case 'authorization':
        return 'bg-purple-600/20 text-purple-300 border-purple-600/50';
      case 'user_management':
        return 'bg-green-600/20 text-green-300 border-green-600/50';
      default:
        return 'bg-blue-600/20 text-blue-300 border-blue-600/50';
    }
  };

  const getSeverityColor = (severity) => {
    switch(severity?.toLowerCase()) {
      case 'critical':
        return 'text-red-400 font-bold';
      case 'high':
        return 'text-orange-400';
      case 'medium':
        return 'text-yellow-400';
      case 'low':
        return 'text-green-400';
      default:
        return 'text-blue-300';
    }
  };

  const getSeverityBg = (severity) => {
    switch(severity?.toLowerCase()) {
      case 'critical':
        return 'bg-red-600/20 border-red-600/50';
      case 'high':
        return 'bg-orange-600/20 border-orange-600/50';
      case 'medium':
        return 'bg-yellow-600/20 border-yellow-600/50';
      case 'low':
        return 'bg-green-600/20 border-green-600/50';
      default:
        return 'bg-blue-600/20 border-blue-600/50';
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      {/* Backdrop */}
      <div
        className="absolute inset-0 bg-black/70 backdrop-blur-sm"
        onClick={() => closeModal(modalKey)}
      />

      {/* Modal */}
      <div className="relative bg-gradient-to-br from-slate-900 via-blue-900/50 to-slate-900 border border-blue-700/30 rounded-2xl overflow-hidden w-full max-w-5xl backdrop-blur-xl shadow-2xl">
        {/* Header */}
        <div className="flex items-center justify-between p-6 border-b border-blue-700/30 bg-gradient-to-r from-blue-600/20 to-blue-600/10">
          <div>
            <h2 className="text-2xl font-bold text-blue-50 flex items-center gap-2">
              <Shield className="w-6 h-6" />
              Audit Trail - {user.username}
            </h2>
            <p className="text-sm text-blue-300 mt-1">Security & Administrative Actions</p>
          </div>
          <button
            onClick={() => closeModal(modalKey)}
            className="p-2 hover:bg-blue-600/20 rounded-lg transition-colors text-blue-300"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Statistics */}
        {statistics && (
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 p-4 border-b border-blue-700/20 bg-blue-600/5">
            <div className="bg-blue-600/10 border border-blue-700/30 rounded-lg p-3 text-center">
              <p className="text-xs text-blue-400 font-semibold uppercase">Total Actions</p>
              <p className="text-2xl font-bold text-blue-50 mt-1">{statistics.totalActions || 0}</p>
            </div>
            <div className="bg-blue-600/10 border border-blue-700/30 rounded-lg p-3 text-center">
              <p className="text-xs text-blue-400 font-semibold uppercase">Last Action</p>
              <p className="text-sm font-semibold text-blue-50 mt-1">
                {statistics.lastAction ? new Date(statistics.lastAction).toLocaleDateString() : 'Never'}
              </p>
            </div>
            <div className="bg-red-600/10 border border-red-700/30 rounded-lg p-3 text-center">
              <p className="text-xs text-red-400 font-semibold uppercase">High Severity</p>
              <p className="text-2xl font-bold text-red-50 mt-1">{statistics.highSeverity || 0}</p>
            </div>
            <div className="bg-green-600/10 border border-green-700/30 rounded-lg p-3 text-center">
              <p className="text-xs text-green-400 font-semibold uppercase">Success Rate</p>
              <p className="text-2xl font-bold text-green-50 mt-1">
                {auditTrail?.length > 0 ? Math.round((auditTrail.filter(a => a.success).length / auditTrail.length) * 100) : 0}%
              </p>
            </div>
          </div>
        )}

        {/* Content */}
        <div className="p-6 max-h-[60vh] overflow-y-auto space-y-3">
          {auditTrail && auditTrail.length > 0 ? (
            auditTrail.map((entry, idx) => (
              <div
                key={idx}
                className={`border rounded-lg p-4 hover:bg-blue-600/10 transition-colors ${getCategoryColor(entry.category)}`}
              >
                <div className="flex items-start gap-4">
                  <Shield className="w-5 h-5 mt-1 flex-shrink-0" />
                  
                  <div className="flex-1 min-w-0">
                    <div className="flex items-start justify-between gap-2 flex-wrap">
                      <div className="flex-1 min-w-0">
                        <h4 className="font-semibold text-sm capitalize break-words">
                          {entry.action?.replace(/_/g, ' ')}
                        </h4>
                        <p className="text-xs text-gray-300 mt-1 line-clamp-2">
                          {entry.details}
                        </p>
                      </div>
                      
                      <div className="flex items-center gap-2 flex-shrink-0">
                        <span className={`inline-block px-2 py-1 rounded text-xs font-medium ${getSeverityBg(entry.severity)}`}>
                          {entry.severity?.toUpperCase()}
                        </span>
                      </div>
                    </div>

                    {/* Meta Information */}
                    <div className="flex flex-wrap gap-4 mt-3 text-xs text-gray-400">
                      {entry.timestamp && (
                        <div className="flex items-center gap-1">
                          <Clock className="w-3 h-3" />
                          <span>{new Date(entry.timestamp).toLocaleString()}</span>
                        </div>
                      )}
                      
                      {entry.ipAddress && (
                        <div className="flex items-center gap-1">
                          <span className="text-blue-300">IP:</span>
                          <span className="font-mono">{entry.ipAddress}</span>
                        </div>
                      )}
                      
                      {entry.success !== undefined && (
                        <div className={`flex items-center gap-1 ${entry.success ? 'text-green-400' : 'text-red-400'}`}>
                          <span>{entry.success ? '✓ Success' : '✗ Failed'}</span>
                        </div>
                      )}
                    </div>

                    {/* Additional Details */}
                    {entry.metadata && Object.keys(entry.metadata).length > 0 && (
                      <div className="mt-2 p-2 bg-black/40 rounded text-xs space-y-1">
                        {Object.entries(entry.metadata).map(([key, value]) => (
                          <div key={key} className="flex justify-between">
                            <span className="text-gray-400">{key}:</span>
                            <span className="text-blue-300 font-mono text-right break-all">
                              {typeof value === 'object' ? JSON.stringify(value) : String(value)}
                            </span>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                </div>
              </div>
            ))
          ) : (
            <div className="flex flex-col items-center justify-center py-12">
              <AlertCircle className="w-12 h-12 text-blue-400/30 mb-3" />
              <p className="text-blue-300 text-center">No audit trail records found</p>
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="border-t border-blue-700/30 bg-gradient-to-r from-slate-900 to-blue-900/30 p-4 flex items-center justify-between">
          <p className="text-xs text-blue-400">
            Showing {auditTrail?.length || 0} audit entries
          </p>
          <button
            onClick={() => closeModal(modalKey)}
            className="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white text-sm font-medium rounded-lg transition-colors"
          >
            Close
          </button>
        </div>
      </div>
    </div>
  );
}
