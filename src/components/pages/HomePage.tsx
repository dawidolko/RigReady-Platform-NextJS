/*
 * Home: the deals that fit. A short headline, the visitor's build beside it,
 * then the whole deal grid with its filters and the source line.
 */

import { JsonLd } from '@/components/common/JsonLd';
import { SourceNote } from '@/components/common/SourceNote';
import { DealExplorer } from '@/components/deals/DealExplorer';
import { RigSummary } from '@/components/rig/RigSummary';
import { games, snapshotStats, sources, stores } from '@/lib/data';
import { translator } from '@/lib/i18n';
import { PAGES, type Locale } from '@/lib/routes';
import { absolute, pageMetadata } from '@/lib/seo';
import { AUTHOR, AUTHOR_URL, SITE_NAME } from '@/lib/site';
import { toSummary } from '@/lib/summary';

export function homeMetadata(locale: Locale) {
  const t = translator(locale);
  const metadata = pageMetadata({
    locale,
    title: t('meta.homeTitle'),
    description: t('meta.homeDescription'),
    paths: PAGES.home,
  });
  return { ...metadata, title: { absolute: t('meta.homeTitle') } };
}

export function HomePage({ locale }: { locale: Locale }) {
  const t = translator(locale);
  const usedStores = stores.filter((store) =>
    games.some((game) => game.offers[0]?.storeId === store.id),
  );
  return (
    <div className="shell space-y-10 pt-8 sm:pt-12">
      <JsonLd
        data={{
          '@context': 'https://schema.org',
          '@graph': [
            {
              '@type': 'WebSite',
              name: SITE_NAME,
              url: absolute(PAGES.home[locale]),
              inLanguage: locale,
              description: t('meta.homeDescription'),
            },
            {
              '@type': 'WebApplication',
              name: SITE_NAME,
              url: absolute(PAGES.home[locale]),
              applicationCategory: 'GameApplication',
              operatingSystem: 'Any',
              inLanguage: locale,
              description: t('meta.homeDescription'),
              offers: {
                '@type': 'Offer',
                price: '0',
                priceCurrency: locale === 'pl' ? 'PLN' : 'USD',
              },
              author: { '@type': 'Person', name: AUTHOR, url: AUTHOR_URL },
            },
          ],
        }}
      />
      <section
        className="grid items-start gap-6 lg:grid-cols-[1.6fr_1fr]"
        aria-labelledby="page-title"
      >
        <div className="space-y-4">
          <h1 id="page-title">{t('home.title')}</h1>
          <p className="muted prose-measure text-lg">{t('home.lead')}</p>
          <p className="faint text-sm">
            {t('home.stats', {
              games: snapshotStats.games,
              offers: snapshotStats.offers,
              stores: snapshotStats.stores,
            })}
          </p>
        </div>
        <RigSummary />
      </section>
      <section aria-labelledby="deals-title" className="space-y-5">
        <h2 id="deals-title">{t('home.dealsTitle')}</h2>
        <DealExplorer games={games.map(toSummary)} stores={usedStores} />
      </section>
      <SourceNote
        locale={locale}
        items={[sources.cheapshark, sources.steam, sources.zbudujkompa]}
      />
    </div>
  );
}
