'use client';

import { useTranslations } from 'next-intl';
import Link from 'next/link';
import Image from 'next/image';
import { Package } from 'lucide-react';
import { Product } from '@/types';
import { useLocalizedFormat } from '@/i18n/useLocalizedFormat';
import { StatusBadge } from './StatusBadge';

interface ProductCardProps { product: Product; onBuyNow?: (product: Product) => void; }
export const ProductCard = ({ product, onBuyNow }: ProductCardProps) => {
  const translate = useTranslations('ui');
  const { formatVND } = useLocalizedFormat();
  const inStock = product.stockQuantity > 0;
  const campaign = typeof product.campaign === 'object' ? product.campaign : null;
  return <article className="clay-card flex flex-col h-full">
    <div className="relative aspect-[16/9] bg-n-s100">
      {product.images?.[0] ? <Image src={product.images[0]} alt={product.name} fill unoptimized sizes="(max-width: 768px) 100vw, 33vw" className="object-cover" /> : <div className="h-full flex items-center justify-center gap-2 text-n-s600"><Package className="w-6 h-6" aria-hidden="true" /><span className="text-sm">{translate('uxProductImagePending')}</span></div>}
    </div>
    <div className="p-5 flex flex-col gap-4 flex-1">
      <div><StatusBadge type="product" status={product.condition} /><Link href={`/marketplace/${product._id}`}><h3 className="mt-3 text-xl font-semibold text-n-s900 hover:underline">{product.name}</h3></Link>{product.description && <p className="mt-2 text-n-s600 line-clamp-2">{product.description}</p>}</div>
      {campaign?.title && <p className="text-sm text-n-s600">{translate('fund_1452')} {campaign.title}</p>}
      <div className="mt-auto border-t border-n-s200 pt-4">
        <p className="text-sm text-n-s600">{translate('fundraisingPrice_1453')}</p><p className="text-xl font-semibold text-p-s700 tabular-nums">{formatVND(product.price)}</p>
        <div className="mt-4 flex flex-wrap gap-2">
          <Link href={`/marketplace/${product._id}`} className="clay-btn-outline flex-1">{translate('details_515')}</Link>
          {inStock ? onBuyNow ? <button type="button" onClick={() => onBuyNow(product)} className="clay-btn-primary flex-1">{translate('uxBuyNow')}</button> : <Link href={`/marketplace/${product._id}`} className="clay-btn-primary flex-1">{translate('uxBuyNow')}</Link> : <span className="min-h-11 flex items-center text-n-s600">{translate('soldOut_1450')}</span>}
        </div>
      </div>
    </div>
  </article>;
};
