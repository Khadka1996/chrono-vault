// src/app/admin/config/navigation.config.js
/**
 * ADMIN NAVIGATION CONFIG
 * Data-driven menu structure
 * Role-based, feature-flagged, scalable
 */

export const ADMIN_MENU_ITEMS = [
  {
    id: 'dashboard',
    label: 'Dashboard',
    icon: 'LayoutDashboard',
    href: '/admin/dashboard',
    roles: ['admin'],
    requiredFeatures: [],
    badge: null,
  },
  {
    id: 'products',
    label: 'Products',
    icon: 'ShoppingCart',
    href: '/admin/products',
    roles: ['admin'],
    requiredFeatures: ['products'],
    children: [
      {
        id: 'products-list',
        label: 'All Products',
        href: '/admin/products',
        roles: ['admin'],
      },
      {
        id: 'products-create',
        label: 'Create Product',
        href: '/admin/products/create',
        roles: ['admin'],
      },
    ],
  },
  {
    id: 'users',
    label: 'Users',
    icon: 'Users',
    href: '/admin/users',
    roles: ['admin', 'moderator'],
    requiredFeatures: [],
    children: [
      {
        id: 'users-list',
        label: 'All Users',
        href: '/admin/users',
        roles: ['admin', 'moderator'],
      },
      {
        id: 'users-deactivated',
        label: 'Deactivated',
        href: '/admin/users?filter=deactivated',
        roles: ['admin', 'moderator'],
      },
    ],
  },
  {
    id: 'security',
    label: 'Security',
    icon: 'Shield',
    href: '/admin/security',
    roles: ['admin'],
    requiredFeatures: ['security'],
    children: [
      {
        id: 'security-dashboard',
        label: 'Dashboard',
        href: '/admin/security',
        roles: ['admin'],
      },
      {
        id: 'security-locked-users',
        label: 'Locked Users',
        href: '/admin/security/locked-users',
        roles: ['admin'],
      },
    ],
  },
  {
    id: 'audit-logs',
    label: 'Audit Logs',
    icon: 'FileText',
    href: '/admin/audit-logs',
    roles: ['admin', 'moderator'],
    requiredFeatures: [],
  },
  {
    id: 'settings',
    label: 'Settings',
    icon: 'Settings',
    href: '/admin/settings',
    roles: ['admin'],
    requiredFeatures: [],
  },
];

export const MODERATOR_MENU_ITEMS = ADMIN_MENU_ITEMS.filter(item => 
  item.roles.includes('moderator')
);

/**
 * Get menu items for a specific role
 */
export function getMenuForRole(role, enabledFeatures = []) {
  const items = role === 'admin' ? ADMIN_MENU_ITEMS : MODERATOR_MENU_ITEMS;
  
  return items.filter(item => {
    // Check role
    if (!item.roles.includes(role)) return false;
    
    // Check feature flags
    if (item.requiredFeatures?.length > 0) {
      return item.requiredFeatures.every(feature => enabledFeatures.includes(feature));
    }
    
    return true;
  });
}

/**
 * Find menu item by id
 */
export function findMenuItemById(menuItems, id) {
  for (const item of menuItems) {
    if (item.id === id) return item;
    if (item.children) {
      const found = findMenuItemById(item.children, id);
      if (found) return found;
    }
  }
  return null;
}
