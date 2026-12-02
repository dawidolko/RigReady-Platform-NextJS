/*
 * Joins the snapshots in data/ into the list of games the site shows.
 *
 * Pure: it receives the parsed JSON and returns `Game` objects, so the unit
 * tests run it on the real snapshot without a build. Deal links go through
 * CheapShark's redirect, as its terms ask. Games keep the order of CheapShark's
 * deal rating.
 */

import { cpuTiers, gpuTiers } from './hardware/tiers.ts';
import { matchTier, mentionsSsd, parseMemoryGb, parseStorageGb } from './hardware/match.ts';
import type { Catalogue } from './hardware/catalogue.ts';
import type { Currency, Game, HistoryLow, RegionalPrice, Spec } from './types.ts';

type RawRequirements = Partial<
  Record<'os' | 'processor' | 'graphics' | 'memory' | 'storage' | 'notes', string>
>;

export type DealsSnapshot = {
  fetchedAt: string;
  stores: { id: string; name: string; icon: string }[];
  games: {
    gameId: string;
    steamAppId: string;
    title: string;
    thumb: string;
    metacritic: number | null;
    steamRating: Game['steamRating'];
    dealRating: number;
    offers: {
      storeId: string;
      dealId: string;
      price: number;
      retailPrice: number;
      savings: number;
    }[];
    allTimeLow: Game['allTimeLow'];
  }[];
};

export type SteamSnapshot = {
  updatedAt: string;
  apps: Record<
    string,
    {
      name: string;
      headerImage: string | null;
      genres: string[];
      releaseDate: string | null;
      releaseIso?: string | null;
      shortDescription?: string | null;
      pl?: { genres: string[]; shortDescription: string | null } | null;
      developers: string[];
      minimum: RawRequirements | null;
      recommended: RawRequirements | null;
      fetchedAt: string;
    }
  >;
};

export type SteamPricesSnapshot = {
  fetchedAt: string;
  regions: Partial<Record<Currency, Record<string, RegionalPrice>>>;
};

export type ItadSnapshot = {
  connected: boolean;
  fetchedAt: string | null;
  lows: Record<string, Partial<Record<Currency, HistoryLow>>>;
};

export function slugify(title: string): string {
  return (
    title
      .normalize('NFKD')
      .replace(/[̀-ͯ]/g, '')
      .toLowerCase()
      .replace(/&/g, ' and ')
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-+|-+$/g, '')
      .slice(0, 80) || 'game'
  );
}

export function buildSpec(raw: RawRequirements | null, catalogue: Catalogue): Spec | null {
  if (!raw) return null;
  const cpu = matchTier(raw.processor, cpuTiers, catalogue.scoreOf);
  const gpu = matchTier(raw.graphics, gpuTiers, catalogue.scoreOf);
  return {
    cpu: raw.processor
      ? {
          text: raw.processor,
          score: cpu?.score ?? null,
          matched: cpu?.matched ?? [],
          generic: cpu?.generic ?? false,
        }
      : null,
    gpu: raw.graphics
      ? {
          text: raw.graphics,
          score: gpu?.score ?? null,
          matched: gpu?.matched ?? [],
          generic: gpu?.generic ?? false,
        }
      : null,
    ramGb: parseMemoryGb(raw.memory, raw.notes),
    storageGb: parseStorageGb(raw.storage),
    ssd: mentionsSsd(raw.storage, raw.notes),
    os: raw.os ?? null,
    memoryText: raw.memory ?? null,
    storageText: raw.storage ?? null,
  };
}

export function assembleGames(
  deals: DealsSnapshot,
  steam: SteamSnapshot,
  prices: SteamPricesSnapshot,
  itad: ItadSnapshot,
  catalogue: Catalogue,
): Game[] {
  const stores = new Map(deals.stores.map((store) => [store.id, store]));
  const used = new Set<string>();
  const games: Game[] = [];

  for (const deal of deals.games) {
    const app = steam.apps[deal.steamAppId];
    let slug = slugify(deal.title);
    if (used.has(slug)) slug = `${slug}-${deal.gameId}`;
    used.add(slug);

    const regional: Game['regional'] = {};
    for (const [currency, table] of Object.entries(prices.regions)) {
      const price = table?.[deal.steamAppId];
      if (price) regional[currency as Currency] = price;
    }

    games.push({
      slug,
      gameId: deal.gameId,
      steamAppId: deal.steamAppId,
      title: deal.title,
      image: app?.headerImage ?? deal.thumb,
      genres: app?.genres ?? [],
      genresPl: app?.pl?.genres ?? [],
      released: app?.releaseDate ?? null,
      releasedIso: app?.releaseIso ?? null,
      description: app?.shortDescription ?? null,
      descriptionPl: app?.pl?.shortDescription ?? null,
      developers: app?.developers ?? [],
      metacritic: deal.metacritic,
      steamRating: deal.steamRating,
      dealRating: deal.dealRating,
      offers: deal.offers
        .filter((offer) => stores.has(offer.storeId))
        .map((offer) => ({
          storeId: offer.storeId,
          storeName: stores.get(offer.storeId)!.name,
          storeIcon: stores.get(offer.storeId)!.icon,
          dealUrl: `https://www.cheapshark.com/redirect?dealID=${offer.dealId}`,
          price: offer.price,
          retailPrice: offer.retailPrice,
          savings: offer.savings,
        })),
      allTimeLow: deal.allTimeLow,
      regional,
      itadLows: itad.connected ? (itad.lows[deal.steamAppId] ?? null) : null,
      minimum: buildSpec(app?.minimum ?? null, catalogue),
      recommended: buildSpec(app?.recommended ?? null, catalogue),
    });
  }
  return games.filter((game) => game.offers.length > 0);
}
