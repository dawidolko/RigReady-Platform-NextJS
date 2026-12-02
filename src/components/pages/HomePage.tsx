/*
 * Home: the deals that fit. A short headline, the visitor's build beside it,
 * then the whole deal grid with its filters and the source line.
 */

import { JsonLd } from '@/components/common/JsonLd';
import { SourceNote } from '@/components/common/SourceNote';
import { DealExplorer } from '@/components/deals/DealExplorer';
import { Hero } from '@/components/hero/Hero';
import { HomeSections } from '@/components/home/HomeSections';
import { DealCarousel } from '@/components/home/DealCarousel';
import { HomeWidgets } from '@/components/home/HomeWidgets';
import { games, sources, stores } from '@/lib/data';
import { translator } from '@/lib/i18n';
import { bestOffer } from '@/lib/price';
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
    <>
      <div className="shell space-y-12 pt-6 sm:pt-10">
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
        <Hero locale={locale} />
        <DealCarousel
          games={[...games]
            .sort((a, b) => (bestOffer(b)?.savings ?? 0) - (bestOffer(a)?.savings ?? 0))
            .slice(0, 36)
            .map(toSummary)}
        />
        <HomeWidgets locale={locale} />
        <section id="deals" aria-labelledby="deals-title" className="space-y-6">
          <div className="section-head">
            <p className="eyebrow">{t('home.dealsEyebrow')}</p>
            <h2 id="deals-title">{t('home.dealsTitle')}</h2>
            <p className="muted prose-measure">{t('home.dealsLead')}</p>
          </div>
          <DealExplorer games={games.map(toSummary)} stores={usedStores} />
        </section>
        <SourceNote
          locale={locale}
          items={[sources.cheapshark, sources.steam, sources.zbudujkompa]}
        />
      </div>
      <HomeSections locale={locale} />
    </>
  );
}
