// src/app/admin/components/overlays/AdminDetailModal.js
/**
 * ADMIN DETAIL MODAL
 * Display comprehensive admin information with quick actions
 * - Personal information
 * - Contact details
 * - Account status
 * - Login information
 * - Quick actions (Audit Trail, Login History, Force Logout, Lock, Demote)
 */

'use client';

import { useState, useMemo } from 'react';
import {
  X,
  Shield,
  Mail,
  Calendar,
  Clock,
  Globe,
  Phone,
  MapPin,
  CheckCircle,
  AlertCircle,
  ChevronDown,
  ChevronUp,
  History,
  Activity,
  Lock,
  Unlock,
  LogOut,
  ArrowDown,
  MoreVertical,
} from 'lucide-react';

export default function AdminDetailModal({ isOpen, onClose, data, onAction }) {
  if (!isOpen || !data?.admin) return null;

  const admin = data.admin;
  const [expandedSections, setExpandedSections] = useState({
    personal: true,
    contact: true,
    account: true,
  });

  const toggleSection = (section) => {
    setExpandedSections(prev => ({
      ...prev,
      [section]: !prev[section]
    }));
  };

  const handleAction = (action) => {
    if (onAction) {
      onAction(action, { admin });
    }
    onClose();
  };

  return (
    <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-center justify-center p-4">
      <div className="bg-gradient-to-br from-slate-800 via-slate-700 to-slate-800 border border-purple-700/40 rounded-xl shadow-2xl max-w-md w-full max-h-[90vh] overflow-y-auto">
        {/* Header */}
        <div className="sticky top-0 bg-gradient-to-r from-purple-600 to-blue-600 px-6 py-4 flex items-center justify-between border-b border-purple-700/50">
          <div className="flex items-center gap-3">
            <Shield className="w-6 h-6 text-purple-100" />
            <h2 className="text-lg font-bold text-white">Admin Details</h2>
          </div>
          <button
            onClick={onClose}
            className="p-1 hover:bg-white/20 rounded transition-colors"
          >
            <X className="w-5 h-5 text-white" />
          </button>
        </div>

        <div className="p-6 space-y-4">
          {/* Quick Stats */}
          <div className="bg-gradient-to-r from-purple-600/20 to-blue-600/20 border border-purple-700/40 rounded-lg p-4 space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-sm text-purple-300">Status</span>
              <span className={`inline-flex items-center gap-1 px-3 py-1 rounded-full text-xs font-semibold ${
                admin.active
                  ? 'bg-green-600/30 text-green-200'
                  : 'bg-red-600/30 text-red-200'
              }`}>
                {admin.active ? (
                  <>
                    <CheckCircle className="w-3 h-3" />
                    Active
                  </>
                ) : (
                  <>
                    <AlertCircle className="w-3 h-3" />
                    Inactive
                  </>
                )}
              </span>
            </div>

            <div className="flex items-center justify-between pt-2 border-t border-purple-700/20">
              <span className="text-sm text-purple-300">Role</span>
              <span className="text-sm font-semibold text-purple-50 capitalize bg-purple-600/30 px-3 py-1 rounded">
                {admin.role}
              </span>
            </div>

            <div className="flex items-center justify-between pt-2 border-t border-purple-700/20">
              <span className="text-sm text-purple-300">Admin ID</span>
              <code className="text-xs font-mono text-purple-200 bg-black/30 px-2 py-1 rounded">
                {admin._id?.slice(0, 8)}...
              </code>
            </div>
          </div>

          {/* Personal Information */}
          <div className="border border-purple-700/30 rounded-lg overflow-hidden">
            <button
              onClick={() => toggleSection('personal')}
              className="w-full flex items-center justify-between px-4 py-3 bg-purple-600/20 hover:bg-purple-600/30 transition-colors"
            >
              <span className="font-semibold text-purple-50">Personal Information</span>
              {expandedSections.personal ? (
                <ChevronUp className="w-4 h-4 text-purple-300" />
              ) : (
                <ChevronDown className="w-4 h-4 text-purple-300" />
              )}
            </button>

            {expandedSections.personal && (
              <div className="px-4 py-3 space-y-3 border-t border-purple-700/30 bg-black/20">
                <div>
                  <p className="text-xs text-purple-400 font-semibold uppercase">Username</p>
                  <p className="text-sm text-purple-50 font-medium">{admin.username}</p>
                </div>

                {admin.fullName && (
                  <div>
                    <p className="text-xs text-purple-400 font-semibold uppercase">Full Name</p>
                    <p className="text-sm text-purple-50 font-medium">{admin.fullName}</p>
                  </div>
                )}

                {admin.dateOfBirth && (
                  <div>
                    <p className="text-xs text-purple-400 font-semibold uppercase">Date of Birth</p>
                    <p className="text-sm text-purple-50">
                      {new Date(admin.dateOfBirth).toLocaleDateString()}
                    </p>
                  </div>
                )}
              </div>
            )}
          </div>

          {/* Contact Information */}
          <div className="border border-purple-700/30 rounded-lg overflow-hidden">
            <button
              onClick={() => toggleSection('contact')}
              className="w-full flex items-center justify-between px-4 py-3 bg-purple-600/20 hover:bg-purple-600/30 transition-colors"
            >
              <span className="font-semibold text-purple-50">Contact Information</span>
              {expandedSections.contact ? (
                <ChevronUp className="w-4 h-4 text-purple-300" />
              ) : (
                <ChevronDown className="w-4 h-4 text-purple-300" />
              )}
            </button>

            {expandedSections.contact && (
              <div className="px-4 py-3 space-y-3 border-t border-purple-700/30 bg-black/20">
                <div className="flex items-start gap-3">
                  <Mail className="w-4 h-4 text-purple-400 flex-shrink-0 mt-1" />
                  <div className="min-w-0">
                    <p className="text-xs text-purple-400 font-semibold uppercase">Email</p>
                    <p className="text-sm text-purple-50 break-all">{admin.email}</p>
                    {admin.emailVerified && (
                      <p className="text-xs text-green-400 flex items-center gap-1 mt-1">
                        <CheckCircle className="w-3 h-3" />
                        Verified
                      </p>
                    )}
                  </div>
                </div>

                {admin.phoneNumber && (
                  <div className="flex items-start gap-3 pt-2 border-t border-purple-700/20">
                    <Phone className="w-4 h-4 text-purple-400 flex-shrink-0 mt-1" />
                    <div className="min-w-0">
                      <p className="text-xs text-purple-400 font-semibold uppercase">Phone</p>
                      <p className="text-sm text-purple-50">{admin.phoneNumber}</p>
                      {admin.phoneVerified && (
                        <p className="text-xs text-green-400 flex items-center gap-1 mt-1">
                          <CheckCircle className="w-3 h-3" />
                          Verified
                        </p>
                      )}
                    </div>
                  </div>
                )}

                {admin.address && (
                  <div className="flex items-start gap-3 pt-2 border-t border-purple-700/20">
                    <MapPin className="w-4 h-4 text-purple-400 flex-shrink-0 mt-1" />
                    <div className="min-w-0">
                      <p className="text-xs text-purple-400 font-semibold uppercase">Address</p>
                      <p className="text-sm text-purple-50">{admin.address}</p>
                      {admin.addressVerified && (
                        <p className="text-xs text-green-400 flex items-center gap-1 mt-1">
                          <CheckCircle className="w-3 h-3" />
                          Verified
                        </p>
                      )}
                    </div>
                  </div>
                )}
              </div>
            )}
          </div>

          {/* Account Information */}
          <div className="border border-purple-700/30 rounded-lg overflow-hidden">
            <button
              onClick={() => toggleSection('account')}
              className="w-full flex items-center justify-between px-4 py-3 bg-purple-600/20 hover:bg-purple-600/30 transition-colors"
            >
              <span className="font-semibold text-purple-50">Account Information</span>
              {expandedSections.account ? (
                <ChevronUp className="w-4 h-4 text-purple-300" />
              ) : (
                <ChevronDown className="w-4 h-4 text-purple-300" />
              )}
            </button>

            {expandedSections.account && (
              <div className="px-4 py-3 space-y-3 border-t border-purple-700/30 bg-black/20">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <Calendar className="w-4 h-4 text-purple-400" />
                    <span className="text-xs text-purple-400 font-semibold uppercase">Joined</span>
                  </div>
                  <span className="text-sm text-purple-50">
                    {admin.createdAt ? new Date(admin.createdAt).toLocaleDateString() : '-'}
                  </span>
                </div>

                <div className="flex items-center justify-between pt-2 border-t border-purple-700/20">
                  <div className="flex items-center gap-2">
                    <Clock className="w-4 h-4 text-purple-400" />
                    <span className="text-xs text-purple-400 font-semibold uppercase">Last Login</span>
                  </div>
                  <span className="text-sm text-purple-50">
                    {admin.lastLogin ? new Date(admin.lastLogin).toLocaleDateString() : 'Never'}
                  </span>
                </div>

                {admin.lastLogin && (
                  <div className="flex items-center justify-between pt-2 border-t border-purple-700/20">
                    <span className="text-xs text-purple-400 font-semibold uppercase">Time</span>
                    <span className="text-sm text-purple-50">
                      {new Date(admin.lastLogin).toLocaleTimeString()}
                    </span>
                  </div>
                )}
              </div>
            )}
          </div>

          {/* Action Buttons */}
          <div className="bg-purple-600/10 border border-purple-700/30 rounded-lg p-4 space-y-2">
            <p className="text-xs text-purple-400 font-semibold uppercase mb-3">Actions</p>
            
            <button
              onClick={() => handleAction('view-audit')}
              className="w-full flex items-center justify-center gap-2 px-4 py-2 bg-blue-600/20 hover:bg-blue-600/30 border border-blue-700/30 text-blue-300 text-sm font-medium rounded transition-colors"
            >
              <History className="w-4 h-4" />
              Audit Trail
            </button>

            <button
              onClick={() => handleAction('view-history')}
              className="w-full flex items-center justify-center gap-2 px-4 py-2 bg-cyan-600/20 hover:bg-cyan-600/30 border border-cyan-700/30 text-cyan-300 text-sm font-medium rounded transition-colors"
            >
              <Activity className="w-4 h-4" />
              Login History
            </button>

            <div className="grid grid-cols-2 gap-2 pt-2 border-t border-purple-700/20">
              <button
                onClick={() => handleAction('lock')}
                className={`flex items-center justify-center gap-2 px-3 py-2 text-xs font-medium rounded transition-colors border ${
                  admin.active
                    ? 'bg-yellow-600/20 hover:bg-yellow-600/30 border-yellow-700/30 text-yellow-300'
                    : 'bg-green-600/20 hover:bg-green-600/30 border-green-700/30 text-green-300'
                }`}
              >
                {admin.active ? (
                  <>
                    <Lock className="w-3 h-3" />
                    Lock
                  </>
                ) : (
                  <>
                    <Unlock className="w-3 h-3" />
                    Unlock
                  </>
                )}
              </button>

              <button
                onClick={() => handleAction('force-logout')}
                className="flex items-center justify-center gap-2 px-3 py-2 bg-red-600/20 hover:bg-red-600/30 border border-red-700/30 text-red-300 text-xs font-medium rounded transition-colors"
              >
                <LogOut className="w-3 h-3" />
                Logout
              </button>
            </div>

            <button
              onClick={() => handleAction('demote')}
              className="w-full flex items-center justify-center gap-2 px-4 py-2 bg-orange-600/20 hover:bg-orange-600/30 border border-orange-700/30 text-orange-300 text-sm font-medium rounded transition-colors"
            >
              <ArrowDown className="w-4 h-4" />
              Demote to Moderator
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
