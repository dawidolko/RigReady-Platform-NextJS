/*
 * Support: how to help keep RigReady free, without ads and without tracking.
 * The Patronite option appears only once PATRONITE_URL is set.
 */

import { translator } from '@/lib/i18n';
import { PAGES, type Locale } from '@/lib/routes';
import { pageMetadata } from '@/lib/seo';
import { PATRONITE_URL, REPOSITORY_URL, SPONSORS_URL } from '@/lib/site';

export function supportMetadata(locale: Locale) {
  const t = translator(locale);
  return pageMetadata({
    locale,
    title: t('meta.supportTitle'),
    description: t('meta.supportDescription'),
    paths: PAGES.support,
  });
}

export function SupportPage({ locale }: { locale: Locale }) {
  const t = translator(locale);
  return (
    <div className="shell space-y-8 pt-8 sm:pt-12">
      <header className="space-y-3">
        <h1>{t('support.pageTitle')}</h1>
        <p className="muted prose-measure text-lg">{t('support.lead')}</p>
      </header>
      <div className="grid gap-5 md:grid-cols-2">
        <section className="glass space-y-3 p-5" aria-labelledby="sponsors-title">
          <h2 id="sponsors-title" className="text-xl">
            GitHub Sponsors
          </h2>
          <p>{t('support.sponsorsText')}</p>
          <a href={SPONSORS_URL} className="btn btn-primary">
            {t('support.sponsors')}
          </a>
        </section>
        {PATRONITE_URL ? (
          <section className="glass space-y-3 p-5" aria-labelledby="patronite-title">
            <h2 id="patronite-title" className="text-xl">
              Patronite
            </h2>
            <p>{t('support.patroniteText')}</p>
            <a href={PATRONITE_URL} className="btn btn-primary">
              {t('support.patronite')}
            </a>
          </section>
        ) : null}
        <section className="glass space-y-3 p-5" aria-labelledby="other-title">
          <h2 id="other-title" className="text-xl">
            {t('support.otherTitle')}
          </h2>
          <p>{t('support.otherText')}</p>
          <a href={REPOSITORY_URL}>{t('footer.code')}</a>
        </section>
      </div>
    </div>
  );
}
