/*
 * What RigReady keeps in this browser: the build, the price region and the
 * wishlist. Nothing is sent anywhere. Every access is guarded because storage
 * can be blocked or full, and every read is validated because it may have
 * been written by an older version.
 */

import { CURRENCIES, EMPTY_BUILD, type Build, type Currency } from './types.ts';

export const BUILD_KEY = 'rigready:build';
export const REGION_KEY = 'rigready:region';
export const WISHLIST_KEY = 'rigready:wishlist';

export type WishItem = {
  gameId: string;
  slug: string;
  title: string;
  target: number | null;
  currency: Currency;
  addedAt: string;
};

function read(key: string): unknown {
  try {
    const raw = localStorage.getItem(key);
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
}

function write(key: string, value: unknown): void {
  try {
    if (value === null) localStorage.removeItem(key);
    else localStorage.setItem(key, JSON.stringify(value));
  } catch {
    return;
  }
}

const positive = (value: unknown): number | null =>
  typeof value === 'number' && Number.isFinite(value) && value > 0 ? value : null;

export function parseBuild(value: unknown): Build {
  if (!value || typeof value !== 'object') return EMPTY_BUILD;
  const raw = value as Record<string, unknown>;
  return {
    cpu: typeof raw.cpu === 'string' ? raw.cpu : null,
    gpu: typeof raw.gpu === 'string' ? raw.gpu : null,
    ramGb: positive(raw.ramGb),
    storageGb: positive(raw.storageGb),
  };
}

export function parseWishlist(value: unknown): WishItem[] {
  if (!Array.isArray(value)) return [];
  return value.flatMap((item) => {
    if (!item || typeof item !== 'object') return [];
    const raw = item as Record<string, unknown>;
    if (
      typeof raw.gameId !== 'string' ||
      typeof raw.slug !== 'string' ||
      typeof raw.title !== 'string'
    ) {
      return [];
    }
    const currency = CURRENCIES.includes(raw.currency as Currency)
      ? (raw.currency as Currency)
      : 'USD';
    return [
      {
        gameId: raw.gameId,
        slug: raw.slug,
        title: raw.title,
        target: positive(raw.target),
        currency,
        addedAt: typeof raw.addedAt === 'string' ? raw.addedAt : new Date(0).toISOString(),
      },
    ];
  });
}

export const loadBuild = () => parseBuild(read(BUILD_KEY));
export const saveBuild = (build: Build) => write(BUILD_KEY, build);
export const loadWishlist = () => parseWishlist(read(WISHLIST_KEY));
export const saveWishlist = (items: WishItem[]) => write(WISHLIST_KEY, items.length ? items : null);

export function loadRegion(): Currency | null {
  const value = read(REGION_KEY);
  return CURRENCIES.includes(value as Currency) ? (value as Currency) : null;
}

export const saveRegion = (currency: Currency) => write(REGION_KEY, currency);
