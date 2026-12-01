/*
 * Site header: the logo, the main navigation and the three settings that
 * apply everywhere (price region, language and theme).
 */

import Link from 'next/link';
import { Logo } from '@/components/common/Logo';
import { translator } from '@/lib/i18n';
import { pagePath, type Locale } from '@/lib/routes';
import { LanguageSwitch } from './LanguageSwitch';
import { NavLinks } from './NavLinks';
import { RegionSelect } from './RegionSelect';
import { ThemeToggle } from './ThemeToggle';

export function Header({ locale }: { locale: Locale }) {
  const t = translator(locale);
  return (
    <header className="site-header">
      <div className="shell flex flex-wrap items-center gap-x-4 gap-y-1 py-2">
        <Link
          href={pagePath('home', locale)}
          className="no-underline"
          aria-label={t('nav.homeLabel')}
        >
          <Logo />
        </Link>
        <nav aria-label={t('nav.label')} className="order-3 w-full md:order-2 md:w-auto md:flex-1">
          <NavLinks />
        </nav>
        <div className="order-2 ml-auto flex items-center gap-2 md:order-3">
          <RegionSelect />
          <LanguageSwitch />
          <ThemeToggle />
        </div>
      </div>
    </header>
  );
}
