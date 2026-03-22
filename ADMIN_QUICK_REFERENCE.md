# Admin Panel - Quick Reference Card

## 🎯 Most Used Patterns

### Opening a Modal
```javascript
const { openModal } = useAdmin();

openModal('confirmation', {
  title: 'Delete?',
  message: 'Are you sure?',
  type: 'danger',
  onConfirm: () => handleDelete(),
});
```

### Showing Notification
```javascript
const { addNotification } = useAdmin();

addNotification({
  type: 'success', // 'success' | 'error' | 'info' | 'warning'
  message: 'Done!',
  duration: 5000,
});
```

### Protecting a Route
```javascript
import { useAdminRoute } from '@/admin/hooks/useAdminRoute';

export default function Page() {
  useAdminRoute('admin'); // Redirect if not admin
  // ...
}
```

### Using Global State
```javascript
const {
  sidebarOpen,
  setSidebarOpen,
  openModal,
  closeModal,
  addNotification,
  removeNotification,
  isFeatureEnabled,
} = useAdmin();
```

---

## 📋 Modal Types

### Confirmation Dialog
```javascript
openModal('confirmation', {
  title: 'Confirm Action',
  message: 'Are you sure?',
  type: 'warning', // 'warning' | 'danger' | 'info'
  confirmText: 'Confirm',
  cancelText: 'Cancel',
  onConfirm: async () => {},
});
```

### User Detail Modal
```javascript
openModal('userDetail', {
  user: { _id, username, email, role, active },
  onAction: (action) => {
    // 'view-history' | custom actions
  },
});
```

### Product Edit Modal
```javascript
openModal('productEdit', {
  product: { _id, name, price, category, stock }, // optional for create
  onSave: async (formData) => {
    // formData: { name, description, price, category, stock, condition }
  },
});
```

---

## 🗂️ Adding New Features

### 1. Add Menu Item
Edit: `admin/config/navigation.config.js`
```javascript
{
  id: 'my-feature',
  label: 'My Feature',
  href: '/admin/my-feature',
  icon: 'Settings',
  requiredRole: 'admin',
}
```

### 2. Create Page
Create: `admin/my-feature/page.js`
```javascript
'use client';
import AdminLayout from '@/admin/components/AdminLayout';
import { useAdmin } = from '@/admin/context/AdminContext';

export default function MyFeaturePage() {
  const { openModal } = useAdmin();
  return <AdminLayout>{/* content */}</AdminLayout>;
}
```

### 3. Create Modal (if needed)
Create: `admin/components/overlays/MyModal.js`
```javascript
export default function MyModal({ modalKey, config }) {
  const { closeModal } = useAdmin();
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center">
      {/* Modal content */}
    </div>
  );
}
```

Register in: `admin/components/overlays/OverlayManager.js`
```javascript
const OVERLAY_COMPONENTS = {
  'myModal': MyModal,
  // ...
};
```

---

## 🎨 Component Template

### Minimal Admin Page
```javascript
'use client';

import AdminLayout from '@/admin/components/AdminLayout';
import { useAdmin } from '@/admin/context/AdminContext';
import { useAuth } from '@/context/AuthContext';
import { useState, useEffect } from 'react';

export default function Page() {
  const { user } = useAuth();
  const { openModal, addNotification } = useAdmin();
  const [data, setData] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      // Fetch from API
      setData([]);
    } catch (error) {
      addNotification({
        type: 'error',
        message: 'Failed to load data',
      });
    } finally {
      setLoading(false);
    }
  };

  return (
    <AdminLayout>
      <div className="p-6 space-y-6">
        <h1 className="text-3xl font-bold text-red-50">Page Title</h1>
        {loading ? (
          <p className="text-red-300">Loading...</p>
        ) : (
          <div>{/* Content */}</div>
        )}
      </div>
    </AdminLayout>
  );
}
```

---

## 🎨 Tailwind Classes Used

### Colors (Dark Theme)
- Background: `bg-black/40`, `bg-black/80`
- Borders: `border-red-700/30`, `border-red-700/50`
- Text: `text-red-50`, `text-red-200`, `text-red-300`, `text-red-400`
- Hover: `hover:bg-red-600/20`, `hover:border-red-600/50`

### Spacing
- Padding: `p-6`, `p-4`, `p-3`, `p-2`
- Gap: `gap-4`, `gap-3`, `gap-2`
- Margin: `mb-4`, `mt-1`, `mx-auto`

### Sizing
- Width: `w-full`, `w-5`, `w-4`
- Height: `h-5`, `h-4`
- Max width: `max-w-2xl`, `max-w-7xl`

---

## 📦 Notification Duration
- Success: 5000ms (default)
- Error: 7000ms (user reads more carefully)
- Info: 4000ms
- Custom: pass `duration` in config

---

## 🔐 Role Hierarchy
```javascript
const ROLE_HIERARCHY = {
  'user': 0,
  'moderator': 1,
  'admin': 2,
};
```

Higher number = more permissions

---

## ✨ Best Practices

✅ DO:
- Use useAdmin() for all global state
- Open modals via openModal(), not state
- Show notifications via addNotification()
- Protect pages with useAdminRoute()
- Keep AdminLayout as wrapper
- Define menu items in config, not JSX

❌ DON'T:
- Create modals as page-level state
- Put API calls in components/Sidebar/TopBar
- Hardcode menu items in JSX
- Use inline styles (use Tailwind)
- Pass modals as props (use context)
- Put business logic in AdminLayout

---

## 🚀 Performance Tips

1. **Lazy load pages**
   ```javascript
   const AdminDashboard = dynamic(() => import('./dashboard'), {
     loading: () => <Skeleton />,
   });
   ```

2. **Memoize components**
   ```javascript
   const AdminSidebar = memo(function Sidebar() {
     // ...
   });
   ```

3. **Paginate large lists**
   ```javascript
   const [page, setPage] = useState(1);
   const handleNextPage = () => setPage(p => p + 1);
   ```

4. **Cache API responses**
   ```javascript
   const cache = useRef(new Map());
   ```

---

## 🧪 Testing Checklist

- [ ] Modal opens on action
- [ ] Modal closes on confirm/cancel
- [ ] Notification displays and auto-dismisses
- [ ] Sidebar toggles on mobile
- [ ] Route guards redirect unauthorized users
- [ ] Menu items show for correct roles
- [ ] Search filters work
- [ ] Pagination works
- [ ] Actions trigger API calls
- [ ] Loading states display

---

## 📞 Common Issues

**Modal not showing?**
→ Check if AdminLayout wraps the page

**Sidebar items missing?**
→ Check if navigation.config.js is updated

**Role check failing?**
→ Check if useAdminRoute() is called in component

**Notifications not visible?**
→ Check if NotificationContainer is in OverlayManager

---

*This quick reference covers 80% of use cases. See ADMIN_PANEL_GUIDE.md for full documentation.*
