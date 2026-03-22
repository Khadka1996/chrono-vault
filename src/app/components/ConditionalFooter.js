'use client';

import { usePathname } from 'next/navigation';
import Footer from './Footer';

export default function ConditionalFooter() {
  const pathname = usePathname();

  // Routes where footer should be hidden
  const hiddenRoutes = ['/admin', '/moderator', '/auth', '/settings', '/profile'];

  const shouldHideFooter = hiddenRoutes.some(route =>
    pathname.startsWith(route)
  );

  if (shouldHideFooter) {
    return null;
  }

  return <Footer />;
}
