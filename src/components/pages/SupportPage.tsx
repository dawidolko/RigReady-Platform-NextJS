/*
 * Support: how to help keep RigReady free, without ads and without tracking.
 * GitHub Sponsors and Buy Coffee sit side by side; the Patronite option
 * appears only once PATRONITE_URL is set.
 */

import { PageLayout } from '@/components/layout/PageLayout';
import { translator } from '@/lib/i18n';
import { PAGES, type Locale } from '@/lib/routes';
import { pageMetadata } from '@/lib/seo';
import { COFFEE_URL, PATRONITE_URL, REPOSITORY_URL, SPONSORS_URL } from '@/lib/site';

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
    <PageLayout
      locale={locale}
      page="support"
      title={t('support.pageTitle')}
      eyebrow={t('support.eyebrow')}
      lead={t('support.lead')}
      next={['home', 'sources', 'accessibility']}
      sections={[
        { id: 'sponsors', label: 'GitHub Sponsors' },
        { id: 'coffee', label: 'Buy Coffee' },
        ...(PATRONITE_URL ? [{ id: 'patronite', label: 'Patronite' }] : []),
        { id: 'other', label: t('support.otherTitle') },
      ]}
    >
      <div className="grid gap-5 md:grid-cols-2">
        <section
          id="sponsors"
          tabIndex={-1}
          className="glass space-y-3 p-5"
          aria-labelledby="sponsors-title"
        >
          <h2 id="sponsors-title" className="text-xl">
            GitHub Sponsors
          </h2>
          <p>{t('support.sponsorsText')}</p>
          <a href={SPONSORS_URL} rel="noopener noreferrer" className="btn btn-primary">
            {t('support.sponsors')}
          </a>
        </section>
        <section
          id="coffee"
          tabIndex={-1}
          className="glass space-y-3 p-5"
          aria-labelledby="coffee-title"
        >
          <h2 id="coffee-title" className="text-xl">
            Buy Coffee
          </h2>
          <p>{t('support.coffeeText')}</p>
          <a href={COFFEE_URL} rel="noopener noreferrer" className="btn btn-primary">
            {t('support.coffee')}
          </a>
        </section>
        {PATRONITE_URL ? (
          <section
            id="patronite"
            tabIndex={-1}
            className="glass space-y-3 p-5"
            aria-labelledby="patronite-title"
          >
            <h2 id="patronite-title" className="text-xl">
              Patronite
            </h2>
            <p>{t('support.patroniteText')}</p>
            <a href={PATRONITE_URL} rel="noopener noreferrer" className="btn btn-primary">
              {t('support.patronite')}
            </a>
          </section>
        ) : null}
        <section
          id="other"
          tabIndex={-1}
          className="glass space-y-3 p-5"
          aria-labelledby="other-title"
        >
          <h2 id="other-title" className="text-xl">
            {t('support.otherTitle')}
          </h2>
          <p>{t('support.otherText')}</p>
          <a href={REPOSITORY_URL} rel="noopener noreferrer">
            {t('footer.code')}
          </a>
        </section>
      </div>
    </PageLayout>
  );
}
