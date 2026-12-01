/*
 * Every route of the site in both languages.
 *
 * Polish lives at the root and English under /en/, with the same English
 * slugs under both; only the page text is translated. `alternatePath` maps the current address to the other language,
 * which the language switch and the hreflang links both rely on.
 */

export type Locale = 'pl' | 'en';
export const LOCALES: Locale[] = ['pl', 'en'];

export type PageKey = 'home' | 'rig' | 'wishlist' | 'sources' | 'support' | 'accessibility';

export const PAGES: Record<PageKey, Record<Locale, string>> = {
  home: { pl: '/', en: '/en/' },
  rig: { pl: '/my-rig/', en: '/en/my-rig/' },
  wishlist: { pl: '/wishlist/', en: '/en/wishlist/' },
  sources: { pl: '/sources/', en: '/en/sources/' },
  support: { pl: '/support/', en: '/en/support/' },
  accessibility: { pl: '/accessibility/', en: '/en/accessibility/' },
};

export const GAME_BASE: Record<Locale, string> = { pl: '/games/', en: '/en/games/' };

export function pagePath(page: PageKey, locale: Locale): string {
  return PAGES[page][locale];
}

export function gamePath(slug: string, locale: Locale): string {
  return `${GAME_BASE[locale]}${slug}/`;
}

export function localeOf(pathname: string): Locale {
  return pathname === '/en' || pathname.startsWith('/en/') ? 'en' : 'pl';
}

export function alternatePath(pathname: string, target: Locale): string {
  const path = pathname.endsWith('/') ? pathname : `${pathname}/`;
  const source = localeOf(path);
  if (source === target) return path;
  for (const paths of Object.values(PAGES)) {
    if (paths[source] === path) return paths[target];
  }
  if (path.startsWith(GAME_BASE[source])) {
    return `${GAME_BASE[target]}${path.slice(GAME_BASE[source].length)}`;
  }
  return PAGES.home[target];
}
