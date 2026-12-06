/*
 * Site header: the logo, the main navigation, the support pill and the three
 * settings that apply everywhere (price region, language and theme). Below
 * 900 px the navigation, the support options and the settings fold into the
 * menu drawer, so the bar always stays on one line.
 */

import Link from 'next/link';
import { Logo } from '@/components/common/Logo';
import { translator } from '@/lib/i18n';
import { pagePath, type Locale } from '@/lib/routes';
import { MobileMenu } from './MobileMenu';
import { NavLinks } from './NavLinks';
import { NavSupport } from './NavSupport';
import { Toolbar } from './Toolbar';

export function Header({ locale }: { locale: Locale }) {
  const t = translator(locale);
  return (
    <header className="site-header">
      <div className="shell flex items-center gap-4 py-2">
        <Link
          href={pagePath('home', locale)}
          className="no-underline"
          aria-label={t('nav.homeLabel')}
        >
          <Logo />
        </Link>
        <nav aria-label={t('nav.label')} className="hidden min-[900px]:block min-[900px]:flex-1">
          <NavLinks />
        </nav>
        <div className="ml-auto hidden items-center gap-2 min-[900px]:flex">
          <NavSupport />
          <Toolbar label={t('menu.settings')} />
        </div>
        <div className="ml-auto min-[900px]:hidden">
          <MobileMenu locale={locale} />
        </div>
      </div>
    </header>
  );
}
