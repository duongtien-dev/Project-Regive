'use client';

import { useTranslations } from "next-intl";
import React, { useEffect, useState, useMemo } from 'react';
import { Table, Select, Button, Alert } from 'antd';
import {
  ShieldCheck,
  ArrowDownLeft,
  ArrowUpRight,
  RefreshCw,
  Coins,
  HelpCircle,
} from 'lucide-react';
import { reportService } from '@/services/reportService';
import { TransparencyLedgerData, TransparencyTransaction } from '@/types';
import { useLocalizedFormat } from "@/i18n/useLocalizedFormat";
import { SearchInput } from '@/components/shared/SearchInput';

export default function TransparencyPage() {
  const { formatVND, formatDateTime } = useLocalizedFormat();
  const translate = useTranslations("ui");

  const [data, setData] = useState<TransparencyLedgerData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [search, setSearch] = useState('');
  const [directionFilter, setDirectionFilter] = useState<'ALL' | 'INFLOW' | 'OUTFLOW'>('ALL');
  const [categoryFilter, setCategoryFilter] = useState<string>('ALL');

  const fetchLedger = async () => {
    try {
      setLoading(true);
      setError(null);
      const res = await reportService.getTransparencyLedger();
      setData(res);
    } catch {
      setError(translate('uxRetryDescription'));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    let ignore = false;
    reportService
      .getTransparencyLedger()
      .then((res) => {
        if (!ignore) {
          setData(res);
          setLoading(false);
        }
      })
      .catch(() => {
        if (!ignore) {
          setError(translate('uxRetryDescription'));
          setLoading(false);
        }
      });
    return () => {
      ignore = true;
    };
  }, [translate]);

  const filteredTransactions = useMemo(() => {
    if (!data?.transactions) return [];
    return data.transactions.filter((item) => {
      const matchSearch =
        item.title.toLowerCase().includes(search.toLowerCase()) ||
        item.code.toLowerCase().includes(search.toLowerCase()) ||
        item.partner.toLowerCase().includes(search.toLowerCase()) ||
        item.campaignTitle.toLowerCase().includes(search.toLowerCase());

      const matchDirection =
        directionFilter === 'ALL' || item.direction === directionFilter;

      const matchCategory =
        categoryFilter === 'ALL' || item.category === categoryFilter;

      return matchSearch && matchDirection && matchCategory;
    });
  }, [data, search, directionFilter, categoryFilter]);

  const columns = [
    {
      title: translate("time_1212"),
      dataIndex: 'timestamp',
      key: 'timestamp',
      width: 140,
      render: (val: string) => (
        <span className="text-sm text-gray-500 font-mono">
          {formatDateTime(val)}
        </span>
      ),
    },
    {
      title: translate("referenceFundFlow_1213"),
      key: 'code',
      width: 160,
      render: (_: unknown, record: TransparencyTransaction) => (
        <div className="space-y-1">
          <span className="font-mono text-sm font-bold text-gray-800">
            {record.code}
          </span>
          <div>
            {record.direction === 'INFLOW' ? (
              <span className="inline-flex items-center gap-1 text-sm font-semibold px-2 py-0.5 rounded-full bg-p-s100 text-p-s800">
                <ArrowDownLeft className="w-3 h-3 text-p-s600" />

                {translate("inflow_1214")}
              </span>
            ) : (
              <span className="inline-flex items-center gap-1 text-sm font-semibold px-2 py-0.5 rounded-full bg-rose-100 text-rose-800">
                <ArrowUpRight className="w-3 h-3 text-rose-600" />

                {translate("supportDisbursement_1215")}
              </span>
            )}
          </div>
        </div>
      ),
    },
    {
      title: translate("details_1216"),
      key: 'title',
      render: (_: unknown, record: TransparencyTransaction) => (
        <div className="space-y-1">
          <p className="font-bold text-gray-900 text-sm sm:text-sm">
            {record.title}
          </p>
          <div className="flex flex-wrap items-center gap-2 text-sm text-gray-500">
            <span>{translate("partner_1217")} <strong className="text-gray-700">{record.partner}</strong></span>
            <span>•</span>
            <span className="text-p-s700 font-medium">{record.campaignTitle}</span>
          </div>
        </div>
      ),
    },
    {
      title: translate("amountValue_1218"),
      dataIndex: 'amount',
      key: 'amount',
      align: 'right' as const,
      width: 160,
      render: (val: number | null, record: TransparencyTransaction) => (
        <div className="text-right">
          <span
            className={`font-semibold text-sm sm:text-base font-mono ${
              record.direction === 'INFLOW' ? 'text-p-s700' : 'text-rose-600'
            }`}
          >
            {val == null
              ? translate("updating_377")
              : `${record.direction === 'INFLOW' ? '+' : '-'} ${formatVND(val)}`}
          </span>
          <span className="block text-sm text-gray-500 mt-0.5">
            {record.proofType}
          </span>
        </div>
      ),
    },
  ];

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8">
      {/* Header Banner */}
      <div className="bg-bg-soft rounded-2xl p-8 sm:p-10 relative overflow-hidden border-2 border-p-s200/30 shadow-sm">
        <div className="relative z-10 max-w-3xl space-y-3">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-p-s100 text-p-s700 text-sm font-bold border border-p-s200">
            <ShieldCheck className="w-4 h-4 text-p-s600" />
            <span>{translate("realTimeTransparencyLedger_1219")}</span>
          </div>
          <h1 className="text-3xl sm:text-4xl font-semibold tracking-tight leading-tight text-n-s900">

            {translate("completeTransparencyForCharityResources_1220")}
          </h1>
          <p className="text-n-s500 text-sm leading-relaxed">

            {translate("regivePublishesAllDonationsReusableMarketplaceSalesAndField_1221")}
          </p>
        </div>
      </div>

      {/* Metrics Row */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-5">
        <div className="bg-white rounded-2xl p-6 border border-gray-200 shadow-sm">
          <div className="flex items-center justify-between text-gray-500 text-sm font-bold uppercase mb-2">
            <span>{translate("totalResourcesReceivedInflow_1222")}</span>
            <div className="w-8 h-8 rounded-xl bg-p-s50 text-p-s600 flex items-center justify-center">
              <ArrowDownLeft className="w-4 h-4" />
            </div>
          </div>
          <div className="text-2xl sm:text-3xl font-semibold text-p-s700 font-mono">
            {!loading && !error && data ? formatVND(data.summary.totalInflow) : '—'}
          </div>
          <p className="text-sm text-gray-500 mt-2">

            {translate("directDonationsReusableItemSales_1223")}
          </p>
        </div>

        <div className="bg-white rounded-2xl p-6 border border-gray-200 shadow-sm">
          <div className="flex items-center justify-between text-gray-500 text-sm font-bold uppercase mb-2">
            <span>{translate("supportDisbursementsOutflow_1224")}</span>
            <div className="w-8 h-8 rounded-xl bg-rose-50 text-rose-600 flex items-center justify-center">
              <ArrowUpRight className="w-4 h-4" />
            </div>
          </div>
          <div className="text-2xl sm:text-3xl font-semibold text-rose-600 font-mono">
            {!loading && !error && data ? formatVND(data.summary.totalOutflow) : '—'}
          </div>
          <p className="text-sm text-gray-500 mt-2">

            {translate("fundsDeliveredDirectlyToBeneficiariesCampaigns_1225")}
          </p>
        </div>

        <div className="bg-white rounded-2xl p-6 border border-gray-200 shadow-sm">
          <div className="flex items-center justify-between text-gray-500 text-sm font-bold uppercase mb-2">
            <span>{translate("availableFundBalance_1226")}</span>
            <div className="w-8 h-8 rounded-xl bg-sec-s50 text-p-s700 flex items-center justify-center">
              <Coins className="w-4 h-4" />
            </div>
          </div>
          <div className="text-2xl sm:text-3xl font-semibold text-sec-s700 font-mono">
            {!loading && !error && data ? formatVND(data.summary.netBalance) : '—'}
          </div>
          <p className="text-sm text-gray-500 mt-2">

            {translate("readyForDisbursementAtCampaignMilestones_1227")}
          </p>
        </div>
      </div>

      {/* Filter and Search Bar */}
      <div className="bg-white p-4 sm:p-5 rounded-2xl border border-gray-200 shadow-sm flex flex-col md:flex-row gap-4 items-stretch md:items-center justify-between">
        <div className="flex-1">
          <SearchInput
            placeholder={translate("searchByTransactionIdPartnerOrCampaign_1228")}
            value={search}
            onChange={setSearch}
          />
        </div>

        <div className="flex flex-wrap sm:flex-nowrap gap-3 items-center">
          <Select
            value={directionFilter}
            onChange={setDirectionFilter}
            size="large"
            className="min-w-[140px]"
            options={[
              { label: translate("allFundFlows_1229"), value: 'ALL' },
              { label: translate("inflow_1230"), value: 'INFLOW' },
              { label: translate("disbursement_1231"), value: 'OUTFLOW' },
            ]}
          />

          <Select
            value={categoryFilter}
            onChange={setCategoryFilter}
            size="large"
            className="min-w-[160px]"
            options={[
              { label: translate("allCategories_1232"), value: 'ALL' },
              { label: translate("moneyDonations_1233"), value: 'DONATION_MONEY' },
              { label: translate("reusableItemSales_1234"), value: 'MARKETPLACE_REVENUE' },
              { label: translate("beneficiaryRelief_1235"), value: 'BENEFICIARY_DISBURSEMENT' },
            ]}
          />

          <Button
            icon={<RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />}
            onClick={fetchLedger}
            size="large"
            className="!rounded-xl"
          >

            {translate("refresh_327")}
          </Button>
        </div>
      </div>

      {error && <Alert message={translate("error_59")} description={error} type="error" showIcon />}

      {/* Ledger Table */}
      {!error && <div className="bg-white rounded-2xl border border-gray-200 shadow-sm overflow-hidden p-2 sm:p-4">
        <div className="p-3 border-b border-gray-200 flex items-center justify-between">
          <span className="text-sm font-bold text-gray-700">

            {translate("showing_328")} {filteredTransactions.length}  {translate("latestTransactions_1236")}
          </span>
          <span className="text-sm text-gray-500">

            {translate("lastAudited_1237")} {formatDateTime(data?.summary.lastAuditedAt)}
          </span>
        </div>

        <Table
          scroll={{ x: 740 }}
          columns={columns}
          dataSource={filteredTransactions}
          rowKey="id"
          loading={loading}
          pagination={{ pageSize: 15, showSizeChanger: false }}
          className="overflow-x-auto"
        />
      </div>}

      {/* Assurance Note */}
      <div className="p-6 rounded-2xl bg-slate-50 border border-slate-200/80 flex items-start gap-4">
        <HelpCircle className="w-5 h-5 text-p-s700 shrink-0 mt-0.5" />
        <div className="text-sm text-gray-600 space-y-1">
          <p className="font-bold text-gray-900 text-sm">{translate("howRegiveEnsuresTransparency_1238")}</p>
          <p>

            {translate("everySuccessfulSandboxOrGatewayPaymentAutomaticallyCreatesA_1239")}
          </p>
        </div>
      </div>
    </div>
  );
}
