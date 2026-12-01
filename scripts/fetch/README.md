# scripts/fetch

One job per data source, each writing only into `data/` and staying inside the source's free limits: `zbudujkompa.mjs`, `cheapshark.mjs`, `steam.mjs` and `itad.mjs` (skips without `ITAD_API_KEY`). Shared helpers (User-Agent, back-off, JSON writing) are in `lib.mjs`. Run them all with `npm run fetch:all`.
