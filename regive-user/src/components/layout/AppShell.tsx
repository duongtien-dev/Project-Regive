'use client';

import React from 'react';
import { usePathname } from 'next/navigation';
import { AppHeader } from './AppHeader';
import { AppFooter } from './AppFooter';

const DASHBOARD_PREFIXES = ['/me', '/profile', '/notifications'];

export const AppShell: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const pathname = usePathname();
  const isDashboard =
    DASHBOARD_PREFIXES.some((p) => pathname === p || pathname.startsWith(`${p}/`));

  if (isDashboard) {
    return <>{children}</>;
  }

  return (
    <>
      <AppHeader />
      <main id="main-content" tabIndex={-1} className="flex-1">{children}</main>
      {!['/login', '/register', '/forgot-password', '/reset-password', '/verify-email'].includes(pathname) && <AppFooter />}
    </>
  );
};
