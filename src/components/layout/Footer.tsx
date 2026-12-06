/*
 * Site footer: what RigReady is, where its data comes from and when it was
 * last refreshed, the pages, the support block (GitHub Sponsors and Buy
 * Coffee, and Patronite once its address is set in PATRONITE_URL) and the
 * author. The bottom bar holds the language switch, the install button and
 * back to top. The install button stays hidden until public/pwa.js marks the
 * page installable in <html data-pwa>. Up to 1320 px the footer ends with
 * room for the floating support and accessibility buttons, so they never
 * cover its last row.
 */

import Link from 'next/link';
import { sources } from '@/lib/data';
import { INTL_LOCALE, translator } from '@/lib/i18n';
import { formatDateTime } from '@/lib/price';
import { pagePath, type Locale } from '@/lib/routes';
import { BackToTop } from './BackToTop';
import { LanguageSwitch } from './LanguageSwitch';
import { SupportIcon } from '@/components/common/SupportIcon';
import { AUTHOR, AUTHOR_URL, REPOSITORY_URL, ZBUDUJKOMPA_URL } from '@/lib/site';
import { SupportLinks } from './SupportLinks';

export function Footer({ locale }: { locale: Locale }) {
  const t = translator(locale);
  const updated = sources.cheapshark.updatedAt;
  return (
    <footer className="site-footer mt-20">
      <div className="shell grid gap-10 py-10 md:grid-cols-[1.4fr_1fr_1fr] lg:grid-cols-[1.2fr_0.8fr_1.4fr]">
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
          <SupportLinks locale={locale} />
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
          <button type="button" className="btn btn-ghost footer-install" data-pwa-install>
            <SupportIcon name="download" />
            {t('footer.install')}
          </button>
          <BackToTop />
        </div>
      </div>
    </footer>
  );
}
