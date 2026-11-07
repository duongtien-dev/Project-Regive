import { useTranslations } from 'next-intl';
import Link from 'next/link';

export const AppFooter = () => {
  const translate = useTranslations('ui');
  const links = [
    ['/campaigns', 'campaigns_250'], ['/marketplace', 'marketplace_1394'],
    ['/transparency', 'transparency_1395'], ['/about', 'aboutRegive_1385'],
    ['/faq', 'faq_1396'], ['/policy', 'policiesTerms_1387'],
  ] as const;
  return <footer className="bg-white border-t border-border-subtle mt-auto">
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-10">
      <div className="grid md:grid-cols-2 gap-8">
        <div><Link href="/" className="text-xl font-semibold text-p-s700">ReGive</Link>
          <p className="mt-3 text-n-s600 max-w-md">{translate('uxPlatformDescription')}</p>
        </div>
        <nav aria-label={translate('explore_1381')} className="grid grid-cols-2 gap-x-6 gap-y-2">
          {links.map(([href, key]) => <Link key={href} href={href} className="min-h-11 flex items-center text-sm text-n-s700 hover:underline">{translate(key)}</Link>)}
        </nav>
      </div>
      <p className="mt-8 pt-5 border-t border-n-s200 text-sm text-n-s600">© {new Date().getFullYear()} ReGive · {translate('capstone2ProjectRegiveCommunityPlatform_1393')}</p>
    </div>
  </footer>;
};
