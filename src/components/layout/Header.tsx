/*
 * Site header: the logo, the main navigation and the three settings that
 * apply everywhere (price region, language and theme).
 */

import Link from 'next/link';
import { Logo } from '@/components/common/Logo';
import { translator } from '@/lib/i18n';
import { pagePath, type Locale } from '@/lib/routes';
import { MobileMenu } from './MobileMenu';
import { LanguageSwitch } from './LanguageSwitch';
import { NavLinks } from './NavLinks';
import { RegionSelect } from './RegionSelect';
import { ThemeToggle } from './ThemeToggle';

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
        <nav aria-label={t('nav.label')} className="hidden md:block md:flex-1">
          <NavLinks />
        </nav>
        <div className="ml-auto hidden items-center gap-2 md:flex">
          <RegionSelect />
          <LanguageSwitch />
          <ThemeToggle />
        </div>
        <div className="ml-auto md:hidden">
          <MobileMenu locale={locale} />
        </div>
      </div>
    </header>
  );
}
