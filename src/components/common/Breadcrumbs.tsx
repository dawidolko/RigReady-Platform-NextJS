/*
 * The breadcrumb above an inner page (the deals home, then the page) and its
 * BreadcrumbList JSON-LD, both made from the same trail so they always match.
 */

import Link from 'next/link';
import { JsonLd } from '@/components/common/JsonLd';
import { translator } from '@/lib/i18n';
import { pagePath, type Locale } from '@/lib/routes';
import { breadcrumbData, type Crumb } from '@/lib/seo';

export function Breadcrumbs({ locale, current }: { locale: Locale; current: Crumb }) {
  const t = translator(locale);
  const home: Crumb = { name: t('nav.deals'), path: pagePath('home', locale) };
  return (
    <>
      <JsonLd data={breadcrumbData([home, current])} />
      <nav aria-label={t('breadcrumb.label')} className="text-sm">
        <ol className="flex flex-wrap gap-2" role="list">
          <li>
            <Link href={home.path}>{home.name}</Link>
            <span aria-hidden="true" className="faint ml-2">
              /
            </span>
          </li>
          <li aria-current="page" className="muted">
            {current.name}
          </li>
        </ol>
      </nav>
    </>
  );
}
