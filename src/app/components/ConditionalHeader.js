'use client';

import { usePathname } from 'next/navigation';
import Header from './Header';

export default function ConditionalHeader() {
  const pathname = usePathname();

  // Routes where header should be hidden
  const hiddenRoutes = ['/admin', '/mode', '/auth','/settings', '/profile'];

  const shouldHideHeader = hiddenRoutes.some(route =>
    pathname.startsWith(route)
  );

  if (shouldHideHeader) {
    return null;
  }

  return <Header />;
}
