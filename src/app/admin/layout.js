//src/app/admin/layout.js
'use client';

import { AdminProvider } from './context/AdminContext';
import { AdminModalProvider } from './context/AdminModalContext';
import AdminLayout from './components/AdminLayout';

export default function AdminRootLayout({ children }) {
  return (
    <AdminProvider>
      <AdminModalProvider>
        <AdminLayout>
          {children}
        </AdminLayout>
      </AdminModalProvider>
    </AdminProvider>
  );
}