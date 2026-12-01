'use client';

/*
 * Link to the same page in the other language. It is a plain link, not a
 * client-side transition, because each language has its own root layout and
 * <html lang>.
 */

import { usePathname } from 'next/navigation';
import { alternatePath } from '@/lib/routes';
import { useApp } from '@/components/state/AppState';

export function LanguageSwitch() {
  const { locale, t } = useApp();
  const pathname = usePathname() ?? '/';
  const target = locale === 'pl' ? 'en' : 'pl';
  return (
    <a
      href={alternatePath(pathname, target)}
      hrefLang={target}
      lang={target}
      className="icon-btn font-[family-name:var(--font-display)] font-semibold no-underline"
      title={t('language.switch')}
    >
      <span aria-hidden="true">{target.toUpperCase()}</span>
      <span className="visually-hidden">{t('language.switch')}</span>
    </a>
  );
}
