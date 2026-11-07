'use client';

import { useCallback, useEffect, useState } from 'react';
import { useTranslations } from 'next-intl';
import Link from 'next/link';
import { Alert, Button } from 'antd';
import { ArrowRight, Heart, Package, Users } from 'lucide-react';
import { useAuthStore } from '@/store/useAuthStore';
import { campaignService } from '@/services/campaignService';
import { marketplaceService } from '@/services/marketplaceService';
import { reportService } from '@/services/reportService';
import { Campaign, Product, PublicImpact } from '@/types';
import { CampaignCard } from '@/components/shared/CampaignCard';
import { ProductCard } from '@/components/shared/ProductCard';
import { CardSkeleton } from '@/components/shared/LoadingSkeleton';
import { EmptyState } from '@/components/shared/EmptyState';
import { useLocalizedFormat } from '@/i18n/useLocalizedFormat';

export default function HomePage() {
  const translate = useTranslations('ui');
  const user = useAuthStore(state => state.user);
  const supportHref = !user ? '/register?intent=support' : user.role === 'BENEFICIARY' ? '/support/new' : '/faq#support';
  const { formatVND } = useLocalizedFormat();
  const [campaigns, setCampaigns] = useState<Campaign[]>([]);
  const [products, setProducts] = useState<Product[]>([]);
  const [impact, setImpact] = useState<PublicImpact | null>(null);
  const [loading, setLoading] = useState(true);
  const [failures, setFailures] = useState<string[]>([]);
  const load = useCallback(async () => {
    setLoading(true);
    const results = await Promise.allSettled([
      campaignService.listPublic({ status: 'active' }),
      marketplaceService.listMarketplace(),
      reportService.getPublicImpact(),
    ]);
    const [campaignResult, productResult, impactResult] = results;
    if (campaignResult.status === 'fulfilled') setCampaigns(campaignResult.value);
    if (productResult.status === 'fulfilled') setProducts(productResult.value);
    setImpact(impactResult.status === 'fulfilled' ? impactResult.value : null);
    setFailures(results.flatMap((result, index) => result.status === 'rejected' ? [['campaigns', 'products', 'impact'][index]] : []));
    setLoading(false);
  }, []);
  useEffect(() => { void load(); }, [load]);

  const ways = [
    { icon: Heart, title: 'uxGiveMoney', description: 'uxGiveMoneyDescription' },
    { icon: Package, title: 'uxGiveItems', description: 'uxGiveItemsDescription' },
    { icon: Users, title: 'uxGiveTime', description: 'uxGiveTimeDescription' },
  ] as const;
  const failed = (resource: string) => failures.includes(resource);
  const errorView = <Alert type="warning" showIcon title={translate('uxDataUnavailable')} description={translate('uxRetryDescription')} action={<Button onClick={load} loading={loading}>{translate('tryAgain_47')}</Button>} />;

  return <div>
    <section className="border-b border-border-subtle">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-10 sm:py-16 grid lg:grid-cols-[1.4fr_1fr] gap-8 lg:gap-16 items-center">
        <div>
          <p className="text-p-s700 text-sm font-semibold mb-3">{translate('uxCommunityGiving')}</p>
          <h1 className="text-[32px] sm:text-5xl font-semibold text-n-s900 leading-tight max-w-3xl">{translate('uxHomeTitle')}</h1>
          <p className="mt-5 text-base sm:text-lg text-n-s600 max-w-2xl">{translate('uxHomeDescription')}</p>
          <div className="mt-7 flex flex-wrap gap-3">
            <Link href="/campaigns" className="clay-btn-primary">{translate('uxExploreCampaigns')}<ArrowRight className="w-4 h-4" aria-hidden="true" /></Link>
            <Link href="/campaigns#campaign-results" className="clay-btn-outline">{translate('uxGiveItems')}</Link>
          </div>
          <Link href={supportHref} className="mt-5 inline-flex py-2 text-p-s700 underline underline-offset-4">{translate('uxNeedSupport')}</Link>
        </div>
        <aside className="bg-white border border-border-subtle rounded-2xl p-6 sm:p-8">
          <h2 className="text-xl text-n-s900">{translate('uxBeforeGiving')}</h2>
          <ol className="mt-5 space-y-4 list-decimal pl-5 text-n-s600">
            <li>{translate('uxStepChoose')}</li><li>{translate('uxStepContribute')}</li><li>{translate('uxStepTrack')}</li>
          </ol>
          <Link href="/transparency" className="inline-flex items-center gap-2 mt-5 py-2 text-p-s700 underline underline-offset-4">{translate('transparencyLedger_1384')}<ArrowRight className="w-4 h-4" aria-hidden="true" /></Link>
        </aside>
      </div>
    </section>
    <section className="max-w-7xl mx-auto px-4 sm:px-6 py-10 sm:py-12" aria-labelledby="home-campaigns">
      <div className="flex flex-wrap justify-between items-center gap-3 mb-6">
        <div><h2 id="home-campaigns" className="text-2xl sm:text-3xl text-n-s900">{translate('uxCampaignsNeedSupport')}</h2><p className="mt-2 text-n-s600">{translate('uxCampaignsDescription')}</p></div>
        <Link href="/campaigns" className="inline-flex items-center gap-2 min-h-11 text-p-s700 underline underline-offset-4">{translate('uxViewAll')}<ArrowRight className="w-4 h-4" aria-hidden="true" /></Link>
      </div>
      {loading ? <CardSkeleton count={3} /> : failed('campaigns') ? errorView : campaigns.length ? <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">{campaigns.slice(0, 3).map(campaign => <CampaignCard key={campaign._id} campaign={campaign} />)}</div> : <EmptyState title={translate('uxNoActiveCampaigns')} description={translate('uxCheckBack')} />}
    </section>
    <section className="bg-white border-y border-border-subtle">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-10 sm:py-12">
        <h2 className="text-2xl sm:text-3xl text-n-s900">{translate('uxWaysToHelp')}</h2>
        <div className="grid md:grid-cols-3 gap-8 mt-7">{ways.map(way => <div key={way.title}>
          <way.icon className="w-6 h-6 text-p-s700 mb-4" aria-hidden="true" />
          <h3 className="text-xl">{translate(way.title)}</h3><p className="mt-2 text-n-s600">{translate(way.description)}</p>
          <Link href="/campaigns" className="inline-flex items-center gap-2 min-h-11 mt-3 text-p-s700 underline underline-offset-4">{translate('uxExploreCampaigns')}<ArrowRight className="w-4 h-4" aria-hidden="true" /></Link>
        </div>)}</div>
      </div>
    </section>
    <section className="max-w-7xl mx-auto px-4 sm:px-6 py-10 sm:py-12">
      <div className="flex flex-wrap justify-between items-center gap-3 mb-6">
        <div><h2 className="text-2xl sm:text-3xl">{translate('givingMarketplace_1383')}</h2><p className="mt-2 text-n-s600">{translate('uxMarketplaceDescription')}</p></div>
        <Link href="/marketplace" className="min-h-11 inline-flex items-center text-p-s700 underline underline-offset-4">{translate('uxViewAll')}</Link>
      </div>
      {loading ? <CardSkeleton count={3} /> : failed('products') ? errorView : products.length ? <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">{products.slice(0, 3).map(product => <ProductCard key={product._id} product={product} />)}</div> : <EmptyState title={translate('uxNoProducts')} description={translate('uxCheckBack')} />}
    </section>
    <section className="bg-white border-t border-border-subtle">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-10 sm:py-12">
        <h2 className="text-2xl sm:text-3xl">{translate('uxRecordedContributions')}</h2>
        <p className="mt-2 text-n-s600">{translate('uxRecordedDescription')}</p>
        {loading ? <p className="mt-5" role="status">{translate('uxLoading')}</p> : failed('impact') ? <div className="mt-5">{errorView}</div> : impact && <dl className="grid sm:grid-cols-3 gap-6 mt-7">
          {[['totalMoneyDonated_460', formatVND(impact.totalRaised)], ['campaigns_250', impact.totalCampaigns], ['volunteerRegistration_942', impact.totalVolunteers]].map(([label, value]) => <div key={label} className="border-l-2 border-p-s200 pl-5"><dt className="text-n-s600">{translate(String(label))}</dt><dd className="mt-2 text-2xl font-semibold text-p-s700 tabular-nums">{value}</dd></div>)}
        </dl>}
      </div>
    </section>
  </div>;
}
