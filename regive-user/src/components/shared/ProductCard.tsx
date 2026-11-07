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
  return <article className="clay-card min-w-0 flex flex-col h-full">
    <div className="relative aspect-[16/9] bg-n-s100">
      {product.images?.[0] ? <Image src={product.images[0]} alt={product.name} fill unoptimized sizes="(max-width: 768px) 100vw, 33vw" className="object-cover" /> : <div className="h-full flex items-center justify-center gap-2 text-n-s600"><Package className="w-6 h-6" aria-hidden="true" /><span className="text-sm">{translate('uxProductImagePending')}</span></div>}
    </div>
    <div className="min-w-0 p-4 flex flex-col gap-3 flex-1">
      <div><StatusBadge type="product" status={product.condition} /><Link href={`/marketplace/${product._id}`} title={product.name}><h3 className="mt-2 min-h-12 text-base leading-6 font-semibold text-n-s900 line-clamp-2 break-words hover:underline">{product.name}</h3></Link>{product.description && <p className="mt-2 text-sm leading-6 text-n-s600 line-clamp-2 break-words">{product.description}</p>}</div>
      {campaign?.title && <p className="text-sm leading-5 text-n-s600 truncate" title={campaign.title}>{translate('fund_1452')} {campaign.title}</p>}
      <div className="mt-auto border-t border-n-s200 pt-3">
        <p className="text-sm text-n-s600">{translate('fundraisingPrice_1453')}</p><p className="text-lg leading-7 font-semibold text-p-s700 tabular-nums">{formatVND(product.price)}</p>
        <div className="mt-3 grid grid-cols-2 gap-2 items-center">
          <Link href={`/marketplace/${product._id}`} className="clay-btn-outline clay-btn-compact min-w-0">{translate('details_515')}</Link>
          {inStock ? onBuyNow ? <button type="button" onClick={() => onBuyNow(product)} className="clay-btn-primary clay-btn-compact min-w-0">{translate('uxBuyNow')}</button> : <Link href={`/marketplace/${product._id}`} className="clay-btn-primary clay-btn-compact min-w-0">{translate('uxBuyNow')}</Link> : <span className="min-h-11 flex items-center justify-center text-sm text-n-s600 whitespace-nowrap">{translate('soldOut_1450')}</span>}
        </div>
      </div>
    </div>
  </article>;
};
