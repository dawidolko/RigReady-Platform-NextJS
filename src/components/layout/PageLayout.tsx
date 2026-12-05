/*
 * The frame of every inner page: the breadcrumb with its BreadcrumbList, a
 * clear header (title, purpose, data date),
 * the section sidebar beside the content on wide screens, and a "what next"
 * strip of related pages before the footer. Sections inside the content need
 * an id and tabIndex={-1} to be reachable from the sidebar.
 */

import Link from 'next/link';
import { Breadcrumbs } from '@/components/common/Breadcrumbs';
import { INTL_LOCALE, translator, type MessageKey } from '@/lib/i18n';
import { formatDateTime } from '@/lib/price';
import { pagePath, type Locale, type PageKey } from '@/lib/routes';
import type { Crumb } from '@/lib/seo';
import { SectionNav, type SectionLink } from './SectionNav';

const NEXT_KEY: Record<PageKey, { label: MessageKey; text: MessageKey }> = {
  home: { label: 'nav.deals', text: 'next.deals' },
  rig: { label: 'nav.rig', text: 'next.rig' },
  wishlist: { label: 'nav.wishlist', text: 'next.wishlist' },
  sources: { label: 'nav.sources', text: 'next.sources' },
  support: { label: 'nav.support', text: 'next.support' },
  accessibility: { label: 'nav.accessibility', text: 'next.accessibility' },
};

export function PageLayout({
  locale,
  page,
  crumb,
  title,
  eyebrow,
  lead,
  updated,
  sections,
  next,
  before,
  children,
}: {
  locale: Locale;
  page?: PageKey;
  crumb?: Crumb;
  title?: string;
  eyebrow?: string;
  lead?: string;
  updated?: string | null;
  sections: SectionLink[];
  next: PageKey[];
  before?: React.ReactNode;
  children: React.ReactNode;
}) {
  const t = translator(locale);
  const current =
    crumb ?? (page ? { name: t(NEXT_KEY[page].label), path: pagePath(page, locale) } : null);
  return (
    <div className="shell space-y-8 pt-6 sm:pt-10">
      {current ? <Breadcrumbs locale={locale} current={current} /> : null}
      {before}
      {title ? (
        <header className="page-hero">
          <div className="page-hero-copy">
            <p className="eyebrow">{eyebrow ?? t('page.eyebrow')}</p>
            <h1 id="page-title">{title}</h1>
            {lead ? <p className="page-hero-lead prose-measure">{lead}</p> : null}
            {updated ? (
              <p className="page-hero-meta">
                <span className="live-dot" aria-hidden="true" />
                {t('page.updated', { date: formatDateTime(INTL_LOCALE[locale], updated) })}
              </p>
            ) : null}
          </div>
        </header>
      ) : null}
      <div className={sections.length > 2 ? 'page-grid' : 'page-grid page-grid-single'}>
        {sections.length > 2 ? <SectionNav items={sections} /> : null}
        <div className="page-content min-w-0 space-y-10">{children}</div>
      </div>
      <section aria-labelledby="next-title" className="next-steps space-y-4">
        <h2 id="next-title" className="text-xl">
          {t('next.title')}
        </h2>
        <ul role="list">
          {next.map((page) => (
            <li key={page}>
              <Link href={pagePath(page, locale)} className="next-card">
                <span className="next-card-title">{t(NEXT_KEY[page].label)}</span>
                <span className="muted">{t(NEXT_KEY[page].text)}</span>
              </Link>
            </li>
          ))}
        </ul>
      </section>
    </div>
  );
}
