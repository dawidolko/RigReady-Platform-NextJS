# Data sources

Checked on 2026-12-01 while building v1.0.0-rc.1: endpoints, rate limits, terms and attribution text.

| Source                                                             | What it gives                                                                   | Access                  | Terms                                                                                             | Job                                              |
| ------------------------------------------------------------------ | ------------------------------------------------------------------------------- | ----------------------- | ------------------------------------------------------------------------------------------------- | ------------------------------------------------ |
| CheapShark API (`https://www.cheapshark.com/api/1.0`)              | Stores, deals, per-store offers, cheapest price ever (USD)                      | Public, no key          | Descriptive User-Agent, gentle rate, links through `https://www.cheapshark.com/redirect?dealID=…` | `scripts/fetch/cheapshark.mjs`                   |
| Steam store (`store.steampowered.com/api/appdetails`)              | PC requirements, genres, header image, developers, `price_overview` per country | Public, unofficial      | Valve's terms; cached seven days, one request every 1.6 s (well under ~200 per 5 minutes)         | `scripts/fetch/steam.mjs`                        |
| ZbudujKompa (`github.com/dawidolko/ZbudujKompa`, `src/lib/parts/`) | CPU, GPU, memory, storage with scores and Polish price bands                    | Public repository, MIT  | Own project; attribution and commit kept in `data/zbudujkompa.json`                               | `scripts/fetch/zbudujkompa.mjs`                  |
| IsThereAnyDeal API (`api.isthereanydeal.com`)                      | Regional history lows                                                           | Free key `ITAD_API_KEY` | Attribution required                                                                              | `scripts/fetch/itad.mjs` (skips without the key) |

Refresh: every six hours (`.github/workflows/data.yml`, cron `23 */6 * * *`).

## Rules

- A source that needs a key is called only by a job, never by the browser.
- Each job stays well inside the source's free limits and caches what it can.
- Every job sends `RigReady/1.0 (+https://github.com/dawidolko/RigReady-Platform-NextJS)`.
- Each screen shows the source's attribution and the time of the last update.
- Snapshot shape tests (`tests/unit/snapshot.test.mjs`) run before a refresh is committed.

## Files

| File                     | Written by  | Contents                                                                    |
| ------------------------ | ----------- | --------------------------------------------------------------------------- |
| `data/deals.json`        | cheapshark  | `fetchedAt`, `stores[]`, `games[]` with `offers[]` and `allTimeLow`         |
| `data/steam.json`        | steam       | `apps{appId: {name, headerImage, genres, minimum, recommended, fetchedAt}}` |
| `data/steam-prices.json` | steam       | `regions{PLN, EUR, GBP, USD: {appId: {final, initial, discount}}}`          |
| `data/zbudujkompa.json`  | zbudujkompa | `commit`, `attribution`, `cpus[]`, `gpus[]`, `ram[]`, `storage[]`           |
| `data/itad.json`         | itad        | `connected`, `fetchedAt`, `lows{appId: {currency: {price, shop, date}}}`    |

## Hardware tiers

Requirement text names parts from twenty years of PC history; ZbudujKompa sells only current ones. `src/lib/hardware/tiers.ts` places older parts on the same 0-100 scale as ZbudujKompa's scores. These are editorial groupings by generation and class, not benchmark data, and the site labels them as approximate.
