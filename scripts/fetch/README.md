# scripts/fetch

One job per data source, each writing only into `data/` and staying inside the source's free limits: `zbudujkompa.mjs`, `cheapshark.mjs` and `steam.mjs`, all public and keyless. `history.mjs` asks no source: it adds the current deals to the price log (`price-log.mjs`). Shared helpers (User-Agent, back-off, JSON writing) are in `lib.mjs`. Run them all with `npm run fetch:all`.
