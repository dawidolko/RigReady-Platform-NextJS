/*
 * A small external store over localStorage for the build, the price region
 * and the wishlist, read through React's useSyncExternalStore.
 *
 * The server snapshot is empty, so the static HTML and the first client render
 * match; the stored values arrive right after hydration. Changes made in
 * another tab arrive through the storage event.
 */

import {
  BUILD_KEY,
  REGION_KEY,
  WISHLIST_KEY,
  loadBuild,
  loadRegion,
  loadWishlist,
  saveBuild,
  saveRegion,
  saveWishlist,
  type WishItem,
} from './storage.ts';
import { EMPTY_BUILD, type Build, type Currency } from './types.ts';

export type StoredState = {
  ready: boolean;
  build: Build;
  region: Currency | null;
  wishlist: WishItem[];
};

export const SERVER_STATE: StoredState = {
  ready: false,
  build: EMPTY_BUILD,
  region: null,
  wishlist: [],
};

const listeners = new Set<() => void>();
let current: StoredState | null = null;

function emit() {
  for (const listener of listeners) listener();
}

function load(): StoredState {
  return { ready: true, build: loadBuild(), region: loadRegion(), wishlist: loadWishlist() };
}

export function getState(): StoredState {
  if (!current) current = load();
  return current;
}

export function subscribe(listener: () => void): () => void {
  listeners.add(listener);
  const onStorage = (event: StorageEvent) => {
    if (event.key === BUILD_KEY || event.key === REGION_KEY || event.key === WISHLIST_KEY) {
      current = load();
      emit();
    }
  };
  window.addEventListener('storage', onStorage);
  return () => {
    listeners.delete(listener);
    window.removeEventListener('storage', onStorage);
  };
}

export function setBuild(build: Build) {
  current = { ...getState(), build };
  saveBuild(build);
  emit();
}

export function setRegion(region: Currency) {
  current = { ...getState(), region };
  saveRegion(region);
  emit();
}

export function updateWishlist(update: (items: WishItem[]) => WishItem[]) {
  const wishlist = update(getState().wishlist);
  current = { ...getState(), wishlist };
  saveWishlist(wishlist);
  emit();
}
