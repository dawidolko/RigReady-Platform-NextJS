# Architecture

Scheduled jobs fetch deals, requirements and prices and write JSON snapshots into `data/`. Next.js reads them at build time and exports a static site; the build check, the wishlist and the region choice run in the browser and stay in `localStorage`.

## Flow

```
scripts/fetch/zbudujkompa.mjs ─┐
scripts/fetch/cheapshark.mjs ──┤                       src/lib/data.ts
scripts/fetch/steam.mjs ───────┴──> data/*.json ──> assembleGames() ──> static pages (out/)
                                                                         │
                                                                         ▼
                                               browser: checkGame() + planUpgrade() per visitor build
```

1. `zbudujkompa.mjs` downloads ZbudujKompa's part modules at the current `main` commit and keeps CPU, GPU, memory and storage with scores and price bands (skipped when the commit has not moved).
2. `cheapshark.mjs` reads active stores, up to 96 games with a Steam app id from several deal listings, and each game's offers and cheapest price ever.
3. `history.mjs` adds the lowest price of each game to `data/price-history.json`; it reads `data/deals.json` and asks no source for anything. `src/lib/history.ts` turns the log into the periods and the line on game pages.
4. `steam.mjs` reads requirements for each game (cached seven days), the Polish genre names and short description, and the Steam price in PLN, EUR, GBP and USD.
5. `src/lib/assemble.ts` joins the snapshots into `Game` records; `src/lib/hardware/match.ts` turns requirement text into scores using `src/lib/hardware/tiers.ts` and the ZbudujKompa scores.
6. In the browser, `src/lib/verdict.ts` compares scores with the visitor's build and `src/lib/upgrade.ts` picks the cheapest catalogue part that lifts the verdict.

## Routes

| Polish            | English              | Page                                 |
| ----------------- | -------------------- | ------------------------------------ |
| `/`               | `/en/`               | Deal grid with filters and fit meter |
| `/my-rig/`        | `/en/my-rig/`        | Build form, link import              |
| `/games/<slug>/`  | `/en/games/<slug>/`  | Game: prices, hint, check, upgrade   |
| `/wishlist/`      | `/en/wishlist/`      | Wishlist with price alerts (noindex) |
| `/sources/`       | `/en/sources/`       | Sources, update times, method        |
| `/support/`       | `/en/support/`       | Sponsors, Buy Coffee (Patronite)     |
| `/accessibility/` | `/en/accessibility/` | Accessibility statement              |

Each language has its own root layout (`src/app/(pl)/layout.tsx`, `src/app/(en)/layout.tsx`) so the HTML carries the right `lang`.

## Browser state

`src/lib/browser-store.ts` is an external store read through `useSyncExternalStore`: the server snapshot is empty, so static HTML and hydration match. Keys: `rigready:build`, `rigready:region`, `rigready:wishlist`, `rigready:theme`.

## Stack

- **Framework:** Next.js 16 (static export), React 19, TypeScript
- **Styling:** Tailwind CSS 4, tokens in `src/app/globals.css`
- **Data jobs:** Node 24 scripts, scheduled GitHub Actions
- **Hosting:** GitHub Pages, custom domain from `public/CNAME`

## Installable app

- **Manifests:** `public/manifest.webmanifest` (Polish, start `/`) and `public/manifest-en.webmanifest` (English, start `/en/`), both with `id` and `scope` `/` and a maskable icon. `src/lib/site-metadata.ts` gives each language's root layout its own manifest link.
- **Service worker:** `public/sw.js`, registered by `public/pwa.js`, which `src/components/layout/SiteDocument.tsx` loads on every page (the 404 page loads it too). Files under `/_next/static/` carry a content hash, so they are served cache-first; everything else on the same origin (pages, RSC payloads, images) is network-first, with the cached copy used only offline and the language start page as the fallback for an uncached page. Cross-origin requests (Steam covers, CheapShark icons) are never touched. The start pages, `pwa.js` and the support button are cached at install.
- **Versions:** `npm run build` ends with `.tools/scripts/stamp-sw.mjs out`, which writes the commit SHA (a timestamp locally) into the cache name and strips the header comments of `sw.js` and `pwa.js`. A new worker deletes older caches once it takes over; it waits until the reader accepts the "new version" notice.
- **Install button:** `pwa.js` sets `<html data-pwa="prompt">` when the browser offers installation (or `ios`, where a click explains Share, then Add to Home Screen), and only then the footer's install button is shown.
- **CSP:** the policy's `script-src 'self'` also covers the worker (no `worker-src`, so it falls back to `script-src`), `manifest-src 'self'` the manifests and `style-src 'self'` the support button's stylesheet.

## Support placements

- Footer: `src/components/layout/SupportLinks.tsx`, GitHub Sponsors and Buy Coffee as two equal buttons with `data-support` attributes.
- Header: `src/components/layout/NavSupport.tsx`, a heart pill with a panel (hover, focus or click; Escape, a click elsewhere or focus leaving closes it); icon only from 900 to 1099 px. Below 900 px the navigation folds into the menu drawer, which ends with the same options (`MenuSupport`).
- Support page: both options in `src/components/pages/SupportPage.tsx`.
- Floating button: `public/support/` is a byte-identical copy of the shared master (ignored by Prettier and ESLint), loaded next to the accessibility panel; the footer keeps 8rem of bottom padding up to 1320 px so neither floating button covers it.
- The links live in `src/lib/site.ts` (`SPONSORS_URL`, `COFFEE_URL`); Patronite appears only once `PATRONITE_URL` is set.
