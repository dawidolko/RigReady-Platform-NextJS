/*
 * Build-time access to the snapshots in data/.
 *
 * Imported only by server components and metadata routes: the JSON is read
 * when the static export is built, and pages pass the browser just what it
 * needs.
 */

import deals from '../../data/deals.json';
import itad from '../../data/itad.json';
import steamPrices from '../../data/steam-prices.json';
import steam from '../../data/steam.json';
import zbudujkompa from '../../data/zbudujkompa.json';
import {
  assembleGames,
  type DealsSnapshot,
  type ItadSnapshot,
  type SteamPricesSnapshot,
  type SteamSnapshot,
} from './assemble.ts';
import { createCatalogue, type ZbudujKompaSnapshot } from './hardware/catalogue.ts';
import type { SourceStatus } from './types.ts';

export const catalogue = createCatalogue(zbudujkompa as ZbudujKompaSnapshot);

export const games = assembleGames(
  deals as DealsSnapshot,
  steam as unknown as SteamSnapshot,
  steamPrices as SteamPricesSnapshot,
  itad as ItadSnapshot,
  catalogue,
);

export const stores = (deals as DealsSnapshot).stores;

export function gameBySlug(slug: string) {
  return games.find((game) => game.slug === slug);
}

export const sources: Record<'cheapshark' | 'steam' | 'zbudujkompa' | 'itad', SourceStatus> = {
  cheapshark: {
    name: 'CheapShark',
    url: 'https://www.cheapshark.com',
    updatedAt: deals.fetchedAt,
    connected: true,
  },
  steam: {
    name: 'Steam',
    url: 'https://store.steampowered.com',
    updatedAt: steamPrices.fetchedAt,
    connected: true,
  },
  zbudujkompa: {
    name: 'ZbudujKompa',
    url: 'https://zbudujkompa.dawidolko.pl',
    updatedAt: zbudujkompa.fetchedAt,
    connected: true,
  },
  itad: {
    name: 'IsThereAnyDeal',
    url: 'https://isthereanydeal.com',
    updatedAt: itad.fetchedAt,
    connected: itad.connected,
  },
};

export const snapshotStats = {
  games: games.length,
  offers: games.reduce((sum, game) => sum + game.offers.length, 0),
  stores: stores.length,
  withRequirements: games.filter((game) => game.minimum).length,
  catalogueCommit: catalogue.commit,
};
