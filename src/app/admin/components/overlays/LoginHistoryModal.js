// src/app/admin/components/overlays/LoginHistoryModal.js
/**
 * LOGIN HISTORY MODAL
 * Shows user's login history with timestamps, IPs, devices
 */

'use client';

import { useAdmin } from '../../context/AdminContext';
import { X, MapPin, Globe, Smartphone, Clock } from 'lucide-react';

export default function LoginHistoryModal({ modalKey, user, history = [] }) {
  const { closeModal } = useAdmin();

  if (!user) return null;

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
            <h2 className="text-xl font-bold text-red-50">Login History</h2>
            <p className="text-sm text-red-300">{user.username}</p>
          </div>
          <button
            onClick={() => closeModal(modalKey)}
            className="p-2 hover:bg-red-600/20 rounded-lg transition-colors text-red-300"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Content */}
        <div className="p-6 max-h-[70vh] overflow-y-auto">
          {history && history.length > 0 ? (
            <div className="space-y-3">
              {history.map((entry, idx) => (
                <div
                  key={idx}
                  className="bg-red-600/10 border border-red-700/30 rounded-lg p-4 hover:bg-red-600/15 transition-colors"
                >
                  <div className="flex items-start justify-between gap-4">
                    <div className="flex-1 space-y-2">
                      <div className="flex items-center gap-2">
                        <Clock className="w-4 h-4 text-red-400" />
                        <span className="font-semibold text-red-50">
                          {new Date(entry.timestamp || entry.loginTime).toLocaleString()}
                        </span>
                        <span className="text-xs text-red-400 bg-red-600/20 px-2 py-0.5 rounded">
                          {entry.status || 'Success'}
                        </span>
                      </div>
                      
                      <div className="grid grid-cols-2 gap-3 text-sm mt-2">
                        {entry.ipAddress && (
                          <div className="flex items-center gap-2 text-red-300">
                            <Globe className="w-4 h-4 text-blue-400" />
                            <span>{entry.ipAddress}</span>
                          </div>
                        )}
                        
                        {entry.userAgent && (
                          <div className="flex items-center gap-2 text-red-300">
                            <Smartphone className="w-4 h-4 text-green-400" />
                            <span className="truncate">{entry.userAgent}</span>
                          </div>
                        )}
                        
                        {entry.location && (
                          <div className="flex items-center gap-2 text-red-300 col-span-2">
                            <MapPin className="w-4 h-4 text-purple-400" />
                            <span>{entry.location}</span>
                          </div>
                        )}
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="text-center py-8">
              <p className="text-red-400">No login history available</p>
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
