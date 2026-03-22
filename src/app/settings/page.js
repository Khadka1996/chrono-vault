'use client';

import { Suspense } from 'react';
import { LoadingSkeleton } from '@/components/LoadingSkeleton';
import SettingsPageContent from './SettingsContent';

export default function SettingsPage() {
  return (
    <Suspense fallback={<LoadingSkeleton count={3} />}>
      <SettingsPageContent />
    </Suspense>
  );
}
