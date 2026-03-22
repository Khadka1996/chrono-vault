'use client';

import { createContext, useContext, useState, useCallback } from 'react';

const AdminModalContext = createContext();

export function AdminModalProvider({ children }) {
  const [modals, setModals] = useState({
    product: { isOpen: false, product: null },
    category: { isOpen: false, category: null },
    tag: { isOpen: false, tag: null },
    auction: { isOpen: false, auction: null }
  });

  const openModal = useCallback((modalType, data = null) => {
    setModals(prev => ({
      ...prev,
      [modalType]: {
        isOpen: true,
        [modalType]: data
      }
    }));
  }, []);

  const closeModal = useCallback((modalType) => {
    setModals(prev => ({
      ...prev,
      [modalType]: {
        isOpen: false,
        [modalType]: null
      }
    }));
  }, []);

  const closeAllModals = useCallback(() => {
    setModals({
      product: { isOpen: false, product: null },
      category: { isOpen: false, category: null },
      tag: { isOpen: false, tag: null },
      auction: { isOpen: false, auction: null }
    });
  }, []);

  return (
    <AdminModalContext.Provider value={{ modals, openModal, closeModal, closeAllModals }}>
      {children}
    </AdminModalContext.Provider>
  );
}

export function useAdminModal() {
  const context = useContext(AdminModalContext);
  if (!context) {
    throw new Error('useAdminModal must be used within AdminModalProvider');
  }
  return context;
}
