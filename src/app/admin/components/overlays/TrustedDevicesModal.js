// src/app/admin/components/overlays/TrustedDevicesModal.js
/**
 * TRUSTED DEVICES MODAL
 * Shows user's trusted/registered devices
 */

'use client';

import { useAdmin } from '../../context/AdminContext';
import { X, Smartphone, Clock, MapPin, Trash2 } from 'lucide-react';
import { useState } from 'react';

export default function TrustedDevicesModal({ modalKey, user, devices = [] }) {
  const { closeModal, addNotification } = useAdmin();
  const [deletingId, setDeletingId] = useState(null);

  if (!user) return null;

  const handleRemoveDevice = async (deviceId) => {
    if (!confirm('Are you sure you want to remove this device?')) return;

    try {
      setDeletingId(deviceId);
      const response = await fetch(
        `${process.env.NEXT_PUBLIC_API_URL}/admin/users/${user._id}/devices/${deviceId}`,
        {
          method: 'DELETE',
          credentials: 'include',
          headers: {
            'Authorization': `Bearer ${localStorage.getItem('token')}`,
          },
        }
      );

      if (!response.ok) throw new Error('Failed to remove device');

      addNotification({
        type: 'success',
        message: 'Device removed successfully',
      });
    } catch (error) {
      addNotification({
        type: 'error',
        message: 'Failed to remove device',
      });
    } finally {
      setDeletingId(null);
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
      <div className="relative bg-black/80 border border-red-700/30 rounded-2xl overflow-hidden w-full max-w-3xl backdrop-blur-xl shadow-2xl">
        {/* Header */}
        <div className="flex items-center justify-between p-6 border-b border-red-700/30 bg-red-600/10">
          <div>
            <h2 className="text-xl font-bold text-red-50">Trusted Devices</h2>
            <p className="text-sm text-red-300">{user.username} - {devices?.length || 0} device(s)</p>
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
          {devices && devices.length > 0 ? (
            <div className="space-y-3">
              {devices.map((device) => (
                <div
                  key={device._id || device.id}
                  className="bg-red-600/10 border border-red-700/30 rounded-lg p-4 hover:bg-red-600/15 transition-colors"
                >
                  <div className="flex items-start justify-between gap-4">
                    <div className="flex-1">
                      <div className="flex items-center gap-2 mb-2">
                        <Smartphone className="w-4 h-4 text-green-400" />
                        <span className="font-semibold text-red-50">{device.name || device.deviceName || 'Unknown Device'}</span>
                        {device.isCurrent && (
                          <span className="text-xs bg-green-600/30 text-green-300 px-2 py-0.5 rounded">
                            Current
                          </span>
                        )}
                      </div>

                      <div className="space-y-2 text-sm text-red-300">
                        {device.userAgent && (
                          <p className="text-xs truncate">
                            <span className="text-red-400 font-semibold">OS:</span> {device.userAgent}
                          </p>
                        )}

                        {device.ipAddress && (
                          <div className="flex items-center gap-2">
                            <MapPin className="w-3 h-3 text-blue-400" />
                            <span>{device.ipAddress}</span>
                          </div>
                        )}

                        {device.lastUsed && (
                          <div className="flex items-center gap-2">
                            <Clock className="w-3 h-3 text-yellow-400" />
                            <span>Last used: {new Date(device.lastUsed).toLocaleString()}</span>
                          </div>
                        )}

                        {device.addedAt && (
                          <div className="flex items-center gap-2">
                            <Clock className="w-3 h-3 text-purple-400" />
                            <span>Added: {new Date(device.addedAt).toLocaleString()}</span>
                          </div>
                        )}
                      </div>
                    </div>

                    {!device.isCurrent && (
                      <button
                        onClick={() => handleRemoveDevice(device._id || device.id)}
                        disabled={deletingId === (device._id || device.id)}
                        className="p-2 hover:bg-red-600/30 rounded-lg transition-colors text-red-300 disabled:opacity-50 disabled:cursor-not-allowed"
                        title="Remove device"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    )}
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="text-center py-8">
              <p className="text-red-400">No trusted devices found</p>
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
