// src/app/admin/components/overlays/OverlayManager.js
/**
 * OVERLAY MANAGER
 * Centralized management of all modals, drawers, confirmations
 * - Not scattered in pages
 * - Global control
 * - Clean separation
 */

'use client';

import { useAdmin } from '../../context/AdminContext';
import UserDetailModal from './UserDetailModal';
import ModeratorDetailModal from './ModeratorDetailModal';
import AdminDetailModal from './AdminDetailModal';
import EditUserModal from './EditUserModal';
import EditModeratorModal from './EditModeratorModal';
import ProductEditModal from './ProductEditModal';
import ConfirmationDialog from './ConfirmationDialog';
import TagModal from '../TagModal';
import CategoryModal from '../CategoryModal';
import LoginHistoryModal from './LoginHistoryModal';
import AuditTrailModal from './AuditTrailModal';
import AuditTrailModeratorModal from './AuditTrailModeratorModal';
import TrustedDevicesModal from './TrustedDevicesModal';

const OVERLAY_COMPONENTS = {
  'userDetail': UserDetailModal,
  'user-detail': UserDetailModal,
  'moderatorDetail': ModeratorDetailModal,
  'moderator-detail': ModeratorDetailModal,
  'adminDetail': AdminDetailModal,
  'admin-detail': AdminDetailModal,
  'editUser': EditUserModal,
  'edit-user': EditUserModal,
  'editModerator': EditModeratorModal,
  'edit-moderator': EditModeratorModal,
  'product-edit': ProductEditModal,
  'confirmation': ConfirmationDialog,
  'tagForm': TagModal,
  'categoryForm': CategoryModal,
  'loginHistory': LoginHistoryModal,
  'auditTrail': AuditTrailModal,
  'auditTrailModerator': AuditTrailModeratorModal,
  'audit-trail-moderator': AuditTrailModeratorModal,
  'trustedDevices': TrustedDevicesModal,
};

export default function OverlayManager() {
  const { modals } = useAdmin();

  return (
    <>
      {/* Render all active modals */}
      {Array.from(modals.entries()).map(([key, config]) => {
        const Component = OVERLAY_COMPONENTS[key];
        
        if (!Component) {
          console.warn(`No component found for overlay: ${key}`);
          return null;
        }

        return (
          <Component
            key={key}
            modalKey={key}
            {...config}
          />
        );
      })}
    </>
  );
}
