/*
 * The frame of every inner page: a clear header (title, purpose, data date),
 * the section sidebar beside the content on wide screens, and a "what next"
 * strip of related pages before the footer. Sections inside the content need
 * an id and tabIndex={-1} to be reachable from the sidebar.
 */

import Link from 'next/link';
import { INTL_LOCALE, translator, type MessageKey } from '@/lib/i18n';
import { formatDateTime } from '@/lib/price';
import { pagePath, type Locale, type PageKey } from '@/lib/routes';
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
  title,
  lead,
  updated,
  sections,
  next,
  before,
  children,
}: {
  locale: Locale;
  title?: string;
  lead?: string;
  updated?: string | null;
  sections: SectionLink[];
  next: PageKey[];
  before?: React.ReactNode;
  children: React.ReactNode;
}) {
  const t = translator(locale);
  return (
    <div className="shell space-y-8 pt-6 sm:pt-10">
      {before}
      {title ? (
        <header className="page-header space-y-3">
          <h1 id="page-title">{title}</h1>
          {lead ? <p className="muted prose-measure text-lg">{lead}</p> : null}
          {updated ? (
            <p className="faint text-sm">
              {t('page.updated', { date: formatDateTime(INTL_LOCALE[locale], updated) })}
            </p>
          ) : null}
        </header>
      ) : null}
      <div className="page-grid">
        <SectionNav items={sections} />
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
