# RigReady: TODO

Work list for any coding agent or person. Read `AGENTS.md`, the README, [architecture](architecture.md), [data sources](data-sources.md) and [roadmap](roadmap.md) first. Tick a task only after its check passes.

## State (2026-12-01)

Version 1.0.0-rc.2, live at https://rigready.dawidolko.pl over HTTPS. Built and checked: PL and EN pages with English slugs (`/games/`, `/my-rig/`, `/wishlist/`, `/sources/`, `/support/`, `/accessibility/`; English under `/en/`), redirects from the old Polish paths, hero with a photograph and live numbers, widgets, mobile drawer, section sidebar with scroll-spy, pagination, strict CSP with script hashes, CheapShark, Steam and ZbudujKompa jobs on a six-hour workflow. `npm run verify`, `npm run test:browser` (theme and state, axe in both themes, overflow at 320 to 1440 px, crawl) and `npm run lighthouse` pass. Lighthouse on the built site: desktop 100/100/100/100, mobile 96 to 97 performance and 100 in the other three. IsThereAnyDeal waits for `ITAD_API_KEY`.

## Rules

- Code, docs and commit messages in English, Conventional Commits, no AI trailers.
- One multi-line header comment at the top of each source file, no comments inside function bodies.
- Every visible string in `lang/pl.json` and `lang/en.json`, same keys.
- Only real data from the sources in [data sources](data-sources.md). A source without its key is skipped cleanly and labelled "not connected yet" in the UI. Never commit or print a key.
- No new paid service, no account creation. Stage files by name, never force push, never skip a hook or weaken a test.
- Photographs only with a licence that allows self-hosting, listed in `public/credits.json` and on the Sources page.

## References

- Structure, quality gates, deploy workflow, README shape: the public repository `dawidolko/ZbudujKompa`.
- Accessibility panel: `public/a11y/` (the same copy as in `dawidolko/CVForge-Platform`). Never claim it makes a site WCAG compliant.

## Tasks

- [ ] **ITAD key.** Set `ITAD_API_KEY` as an Actions secret to fill the regional history column; then add price history charts.
- [ ] **Patronite.** Set `PATRONITE_URL` in `src/lib/site.ts` and add the `custom:` entry to `.github/FUNDING.yml` once the owner gives the address.
- [ ] **ZbudujKompa link-in.** A "Check in RigReady" link from the configurator using `?cpu=&gpu=&ram=`.
- [ ] **Tier table.** More parts in `src/lib/hardware/tiers.ts` as unread requirement lines show up in the snapshots.
- [ ] **Sortable tables.** Sorting for the store offers table on game pages.
- [ ] **Terms** of every source checked again before 1.0.0.
- [ ] **Release 1.0.0** after the owner has used the live site.

## Done

- [x] Data jobs, snapshot shape tests, six-hour workflow with rebuild.
- [x] Deal grid with verdicts, filters, pagination in the address; build form with link import; game pages; wishlist; sources, support and accessibility pages.
- [x] Hero with a licensed photograph, live numbers and the deal of the moment; widgets; how it works, FAQ and closing call to action.
- [x] Desktop menu, mobile drawer (native dialog), section sidebar, footer with back-to-top and language switch.
- [x] Stale snapshot label (older than three refresh intervals).
- [x] Strict CSP in a meta tag with SHA-256 script hashes (`.tools/scripts/harden-csp.mjs`), referrer policy, `rel="noopener noreferrer"` on external links, `npm audit` clean.
- [x] English URL slugs and redirect pages for the old Polish paths, checked by `tests/crawl.spec.mjs`.
- [x] Overflow test at 320, 360, 390, 768, 1024 and 1440 px in both themes (`tests/layout.spec.mjs`).
- [x] README with screenshots and banner, CHANGELOG, `.docs/`.
