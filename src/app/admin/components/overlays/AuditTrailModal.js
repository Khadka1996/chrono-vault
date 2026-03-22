// src/app/admin/components/overlays/AuditTrailModal.js
/**
 * AUDIT TRAIL MODAL
 * Shows admin actions and security events for a user
 */

'use client';

import { useAdmin } from '../../context/AdminContext';
import { X, AlertCircle, Shield, Clock, User } from 'lucide-react';

export default function AuditTrailModal({ modalKey, user, auditTrail = [], statistics }) {
  const { closeModal } = useAdmin();

  if (!user) return null;

  const getCategoryColor = (category) => {
    switch(category?.toLowerCase()) {
      case 'security':
        return 'bg-red-600/20 text-red-300 border-red-600/50';
      case 'account':
        return 'bg-blue-600/20 text-blue-300 border-blue-600/50';
      case 'admin':
        return 'bg-purple-600/20 text-purple-300 border-purple-600/50';
      default:
        return 'bg-yellow-600/20 text-yellow-300 border-yellow-600/50';
    }
  };

  const getSeverityColor = (severity) => {
    switch(severity?.toLowerCase()) {
      case 'high':
        return 'text-red-400';
      case 'medium':
        return 'text-yellow-400';
      case 'low':
        return 'text-green-400';
      default:
        return 'text-red-300';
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
      <div className="relative bg-black/80 border border-red-700/30 rounded-2xl overflow-hidden w-full max-w-4xl backdrop-blur-xl shadow-2xl">
        {/* Header */}
        <div className="flex items-center justify-between p-6 border-b border-red-700/30 bg-red-600/10">
          <div>
            <h2 className="text-xl font-bold text-red-50">Audit Trail</h2>
            <p className="text-sm text-red-300">{user.username} - Security & Admin Actions</p>
          </div>
          <button
            onClick={() => closeModal(modalKey)}
            className="p-2 hover:bg-red-600/20 rounded-lg transition-colors text-red-300"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Statistics */}
        {statistics && (
          <div className="grid grid-cols-3 gap-3 p-4 border-b border-red-700/20 bg-black/40">
            <div className="text-center">
              <p className="text-xs text-red-400">Total Actions</p>
              <p className="text-lg font-bold text-red-50">{statistics.totalActions || 0}</p>
            </div>
            <div className="text-center">
              <p className="text-xs text-red-400">Last Action</p>
              <p className="text-sm font-semibold text-red-50">
                {statistics.lastAction ? new Date(statistics.lastAction).toLocaleDateString() : 'Never'}
              </p>
            </div>
            <div className="text-center">
              <p className="text-xs text-red-400">High Severity</p>
              <p className="text-lg font-bold text-red-50">{statistics.highSeverity || 0}</p>
            </div>
          </div>
        )}

        {/* Content */}
        <div className="p-6 max-h-[60vh] overflow-y-auto space-y-3">
          {auditTrail && auditTrail.length > 0 ? (
            auditTrail.map((entry, idx) => (
              <div
                key={idx}
                className={`border rounded-lg p-4 hover:bg-red-600/10 transition-colors ${getCategoryColor(entry.category)}`}
              >
                <div className="flex items-start gap-4">
                  <Shield className="w-5 h-5 mt-1 flex-shrink-0" />
                  
                  <div className="flex-1 min-w-0">
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <h4 className="font-semibold text-red-50">{entry.action || 'Unknown Action'}</h4>
                        <p className="text-xs text-red-300 mt-1">{entry.details || 'No details available'}</p>
                      </div>
                      <span className={`text-xs font-semibold whitespace-nowrap flex-shrink-0 ${getSeverityColor(entry.severity)}`}>
                        {entry.severity || 'Unknown'}
                      </span>
                    </div>
                    
                    <div className="grid grid-cols-2 gap-2 mt-3 text-xs text-red-300">
                      {entry.timestamp && (
                        <div className="flex items-center gap-1">
                          <Clock className="w-3 h-3" />
                          <span>{new Date(entry.timestamp).toLocaleString()}</span>
                        </div>
                      )}
                      
                      {entry.userId && (
                        <div className="flex items-center gap-1">
                          <User className="w-3 h-3" />
                          <span>{entry.userId}</span>
                        </div>
                      )}
                      
                      {entry.ipAddress && (
                        <div className="flex items-center gap-1 col-span-2">
                          <AlertCircle className="w-3 h-3" />
                          <span>{entry.ipAddress}</span>
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              </div>
            ))
          ) : (
            <div className="text-center py-8">
              <p className="text-red-400">No audit trail available</p>
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="flex gap-3 p-6 border-t border-red-700/30 bg-black/40">
          <button
            onClick={() => closeModal(modalKey)}
            className="flex-1 px-4 py-2 bg-red-600 hover:bg-red-700 text-white font-medium rounded-lg transition-colors"
          >
            Close
          </button>
        </div>
      </div>
    </div>
  );
}
