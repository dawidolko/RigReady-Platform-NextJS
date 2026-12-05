/*
 * Accessibility statement: what was built and tested, what is known to be
 * imperfect, and how to report a problem. It does not claim that the
 * accessibility panel makes the site compliant.
 */

import { PageLayout } from '@/components/layout/PageLayout';
import { translator } from '@/lib/i18n';
import { PAGES, type Locale } from '@/lib/routes';
import { pageMetadata } from '@/lib/seo';
import { REPOSITORY_URL } from '@/lib/site';

export function accessibilityMetadata(locale: Locale) {
  const t = translator(locale);
  return pageMetadata({
    locale,
    title: t('meta.a11yTitle'),
    description: t('meta.a11yDescription'),
    paths: PAGES.accessibility,
  });
}

export function AccessibilityPage({ locale }: { locale: Locale }) {
  const t = translator(locale);
  const points = [
    'a11y.point1',
    'a11y.point2',
    'a11y.point3',
    'a11y.point4',
    'a11y.point5',
  ] as const;
  return (
    <PageLayout
      locale={locale}
      page="accessibility"
      title={t('a11y.title')}
      eyebrow={t('a11y.eyebrow')}
      lead={t('a11y.lead')}
      next={['home', 'support', 'sources']}
      sections={[
        { id: 'done', label: t('a11y.doneTitle') },
        { id: 'panel', label: t('a11y.panelTitle') },
        { id: 'limits', label: t('a11y.limitsTitle') },
        { id: 'report', label: t('a11y.reportTitle') },
      ]}
    >
      <section
        id="done"
        tabIndex={-1}
        className="glass space-y-3 p-5 sm:p-6"
        aria-labelledby="a11y-done"
      >
        <h2 id="a11y-done">{t('a11y.doneTitle')}</h2>
        <ul className="prose-measure list-disc space-y-2 pl-5">
          {points.map((key) => (
            <li key={key}>{t(key)}</li>
          ))}
        </ul>
      </section>
      <section id="panel" tabIndex={-1} className="space-y-3" aria-labelledby="a11y-panel">
        <h2 id="a11y-panel">{t('a11y.panelTitle')}</h2>
        <p className="prose-measure">{t('a11y.panelText')}</p>
      </section>
      <section id="limits" tabIndex={-1} className="space-y-3" aria-labelledby="a11y-limits">
        <h2 id="a11y-limits">{t('a11y.limitsTitle')}</h2>
        <p className="prose-measure">{t('a11y.limitsText')}</p>
      </section>
      <section id="report" tabIndex={-1} className="space-y-3" aria-labelledby="a11y-report">
        <h2 id="a11y-report">{t('a11y.reportTitle')}</h2>
        <p className="prose-measure">
          {t('a11y.reportText')}{' '}
          <a href={`${REPOSITORY_URL}/issues`} rel="noopener noreferrer">
            GitHub Issues
          </a>
        </p>
      </section>
    </PageLayout>
  );
}
