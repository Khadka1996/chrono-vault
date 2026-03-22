'use client';

import { ModeratorProvider } from './context/ModeratorContext';
import ModeratorLayout from './components/ModeratorLayout';

export default function ModeratorRootLayout({ children }) {
  return (
    <ModeratorProvider>
      <ModeratorLayout>
        {children}
      </ModeratorLayout>
    </ModeratorProvider>
  );
}
