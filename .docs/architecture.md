# Architecture

Scheduled jobs fetch deals, requirements and prices and write JSON snapshots into `data/`. Next.js reads them at build time and exports a static site; the build check, the wishlist and the region choice run in the browser and stay in `localStorage`.

## Flow

```
scripts/fetch/zbudujkompa.mjs ─┐
scripts/fetch/cheapshark.mjs ──┤                       src/lib/data.ts
scripts/fetch/steam.mjs ───────┼──> data/*.json ──> assembleGames() ──> static pages (out/)
scripts/fetch/itad.mjs ────────┘                                         │
                                                                         ▼
                                               browser: checkGame() + planUpgrade() per visitor build
```

1. `zbudujkompa.mjs` downloads ZbudujKompa's part modules at the current `main` commit and keeps CPU, GPU, memory and storage with scores and price bands (skipped when the commit has not moved).
2. `cheapshark.mjs` reads active stores, up to 96 games with a Steam app id from several deal listings, and each game's offers and cheapest price ever.
3. `steam.mjs` reads requirements for each game (cached seven days) and the Steam price in PLN, EUR, GBP and USD.
4. `itad.mjs` reads regional history lows when `ITAD_API_KEY` is set, otherwise writes `connected: false`.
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
| `/support/`       | `/en/support/`       | GitHub Sponsors (Patronite when set) |
| `/accessibility/` | `/en/accessibility/` | Accessibility statement              |

Each language has its own root layout (`src/app/(pl)/layout.tsx`, `src/app/(en)/layout.tsx`) so the HTML carries the right `lang`.

## Browser state

`src/lib/browser-store.ts` is an external store read through `useSyncExternalStore`: the server snapshot is empty, so static HTML and hydration match. Keys: `rigready:build`, `rigready:region`, `rigready:wishlist`, `rigready:theme`.

## Stack

- **Framework:** Next.js 16 (static export), React 19, TypeScript
- **Styling:** Tailwind CSS 4, tokens in `src/app/globals.css`
- **Data jobs:** Node 24 scripts, scheduled GitHub Actions
- **Hosting:** GitHub Pages, custom domain from `public/CNAME`
