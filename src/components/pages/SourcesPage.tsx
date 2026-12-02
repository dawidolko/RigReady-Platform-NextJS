/*
 * Sources: where every number on the site comes from, its terms, when it was
 * last refreshed, and how requirement text becomes a verdict. Marked up as a
 * schema.org Dataset.
 */

import credits from '../../../public/credits.json';
import { PageLayout } from '@/components/layout/PageLayout';
import { JsonLd } from '@/components/common/JsonLd';
import { catalogue, sources } from '@/lib/data';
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
    <PageLayout
      locale={locale}
      title={t('sources.title')}
      eyebrow={t('sources.eyebrow')}
      lead={t('sources.lead')}
      updated={sources.cheapshark.updatedAt}
      next={['home', 'rig', 'support']}
      sections={[
        { id: 'data', label: t('section.data') },
        { id: 'method', label: t('sources.methodTitle') },
        { id: 'refresh', label: t('sources.refreshTitle') },
        { id: 'credits', label: t('credits.title') },
      ]}
    >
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
      <ul id="data" tabIndex={-1} className="grid gap-5 md:grid-cols-2" role="list">
        {ENTRIES.map((entry) => {
          const source = sources[entry.key];
          return (
            <li key={entry.key} className="glass space-y-2 p-5">
              <h2 className="text-xl">
                <a href={source.url} rel="noopener noreferrer">
                  {source.name}
                </a>
              </h2>
              <p>{t(entry.what)}</p>
              <p className="muted text-sm">{t(entry.terms)}</p>
              <Updated locale={locale} source={source} />
            </li>
          );
        })}
      </ul>
      <section
        id="method"
        tabIndex={-1}
        aria-labelledby="method-title"
        className="glass space-y-3 p-5 sm:p-6"
      >
        <h2 id="method-title">{t('sources.methodTitle')}</h2>
        <p className="prose-measure">{t('sources.method1')}</p>
        <p className="prose-measure">{t('sources.method2')}</p>
        <p className="prose-measure">{t('sources.method3')}</p>
        <p className="muted prose-measure text-sm">
          {t('sources.catalogueCommit', { commit: catalogue.commit.slice(0, 7) })}
        </p>
      </section>
      <section id="refresh" tabIndex={-1} aria-labelledby="refresh-title" className="space-y-3">
        <h2 id="refresh-title">{t('sources.refreshTitle')}</h2>
        <p className="prose-measure">{t('sources.refresh')}</p>
        <p className="prose-measure">
          {t('sources.code')}{' '}
          <a href={`${REPOSITORY_URL}/tree/main/scripts/fetch`} rel="noopener noreferrer">
            scripts/fetch
          </a>
        </p>
      </section>
      <section id="credits" tabIndex={-1} aria-labelledby="credits-title" className="space-y-3">
        <h2 id="credits-title">{t('credits.title')}</h2>
        <p className="muted prose-measure">{t('credits.text')}</p>
        <ul className="space-y-2" role="list">
          {credits.images.map((image) => (
            <li key={image.file} className="prose-measure">
              {t('credits.line', {
                title: locale === 'pl' ? image.titlePl : image.title,
                author: image.author,
                license: image.license,
              })}{' '}
              {locale === 'pl' ? (
                <span className="faint text-sm">
                  {t('credits.enTitle')}: <span lang="en">{image.title}</span>{' '}
                  <span className="lang-badge" lang="en">
                    {t('game.enBadge')}
                  </span>{' '}
                </span>
              ) : null}
              <a href={image.source} rel="noopener noreferrer">
                {t('credits.source')}
              </a>
              {', '}
              <a href={image.licenseUrl} rel="noopener noreferrer">
                {image.license}
              </a>
            </li>
          ))}
        </ul>
      </section>
    </PageLayout>
  );
}
