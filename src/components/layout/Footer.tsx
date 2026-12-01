/*
 * Site footer: what RigReady is, where its data comes from and when it was
 * last refreshed, the support links (GitHub Sponsors, and Patronite once its
 * address is set in PATRONITE_URL) and the author.
 */

import Link from 'next/link';
import { sources } from '@/lib/data';
import { INTL_LOCALE, translator } from '@/lib/i18n';
import { formatDateTime } from '@/lib/price';
import { pagePath, type Locale } from '@/lib/routes';
import { BackToTop } from './BackToTop';
import { LanguageSwitch } from './LanguageSwitch';
import {
  AUTHOR,
  AUTHOR_URL,
  PATRONITE_URL,
  REPOSITORY_URL,
  SPONSORS_URL,
  ZBUDUJKOMPA_URL,
} from '@/lib/site';

export function Footer({ locale }: { locale: Locale }) {
  const t = translator(locale);
  const updated = sources.cheapshark.updatedAt;
  return (
    <footer className="site-footer mt-20">
      <div className="shell grid gap-10 py-10 md:grid-cols-[1.4fr_1fr_1fr]">
        <div className="space-y-3">
          <p className="font-[family-name:var(--font-display)] text-lg font-semibold">RigReady</p>
          <p className="muted prose-measure">{t('footer.about')}</p>
          {updated ? (
            <p className="muted text-sm">
              {t('footer.updated', { date: formatDateTime(INTL_LOCALE[locale], updated) })}
            </p>
          ) : null}
          <p className="muted text-sm">{t('footer.attribution')}</p>
        </div>
        <nav aria-label={t('footer.navLabel')}>
          <h2 className="mb-3 text-base">{t('footer.site')}</h2>
          <ul className="space-y-2" role="list">
            <li>
              <Link href={pagePath('rig', locale)}>{t('nav.rig')}</Link>
            </li>
            <li>
              <Link href={pagePath('sources', locale)}>{t('nav.sources')}</Link>
            </li>
            <li>
              <Link href={pagePath('accessibility', locale)}>{t('nav.accessibility')}</Link>
            </li>
            <li>
              <Link href={pagePath('support', locale)}>{t('nav.support')}</Link>
            </li>
            <li>
              <a href={ZBUDUJKOMPA_URL} rel="noopener noreferrer">
                {t('footer.zbudujkompa')}
              </a>
            </li>
            <li>
              <a href={REPOSITORY_URL} rel="noopener noreferrer">
                {t('footer.code')}
              </a>
            </li>
          </ul>
        </nav>
        <div>
          <h2 className="mb-3 text-base">{t('support.title')}</h2>
          <p className="muted mb-3 text-sm">{t('support.short')}</p>
          <ul className="space-y-2" role="list">
            <li>
              <a href={SPONSORS_URL} rel="noopener noreferrer">
                {t('support.sponsors')}
              </a>
            </li>
            {PATRONITE_URL ? (
              <li>
                <a href={PATRONITE_URL} rel="noopener noreferrer">
                  {t('support.patronite')}
                </a>
              </li>
            ) : null}
          </ul>
          <p className="muted mt-6 text-sm">
            {t('footer.author')}{' '}
            <a href={AUTHOR_URL} rel="noopener noreferrer">
              {AUTHOR}
            </a>
          </p>
        </div>
      </div>
      <div className="shell footer-bar">
        <p className="faint text-sm">
          &copy; {new Date().getFullYear()} {AUTHOR}. MIT.
        </p>
        <div className="flex flex-wrap items-center gap-2">
          <span className="muted text-sm">{t('footer.language')}</span>
          <LanguageSwitch />
          <BackToTop />
        </div>
      </div>
    </footer>
  );
}
