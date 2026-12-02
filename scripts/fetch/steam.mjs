/*
 * Data job: system requirements and regional prices from the Steam store.
 *
 * The Steam store's appdetails endpoint is public but unofficial, so this job
 * treats it gently: one request every 1.6 seconds, well under the roughly 200
 * requests per five minutes the store tolerates, and a cache in
 * data/steam.json that keeps each game's requirements for seven days before
 * asking again. Requirements are stored as the labelled lines Steam shows
 * (processor, graphics, memory, storage); the site maps them onto hardware
 * tiers at build time. A second request with l=polish keeps the store's own
 * Polish genre names and short description for the Polish pages; Steam sends
 * the English text back when a game has no Polish one, so a description equal
 * to the English one is stored as missing. Regional prices for PLN, EUR, GBP and USD come from the
 * same endpoint with the price_overview filter, which answers many games in
 * one request. Output: data/steam.json and data/steam-prices.json.
 *
 *   node scripts/fetch/steam.mjs
 */

import { chunk, fetchJson, log, readJson, sleep, writeJson } from './lib.mjs';

const JOB = 'steam';
const API = 'https://store.steampowered.com/api/appdetails';
const PAUSE_MS = 1600;
const FRESH_DAYS = 7;
const KEEP_DAYS = 30;
const DAY_MS = 24 * 60 * 60 * 1000;

const REGIONS = [
  { currency: 'PLN', cc: 'pl' },
  { currency: 'EUR', cc: 'de' },
  { currency: 'GBP', cc: 'gb' },
  { currency: 'USD', cc: 'us' },
];

const LABELS = {
  os: /^(os|operating system)/i,
  processor: /^(processor|cpu)/i,
  graphics: /^(graphics|video card|gpu|video)/i,
  memory: /^(memory|ram)/i,
  storage: /^(storage|hard drive|hard disk|disk space|hdd|free disk space)/i,
  directx: /^directx/i,
  notes: /^(additional notes|notes|other requirements|additional)/i,
};

export function stripHtml(html) {
  return html
    .replace(/<br\s*\/?>/gi, ' ')
    .replace(/<[^>]+>/g, '')
    .replace(/&nbsp;/g, ' ')
    .replace(/&amp;/g, '&')
    .replace(/&reg;|®/g, '')
    .replace(/&trade;|™/g, '')
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'")
    .replace(/\s+/g, ' ')
    .trim();
}

export function parseRequirementBlock(html) {
  if (typeof html !== 'string' || html.trim() === '') return null;
  const result = {};
  const pattern = /<strong>\s*([^<:]+?)\s*:?\s*<\/strong>\s*:?([\s\S]*?)(?=<strong>|<\/li>|$)/gi;
  for (const match of html.matchAll(pattern)) {
    const label = match[1].trim();
    const value = stripHtml(match[2]);
    if (!value) continue;
    const key = Object.keys(LABELS).find((name) => LABELS[name].test(label));
    if (key && !result[key]) result[key] = value;
  }
  return Object.keys(result).length > 0 ? result : null;
}

export function isoDate(text) {
  if (typeof text !== 'string' || !/\d{4}/.test(text)) return null;
  const time = Date.parse(`${text} UTC`);
  if (Number.isNaN(time)) return null;
  return new Date(time).toISOString().slice(0, 10);
}

async function fetchPolish(appId) {
  const body = await fetchJson(`${API}?appids=${appId}&l=polish&cc=pl`);
  const data = body?.[appId]?.success ? body[appId].data : null;
  if (!data) return null;
  return {
    genres: (data.genres ?? []).map((genre) => genre.description),
    shortDescription: data.short_description ? stripHtml(data.short_description) : null,
  };
}

