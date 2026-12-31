# Changelog

## Unreleased

- Support has two choices, GitHub Sponsors and Buy Coffee. The empty place kept for a Patronite link is gone, together with its texts.
- Support page: the card with the ways that cost nothing takes the full width under the two choices, so no empty place stands beside it.

## 1.1.0 (2026-12-31)

- The store offers on a game page can be sorted by store, price, regular price and discount. The headings are buttons that work from the keyboard, and a screen reader hears the order.
- The requirement check reads more parts: Radeon RX 460, GeForce GTX 470, 550 Ti, 560 Ti, 570 and the laptop GTX 1050, Core i7-3930K, i5-8300H, Ryzen 5 2400G, 7600X3D, 3800XT and the laptop Ryzen U series, Pentium G600 and Phenom X4.
- Four readings were wrong and are fixed: Radeon RX 460 was taken for a GeForce GTX 460, Core i7-7700HQ for the desktop i7-7700, a "not onboard" card for integrated graphics, and a Radeon HD 5000 series for an Intel HD 5000.
- `npm run report:unread` lists the requirement lines the tier table cannot read.
- Game pages show how the price moved: the lowest and the highest store price since the game joined the list, a stepped chart and a table of the periods. The figures come from every snapshot the site has kept since 1 December 2026. A break in the line means the game was not among the deals at that time, and a price that never moved is said in one sentence.
- `data/price-history.json` keeps the lowest price of each game per check for 180 days. The data workflow adds each new snapshot to it, and `npm run history:backfill` rebuilds it from the git history.

## 1.0.2 (2026-12-26)

New pictures for shared links.

- Shared links have a new picture: the page itself above a band with the logo, the name and the address.

## 1.0.1 (2026-12-25)

Small fixes.

- The update notice fits a phone: the words and the close button on one row, "Refresh" over the full width below, so nothing runs out of the box at 320 px.
- The support button hides while the accessibility panel is open, so the two no longer stand on each other.

## 1.0.0 (2026-12-07)

- Support: the footer has a support block with GitHub Sponsors and Buy Coffee as two equal buttons, the header a heart pill that opens a small panel with both (the menu drawer ends with the same two options), the support page offers Buy Coffee next to GitHub Sponsors, and the shared floating support button sits above the accessibility button. `.github/FUNDING.yml` lists both.
- Installable app: per-language web app manifests (`manifest.webmanifest` replaces `site.webmanifest`, plus `manifest-en.webmanifest`) with a maskable icon, a hand-written service worker (`public/sw.js`: content-hashed `/_next/static/` files cache-first, pages and data network-first, offline fallback to the start pages) stamped with the build version after the build, a notice when a new version is ready, and an install button in the footer that appears only when the browser offers installation.
- Header: the navigation folds into the menu drawer below 900 px instead of 768 px; before, the Polish bar wrapped onto two lines between 768 and about 800 px. From 900 to 1099 px the support pill shows only its heart.
- The footer ends with room for the floating buttons up to 1320 px. The section sidebar's scroll-spy marks the last section scrolled past when a jump to the end of the page leaves no section in its reading band.
- The header settings (price currency, language, theme) form one even toolbar of 44 px cells; the currency select draws its own chevron, and the theme button no longer borrows the wishlist's red border.
- A look of its own: solid case-steel panels instead of frosted glass, neon teal as the one accent, Chakra Petch for headings and prices with Barlow for reading text, deal tags cut at one corner like store stickers, 4/8/12 px corners, and the verdict colours used only for verdicts.
- Selects across the site get room for their chevron; the hero's stale-data note stays readable in the light theme; the copy-link message sits beside its buttons; the card tilt is gone.
- The hero's deal of the moment names the cheapest store with that store's own price and discount, and labels a Steam price as such, instead of pairing a store with Steam's discount.
- Deal cards fill their grid cell, so every row has one height and the prices line up at the bottom. The biggest-discounts widget lists eight games and fills its tall card.
- The stray teal bars on the hero, page heroes, footer, widgets and next-step cards are gone; teal stays for actions, focus and deal tags.
- The "Jump to a section" and filter toggles show a chevron that turns when open. The footer language key is a full 44 px control aligned with "Back to top".
- On phones the copy-link and clear buttons share one row at the same height.
- Home sections lose the eyebrow labels that repeated their headings.

- The Polish pages are Polish: Steam's own Polish genre names and descriptions, release dates and numbers in pl-PL, Polish names for Steam review summaries and the generic hardware classes, and requirement text that exists only in English marked with an EN badge.
- Inner pages open with a photo band; game pages get a hero with the cover, genre chips and fact tiles; the home page gets a best-deals slider for your build, section introductions and a balanced widget grid.
- RigReady now uses only public sources (CheapShark, Steam, ZbudujKompa) and needs no API keys; the optional IsThereAnyDeal column and its waiting labels are gone.

## 1.0.0-rc.2 (2026-12-01)

- New home page: a hero with a photograph of a gaming desk, live numbers from the latest snapshot with their date, the deal of the moment and your rig; widgets with the biggest discounts, where the cheapest offers are, how deep discounts go and the state of every data source; how it works, who it is for, questions and a closing call to action.
- Navigation: desktop menu, a mobile drawer that traps focus and closes with Escape, a sticky filter sidebar on the deal grid, a section sidebar with scroll-spy on every inner page, and a footer with back to top, language switch and support links.
- Pagination for deals and the wishlist (10, 25 or 50 per page, linkable), a "what next" strip on every inner page, section reveals and count-up numbers that stop under reduced motion.
- English URL slugs in both languages: `/games/`, `/my-rig/`, `/wishlist/`, `/sources/`, `/support/`, `/accessibility/` (English under `/en/`). The old Polish paths redirect.
- A label when a snapshot is older than three refresh intervals.
- Security: a strict Content Security Policy with script hashes, no inline script allowance, a referrer policy and safe external links.
- Image credits on the Sources page. Lighthouse 96 to 100 on mobile and desktop.

## 1.0.0-rc.1 (2026-12-01)

- Deals that fit: current PC game deals from CheapShark, each with a verdict for your build (runs well, runs, below minimum) and filters by verdict, store, price and title.
- Will it run: Steam minimum and recommended requirements compared with your processor, graphics card, memory and disk space, part by part.
- Upgrade path: the cheapest part from the ZbudujKompa catalogue that moves a game up one verdict, with its Polish price band.
- All-time lows and a "buy now or wait" hint; every store's offer through CheapShark's redirect.
- Steam prices in PLN, EUR, GBP and USD with a region switch.
- Wishlist kept in the browser, with your own price and alerts on the next visit.
- Build import from a link with ZbudujKompa part ids.
- Polish at `/` and English at `/en/`, light and dark themes, the shared accessibility panel.
- Data refreshed every six hours by scheduled jobs; IsThereAnyDeal is ready and waits for its key.
- Accessibility (WCAG 2.2 AA, axe in both themes) and SEO (canonical, hreflang, Open Graph, JSON-LD, sitemap).
- GitHub Sponsors in the footer and on the support page.

## 0.1.0 (2026-11-30)

- The plan: features, data sources with their terms, architecture, technology stack, design direction and roadmap.
- The repository structure, the domain (rigready.dawidolko.pl) and the GitHub Sponsors button.
