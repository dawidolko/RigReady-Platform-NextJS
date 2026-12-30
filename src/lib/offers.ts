/*
 * Order of the store offers on a game page.
 *
 * The visitor picks a column; equal values fall back to the lower price and
 * then to the store name, so the order never depends on how the snapshot was
 * written. Each column has the direction people expect first: names from A,
 * prices from the lowest, discounts from the deepest.
 */

import type { Offer } from './types.ts';

export type OfferColumn = 'store' | 'price' | 'retail' | 'saving';
export type SortDirection = 'ascending' | 'descending';
export type OfferSort = { column: OfferColumn; direction: SortDirection };

export const DEFAULT_SORT: OfferSort = { column: 'price', direction: 'ascending' };

const FIRST_DIRECTION: Record<OfferColumn, SortDirection> = {
  store: 'ascending',
  price: 'ascending',
  retail: 'ascending',
  saving: 'descending',
};

export function nextSort(current: OfferSort, column: OfferColumn): OfferSort {
  if (current.column !== column) return { column, direction: FIRST_DIRECTION[column] };
  return {
    column,
    direction: current.direction === 'ascending' ? 'descending' : 'ascending',
  };
}

export function sortOffers(offers: readonly Offer[], sort: OfferSort, intl: string): Offer[] {
  const byName = (a: Offer, b: Offer) => a.storeName.localeCompare(b.storeName, intl);
  const compare: Record<OfferColumn, (a: Offer, b: Offer) => number> = {
    store: byName,
    price: (a, b) => a.price - b.price,
    retail: (a, b) => a.retailPrice - b.retailPrice,
    saving: (a, b) => a.savings - b.savings,
  };
  const sign = sort.direction === 'ascending' ? 1 : -1;
  return [...offers].sort(
    (a, b) => sign * compare[sort.column](a, b) || a.price - b.price || byName(a, b),
  );
}
