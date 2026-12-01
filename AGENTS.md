# RigReady

PC game deals and all-time lows, checked against your own build: will it run, and what to upgrade if it will not. A companion to ZbudujKompa. Project knowledge is in [.docs/](.docs/README.md).

## Commands

- `npm run verify`: secret scan, typecheck, lint, formatting, language and unit tests, build
- `npm run build && npm run serve`, then `npm run test:browser`: theme, state and axe tests
- `npm run fetch:all`: refresh `data/` (needs network; `ITAD_API_KEY` optional)
- `npm run screenshots`: README screenshots and the 360 px overflow check (needs a served build)

## Rules

- English code, commit messages and docs; every visible string in `lang/pl.json` and `lang/en.json` under the same keys.
- One header comment at the top of each source file, no comments inside function bodies, no one-line `//` comments.
- Data jobs live in `scripts/fetch/`, one file per source, and write only into `data/`. They never call a keyed API from the browser.
- API keys come from the environment (GitHub Actions secrets); never commit a value, never print one in a log.
- Every screen shows its data source and the time of the last update.
- Respect each source's terms in `.docs/data-sources.md`; store links go through CheapShark's redirect.
- Never invent prices or scores; older hardware tiers in `src/lib/hardware/tiers.ts` are labelled as approximate.
- Commits: Conventional Commits, no AI trailers.
