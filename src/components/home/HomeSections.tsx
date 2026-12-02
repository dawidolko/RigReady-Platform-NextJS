/*
 * The sections under the deal grid: how it works in three steps, who the site
 * is for, a short FAQ, and the closing call to action with the support card.
 */

import Link from 'next/link';
import { Icon, type IconName } from '@/components/common/Icon';
import type { MessageKey } from '@/lib/i18n';
import { translator } from '@/lib/i18n';
import { pagePath, type Locale } from '@/lib/routes';
import { PATRONITE_URL, SPONSORS_URL } from '@/lib/site';

const STEPS: { icon: IconName; title: MessageKey; text: MessageKey }[] = [
  { icon: 'cpu', title: 'steps.1.title', text: 'steps.1.text' },
  { icon: 'check', title: 'steps.2.title', text: 'steps.2.text' },
  { icon: 'tag', title: 'steps.3.title', text: 'steps.3.text' },
];

const WHO: MessageKey[] = ['who.1', 'who.2', 'who.3'];

const FAQ: { q: MessageKey; a: MessageKey }[] = [
  { q: 'faq.1.q', a: 'faq.1.a' },
  { q: 'faq.2.q', a: 'faq.2.a' },
  { q: 'faq.3.q', a: 'faq.3.a' },
  { q: 'faq.4.q', a: 'faq.4.a' },
];

export function HomeSections({ locale }: { locale: Locale }) {
  const t = translator(locale);
  return (
    <>
      <div className="band">
        <div className="shell space-y-10 py-12">
          <section aria-labelledby="steps-title" className="space-y-6">
            <div className="section-head">
              <p className="eyebrow">{t('steps.eyebrow')}</p>
              <h2 id="steps-title">{t('steps.title')}</h2>
            </div>
            <ol className="steps" role="list">
              {STEPS.map((step, index) => (
                <li key={step.title} className="glass p-5">
                  <span className="step-number num" aria-hidden="true">
                    {index + 1}
                  </span>
                  <Icon name={step.icon} className="mb-2 text-[var(--accent)]" />
                  <h3>{t(step.title)}</h3>
                  <p className="muted mt-1">{t(step.text)}</p>
                </li>
              ))}
            </ol>
          </section>
          <section aria-labelledby="who-title" className="space-y-4">
            <div className="section-head">
              <p className="eyebrow">{t('who.eyebrow')}</p>
              <h2 id="who-title">{t('who.title')}</h2>
            </div>
            <ul className="who" role="list">
              {WHO.map((key) => (
                <li key={key}>
                  <Icon name="check" className="text-[var(--accent)]" />
                  <span>{t(key)}</span>
                </li>
              ))}
            </ul>
          </section>
        </div>
      </div>

      <section aria-labelledby="faq-title" className="shell space-y-6 py-4">
        <div className="section-head">
          <p className="eyebrow">{t('faq.eyebrow')}</p>
          <h2 id="faq-title">{t('faq.title')}</h2>
        </div>
        <div className="faq">
          {FAQ.map((item) => (
            <details key={item.q} className="glass">
              <summary>{t(item.q)}</summary>
              <p className="muted prose-measure">{t(item.a)}</p>
            </details>
          ))}
        </div>
      </section>

      <section aria-labelledby="cta-title" className="shell">
        <div className="cta">
          <div className="space-y-2">
            <h2 id="cta-title">{t('cta.title')}</h2>
            <p className="prose-measure">{t('cta.text')}</p>
            <p className="prose-measure cta-support">{t('cta.support')}</p>
          </div>
          <div className="flex flex-wrap gap-3">
            <Link href={pagePath('rig', locale)} className="btn btn-primary">
              {t('hero.setRig')}
            </Link>
            <a href={SPONSORS_URL} rel="noopener noreferrer" className="btn btn-ghost">
              {t('support.sponsors')}
            </a>
            {PATRONITE_URL ? (
              <a href={PATRONITE_URL} rel="noopener noreferrer" className="btn btn-ghost">
                {t('support.patronite')}
              </a>
            ) : null}
          </div>
        </div>
      </section>
    </>
  );
}
