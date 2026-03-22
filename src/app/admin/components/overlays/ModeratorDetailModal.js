// src/app/admin/components/overlays/ModeratorDetailModal.js
/**
 * MODERATOR DETAIL MODAL
 * Shows complete moderator information with permissions
 * Includes moderator-specific actions like grant/revoke permissions
 */

'use client';

import { useAdmin } from '../../context/AdminContext';
import { useRouter } from 'next/navigation';
import { 
  X, Mail, Calendar, Shield, Phone, MapPin, CheckCircle, XCircle, User, Lock,
  Key, Calendar as CalendarIcon, Zap, AlertCircle, ChevronRight
} from 'lucide-react';
import { useState, useEffect } from 'react';

export default function ModeratorDetailModal({ modalKey, moderator, details, availablePermissions, onAction }) {
  const { closeModal } = useAdmin();
  const router = useRouter();
  const [expandedSections, setExpandedSections] = useState({
    personal: true,
    contact: true,
    permissions: true,
    status: true,
  });

  if (!moderator) return null;

  const toggleSection = (section) => {
    setExpandedSections(prev => ({
      ...prev,
      [section]: !prev[section]
    }));
  };

  const handleGrantPermissions = () => {
    closeModal(modalKey);
    router.push(`/admin/roles?moderatorId=${moderator.moderatorId || moderator._id}&username=${moderator.username}`);
  };

  const handleViewAuditTrail = async () => {
    console.log('Audit Trail button clicked, onAction:', typeof onAction);
    if (onAction) {
      console.log('Calling onAction with view-audit');
      await onAction('view-audit', {});
    } else {
      console.warn('onAction callback not provided to ModeratorDetailModal');
    }
  };

  const handleViewLoginHistory = async () => {
    if (onAction) {
      await onAction('view-history', {});
    }
  };

  const handleForceLogout = async () => {
    if (onAction) {
      await onAction('force-logout', {});
    }
  };

  const currentPermissions = details?.permissions || [];
  const expiresAt = details?.expiresAt;
  const isExpired = expiresAt && new Date(expiresAt) <= new Date();

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      {/* Backdrop */}
      <div
        className="absolute inset-0 bg-black/70 backdrop-blur-sm"
        onClick={() => closeModal(modalKey)}
      />

      {/* Modal */}
      <div className="relative bg-gradient-to-br from-slate-900 via-blue-900/50 to-slate-900 border border-blue-700/30 rounded-2xl overflow-hidden w-full max-w-4xl backdrop-blur-xl shadow-2xl">
        {/* Header */}
        <div className="flex items-center justify-between p-6 border-b border-blue-700/30 bg-gradient-to-r from-blue-600/20 to-blue-600/10">
          <div>
            <h2 className="text-2xl font-bold text-blue-50">
              Moderator: {moderator.username}
            </h2>
            <p className="text-sm text-blue-300 mt-1">{moderator.email}</p>
          </div>
          <button
            onClick={() => closeModal(modalKey)}
            className="p-2 hover:bg-blue-600/20 rounded-lg transition-colors text-blue-300"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Content */}
        <div className="p-6 space-y-4 max-h-[75vh] overflow-y-auto">
          {/* Personal Information Section */}
          <div className="border border-blue-700/30 rounded-lg overflow-hidden bg-blue-600/10">
            <button
              onClick={() => toggleSection('personal')}
              className="w-full flex items-center justify-between p-4 hover:bg-blue-600/20 transition-colors"
            >
              <div className="flex items-center gap-2">
                <User className="w-5 h-5 text-blue-400" />
                <h3 className="text-sm font-semibold text-blue-200 uppercase">Personal Information</h3>
              </div>
              {expandedSections.personal ? (
                <ChevronRight className="w-5 h-5 text-blue-400 rotate-90" />
              ) : (
                <ChevronRight className="w-5 h-5 text-blue-400" />
              )}
            </button>
            
            {expandedSections.personal && (
              <div className="border-t border-blue-700/30 p-4 space-y-3 bg-blue-600/5">
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <p className="text-xs text-blue-400">First Name</p>
                    <p className="text-sm font-semibold text-blue-50">{moderator.firstName || '-'}</p>
                  </div>
                  <div>
                    <p className="text-xs text-blue-400">Last Name</p>
                    <p className="text-sm font-semibold text-blue-50">{moderator.lastName || '-'}</p>
                  </div>
                  <div>
                    <p className="text-xs text-blue-400">Username</p>
                    <p className="text-sm font-semibold text-blue-50">{moderator.username}</p>
                  </div>
                  <div>
                    <p className="text-xs text-blue-400">User ID</p>
                    <p className="text-sm font-semibold text-blue-50 font-mono text-xs">{moderator._id}</p>
                  </div>
                </div>
              </div>
            )}
          </div>

          {/* Contact Information Section */}
          <div className="border border-blue-700/30 rounded-lg overflow-hidden bg-blue-600/10">
            <button
              onClick={() => toggleSection('contact')}
              className="w-full flex items-center justify-between p-4 hover:bg-blue-600/20 transition-colors"
            >
              <div className="flex items-center gap-2">
                <Mail className="w-5 h-5 text-blue-400" />
                <h3 className="text-sm font-semibold text-blue-200 uppercase">Contact Information</h3>
              </div>
              {expandedSections.contact ? (
                <ChevronRight className="w-5 h-5 text-blue-400 rotate-90" />
              ) : (
                <ChevronRight className="w-5 h-5 text-blue-400" />
              )}
            </button>
            
            {expandedSections.contact && (
              <div className="border-t border-blue-700/30 p-4 space-y-3 bg-blue-600/5">
                <div>
                  <p className="text-xs text-blue-400">Email</p>
                  <p className="text-sm font-semibold text-blue-50">{moderator.email}</p>
                </div>
                <div>
                  <p className="text-xs text-blue-400">Phone Number</p>
                  <div className="flex items-center gap-2 mt-1">
                    <p className="text-sm font-semibold text-blue-50">{moderator.phone || '-'}</p>
                    {moderator.phoneVerified && <CheckCircle className="w-4 h-4 text-green-400" />}
                    {!moderator.phoneVerified && moderator.phone && <XCircle className="w-4 h-4 text-red-400" />}
                  </div>
                </div>
              </div>
            )}
          </div>

          {/* Permissions Section */}
          <div className="border border-blue-700/30 rounded-lg overflow-hidden bg-blue-600/10">
            <button
              onClick={() => toggleSection('permissions')}
              className="w-full flex items-center justify-between p-4 hover:bg-blue-600/20 transition-colors"
            >
              <div className="flex items-center gap-2">
                <Key className="w-5 h-5 text-blue-400" />
                <h3 className="text-sm font-semibold text-blue-200 uppercase">
                  Permissions ({currentPermissions.length})
                </h3>
              </div>
              {expandedSections.permissions ? (
                <ChevronRight className="w-5 h-5 text-blue-400 rotate-90" />
              ) : (
                <ChevronRight className="w-5 h-5 text-blue-400" />
              )}
            </button>
            
            {expandedSections.permissions && (
              <div className="border-t border-blue-700/30 p-4 space-y-3 bg-blue-600/5">
                {currentPermissions.length > 0 ? (
                  <>
                    <div className="space-y-2 max-h-40 overflow-y-auto">
                      {currentPermissions.map((perm, idx) => (
                        <div key={idx} className="flex items-center gap-2 p-2 bg-blue-600/20 rounded text-xs">
                          <CheckCircle className="w-4 h-4 text-green-400 flex-shrink-0" />
                          <span className="text-blue-50 font-mono">{perm}</span>
                        </div>
                      ))}
                    </div>
                    {expiresAt && (
                      <div className={`flex items-center gap-2 p-3 rounded text-xs ${
                        isExpired 
                          ? 'bg-red-600/20 text-red-300' 
                          : 'bg-yellow-600/20 text-yellow-300'
                      }`}>
                        <CalendarIcon className="w-4 h-4" />
                        <span>
                          {isExpired ? 'Expired' : 'Expires'}: {new Date(expiresAt).toLocaleDateString()}
                        </span>
                      </div>
                    )}
                  </>
                ) : (
                  <p className="text-xs text-blue-400 italic">No permissions assigned</p>
                )}
                
                <button
                  onClick={handleGrantPermissions}
                  className="w-full mt-3 flex items-center justify-center gap-2 px-4 py-2 bg-gradient-to-r from-blue-600 to-blue-700 hover:from-blue-700 hover:to-blue-800 text-white text-sm font-semibold rounded-lg transition-colors"
                >
                  <Key className="w-4 h-4" />
                  Manage Permissions
                </button>
              </div>
            )}
          </div>

          {/* Account Status Section */}
          <div className="border border-blue-700/30 rounded-lg overflow-hidden bg-blue-600/10">
            <button
              onClick={() => toggleSection('status')}
              className="w-full flex items-center justify-between p-4 hover:bg-blue-600/20 transition-colors"
            >
              <div className="flex items-center gap-2">
                <Shield className="w-5 h-5 text-blue-400" />
                <h3 className="text-sm font-semibold text-blue-200 uppercase">Account Status</h3>
              </div>
              {expandedSections.status ? (
                <ChevronRight className="w-5 h-5 text-blue-400 rotate-90" />
              ) : (
                <ChevronRight className="w-5 h-5 text-blue-400" />
              )}
            </button>
            
            {expandedSections.status && (
              <div className="border-t border-blue-700/30 p-4 space-y-3 bg-blue-600/5">
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <p className="text-xs text-blue-400">Account Status</p>
                    <span className={`inline-block px-2 py-1 rounded text-xs font-semibold mt-1 ${
                      moderator.active
                        ? 'bg-green-600/30 text-green-200'
                        : 'bg-red-600/30 text-red-200'
                    }`}>
                      {moderator.active ? '✓ Active' : '✗ Inactive'}
                    </span>
                  </div>
                  <div>
                    <p className="text-xs text-blue-400">Role</p>
                    <span className="inline-block px-2 py-1 rounded text-xs font-semibold mt-1 bg-blue-600/30 text-blue-200">
                      {moderator.role}
                    </span>
                  </div>
                </div>
                <div>
                  <p className="text-xs text-blue-400">Joined</p>
                  <p className="text-sm font-semibold text-blue-50">
                    {moderator.createdAt ? new Date(moderator.createdAt).toLocaleDateString() : '-'}
                  </p>
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Action Buttons */}
        <div className="border-t border-blue-700/30 bg-gradient-to-r from-slate-900 to-blue-900/30 p-4 flex items-center justify-end gap-2">
          <button
            onClick={handleViewAuditTrail}
            className="flex items-center gap-2 px-4 py-2 bg-blue-600/20 hover:bg-blue-600/30 text-blue-300 text-sm font-medium rounded-lg transition-colors border border-blue-700/30"
          >
            <AlertCircle className="w-4 h-4" />
            Audit Trail
          </button>
          <button
            onClick={handleViewLoginHistory}
            className="flex items-center gap-2 px-4 py-2 bg-blue-600/20 hover:bg-blue-600/30 text-blue-300 text-sm font-medium rounded-lg transition-colors border border-blue-700/30"
          >
            <Calendar className="w-4 h-4" />
            Login History
          </button>
          <button
            onClick={handleForceLogout}
            className="flex items-center gap-2 px-4 py-2 bg-red-600/20 hover:bg-red-600/30 text-red-300 text-sm font-medium rounded-lg transition-colors border border-red-700/30"
          >
            <Lock className="w-4 h-4" />
            Force Logout
          </button>
          <button
            onClick={() => closeModal(modalKey)}
            className="flex items-center gap-2 px-4 py-2 bg-slate-600/20 hover:bg-slate-600/30 text-slate-300 text-sm font-medium rounded-lg transition-colors border border-slate-700/30"
          >
            Close
          </button>
        </div>
      </div>
    </div>
  );
}
