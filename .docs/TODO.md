# RigReady: TODO

Work list for any coding agent or person. Read `AGENTS.md`, the README, [architecture](architecture.md), [data sources](data-sources.md) and [roadmap](roadmap.md) first. Tick a task only after its check passes.

## State (2026-12-31)

Version 1.1.0, live at https://rigready.dawidolko.pl. CheapShark, Steam and ZbudujKompa, all without a key, on a six-hour workflow. The gates are `npm run verify`, `npm run test:browser` and `npm run lighthouse`.

Progress: 71% (12 of 17 tasks of this list are done, each counts as one).

## Who can take what

| Who                              | Open tasks | Start with                                               |
| -------------------------------- | ---------- | -------------------------------------------------------- |
| An agent alone                   | 4          | ZbudujKompa link-in.<br>Tier table, regularly.<br>Terms. |
| An agent, then a person reads it | 0          | nothing                                                  |
| Any person                       | 0          | nothing                                                  |
| The owner                        | 1          | Patronite.                                               |
| The lawyer                       | 0          | nothing                                                  |

## Rules

- Code, docs and commit messages in English, Conventional Commits, no AI trailers.
- One multi-line header comment at the top of each source file, no comments inside function bodies.
- Every visible string in `lang/pl.json` and `lang/en.json`, same keys.
- Only real data from the sources in [data sources](data-sources.md); every source is public and keyless.
- No new paid service, no account creation. Stage files by name, never force push, never skip a hook or weaken a test.
- Photographs only with a licence that allows self-hosting, listed in `public/credits.json` and on the Sources page.

## References

- Structure, quality gates, deploy workflow, README shape: the public repository `dawidolko/ZbudujKompa`.
- Accessibility panel: `public/a11y/` (the same copy as in `dawidolko/CVForge-Platform`). Never claim it makes a site WCAG compliant.

## Tasks

- [ ] **Patronite.** The owner gives the profile address, or decides that GitHub Sponsors and Buy Coffee are enough. Then set `PATRONITE_URL` in `src/lib/site.ts` and add the `custom:` entry to `.github/FUNDING.yml`, or remove the constant. Who: person (the owner).
- [ ] **ZbudujKompa link-in.** A "Check in RigReady" link from the configurator using `?cpu=&gpu=&ram=`. This side reads the link already; the change belongs to the ZbudujKompa repository. Who: agent.
- [ ] **Tier table, regularly.** `npm run report:unread` lists the requirement lines nobody can read; add the parts they name to `src/lib/hardware/tiers.ts`. On 2026-12-30 it left 6 of 255 lines, none of which names a part. Who: agent.
- [ ] **Terms** of every source checked again; planned before 1.0.0, the last check in `.docs/data-sources.md` is from 2026-12-01 and 1.1.0 is out. Who: agent.
- [ ] **Start of the deploy after a data refresh.** On 2026-12-31 06:51 UTC the job saved new prices, then GitHub answered the start of `deploy.yml` with an error 500 and the job ended; the site waited for the next run. Try the start again a few times in `data.yml`. Who: agent.

## Done

- [x] Release 1.0.0 and the versions after it, up to 1.1.0.
- [x] Store offers on game pages sort by store, price, regular price and discount.
- [x] Price history on game pages from the kept snapshots (`npm run history:backfill` after a merge fills the checks made in the meantime).
- [x] Data jobs, snapshot shape tests, six-hour workflow with rebuild.
- [x] Deal grid with verdicts, filters, pagination in the address; build form with link import; game pages; wishlist; sources, support and accessibility pages.
- [x] Hero with a licensed photograph, live numbers and the deal of the moment; widgets; how it works, FAQ and closing call to action.
- [x] Desktop menu, mobile drawer (native dialog), section sidebar, footer with back-to-top and language switch.
- [x] Stale snapshot label (older than three refresh intervals).
- [x] Strict CSP in a meta tag with SHA-256 script hashes (`.tools/scripts/harden-csp.mjs`), referrer policy, `rel="noopener noreferrer"` on external links, `npm audit` clean.
- [x] English URL slugs and redirect pages for the old Polish paths, checked by `tests/crawl.spec.mjs`.
- [x] Overflow test at 320, 360, 390, 768, 1024 and 1440 px in both themes (`tests/layout.spec.mjs`).
- [x] README with screenshots and banner, CHANGELOG, `.docs/`.
