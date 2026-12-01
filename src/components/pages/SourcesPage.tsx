/*
 * Sources: where every number on the site comes from, its terms, when it was
 * last refreshed, and how requirement text becomes a verdict. Marked up as a
 * schema.org Dataset.
 */

import { JsonLd } from '@/components/common/JsonLd';
import { catalogue, snapshotStats, sources } from '@/lib/data';
import { INTL_LOCALE, translator, type MessageKey } from '@/lib/i18n';
import { formatDateTime } from '@/lib/price';
import { PAGES, type Locale } from '@/lib/routes';
import { absolute, pageMetadata } from '@/lib/seo';
import { AUTHOR, AUTHOR_URL, REPOSITORY_URL } from '@/lib/site';
import type { SourceStatus } from '@/lib/types';

export function sourcesMetadata(locale: Locale) {
  const t = translator(locale);
  return pageMetadata({
    locale,
    title: t('meta.sourcesTitle'),
    description: t('meta.sourcesDescription'),
    paths: PAGES.sources,
  });
}

const ENTRIES: { key: keyof typeof sources; what: MessageKey; terms: MessageKey }[] = [
  { key: 'cheapshark', what: 'sources.cheapsharkWhat', terms: 'sources.cheapsharkTerms' },
  { key: 'steam', what: 'sources.steamWhat', terms: 'sources.steamTerms' },
  { key: 'zbudujkompa', what: 'sources.zkWhat', terms: 'sources.zkTerms' },
  { key: 'itad', what: 'sources.itadWhat', terms: 'sources.itadTerms' },
];

function Updated({ locale, source }: { locale: Locale; source: SourceStatus }) {
  const t = translator(locale);
  if (!source.connected || !source.updatedAt) {
    return <p className="font-semibold text-[var(--ok)]">{t('sources.notConnected')}</p>;
  }
  return (
    <p className="muted text-sm">
      {t('sources.updated', { date: formatDateTime(INTL_LOCALE[locale], source.updatedAt) })}
    </p>
  );
}

export function SourcesPage({ locale }: { locale: Locale }) {
  const t = translator(locale);
  return (
    <div className="shell space-y-10 pt-8 sm:pt-12">
      <JsonLd
        data={{
          '@context': 'https://schema.org',
          '@type': 'Dataset',
          name: t('sources.datasetName'),
          description: t('meta.sourcesDescription'),
          url: absolute(PAGES.sources[locale]),
          inLanguage: locale,
          isAccessibleForFree: true,
          license: 'https://opensource.org/licenses/MIT',
          creator: { '@type': 'Person', name: AUTHOR, url: AUTHOR_URL },
          dateModified: sources.cheapshark.updatedAt,
          distribution: [
            {
              '@type': 'DataDownload',
              encodingFormat: 'application/json',
              contentUrl: `${REPOSITORY_URL}/tree/main/data`,
            },
          ],
          isBasedOn: ENTRIES.filter((entry) => sources[entry.key].connected).map(
            (entry) => sources[entry.key].url,
          ),
        }}
      />
      <header className="space-y-3">
        <h1>{t('sources.title')}</h1>
        <p className="muted prose-measure text-lg">{t('sources.lead')}</p>
        <p className="faint text-sm">
          {t('home.stats', {
            games: snapshotStats.games,
            offers: snapshotStats.offers,
            stores: snapshotStats.stores,
          })}
        </p>
      </header>
      <ul className="grid gap-5 md:grid-cols-2" role="list">
        {ENTRIES.map((entry) => {
          const source = sources[entry.key];
          return (
            <li key={entry.key} className="glass space-y-2 p-5">
              <h2 className="text-xl">
                <a href={source.url}>{source.name}</a>
              </h2>
              <p>{t(entry.what)}</p>
              <p className="muted text-sm">{t(entry.terms)}</p>
              <Updated locale={locale} source={source} />
            </li>
          );
        })}
      </ul>
      <section aria-labelledby="method-title" className="glass space-y-3 p-5 sm:p-6">
        <h2 id="method-title">{t('sources.methodTitle')}</h2>
        <p className="prose-measure">{t('sources.method1')}</p>
        <p className="prose-measure">{t('sources.method2')}</p>
        <p className="prose-measure">{t('sources.method3')}</p>
        <p className="muted prose-measure text-sm">
          {t('sources.catalogueCommit', { commit: catalogue.commit.slice(0, 7) })}
        </p>
      </section>
      <section aria-labelledby="refresh-title" className="space-y-3">
        <h2 id="refresh-title">{t('sources.refreshTitle')}</h2>
        <p className="prose-measure">{t('sources.refresh')}</p>
        <p className="prose-measure">
          {t('sources.code')}{' '}
          <a href={`${REPOSITORY_URL}/tree/main/scripts/fetch`}>scripts/fetch</a>
        </p>
      </section>
    </div>
  );
}
