'use client';

/*
 * A query-string parameter as React state, so a page of a list is linkable.
 *
 * The server snapshot is always the fallback, which keeps hydration identical
 * to the static HTML; the browser then reads the real address. Writes use
 * history.replaceState and notify every reader on the page.
 */

import { useCallback, useSyncExternalStore } from 'react';

const EVENT = 'rigready:urlstate';

function subscribe(onChange: () => void) {
  window.addEventListener('popstate', onChange);
  window.addEventListener(EVENT, onChange);
  return () => {
    window.removeEventListener('popstate', onChange);
    window.removeEventListener(EVENT, onChange);
  };
}

export function useQueryParam(name: string, fallback: string): [string, (value: string) => void] {
  const value = useSyncExternalStore(
    subscribe,
    () => new URLSearchParams(window.location.search).get(name) ?? fallback,
    () => fallback,
  );
  const set = useCallback(
    (next: string) => {
      const url = new URL(window.location.href);
      if (next === fallback) url.searchParams.delete(name);
      else url.searchParams.set(name, next);
      window.history.replaceState(window.history.state, '', url);
      window.dispatchEvent(new Event(EVENT));
    },
    [name, fallback],
  );
  return [value, set];
}
