'use client';

/*
 * Browser state shared by every page: the visitor's build, the price region
 * and the wishlist, kept in localStorage through the external store in
 * lib/browser-store. Until `ready` is true the pages render the same markup
 * as the static HTML, so hydration never mismatches.
 */

import { createContext, useCallback, useContext, useMemo, useSyncExternalStore } from 'react';
import {
  SERVER_STATE,
  getState,
  setBuild,
  setRegion,
  subscribe,
  updateWishlist,
} from '@/lib/browser-store';
import { translator, type Translate } from '@/lib/i18n';
import type { Locale } from '@/lib/routes';
import type { WishItem } from '@/lib/storage';
import type { Build, Currency, HardwareOption } from '@/lib/types';
import { scoreLookup, type ScoreLookup } from '@/lib/verdict';

type AppState = {
  locale: Locale;
  t: Translate;
  ready: boolean;
  build: Build;
  setBuild: (build: Build) => void;
  region: Currency;
  setRegion: (currency: Currency) => void;
  wishlist: WishItem[];
  toggleWish: (item: Omit<WishItem, 'addedAt' | 'target' | 'currency'>) => void;
  setWishTarget: (gameId: string, target: number | null) => void;
  removeWish: (gameId: string) => void;
  scores: ScoreLookup;
  cpuOptions: HardwareOption[];
  gpuOptions: HardwareOption[];
};

const Context = createContext<AppState | null>(null);

const serverState = () => SERVER_STATE;

export function AppStateProvider({
  locale,
  cpuOptions,
  gpuOptions,
  children,
}: {
  locale: Locale;
  cpuOptions: HardwareOption[];
  gpuOptions: HardwareOption[];
  children: React.ReactNode;
}) {
  const stored = useSyncExternalStore(subscribe, getState, serverState);
  const region: Currency = stored.region ?? (locale === 'pl' ? 'PLN' : 'USD');

  const toggleWish = useCallback<AppState['toggleWish']>(
    (item) =>
      updateWishlist((items) =>
        items.some((entry) => entry.gameId === item.gameId)
          ? items.filter((entry) => entry.gameId !== item.gameId)
          : [
              ...items,
              { ...item, target: null, currency: region, addedAt: new Date().toISOString() },
            ],
      ),
    [region],
  );

  const setWishTarget = useCallback<AppState['setWishTarget']>(
    (gameId, target) =>
      updateWishlist((items) =>
        items.map((entry) =>
          entry.gameId === gameId ? { ...entry, target, currency: region } : entry,
        ),
      ),
    [region],
  );

  const removeWish = useCallback(
    (gameId: string) => updateWishlist((items) => items.filter((entry) => entry.gameId !== gameId)),
    [],
  );

  const scores = useMemo(() => scoreLookup(cpuOptions, gpuOptions), [cpuOptions, gpuOptions]);

  const value = useMemo<AppState>(
    () => ({
      locale,
      t: translator(locale),
      ready: stored.ready,
      build: stored.build,
      setBuild,
      region,
      setRegion,
      wishlist: stored.wishlist,
      toggleWish,
      setWishTarget,
      removeWish,
      scores,
      cpuOptions,
      gpuOptions,
    }),
    [locale, stored, region, toggleWish, setWishTarget, removeWish, scores, cpuOptions, gpuOptions],
  );

  return <Context.Provider value={value}>{children}</Context.Provider>;
}

export function useApp(): AppState {
  const value = useContext(Context);
  if (!value) throw new Error('useApp must be used inside AppStateProvider');
  return value;
}
