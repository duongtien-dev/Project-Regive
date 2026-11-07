'use client';

import { useLocale, useTranslations } from 'next-intl';
import { useTransition } from 'react';
import { Select } from 'antd';
import { setUserLocale } from '@/i18n/actions';
import { defaultLocale, isLocale, locales, type Locale } from '@/i18n/config';

export function LanguageSwitcher({ compact = false }: { compact?: boolean }) {
  const locale = useLocale();
  const currentLocale = isLocale(locale) ? locale : defaultLocale;
  const translate = useTranslations('common');
  const [pending, startTransition] = useTransition();

  const handleChange = (nextLocale: Locale): void => {
    if (nextLocale && nextLocale !== currentLocale) {
      startTransition(async () => {
        await setUserLocale(nextLocale);
      });
    }
  };

  return (
    <Select<Locale>
      value={currentLocale}
      onChange={handleChange}
      disabled={pending}
      loading={pending}
      aria-busy={pending}
      className={compact ? 'w-16 shrink-0' : 'w-36 shrink-0'}
      popupMatchSelectWidth={false}
      showSearch={false}
      aria-label={translate('langChange')}
      title={translate(currentLocale)}
      options={locales.map((locale) => ({
        value: locale,
        label: compact ? locale.toUpperCase() : translate(locale),
      }))}
    />
  );
}

