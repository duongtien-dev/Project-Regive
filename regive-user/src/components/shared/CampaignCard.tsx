'use client';

import { useTranslations } from 'next-intl';
import Link from 'next/link';
import Image from 'next/image';
import { MapPin, Calendar, Heart, Eye } from 'lucide-react';
import { Campaign } from '@/types';
import { calculateProgress } from '@/lib/format';
import { useLocalizedFormat } from '@/i18n/useLocalizedFormat';
import { StatusBadge } from './StatusBadge';

interface CampaignCardProps {
  campaign: Campaign;
  onQuickView?: (campaign: Campaign) => void;
  onQuickDonate?: (campaign: Campaign) => void;
}

export const CampaignCard = ({ campaign, onQuickView, onQuickDonate }: CampaignCardProps) => {
  const translate = useTranslations('ui');
  const { formatVND, formatDate } = useLocalizedFormat();
  const progress = calculateProgress(campaign.raisedAmount, campaign.targetAmount);
  return <article className="clay-card flex flex-col h-full">
    <div className="relative aspect-[16/9] bg-n-s100">
      {campaign.bannerImage ? <Image src={campaign.bannerImage} alt={campaign.title} fill unoptimized sizes="(max-width: 768px) 100vw, 33vw" className="object-cover" /> : <div className="h-full flex items-center justify-center text-n-s600 gap-2"><Heart className="w-6 h-6" aria-hidden="true" /><span className="text-sm">{translate('uxCampaignImagePending')}</span></div>}
    </div>
    <div className="p-5 flex flex-col gap-4 flex-1">
      <div className="flex flex-wrap items-center justify-between gap-2"><StatusBadge type="campaign" status={campaign.status} /><span className="text-sm text-n-s600">{campaign.organization || 'ReGive'}</span></div>
      <div><Link href={`/campaigns/${campaign._id}`}><h3 className="text-xl font-semibold text-n-s900 hover:underline">{campaign.title}</h3></Link><p className="mt-2 text-base text-n-s600 line-clamp-2">{campaign.shortDescription || campaign.goal || campaign.description}</p></div>
      <div className="text-sm text-n-s600 space-y-2">
        {campaign.location && <p className="flex items-start gap-2"><MapPin className="w-4 h-4 shrink-0 mt-1" aria-hidden="true" />{campaign.location}</p>}
        <p className="flex items-center gap-2"><Calendar className="w-4 h-4 shrink-0" aria-hidden="true" />{formatDate(campaign.endDate)}</p>
      </div>
      <div className="mt-auto">
        <p className="text-sm text-n-s600">{translate('raised_204')}</p>
        <p className="text-xl font-semibold text-p-s700 tabular-nums">{formatVND(campaign.raisedAmount)}</p>
        <div className="clay-progress-track mt-3" role="progressbar" aria-label={translate('raised_204')} aria-valuemin={0} aria-valuemax={100} aria-valuenow={Math.min(100, Math.max(0, progress))}><div className="clay-progress-fill" style={{ width: `${Math.min(100, Math.max(0, progress))}%` }} /></div>
        <p className="mt-2 text-sm text-n-s600">{translate('goal_216')} {formatVND(campaign.targetAmount)} · {progress}%</p>
      </div>
      <div className="flex flex-wrap gap-2">
        {campaign.status === 'active' && (onQuickDonate ? <button type="button" onClick={() => onQuickDonate(campaign)} className="clay-btn-primary flex-1">{translate('donateMoney_169')}</button> : <Link href={`/campaigns/${campaign._id}/donate-money`} className="clay-btn-primary flex-1">{translate('donateMoney_169')}</Link>)}
        <Link href={`/campaigns/${campaign._id}`} className="clay-btn-outline">{translate('details_515')}</Link>
      </div>
      {onQuickView && <button type="button" onClick={() => onQuickView(campaign)} className="min-h-11 flex items-center justify-center gap-2 text-p-s700 cursor-pointer rounded-lg hover:bg-p-s50"><Eye className="w-4 h-4" aria-hidden="true" />{translate('quickView')}</button>}
    </div>
  </article>;
};
