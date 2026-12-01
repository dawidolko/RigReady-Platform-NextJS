'use client';

/*
 * The mobile menu: a button that opens a modal drawer on the right.
 *
 * The drawer is a native <dialog> opened with showModal, so the browser traps
 * focus inside it, closes it on Escape and returns focus to the button. It
 * also closes when the route changes, when a link inside it is chosen, and
 * when the backdrop is pressed. Its content is rendered only while it is open,
 * so the controls are never duplicated in the page.
 */

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useEffect, useRef, useState } from 'react';
import { Icon } from '@/components/common/Icon';
import { useApp } from '@/components/state/AppState';
import { pagePath, type Locale } from '@/lib/routes';
import { LanguageSwitch } from './LanguageSwitch';
import { NavLinks } from './NavLinks';
import { RegionSelect } from './RegionSelect';
import { ThemeToggle } from './ThemeToggle';

export function MobileMenu({ locale }: { locale: Locale }) {
  const { t } = useApp();
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const dialog = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    const element = dialog.current;
    if (!element) return;
    if (open && !element.open) element.showModal();
    if (!open && element.open) element.close();
  }, [open]);

  const [seenPath, setSeenPath] = useState(pathname);
  if (seenPath !== pathname) {
    setSeenPath(pathname);
    setOpen(false);
  }

  return (
    <>
      <button
        type="button"
        className="icon-btn"
        aria-haspopup="dialog"
        aria-expanded={open}
        onClick={() => setOpen(true)}
      >
        <Icon name="menu" />
        <span className="visually-hidden">{t('menu.open')}</span>
      </button>
      <dialog
        ref={dialog}
        className="drawer"
        aria-label={t('menu.title')}
        onClose={() => setOpen(false)}
        onClick={(event) => {
          const target = event.target as HTMLElement;
          if (target === dialog.current || target.closest('a')) setOpen(false);
        }}
      >
        {open ? (
          <div className="drawer-body">
            <div className="flex items-center justify-between">
              <p className="font-[family-name:var(--font-display)] text-lg font-semibold">
                {t('menu.title')}
              </p>
              <button type="button" className="icon-btn" onClick={() => setOpen(false)}>
                <Icon name="close" />
                <span className="visually-hidden">{t('menu.close')}</span>
              </button>
            </div>
            <nav aria-label={t('nav.label')}>
              <NavLinks vertical />
            </nav>
            <ul className="nav-list-vertical" role="list">
              <li>
                <Link href={pagePath('support', locale)} className="nav-link">
                  {t('nav.support')}
                </Link>
              </li>
              <li>
                <Link href={pagePath('accessibility', locale)} className="nav-link">
                  {t('nav.accessibility')}
                </Link>
              </li>
            </ul>
            <div>
              <p className="field-label">{t('menu.settings')}</p>
              <div className="flex items-center gap-2">
                <RegionSelect />
                <LanguageSwitch />
                <ThemeToggle />
              </div>
            </div>
          </div>
        ) : null}
      </dialog>
    </>
  );
}
