'use client';

import { useCallback, useEffect, useState } from 'react';
import { useTranslations } from 'next-intl';
import Link from 'next/link';
import { Alert, Button } from 'antd';
import { useAuthStore } from '@/store/useAuthStore';
import { DashboardLayout } from '@/components/layout/DashboardLayout';
import { donationService } from '@/services/donationService';
import { volunteerService } from '@/services/volunteerService';
import { orderService } from '@/services/orderService';
import { supportService } from '@/services/supportService';
import { Donation, VolunteerRegistration, Order, SupportRequest } from '@/types';
import { useLocalizedFormat } from '@/i18n/useLocalizedFormat';
import { StatusBadge } from '@/components/shared/StatusBadge';
import { CardSkeleton } from '@/components/shared/LoadingSkeleton';

export default function UserDashboardPage() {
  const translate = useTranslations('ui');
  const { formatVND, formatDate } = useLocalizedFormat();
  const { user } = useAuthStore();
  const [donations, setDonations] = useState<Donation[]>([]);
  const [volunteers, setVolunteers] = useState<VolunteerRegistration[]>([]);
  const [orders, setOrders] = useState<Order[]>([]);
  const [supports, setSupports] = useState<SupportRequest[]>([]);
  const [loading, setLoading] = useState(true);
  const [failures, setFailures] = useState<string[]>([]);
  const role = user?.role;
  const load = useCallback(async () => {
    if (!role) return;
    setLoading(true);
    const results = await Promise.allSettled([
      donationService.getMyDonations(), volunteerService.getMyRegistrations(),
      orderService.getMyOrders(), role === 'BENEFICIARY' ? supportService.getMyRequests() : Promise.resolve([]),
    ]);
    const [donationResult, volunteerResult, orderResult, supportResult] = results;
    setDonations(donationResult.status === 'fulfilled' ? donationResult.value : []);
    setVolunteers(volunteerResult.status === 'fulfilled' ? volunteerResult.value : []);
    setOrders(orderResult.status === 'fulfilled' ? orderResult.value : []);
    setSupports(supportResult.status === 'fulfilled' ? supportResult.value : []);
    setFailures(results.flatMap((result, index) => result.status === 'rejected' ? [['donations', 'volunteers', 'orders', 'supports'][index]] : []));
    setLoading(false);
  }, [role]);
  useEffect(() => { void load(); }, [load]);
  const totalMoney = donations.filter(donation => donation.type === 'money' && donation.status === 'completed').reduce((sum, donation) => sum + (donation.amount || 0), 0);
  const failed = (resource: string) => failures.includes(resource);
  const metric = (resource: string, value: string | number) => failed(resource) ? '—' : value;

  return <DashboardLayout title={translate('hello_458', { value1: user?.fullName || translate('regiveMember_1146') })} subtitle={translate('uxDashboardDescription')}>
    {loading ? <CardSkeleton count={3} /> : <div className="space-y-8">
      {failures.length > 0 && <Alert type="warning" showIcon title={translate('uxPartialData')} description={translate('uxRetryDescription')} action={<Button onClick={load}>{translate('tryAgain_47')}</Button>} />}
      <section className="grid sm:grid-cols-3 gap-4">
        {[
          ['totalMoneyDonated_460', metric('donations', formatVND(totalMoney))],
          ['uxPendingContributions', metric('donations', donations.filter(donation => donation.status === 'pending').length)],
          ['uxPendingOrders', metric('orders', orders.filter(order => order.status === 'pending').length)],
        ].map(([label, value]) => <div key={label} className="clay-card p-5"><p className="text-sm text-n-s600">{translate(String(label))}</p><p className="mt-2 text-2xl font-semibold text-p-s700 tabular-nums">{value}</p></div>)}
      </section>
      <section className="clay-card p-5 sm:p-6">
        <h2 className="text-xl">{translate('uxNextActions')}</h2>
        <div className="mt-4 flex flex-wrap gap-3">
          <Link href="/me/payments" className="clay-btn-outline">{translate('paymentHistory_1404')}</Link>
          <Link href="/me/orders" className="clay-btn-outline">{translate('marketplaceOrders_464')}</Link>
          <Link href="/campaigns" className="clay-btn-primary">{translate('supportACampaign_491')}</Link>
          {role === 'BENEFICIARY' && <Link href="/support/new" className="clay-btn-outline">{translate('createASupportRequest_493')}</Link>}
        </div>
      </section>
      <div className="grid lg:grid-cols-2 gap-6">
        <section className="clay-card p-5 sm:p-6">
          <h2 className="text-xl">{translate('recentDonations_494')}</h2>
          {failed('donations') ? <p className="py-6 text-n-s600">{translate('uxDataUnavailable')}</p> : donations.length === 0 ? <p className="py-6 text-n-s600">{translate('noDonationsYet_496')}</p> : <ul className="mt-4 divide-y divide-n-s200">
            {donations.slice(0, 5).map(donation => <li key={donation._id} className="py-4">
              <Link href={`/me/donations/${donation._id}`} className="font-semibold hover:underline">{typeof donation.campaign === 'object' ? donation.campaign.title || translate('charityCampaigns_200') : translate('charityCampaigns_200')}</Link>
              <p className="mt-1 text-sm text-n-s600">{donation.type === 'money' ? formatVND(donation.amount) : donation.productInfo?.name || translate('item_408')} · {formatDate(donation.createdAt)}</p>
              <div className="mt-2"><StatusBadge type="donation" status={donation.status} /></div>
            </li>)}
          </ul>}
          <Link href="/me/donations" className="inline-flex min-h-11 items-center underline underline-offset-4">{translate('myDonations_1403')}</Link>
        </section>
        <section className="clay-card p-5 sm:p-6">
          <h2 className="text-xl">{translate('volunteerActivities_498')}</h2>
          {failed('volunteers') ? <p className="py-6 text-n-s600">{translate('uxDataUnavailable')}</p> : volunteers.length === 0 ? <p className="py-6 text-n-s600">{translate('youHavenTRegisteredToVolunteerForACampaign_499')}</p> : <ul className="mt-4 divide-y divide-n-s200">
            {volunteers.slice(0, 5).map(registration => <li key={registration._id} className="py-4">
              <Link href={`/me/volunteers/${registration._id}`} className="font-semibold hover:underline">{typeof registration.campaign === 'object' ? registration.campaign.title || translate('charityCampaigns_200') : translate('charityCampaigns_200')}</Link>
              <p className="mt-1 text-sm text-n-s600">{registration.schedule?.date ? formatDate(registration.schedule.date) : translate('uxSchedulePending')}{registration.schedule?.timeSlot ? ` · ${registration.schedule.timeSlot}` : ''}</p>
              {registration.schedule?.location && <p className="text-sm text-n-s600">{registration.schedule.location}</p>}
              <div className="mt-2"><StatusBadge type="volunteer" status={registration.status} /></div>
            </li>)}
          </ul>}
          <Link href="/me/volunteers" className="inline-flex min-h-11 items-center underline underline-offset-4">{translate('volunteerRegistration_942')}</Link>
        </section>
      </div>
      {role === 'BENEFICIARY' && <section className="clay-card p-5 sm:p-6"><h2 className="text-xl">{translate('supportRequests_466')}</h2>
        {failed('supports') ? <p className="mt-4 text-n-s600">{translate('uxDataUnavailable')}</p> : <ul className="mt-4 divide-y divide-n-s200">{supports.slice(0, 4).map(request => <li key={request._id} className="py-3 flex flex-wrap items-center justify-between gap-3"><Link href={`/me/support-requests/${request._id}`} className="hover:underline">{request.title}</Link><StatusBadge type="support" status={request.status} /></li>)}</ul>}
        <Link href="/me/support-requests" className="min-h-11 inline-flex items-center underline underline-offset-4">{translate('uxViewAll')}</Link>
      </section>}
    </div>}
  </DashboardLayout>;
}
