'use client';

import { createContext, useContext, useState, useCallback } from 'react';

const ModeratorContext = createContext({});

export function ModeratorProvider({ children }) {
  // Sidebar collapsed state for desktop (expanded/collapsed)
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  
  // Modal/Overlay management
  const [modals, setModals] = useState(new Map());

  /**
   * Open modal/drawer
   */
  const openModal = useCallback((key, config = {}) => {
    setModals(prev => new Map(prev).set(key, {
      isOpen: true,
      ...config,
    }));
  }, []);

  /**
   * Close modal/drawer
   */
  const closeModal = useCallback((key) => {
    setModals(prev => {
      const updated = new Map(prev);
      updated.delete(key);
      return updated;
    });
  }, []);

  /**
   * Close all modals
   */
  const closeAllModals = useCallback(() => {
    setModals(new Map());
  }, []);

  /**
   * Get modal config
   */
  const getModal = useCallback((key) => {
    return modals.get(key);
  }, [modals]);

  const value = {
    sidebarCollapsed,
    setSidebarCollapsed,
    openModal,
    closeModal,
    closeAllModals,
    getModal,
    modals,
  };

  return (
    <ModeratorContext.Provider value={value}>
      {children}
    </ModeratorContext.Provider>
  );
}

export function useModerator() {
  const context = useContext(ModeratorContext);
  if (!context) {
    throw new Error('useModerator must be used within ModeratorProvider');
  }
  return context;
}
