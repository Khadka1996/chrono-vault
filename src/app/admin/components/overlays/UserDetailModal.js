// src/app/admin/components/overlays/UserDetailModal.js
/**
 * USER DETAIL MODAL
 * Shows complete user information (except password)
 * Called globally from OverlayManager
 */

'use client';

import { useAdmin } from '../../context/AdminContext';
import { X, Mail, Calendar, Shield, Phone, MapPin, CheckCircle, XCircle, User, Lock } from 'lucide-react';

export default function UserDetailModal({ modalKey, user, onAction }) {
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
      <div className="relative bg-black/80 border border-red-700/30 rounded-2xl overflow-hidden w-full max-w-3xl backdrop-blur-xl shadow-2xl">
        {/* Header */}
        <div className="flex items-center justify-between p-6 border-b border-red-700/30 bg-red-600/10">
          <h2 className="text-xl font-bold text-red-50">
            {user.role === 'moderator' ? 'Moderator' : 'User'} Details: {user.username}
          </h2>
          <button
            onClick={() => closeModal(modalKey)}
            className="p-2 hover:bg-red-600/20 rounded-lg transition-colors text-red-300"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Content */}
        <div className="p-6 space-y-6 max-h-[75vh] overflow-y-auto">
          {/* Personal Information */}
          <div className="space-y-3">
            <h3 className="text-sm font-semibold text-red-200 uppercase flex items-center gap-2">
              <User className="w-4 h-4" />
              Personal Information
            </h3>
            <div className="grid grid-cols-2 gap-4 bg-red-600/10 border border-red-700/30 rounded-lg p-4">
              <div>
                <p className="text-xs text-red-400">First Name</p>
                <p className="text-sm font-semibold text-red-50">{user.firstName || '-'}</p>
              </div>
              <div>
                <p className="text-xs text-red-400">Last Name</p>
                <p className="text-sm font-semibold text-red-50">{user.lastName || '-'}</p>
              </div>
              <div>
                <p className="text-xs text-red-400">Username</p>
                <p className="text-sm font-semibold text-red-50">{user.username}</p>
              </div>
              <div>
                <p className="text-xs text-red-400">Email</p>
                <p className="text-sm font-semibold text-red-50">{user.email}</p>
              </div>
            </div>
          </div>

          {/* Contact Information */}
          <div className="space-y-3">
            <h3 className="text-sm font-semibold text-red-200 uppercase flex items-center gap-2">
              <Phone className="w-4 h-4" />
              Contact Information
            </h3>
            <div className="grid grid-cols-2 gap-4 bg-red-600/10 border border-red-700/30 rounded-lg p-4">
              <div>
                <p className="text-xs text-red-400">Phone Number</p>
                <div className="flex items-center gap-2 mt-1">
                  <p className="text-sm font-semibold text-red-50">{user.phone || '-'}</p>
                  {user.phoneVerified && <CheckCircle className="w-4 h-4 text-green-400" />}
                  {!user.phoneVerified && user.phone && <XCircle className="w-4 h-4 text-red-400" />}
                </div>
              </div>
              <div>
                <p className="text-xs text-red-400">Phone Verified</p>
                <span className={`inline-block px-2 py-1 rounded text-xs font-semibold mt-1 ${
                  user.phoneVerified
                    ? 'bg-green-600/30 text-green-200'
                    : 'bg-yellow-600/30 text-yellow-200'
                }`}>
                  {user.phoneVerified ? '✓ Verified' : '⏳ Pending'}
                </span>
              </div>
            </div>
          </div>

          {/* Address Information */}
          <div className="space-y-3">
            <h3 className="text-sm font-semibold text-red-200 uppercase flex items-center gap-2">
              <MapPin className="w-4 h-4" />
              Address Information
            </h3>
            <div className="bg-red-600/10 border border-red-700/30 rounded-lg p-4 space-y-3">
              <div>
                <p className="text-xs text-red-400">Address</p>
                <p className="text-sm font-semibold text-red-50 whitespace-pre-wrap">
                  {user.address ? (typeof user.address === 'string' ? user.address : user.address.street || '-') : '-'}
                </p>
              </div>
              <div className="flex items-center gap-2">
                <p className="text-xs text-red-400">Address Verified:</p>
                <span className={`inline-block px-2 py-1 rounded text-xs font-semibold ${
                  user.addressVerified
                    ? 'bg-green-600/30 text-green-200'
                    : 'bg-yellow-600/30 text-yellow-200'
                }`}>
                  {user.addressVerified ? '✓ Verified' : '⏳ Pending'}
                </span>
              </div>
            </div>
          </div>

          {/* Account Status */}
          <div className="space-y-3">
            <h3 className="text-sm font-semibold text-red-200 uppercase flex items-center gap-2">
              <Shield className="w-4 h-4" />
              Account Status
            </h3>
            <div className="grid grid-cols-3 gap-4 bg-red-600/10 border border-red-700/30 rounded-lg p-4">
              <div>
                <p className="text-xs text-red-400">Role</p>
                <span className={`inline-block px-2 py-1 rounded text-xs font-semibold mt-1 ${
                  user.role === 'admin' ? 'bg-red-600 text-white' :
                  user.role === 'moderator' ? 'bg-orange-600 text-white' :
                  'bg-blue-600 text-white'
                }`}>
                  {user.role?.toUpperCase()}
                </span>
              </div>
              <div>
                <p className="text-xs text-red-400">Account Status</p>
                <span className={`inline-block px-2 py-1 rounded text-xs font-semibold mt-1 ${
                  user.active
                    ? 'bg-green-600/30 text-green-200'
                    : 'bg-red-600/30 text-red-200'
                }`}>
                  {user.active ? '✓ Active' : '✗ Locked'}
                </span>
              </div>
              <div>
                <p className="text-xs text-red-400">2FA Enabled</p>
                <span className={`inline-block px-2 py-1 rounded text-xs font-semibold mt-1 ${
                  user.twoFactorAuth?.enabled
                    ? 'bg-green-600/30 text-green-200'
                    : 'bg-gray-600/30 text-gray-200'
                }`}>
                  {user.twoFactorAuth?.enabled ? '✓ Yes' : '✗ No'}
                </span>
              </div>
            </div>
          </div>

          {/* Activity Information */}
          <div className="space-y-3">
            <h3 className="text-sm font-semibold text-red-200 uppercase flex items-center gap-2">
              <Calendar className="w-4 h-4" />
              Activity Information
            </h3>
            <div className="grid grid-cols-2 gap-4 bg-red-600/10 border border-red-700/30 rounded-lg p-4">
              <div>
                <p className="text-xs text-red-400">Account Created</p>
                <p className="text-sm font-semibold text-red-50 mt-1">
                  {user.createdAt ? new Date(user.createdAt).toLocaleString() : '-'}
                </p>
              </div>
              <div>
                <p className="text-xs text-red-400">Last Login</p>
                <p className="text-sm font-semibold text-red-50 mt-1">
                  {user.lastLogin ? new Date(user.lastLogin).toLocaleString() : 'Never'}
                </p>
              </div>
            </div>
          </div>

          {/* Additional Info */}
          {(user.bio || user.avatar || user.timezone) && (
            <div className="space-y-3">
              <h3 className="text-sm font-semibold text-red-200 uppercase">Additional Information</h3>
              <div className="bg-red-600/10 border border-red-700/30 rounded-lg p-4 space-y-2">
                {user.bio && (
                  <div>
                    <p className="text-xs text-red-400">Bio</p>
                    <p className="text-sm text-red-50 mt-1">{user.bio}</p>
                  </div>
                )}
                {user.timezone && (
                  <div>
                    <p className="text-xs text-red-400">Timezone</p>
                    <p className="text-sm text-red-50 mt-1">{user.timezone}</p>
                  </div>
                )}
              </div>
            </div>
          )}
        </div>

        {/* Footer - Actions */}
        <div className="flex gap-3 p-6 border-t border-red-700/30 bg-black/40">
          <button
            onClick={() => {
              closeModal(modalKey);
              if (onAction) onAction('view-history');
            }}
            className="flex-1 px-4 py-2 bg-red-600/20 hover:bg-red-600/30 border border-red-700/50 rounded-lg text-red-300 font-medium transition-colors"
          >
            View Activity
          </button>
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
