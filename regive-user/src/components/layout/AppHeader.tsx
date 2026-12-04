'use client';

import { useTranslations } from 'next-intl';
import { useEffect, useState } from 'react';
import { usePathname, useRouter } from 'next/navigation';
import Link from 'next/link';
import { Badge, Drawer, Dropdown } from 'antd';
import { Heart, Bell, Menu } from 'lucide-react';
import { LanguageSwitcher } from '@/components/shared/LanguageSwitcher';
import { useAuthStore } from '@/store/useAuthStore';
import { notificationService } from '@/services/notificationService';

export const AppHeader = () => {
  const translate = useTranslations('ui');
  const pathname = usePathname();
  const router = useRouter();
  const { user, logout, loadUser } = useAuthStore();
  const [unreadCount, setUnreadCount] = useState(0);
  const [mobileOpen, setMobileOpen] = useState(false);

  useEffect(() => { loadUser(); }, [loadUser]);
  useEffect(() => {
    let current = true;
    if (user) notificationService.listMine({ unread: true })
      .then(items => { if (current) setUnreadCount(items.length); })
      .catch(() => {});
    return () => { current = false; };
  }, [user, pathname]);

  const supportHref = !user ? '/register?intent=support' : user.role === 'BENEFICIARY' ? '/support/new' : '/faq#support';
  const navLinks = [
    { href: '/campaigns', label: translate('campaigns_250') },
    { href: '/marketplace', label: translate('marketplace_1394') },
    { href: '/community', label: translate('communityNav') },
    { href: '/transparency', label: translate('transparency_1395') },
    { href: '/about', label: translate('aboutRegive_1385') },
  ];
  const accountLinks = [
    { href: '/me/dashboard', label: translate('myDashboard_1402') },
    { href: '/me/posts', label: translate('myPostsNav') },
    { href: '/me/donations', label: translate('myDonations_1403') },
    { href: '/me/volunteers', label: translate('volunteerRegistration_942') },
    { href: '/me/orders', label: translate('marketplaceOrders_464') },
    { href: '/me/payments', label: translate('paymentHistory_1404') },
    ...(user?.role === 'BENEFICIARY' ? [{ href: '/me/support-requests', label: translate('supportRequests_466') }] : []),
    { href: '/profile', label: translate('accountSettings_1405') },
  ];
  const menuItems = accountLinks.map(item => ({ key: item.href, label: <Link href={item.href}>{item.label}</Link> }));
  const signOut = () => { logout(); setMobileOpen(false); router.push('/login'); };
  const renderNavigation = () => navLinks.map(item => {
    const active = pathname === item.href || pathname.startsWith(item.href + '/');
    return <Link key={item.href} href={item.href} aria-current={active ? 'page' : undefined}
      onClick={() => setMobileOpen(false)}
      className={`min-h-11 inline-flex items-center px-3 py-2 rounded-lg text-sm no-underline ${active ? 'bg-p-s50 text-p-s700 font-semibold' : 'text-n-s700 hover:bg-n-s100'}`}>
      {item.label}
    </Link>;
  });

  return <header className="sticky top-0 z-50 bg-white border-b border-border-subtle">
    <a className="skip-link" href="#main-content">{translate('uxSkipContent')}</a>
    <div className="max-w-7xl mx-auto px-4 sm:px-6 h-[72px] flex items-center justify-between gap-2">
      <Link href="/" aria-label="ReGive" className="inline-flex items-center gap-2 no-underline shrink-0">
        <span className="w-10 h-10 rounded-xl bg-p-s500 flex items-center justify-center"><Heart className="w-5 h-5 text-white fill-white" aria-hidden="true" /></span>
        <span className="text-xl font-semibold text-n-s900">ReGive</span>
      </Link>
      <nav aria-label={translate('mainNavigation_1398')} className="hidden xl:flex items-center gap-1">{renderNavigation()}</nav>
      <div className="flex items-center gap-2">
        <Link href={supportHref} className="hidden xl:inline-flex min-h-11 items-center px-3 text-sm text-p-s700 underline underline-offset-4">{translate('uxNeedSupport')}</Link>
        <LanguageSwitcher compact />
        {user ? <>
          <Link href="/notifications" className="w-11 h-11 flex items-center justify-center text-n-s700 rounded-lg border border-n-s200" aria-label={translate('notificationsUnread_1400', { value1: unreadCount })}>
            <Badge count={unreadCount} size="small"><Bell className="w-5 h-5" aria-hidden="true" /></Badge>
          </Link>
          <Dropdown trigger={['click']} menu={{ items: [...menuItems, { type: 'divider' }, { key: 'logout', label: translate('signOut_1406'), danger: true, onClick: signOut }] }}>
            <button type="button" aria-label={translate('accountFor_1401', { value1: user.fullName })} className="hidden sm:flex w-11 h-11 items-center justify-center rounded-lg border border-n-s300 text-p-s700 bg-p-s50 font-semibold cursor-pointer">{user.fullName.charAt(0).toUpperCase()}</button>
          </Dropdown>
        </> : <Link href="/login" className="hidden xl:inline-flex min-h-11 items-center justify-center rounded-lg border border-n-s300 bg-white px-4 py-2 text-sm font-semibold text-p-s700">{translate('signIn_293')}</Link>}
        <button type="button" aria-label={translate('openNavigationMenu_1407')} aria-expanded={mobileOpen} onClick={() => setMobileOpen(true)} className="xl:hidden w-11 h-11 flex items-center justify-center rounded-lg border border-n-s300 bg-white text-n-s800 cursor-pointer"><Menu className="w-5 h-5" aria-hidden="true" /></button>
      </div>
    </div>
    <Drawer title="ReGive" placement="right" size={300} open={mobileOpen} onClose={() => setMobileOpen(false)}>
      <nav aria-label={translate('mainNavigation_1398')} className="flex flex-col gap-2">{renderNavigation()}
        <Link href={supportHref} onClick={() => setMobileOpen(false)} className="clay-btn-outline mt-2">{translate('uxNeedSupport')}</Link>
        <Link href="/faq" onClick={() => setMobileOpen(false)} className="px-3 py-3">{translate('faq_1396')}</Link>
      </nav>
      <div className="mt-6 pt-5 border-t border-n-s200 flex flex-col gap-2">
        {user ? <>{accountLinks.map(item => <Link key={item.href} href={item.href} onClick={() => setMobileOpen(false)} className="px-3 py-3 rounded-lg hover:bg-n-s100">{item.label}</Link>)}<button type="button" onClick={signOut} className="clay-btn-outline">{translate('signOut_1406')}</button></> : <>
          <Link href="/login" onClick={() => setMobileOpen(false)} className="clay-btn-outline">{translate('signIn_293')}</Link>
          <Link href="/register" onClick={() => setMobileOpen(false)} className="clay-btn-primary">{translate('joinNow')}</Link>
        </>}
      </div>
    </Drawer>
  </header>;
};
