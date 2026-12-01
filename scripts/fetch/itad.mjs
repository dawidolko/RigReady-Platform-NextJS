/*
 * Data job: regional history lows from the IsThereAnyDeal API (optional).
 *
 * IsThereAnyDeal (https://docs.isthereanydeal.com) needs a free API key read
 * from ITAD_API_KEY. Without it the job writes a snapshot that says the source
 * is not connected, logs one line and exits cleanly, and the site labels that
 * part as not connected yet. With a key it maps the Steam app ids from
 * data/deals.json to ITAD game ids and reads the lowest recorded price for
 * Poland, Germany, the United Kingdom and the United States. The key is sent
 * only as a query parameter to ITAD and never printed. Output: data/itad.json.
 *
 *   ITAD_API_KEY=... node scripts/fetch/itad.mjs
 */

import { chunk, fetchJson, log, readJson, sleep, writeJson } from './lib.mjs';

const JOB = 'itad';
const API = 'https://api.isthereanydeal.com';
const STEAM_SHOP_ID = 61;
const PAUSE_MS = 1200;
const COUNTRIES = [
  { currency: 'PLN', country: 'PL' },
  { currency: 'EUR', country: 'DE' },
  { currency: 'GBP', country: 'GB' },
  { currency: 'USD', country: 'US' },
];

const base = {
  source: 'IsThereAnyDeal',
  sourceUrl: 'https://isthereanydeal.com',
  attribution: 'Price history by IsThereAnyDeal.',
};

async function main() {
  const key = process.env.ITAD_API_KEY;
  if (!key) {
    await writeJson('itad.json', { ...base, connected: false, fetchedAt: null, lows: {} });
    log(JOB, 'ITAD_API_KEY is not set, so IsThereAnyDeal was skipped and marked as not connected.');
    return;
  }

  const deals = await readJson('deals.json');
  if (!deals) throw new Error('data/deals.json is missing; run the CheapShark job first');
  const appIds = [...new Set(deals.games.map((game) => game.steamAppId))];

  const itadIds = {};
  for (const ids of chunk(appIds, 100)) {
    const body = await fetchJson(
      `${API}/lookup/id/shop/${STEAM_SHOP_ID}/v1?key=${encodeURIComponent(key)}`,
      {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(ids.map((id) => `app/${id}`)),
      },
    );
    for (const id of ids) {
      const gameId = body?.[`app/${id}`];
      if (gameId) itadIds[id] = gameId;
    }
    await sleep(PAUSE_MS);
  }

  const lows = {};
  const ids = Object.values(itadIds);
  const appByItad = Object.fromEntries(Object.entries(itadIds).map(([app, game]) => [game, app]));
  for (const { currency, country } of COUNTRIES) {
    for (const batch of chunk(ids, 100)) {
      const body = await fetchJson(
        `${API}/games/historylow/v1?key=${encodeURIComponent(key)}&country=${country}`,
        {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(batch),
        },
      );
      for (const entry of body ?? []) {
        const appId = appByItad[entry.id];
        if (!appId || !entry.low?.price) continue;
        lows[appId] ??= {};
        lows[appId][currency] = {
          price: entry.low.price.amount,
          shop: entry.low.shop?.name ?? null,
          date: entry.low.timestamp ?? null,
        };
      }
      await sleep(PAUSE_MS);
    }
  }

  await writeJson('itad.json', {
    ...base,
    connected: true,
    fetchedAt: new Date().toISOString(),
    lows,
  });
  log(JOB, `history lows for ${Object.keys(lows).length} of ${appIds.length} games.`);
}

main().catch((error) => {
  console.error(`[${JOB}] failed: ${error.message}`);
  process.exit(1);
});
