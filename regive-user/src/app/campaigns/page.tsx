'use client';
import { useTranslations } from "next-intl";
import React, { useEffect, useState, useMemo, useCallback } from 'react';
import Link from 'next/link';
import { useUrlFilters } from '@/hooks/useUrlFilters';
import { Select, Button, Alert } from 'antd';
import {
  RefreshCw,
  Plus,
} from 'lucide-react';
import { campaignService } from '@/services/campaignService';
import { Campaign } from '@/types';
import { CampaignCard } from '@/components/shared/CampaignCard';
import { CardSkeleton } from '@/components/shared/LoadingSkeleton';
import { EmptyState } from '@/components/shared/EmptyState';
import { SearchInput } from '@/components/shared/SearchInput';
import { CampaignQuickViewDrawer } from '@/components/campaigns/CampaignQuickViewDrawer';
import { QuickDonateModal } from '@/components/campaigns/QuickDonateModal';
import { QuickVolunteerModal } from '@/components/campaigns/QuickVolunteerModal';


export default function CampaignsPage() {
  const translate = useTranslations("ui");
  const CAUSE_CATEGORIES = [
    { id: 'all', label: translate("allCampaigns_19") },
    { id: 'children', label: translate("childrenWarmClothing_20") },
    { id: 'disaster_relief', label: translate("floodDisasterRelief_21") },
    { id: 'poverty_alleviation', label: translate("mealsWithLove_22") },
    { id: 'education', label: translate("booksEducation_23") },
    { id: 'environment', label: translate("cleanWaterForRuralCommunities_24") },
    { id: 'healthcare', label: translate("healthcareSmiles_25") },
  ];

  const [campaigns, setCampaigns] = useState<Campaign[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Filters & Search
  const [filters, updateFilters] = useUrlFilters({"searchQuery":"","selectedCategory":"all","locationFilter":"all","statusFilter":"all","sortBy":"newest"});
  const { searchQuery, selectedCategory, locationFilter, statusFilter, sortBy } = filters;





  // Modals & Drawers state
  const [quickViewCampaign, setQuickViewCampaign] = useState<Campaign | null>(null);
  const [donateModalCampaign, setDonateModalCampaign] = useState<Campaign | null>(null);
  const [volunteerModalCampaign, setVolunteerModalCampaign] = useState<Campaign | null>(null);

  const fetchCampaigns = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);
      // Luôn chỉ lấy chiến dịch đang hoạt động cho trang công khai
      const data = await campaignService.listPublic({ status: 'active' });
      setCampaigns(data);
    } catch {
      setError(translate('uxRetryDescription'));
    } finally {
      setLoading(false);
    }
  }, [translate]);

  useEffect(() => {
    fetchCampaigns();
  }, [fetchCampaigns]);

  // Unique locations from data
  const locations = useMemo(() => {
    const locSet = new Set<string>();
    campaigns.forEach((c) => {
      if (c.location) locSet.add(c.location);
    });
    return Array.from(locSet);
  }, [campaigns]);

  // Filter and sort logic
  const filteredCampaigns = useMemo(() => {
    return campaigns
      .filter((c) => {
        const matchesSearch =
          c.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
          c.goal?.toLowerCase().includes(searchQuery.toLowerCase()) ||
          c.organization?.toLowerCase().includes(searchQuery.toLowerCase()) ||
          c.location?.toLowerCase().includes(searchQuery.toLowerCase());

        const matchesCategory = selectedCategory === 'all' || c.category === selectedCategory;
        const matchesLocation = locationFilter === 'all' || c.location === locationFilter;
        const matchesStatus = statusFilter === 'all' || c.status === statusFilter;

        return matchesSearch && matchesCategory && matchesLocation && matchesStatus;
      })
      .sort((a, b) => {
        if (sortBy === 'newest') {
          return new Date(b.startDate || b.createdAt).getTime() - new Date(a.startDate || a.createdAt).getTime();
        }
        if (sortBy === 'progress') {
          const pA = a.targetAmount ? a.raisedAmount / a.targetAmount : 0;
          const pB = b.targetAmount ? b.raisedAmount / b.targetAmount : 0;
          return pB - pA;
        }
        if (sortBy === 'urgent') {
          // Ưu tiên theo mức khẩn cấp thật (emergency > urgent > normal), tie-break bằng ngày kết thúc gần nhất
          const urgencyRank: Record<string, number> = { emergency: 0, urgent: 1, normal: 2 };
          const uA = urgencyRank[a.urgency ?? 'normal'] ?? 2;
          const uB = urgencyRank[b.urgency ?? 'normal'] ?? 2;
          if (uA !== uB) return uA - uB;
          return new Date(a.endDate).getTime() - new Date(b.endDate).getTime();
        }
        if (sortBy === 'targetAsc') {
          return a.targetAmount - b.targetAmount;
        }
        return 0;
      });
  }, [campaigns, searchQuery, selectedCategory, locationFilter, statusFilter, sortBy]);

  return (
    <div id="campaign-results" className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8">
      <header className="flex flex-wrap items-start justify-between gap-4">
        <div><h1 className="text-3xl sm:text-4xl font-semibold text-n-s900">{translate('charityCampaigns_28')}</h1><p className="mt-3 text-n-s600 max-w-2xl">{translate('discoverAndSupportFundraisingItemDonationAndVolunteerInitiatives_29')}</p></div>
        <Link href="/campaigns/create" className="clay-btn-outline"><Plus className="w-4 h-4" aria-hidden="true" />{translate('proposeACampaign_30')}</Link>
      </header>

      {/* Cause Category Pills Bar */}
      <div className="flex items-center gap-2 overflow-x-auto pb-2 scrollbar-none">
        {CAUSE_CATEGORIES.map((cat) => (
          <button
            aria-pressed={selectedCategory === cat.id}
            key={cat.id}
            type="button"
            onClick={() => updateFilters({ selectedCategory: cat.id })}
            className={`inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-sm sm:text-sm font-bold whitespace-nowrap transition-colors border ${selectedCategory === cat.id
                ? 'bg-p-s700 border-p-s700 text-white shadow-sm'
                : 'bg-white border-gray-200 text-gray-700 hover:border-gray-300 hover:bg-gray-50'
              }`}
          >
            <span>{cat.label}</span>
          </button>
        ))}
      </div>

      {/* Search & Multifaceted Filter Bar */}
      <div className="bg-white p-4 sm:p-5 rounded-2xl border border-gray-200 shadow-sm flex flex-col lg:flex-row gap-3 items-stretch lg:items-center justify-between">
        <div className="flex-1">
          <SearchInput
            placeholder={translate("searchByCampaignGoalOrganizationOrLocation_36")}
            value={searchQuery}
            onChange={value => updateFilters({ searchQuery: value })}
          />
        </div>

        <div className="flex flex-wrap sm:flex-nowrap gap-2.5 items-center">
          <Select
            aria-label={translate('allLocations_37')}
            value={locationFilter}
            onChange={value => updateFilters({ locationFilter: value })}
            size="large"
            className="min-w-[140px]"
            options={[
              { label: translate("allLocations_37"), value: 'all' },
              ...locations.map((loc) => ({ label: loc, value: loc })),
            ]}
          />

          <Select
            aria-label={translate('allStatuses_38')}
            value={statusFilter}
            onChange={value => updateFilters({ statusFilter: value })}
            size="large"
            className="min-w-[130px]"
            options={[
              { label: translate("allStatuses_38"), value: 'all' },
              { label: translate("active_39"), value: 'active' },

            ]}
          />

          <Select
            aria-label={translate('newest_41')}
            value={sortBy}
            onChange={value => updateFilters({ sortBy: value })}
            size="large"
            className="min-w-[160px]"
            options={[
              { label: translate("newest_41"), value: 'newest' },
              { label: translate("highestProgress_42"), value: 'progress' },
              { label: translate("urgentSupportNeeded_43"), value: 'urgent' },
              { label: translate("fundraisingGoal_44"), value: 'targetAsc' },
            ]}
          />

          <Button
            icon={<RefreshCw className="w-4 h-4" />}
            onClick={fetchCampaigns}
            size="large"
            className="rounded-xl"
            title={translate("refreshData_45")}
            aria-label={translate("refreshData_45")}
          />
        </div>
      </div>

      {/* Error alert */}
      {error && (
        <Alert
          message={translate("unableToLoadData_46")}
          description={error}
          type="error"
          showIcon
          action={
            <Button size="small" type="primary" onClick={fetchCampaigns}>

              {translate("tryAgain_47")}
            </Button>
          }
        />
      )}

      {/* Campaigns Grid */}
      {loading ? (
        <CardSkeleton count={6} />
      ) : error ? null : filteredCampaigns.length === 0 ? (
        <EmptyState
          title={translate("noMatchingCampaigns_48")}
          description={translate("tryChangingYourSearchOrClearingTheCategoryFilters_49")}
          actionText={translate("resetFilters_50")}
          onAction={() => {
            updateFilters({ searchQuery: '' });
            updateFilters({ selectedCategory: 'all' });
            updateFilters({ locationFilter: 'all' });
            updateFilters({ statusFilter: 'all' });
            updateFilters({ sortBy: 'newest' });
          }}
        />
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredCampaigns.map((c) => (
            <CampaignCard
              key={c._id}
              campaign={c}
              onQuickView={(camp) => setQuickViewCampaign(camp)}
              onQuickDonate={(camp) => setDonateModalCampaign(camp)}
            />
          ))}
        </div>
      )}

      {/* Drawer: Quick View Campaign */}
      <CampaignQuickViewDrawer
        campaign={quickViewCampaign}
        open={Boolean(quickViewCampaign)}
        onClose={() => setQuickViewCampaign(null)}
        onOpenDonateMoney={(camp) => setDonateModalCampaign(camp)}
        onOpenVolunteer={(camp) => setVolunteerModalCampaign(camp)}
      />

      {/* Modal: Quick Donate Money */}
      <QuickDonateModal
        campaign={donateModalCampaign}
        open={Boolean(donateModalCampaign)}
        onClose={() => setDonateModalCampaign(null)}
      />

      {/* Modal: Quick Volunteer Registration */}
      <QuickVolunteerModal
        campaign={volunteerModalCampaign}
        open={Boolean(volunteerModalCampaign)}
        onClose={() => setVolunteerModalCampaign(null)}
        onSuccess={() => fetchCampaigns()}
      />
    </div>
  );
}
