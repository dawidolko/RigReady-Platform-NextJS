/*
 * Data job: deals and all-time lows from the CheapShark API.
 *
 * CheapShark (https://www.cheapshark.com/api) is public and needs no key; it
 * asks for a descriptive User-Agent, gentle request rates and links that go
 * through its own redirect, which is why each store offer keeps its dealID.
 * The job reads the active stores, the best-rated current deals on games with
 * a Steam app id (so their system requirements can be read), and for every
 * game its offers across stores and its cheapest price ever. All prices are in
 * US dollars, as CheapShark reports them. Output: data/deals.json.
 *
 *   node scripts/fetch/cheapshark.mjs
 */

import { chunk, fetchJson, log, sleep, writeJson } from './lib.mjs';

const JOB = 'cheapshark';
const API = 'https://www.cheapshark.com/api/1.0';
const PAUSE_MS = 1500;
const MAX_GAMES = 96;

const DEAL_QUERIES = [
  ...[0, 1, 2, 3].map((page) => ({ sortBy: 'Deal Rating', pageNumber: String(page) })),
  ...[0, 1, 2].map((page) => ({ sortBy: 'Reviews', pageNumber: String(page) })),
  { sortBy: 'Metacritic', pageNumber: '0' },
  { sortBy: 'Deal Rating', AAA: '1', pageNumber: '0' },
  { sortBy: 'Recent', pageNumber: '0' },
].map((query) => ({ onSale: '1', pageSize: '60', ...query }));

const num = (value) => Math.round(Number(value) * 100) / 100;

async function main() {
  const stores = await fetchJson(`${API}/stores`);
  const activeStores = stores
    .filter((store) => store.isActive === 1)
    .map((store) => ({
      id: store.storeID,
      name: store.storeName,
      icon: `https://www.cheapshark.com${store.images.icon}`,
    }));
  await sleep(PAUSE_MS);

  const byGame = new Map();
  for (const query of DEAL_QUERIES) {
    const deals = await fetchJson(`${API}/deals?${new URLSearchParams(query)}`);
    for (const deal of deals) {
      if (!deal.steamAppID || byGame.has(deal.gameID)) continue;
      byGame.set(deal.gameID, deal);
    }
    await sleep(PAUSE_MS);
  }

  const picked = [...byGame.values()].slice(0, MAX_GAMES);
  const details = {};
  for (const ids of chunk(
    picked.map((deal) => deal.gameID),
    25,
  )) {
    Object.assign(details, await fetchJson(`${API}/games?ids=${ids.join(',')}`));
    await sleep(PAUSE_MS);
  }

  const storeIds = new Set(activeStores.map((store) => store.id));
  const games = picked
    .map((deal) => {
      const detail = details[deal.gameID];
      const offers = (detail?.deals ?? [])
        .filter((offer) => storeIds.has(offer.storeID))
        .map((offer) => ({
          storeId: offer.storeID,
          dealId: offer.dealID,
          price: num(offer.price),
          retailPrice: num(offer.retailPrice),
          savings: Math.round(Number(offer.savings)),
        }))
        .sort((a, b) => a.price - b.price);
      const lowest = detail?.cheapestPriceEver;
      return {
        gameId: deal.gameID,
        steamAppId: deal.steamAppID,
        title: deal.title,
        thumb: deal.thumb,
        metacritic: Number(deal.metacriticScore) || null,
        steamRating: deal.steamRatingText
          ? {
              text: deal.steamRatingText,
              percent: Number(deal.steamRatingPercent),
              count: Number(deal.steamRatingCount),
            }
          : null,
        releaseDate: deal.releaseDate ? new Date(deal.releaseDate * 1000).toISOString() : null,
        dealRating: Number(deal.dealRating),
        offers,
        allTimeLow: lowest
          ? { price: num(lowest.price), date: new Date(lowest.date * 1000).toISOString() }
          : null,
      };
    })
    .filter((game) => game.offers.length > 0);

  await writeJson('deals.json', {
    source: 'CheapShark',
    sourceUrl: 'https://www.cheapshark.com',
    attribution: 'Deals and price history by CheapShark.',
    fetchedAt: new Date().toISOString(),
    currency: 'USD',
    stores: activeStores,
    games,
  });
  log(
    JOB,
    `${games.length} games with ${games.reduce((sum, game) => sum + game.offers.length, 0)} store offers from ${activeStores.length} active stores.`,
  );
}

main().catch((error) => {
  console.error(`[${JOB}] failed: ${error.message}`);
  process.exit(1);
});
