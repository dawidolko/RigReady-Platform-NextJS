<p align="center">
  <a href="https://rigready.dawidolko.pl"><img src="docs/readme/banner.webp" alt="RigReady: game deals checked against your own PC, shown as glass cards lit green, amber or red by their verdict" width="100%"></a>
</p>

# RigReady

> 🎮 **Game deals that your PC can actually run**

**RigReady** joins two questions every PC player asks before buying a game: is this a good price, and will it run on my computer. It tracks current deals and all-time lows across stores, reads each game's minimum and recommended requirements from Steam, and compares them with your build part by part. When a game will not run well, it names the cheapest single part to upgrade, from the [ZbudujKompa](https://zbudujkompa.dawidolko.pl) catalogue with its Polish price.

There is no backend and no tracking. Scheduled jobs write JSON snapshots into `data/`, Next.js exports a static site, and the build check runs in your browser.

[![Deploy](https://github.com/dawidolko/RigReady-Platform-NextJS/actions/workflows/deploy.yml/badge.svg)](https://github.com/dawidolko/RigReady-Platform-NextJS/actions/workflows/deploy.yml)
[![Refresh data](https://github.com/dawidolko/RigReady-Platform-NextJS/actions/workflows/data.yml/badge.svg)](https://github.com/dawidolko/RigReady-Platform-NextJS/actions/workflows/data.yml)
![Next.js](https://img.shields.io/badge/Next.js-16-000000?logo=nextdotjs&logoColor=white)
![React](https://img.shields.io/badge/React-19-61DAFB?logo=react&logoColor=black)
![TypeScript](https://img.shields.io/badge/TypeScript-5-3178C6?logo=typescript&logoColor=white)
![Tailwind CSS](https://img.shields.io/badge/Tailwind%20CSS-4-06B6D4?logo=tailwindcss&logoColor=white)
![WCAG](https://img.shields.io/badge/WCAG%202.2-AA-16A34A?logo=accessibleicon&logoColor=white)
![License](https://img.shields.io/badge/License-MIT-green)

**[Live site](https://rigready.dawidolko.pl)** · [Screenshots](#️-screenshots) · [Getting started](#-getting-started) · [Data sources](#-data-sources)

---

## 🎯 Key Features

- 🟢 **Deals that fit**: every current deal gets a verdict for your build (runs well, runs, below minimum), with filters by verdict, store, price and title, and a meter showing how the whole snapshot fits your rig
- 📉 **All-time lows**: each store's price through CheapShark, the lowest price on record with its date, and a "buy now or wait" hint
- 🧪 **Will it run**: processor, graphics card, memory and disk space checked against the minimum and recommended specs, part by part, with the requirement text shown as Steam lists it and how RigReady read it
- 🔧 **Upgrade path**: the cheapest single part from ZbudujKompa's catalogue that moves a game up one verdict, with its Polish price band and check date; a processor stays on your socket
- ❤️ **Wishlist alerts**: save games in the browser, set the price you would pay, and a game lights up when a snapshot finds it at or under that price
- 💱 **Four regions**: Steam prices in PLN, EUR, GBP and USD, next to the cheapest store offer in dollars
- 🔗 **ZbudujKompa link-in**: a build opens from a link such as `/en/my-rig/?cpu=ryzen-5-7600&gpu=rtx-5060&ram=32` with ZbudujKompa part ids
- 🌐 **Bilingual**: Polish at `/`, English at `/en/`, the same English slugs under both, `hreflang` and canonical addresses; the old Polish paths redirect
- 🧭 **Easy to move around**: a hero with live numbers, a mobile drawer, a section sidebar with scroll-spy and pagination you can link to
- ♿ **Accessible**: WCAG 2.2 AA in both themes, checked with axe with and without a build set

---

## 🖼️ Screenshots

| Deals, dark theme                                                                       | Deals, light theme                                                                        |
| --------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------- |
| ![The deal grid with verdict-lit cards, dark theme](docs/readme/home-desktop-dark.webp) | ![The deal grid with verdict-lit cards, light theme](docs/readme/home-desktop-light.webp) |

| A game: price, hint and requirement check                                                   | My rig                                                                                          |
| ------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------- |
| ![A game page with its price box and requirement table](docs/readme/game-desktop-dark.webp) | ![The build form with processor, graphics, memory and disk](docs/readme/rig-desktop-light.webp) |

| Mobile, dark                                                       | Mobile, light                                                        | Game on mobile                                               |
| ------------------------------------------------------------------ | -------------------------------------------------------------------- | ------------------------------------------------------------ |
| ![Deals on a phone, dark theme](docs/readme/home-mobile-dark.webp) | ![Deals on a phone, light theme](docs/readme/home-mobile-light.webp) | ![A game page on a phone](docs/readme/game-mobile-dark.webp) |

| Sources, with the section sidebar                                            | Support                                                    |
| ---------------------------------------------------------------------------- | ---------------------------------------------------------- |
| ![The sources page with its sidebar](docs/readme/sources-desktop-light.webp) | ![The support page](docs/readme/support-desktop-dark.webp) |

Screenshots are taken from the built site with `npm run screenshots`. The hero photograph is "Dual monitor setup in a gaming room with keyboard and mouse in focus" by Shixart1985, [CC BY 2.0](https://creativecommons.org/licenses/by/2.0/), from [Wikimedia Commons](https://commons.wikimedia.org/wiki/File:Dual_monitor_setup_in_a_gaming_room_with_keyboard_and_mouse_in_focus.jpg).

---

## 🎨 Design

Liquid glass in a gaming key. The page sits behind tempered glass like the side panel of a PC case: two soft lights glow behind frosted cards. Every game card carries its verdict as a light strip along its left edge and a glow around it, green for runs well, amber for runs, red for below minimum, grey when there is not enough data. Each verdict also has its own shape (check, half circle, cross, question mark) and a word, so it never depends on colour.

- **Cards** show the Steam cover and tilt slightly towards the cursor on devices with a mouse; the tilt is off under `prefers-reduced-motion`.
- **Type**: [Chakra Petch](https://fonts.google.com/specimen/Chakra+Petch) for headings and prices, the system font stack for reading, which keeps the first paint fast. Chakra Petch is self-hosted by `next/font` with Polish glyphs.
- **Colour**: teal neon accent on slate glass in the dark theme, deep teal on frosted white in the light one, with no purple or blue gradients. Tokens live in [`src/app/globals.css`](src/app/globals.css).

---

## 🛠️ Technology Stack

| Area      | Choice                                                        |
| --------- | ------------------------------------------------------------- |
| Framework | Next.js 16 (static export), React 19, TypeScript 5            |
| Styling   | Tailwind CSS 4 with design tokens in plain CSS                |
| Data jobs | Node 24 scripts in `scripts/fetch/`, scheduled GitHub Actions |
| Tests     | `node:test`, Playwright, axe-core                             |
| Hosting   | GitHub Pages with a custom domain                             |

---

## 🚀 Getting Started

### Prerequisites

- Node.js 24 (`nvm use` reads `.nvmrc`)

### 1. Clone and install

```bash
git clone https://github.com/dawidolko/RigReady-Platform-NextJS.git
cd RigReady-Platform-NextJS
npm ci
```

### 2. Run

```bash
npm run dev            # development server at http://localhost:3000
npm run build          # static export into out/
npm run serve          # serve out/ at http://localhost:3000
```

### 3. Refresh the data (optional)

The snapshots in `data/` are committed, so the site builds without calling any API.

```bash
npm run fetch:all      # ZbudujKompa, CheapShark, Steam, then IsThereAnyDeal
```

### Configuration

| Name                   | Where                 | Purpose                                                                  |
| ---------------------- | --------------------- | ------------------------------------------------------------------------ |
| `ITAD_API_KEY`         | GitHub Actions secret | Optional IsThereAnyDeal key; without it the job skips and the UI says so |
| `NEXT_PUBLIC_SITE_URL` | build environment     | Absolute address for canonical links and the sitemap                     |
| `PATRONITE_URL`        | `src/lib/site.ts`     | Patronite page; the link appears only when it is set                     |

Key names are listed in [`.env.example`](.env.example); no value is ever committed.

---

## 📡 Data Sources

| Source                                           | What it gives                                                 | Access                                 | Terms                                                       |
| ------------------------------------------------ | ------------------------------------------------------------- | -------------------------------------- | ----------------------------------------------------------- |
| [CheapShark API](https://apidocs.cheapshark.com) | Deals, store prices, all-time lows (USD)                      | Public, no key, descriptive User-Agent | Store links go through CheapShark's redirect                |
| [Steam store](https://store.steampowered.com)    | Requirements, genres, cover art, prices in PLN, EUR, GBP, USD | Public, unofficial endpoints           | Requirements cached for seven days, one request every 1.6 s |
| [ZbudujKompa](https://zbudujkompa.dawidolko.pl)  | CPU, GPU and memory catalogue with scores and Polish prices   | Own project, MIT                       | Copied with attribution at a pinned commit                  |
| [IsThereAnyDeal](https://isthereanydeal.com)     | Regional price history (optional)                             | Free key `ITAD_API_KEY`                | Not connected yet; labelled on the site                     |

The [`data.yml`](.github/workflows/data.yml) workflow runs the jobs **every six hours**, checks the snapshot shape, commits `data/` and starts a deploy. Every screen names its sources and the time of the last update.

### How a verdict is made

Steam requirements are text ("GTX 1060 or RX 580"). [`src/lib/hardware/match.ts`](src/lib/hardware/match.ts) finds each named part and places it on one relative scale shared with ZbudujKompa's performance scores; when two parts are named, the easier one counts. Parts older than the ZbudujKompa catalogue sit on that scale in approximate tiers in [`src/lib/hardware/tiers.ts`](src/lib/hardware/tiers.ts): editorial groupings by generation and class, not benchmark results, and the site says so. Scores within five per cent count as met. Vague text ("dual core", "integrated graphics") falls back to a general class, and the verdict is marked as partly checked.

---

## ♿ Accessibility

The site targets WCAG 2.2 Level AA. [`tests/a11y.spec.mjs`](tests/a11y.spec.mjs) runs axe on every page type in both themes, with and without a saved build, because the verdict colours only appear once a build is set.

- Landmarks, one `h1` per page, a skip link, visible focus, and keyboard access to every control, including scrollable tables.
- Verdicts pair colour with a shape and a word; requirement checks and store prices are real tables with headers.
- Result counts and saved states are announced through `role="status"`.
- `prefers-reduced-motion` stops the card tilt; `forced-colors` keeps the verdict lights visible.
- The shared accessibility panel in `public/a11y/` lets a visitor change text size, contrast and motion. It is a convenience on top of accessible markup, not a replacement for it.

Automated checks catch only part of the problems; the [accessibility statement](https://rigready.dawidolko.pl/en/accessibility/) lists the known limits.

---

## 🧪 Testing

```bash
npm run verify        # secrets, typecheck, lint, formatting, language files, unit tests, build
npm run test:browser  # theme and state, axe, overflow at 320 to 1440 px, link crawl (needs npm run build && npm run serve)
npm run lighthouse    # Lighthouse mobile and desktop on four pages (target 95)
npm run audit         # npm audit, high and critical only
```

| Suite                          | Covers                                                                                  |
| ------------------------------ | --------------------------------------------------------------------------------------- |
| `tests/lang.spec.mjs`          | Same keys and placeholders in `lang/pl.json` and `lang/en.json`, every key used defined |
| `tests/unit/matcher.test.mjs`  | Reading requirement text: models, variants, generic fallbacks, memory and storage       |
| `tests/unit/verdict.test.mjs`  | Verdicts, the upgrade path, and the real snapshot assembled into games                  |
| `tests/unit/snapshot.test.mjs` | The shape of every file in `data/`, so a changed source fails before the site breaks    |
| `tests/unit/routes.test.mjs`   | Every page has its partner in the other language                                        |
| `tests/theme.spec.mjs`         | No theme flash, theme kept across the language switch, build, wishlist, link import     |
| `tests/a11y.spec.mjs`          | axe on 14 pages, both themes, with and without a build                                  |

---

## 📁 Project Structure

```
RigReady-Platform-NextJS/
├── .docs/                  Architecture, data sources and roadmap
├── .github/workflows/      deploy.yml (gates → build → Pages), data.yml (every six hours)
├── .tools/scripts/         check-secrets, brand assets, README screenshots
├── data/                   JSON snapshots written by the jobs, committed
├── docs/readme/            Banner and screenshots for this README
├── lang/                   pl.json and en.json, every visible string
├── public/                 Icons, og-default.png, llms.txt, CNAME, a11y panel
├── scripts/fetch/          One job per source: cheapshark, steam, zbudujkompa, itad
├── src/
│   ├── app/(pl)/           Polish routes at /
│   ├── app/(en)/en/        English routes at /en/
│   ├── components/         Layout, deal grid, rig form, game check, wishlist, pages
│   └── lib/                Data assembly, tiers and matcher, verdict, upgrade, prices, i18n
└── tests/                  Unit, language, browser and axe tests
```

---

## 🚢 Deployment

Pushing to `main` runs [`deploy.yml`](.github/workflows/deploy.yml): verify (secret scan, typecheck, lint, formatting, tests) → browser tests (theme, state, axe) → build → deploy to GitHub Pages. `public/CNAME` keeps `rigready.dawidolko.pl` in the published output.

---

## 🔗 Related Projects

- **[ZbudujKompa](https://zbudujkompa.dawidolko.pl)**: build your PC without guessing, and the source of RigReady's parts catalogue

---

## 💖 Support

RigReady is free, without ads, without tracking and without affiliate links. If it helped you, you can support further work through [GitHub Sponsors](https://github.com/sponsors/dawidolko). The same link is in the footer of every page and on the [support page](https://rigready.dawidolko.pl/en/support/).

## 📄 License

MIT, see [LICENSE](LICENSE). The data belongs to its sources and is used under the terms listed above. Steam is a trademark of Valve Corporation.

---

## 👨‍💻 Author

**Dawid Olko** · Fullstack / AI Developer

[Portfolio](https://olkodawid.dawidolko.pl) · [CV](https://cv.dawidolko.pl) · [LinkedIn](https://www.linkedin.com/in/dawidolko/) · [GitHub](https://github.com/dawidolko)
