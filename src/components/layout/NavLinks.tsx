'use client';

/*
 * The main navigation. The current page is marked with aria-current, and the
 * wishlist link shows how many games are saved once the browser state is read.
 */

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { pagePath, type PageKey } from '@/lib/routes';
import { useApp } from '@/components/state/AppState';
import type { MessageKey } from '@/lib/i18n';

const ITEMS: { page: PageKey; label: MessageKey }[] = [
  { page: 'home', label: 'nav.deals' },
  { page: 'rig', label: 'nav.rig' },
  { page: 'wishlist', label: 'nav.wishlist' },
  { page: 'sources', label: 'nav.sources' },
];

export function NavLinks({ vertical = false }: { vertical?: boolean }) {
  const { locale, t, wishlist, ready } = useApp();
  const pathname = usePathname() ?? '/';
  const current = pathname.endsWith('/') ? pathname : `${pathname}/`;
  return (
    <ul
      className={vertical ? 'nav-list-vertical' : 'flex flex-wrap items-center gap-1'}
      role="list"
    >
      {ITEMS.map((item) => {
        const href = pagePath(item.page, locale);
        return (
          <li key={item.page}>
            <Link
              href={href}
              className="nav-link"
              aria-current={current === href ? 'page' : undefined}
            >
              {t(item.label)}
              {item.page === 'wishlist' && ready && wishlist.length > 0 ? (
                <span className="num ml-1.5 rounded-md bg-[var(--accent-soft)] px-1.5 text-sm">
                  <span className="visually-hidden">: </span>
                  {wishlist.length}
                </span>
              ) : null}
            </Link>
          </li>
        );
      })}
    </ul>
  );
}
