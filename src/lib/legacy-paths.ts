/*
 * The old Polish addresses and where they went. The build turns this table
 * into small static redirect pages (.tools/scripts/write-redirects.mjs); the
 * old addresses are not in the sitemap. Game pages moved from /gry/<slug>/ to
 * /games/<slug>/.
 */

export const LEGACY_PAGES: Record<string, string> = {
  '/moj-komputer/': '/my-rig/',
  '/lista-zyczen/': '/wishlist/',
  '/zrodla/': '/sources/',
  '/wsparcie/': '/support/',
  '/dostepnosc/': '/accessibility/',
};

export const LEGACY_GAME_BASE = '/gry/';
export const GAME_BASE_PL = '/games/';