async function fetchDetails(appId) {
  const body = await fetchJson(`${API}?appids=${appId}&l=english&cc=us`);
  const entry = body?.[appId];
  if (!entry?.success || !entry.data) return null;
  const data = entry.data;
  const requirements = Array.isArray(data.pc_requirements) ? {} : (data.pc_requirements ?? {});
  const shortDescription = data.short_description ? stripHtml(data.short_description) : null;
  await sleep(PAUSE_MS);
  const polish = await fetchPolish(appId).catch(() => null);
  return {
    appId,
    name: data.name,
    headerImage: data.header_image ?? null,
    genres: (data.genres ?? []).map((genre) => genre.description),
    releaseDate: data.release_date?.date ?? null,
    releaseIso: isoDate(data.release_date?.date),
    developers: data.developers ?? [],
    shortDescription,
    pl: polish
      ? {
          genres: polish.genres,
          shortDescription:
            polish.shortDescription && polish.shortDescription !== shortDescription
              ? polish.shortDescription
              : null,
        }
      : null,
    minimum: parseRequirementBlock(requirements.minimum),
    recommended: parseRequirementBlock(requirements.recommended),
  };
}

async function main() {
  const deals = await readJson('deals.json');
  if (!deals) throw new Error('data/deals.json is missing; run the CheapShark job first');
  const wanted = [...new Set(deals.games.map((game) => game.steamAppId))];

  const cache = (await readJson('steam.json'))?.apps ?? {};
  const now = Date.now();
  let fetched = 0;
  let failed = 0;
  for (const appId of wanted) {
    const cached = cache[appId];
    if (cached?.pl && now - Date.parse(cached.fetchedAt) < FRESH_DAYS * DAY_MS) continue;
    try {
      const details = await fetchDetails(appId);
      if (details) {
        cache[appId] = { ...details, fetchedAt: new Date().toISOString() };
        fetched += 1;
      }
    } catch (error) {
      failed += 1;
      log(JOB, `app ${appId} skipped: ${error.message}`);
    }
    await sleep(PAUSE_MS);
  }

  const wantedSet = new Set(wanted);
  for (const [appId, entry] of Object.entries(cache)) {
    if (!wantedSet.has(appId) && now - Date.parse(entry.fetchedAt) > KEEP_DAYS * DAY_MS) {
      delete cache[appId];
    }
  }
  const sortedApps = Object.fromEntries(
    Object.entries(cache).sort(([a], [b]) => Number(a) - Number(b)),
  );
  await writeJson('steam.json', {
    source: 'Steam store',
    sourceUrl: 'https://store.steampowered.com',
    attribution:
      'System requirements and regional prices from the Steam store. Steam is a trademark of Valve Corporation.',
    updatedAt: new Date().toISOString(),
    apps: sortedApps,
  });
  log(
    JOB,
    `${fetched} games read, ${failed} failed, ${Object.keys(sortedApps).length} in the cache.`,
  );

  const regions = {};
  for (const region of REGIONS) {
    regions[region.currency] = {};
    for (const ids of chunk(wanted, 40)) {
      try {
        const body = await fetchJson(
          `${API}?appids=${ids.join(',')}&filters=price_overview&cc=${region.cc}`,
        );
        for (const id of ids) {
          const overview = body?.[id]?.success ? body[id].data?.price_overview : undefined;
          if (overview && overview.currency === region.currency) {
            regions[region.currency][id] = {
              final: overview.final / 100,
              initial: overview.initial / 100,
              discount: overview.discount_percent,
            };
          }
        }
      } catch (error) {
        log(JOB, `${region.currency} prices skipped for a batch: ${error.message}`);
      }
      await sleep(PAUSE_MS);
    }
  }
  await writeJson('steam-prices.json', {
    source: 'Steam store',
    sourceUrl: 'https://store.steampowered.com',
    fetchedAt: new Date().toISOString(),
    regions,
  });
  log(
    JOB,
    `regional prices: ${REGIONS.map((region) => `${region.currency} ${Object.keys(regions[region.currency]).length}`).join(', ')}.`,
  );
}

if (import.meta.url === `file://${process.argv[1]}`) {
  main().catch((error) => {
    console.error(`[${JOB}] failed: ${error.message}`);
    process.exit(1);
  });
}
