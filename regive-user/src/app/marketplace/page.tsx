'use client';
import { useTranslations } from "next-intl";
import React, { useEffect, useState, useMemo, useCallback } from 'react';
import { useUrlFilters } from '@/hooks/useUrlFilters';
import { Select, Button, Alert } from 'antd';
import { RefreshCw, Package, Backpack, Shirt, BookOpen, Laptop, Blocks, Home, Layers } from 'lucide-react';
import { marketplaceService } from '@/services/marketplaceService';
import { Product } from '@/types';
import { ProductCard } from '@/components/shared/ProductCard';
import { CardSkeleton } from '@/components/shared/LoadingSkeleton';
import { EmptyState } from '@/components/shared/EmptyState';
import { SearchInput } from '@/components/shared/SearchInput';


export default function MarketplacePage() {
  const translate = useTranslations("ui");
  const CATEGORY_MAP: Record<string, { label: string; icon: React.ReactNode }> = {
    all: { label: translate("all_297"), icon: <Layers className="w-4 h-4" /> },
    bags: { label: translate("bags_298"), icon: <Backpack className="w-4 h-4" /> },
    clothing: { label: translate("clothing_299"), icon: <Shirt className="w-4 h-4" /> },
    books: { label: translate("books_300"), icon: <BookOpen className="w-4 h-4" /> },
    electronics: { label: translate("electronics_301"), icon: <Laptop className="w-4 h-4" /> },
    toys: { label: translate("toys_302"), icon: <Blocks className="w-4 h-4" /> },
    home: { label: translate("householdGoods_303"), icon: <Home className="w-4 h-4" /> },
    other: { label: translate("other_76"), icon: <Package className="w-4 h-4" /> },
  };

  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [filters, updateFilters] = useUrlFilters({"searchQuery":"","categoryFilter":"all","conditionFilter":"all","sortBy":"newest"});
  const { searchQuery, categoryFilter, conditionFilter, sortBy } = filters;




  const fetchProducts = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);
      const params: any = {};
      if (categoryFilter !== 'all') params.category = categoryFilter;
      if (conditionFilter !== 'all') params.condition = conditionFilter;
      const data = await marketplaceService.listMarketplace(params);
      setProducts(data);
    } catch {
      setError(translate('uxRetryDescription'));
    } finally {
      setLoading(false);
    }
  }, [categoryFilter, conditionFilter, translate]);

  useEffect(() => {
    fetchProducts();
  }, [categoryFilter, conditionFilter, fetchProducts]);

  const filteredProducts = useMemo(() => {
    return products
      .filter((p) => {
        const matchesSearch =
          p.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
          p.description?.toLowerCase().includes(searchQuery.toLowerCase());
        return matchesSearch;
      })
      .sort((a, b) => {
        if (sortBy === 'priceAsc') return a.price - b.price;
        if (sortBy === 'priceDesc') return b.price - a.price;
        return new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime();
      });
  }, [products, searchQuery, sortBy]);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8">
      <header><h1 className="text-3xl sm:text-4xl font-semibold text-n-s900">{translate('regiveFundraisingItems_306')}</h1><p className="mt-3 text-n-s600 max-w-3xl">{translate('uxMarketplaceDescription')}</p></header>

      {/* ── Category Pills ── */}
      <div className="flex items-center gap-2 overflow-x-auto pb-2 scrollbar-none">
        {Object.entries(CATEGORY_MAP).map(([key, { label, icon }]) => {
          const isActive = categoryFilter === key;
          return (
            <button
              key={key}
              aria-pressed={isActive}
              onClick={() => updateFilters({ categoryFilter: key })}
              className={`inline-flex items-center gap-1.5 px-4 py-2.5 rounded-full text-sm font-bold whitespace-nowrap border-2 transition-colors cursor-pointer ${
                isActive
                  ? 'bg-p-s600 border-p-s600 text-white shadow-sm shadow-p-s600/20'
                  : 'bg-white border-gray-200 text-n-s600 hover:border-p-s300 hover:text-p-s600 hover:bg-p-s50'
              }`}
            >
              {icon}<span>{label}</span>
            </button>
          );
        })}
      </div>

      {/* ── Search + Sort Bar ── */}
      <div className="bg-white p-4 sm:p-5 rounded-2xl border border-gray-200 shadow-sm flex flex-col md:flex-row gap-4 items-stretch md:items-center justify-between">
        <div className="flex-1">
          <SearchInput placeholder={translate("searchItemsByNameOrDescription_319")} value={searchQuery} onChange={value => updateFilters({ searchQuery: value })} />
        </div>
        <div className="flex flex-wrap sm:flex-nowrap gap-3 items-center">
          <Select aria-label={translate('anyCondition_320')} value={conditionFilter} onChange={value => updateFilters({ conditionFilter: value })} size="large" className="min-w-[160px]"
            options={[
              { label: translate("anyCondition_320"), value: 'all' },
              { label: translate("brandNew_321"), value: 'new' },
              { label: translate("likeNew_322"), value: 'like_new' },
              { label: translate("goodCondition_323"), value: 'good' },
              { label: translate("fairCondition_324"), value: 'fair' },
            ]}
          />
          <Select aria-label={translate('newest_41')} value={sortBy} onChange={value => updateFilters({ sortBy: value })} size="large" className="min-w-[160px]"
            options={[
              { label: translate("newest_41"), value: 'newest' },
              { label: translate("priceLowHigh_325"), value: 'priceAsc' },
              { label: translate("priceHighLow_326"), value: 'priceDesc' },
            ]}
          />
          <Button icon={<RefreshCw className="w-4 h-4" />} onClick={fetchProducts} size="large" className="rounded-xl" title={translate("refresh_327")} aria-label={translate("refresh_327")} />
        </div>
      </div>

      {/* ── Result count ── */}
      {!loading && filteredProducts.length > 0 && (
        <div className="flex items-center justify-between">
          <p className="text-sm text-n-s500">

            {translate("showing_328")} <strong className="text-n-s800">{filteredProducts.length}</strong>  {translate("items_329")}
            {categoryFilter !== 'all' && <span> {translate('outOf')} <strong className="text-p-s600">{CATEGORY_MAP[categoryFilter]?.label || categoryFilter}</strong></span>}
          </p>
        </div>
      )}

      {/* Error alert */}
      {error && <Alert message={translate("error_59")} description={error} type="error" showIcon />}

      {/* Product Grid */}
      {loading ? (
        <CardSkeleton count={8} />
      ) : error ? null : filteredProducts.length === 0 ? (
        <EmptyState
          title={translate("noMatchingProducts_330")}
          description={translate("noProductsCurrentlyMatchYourFilters_331")}
          actionText={translate("resetFilters_50")}
          onAction={() => {
            updateFilters({ searchQuery: '' });
            updateFilters({ categoryFilter: 'all' });
            updateFilters({ conditionFilter: 'all' });
            updateFilters({ sortBy: 'newest' });
          }}
        />
      ) : (
        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {filteredProducts.map((p) => (
            <ProductCard key={p._id} product={p} />
          ))}
        </div>
      )}
    </div>
  );
}
