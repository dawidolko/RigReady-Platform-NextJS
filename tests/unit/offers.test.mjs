/*
 * Unit tests for the order of the store offers: the first direction of each
 * column, the second click, and the tie-breakers.
 */

import { test } from 'node:test';
import assert from 'node:assert/strict';
import { DEFAULT_SORT, nextSort, sortOffers } from '../../src/lib/offers.ts';

const offer = (storeName, price, retailPrice, savings) => ({
  storeId: storeName,
  storeName,
  storeIcon: '',
  dealUrl: '',
  price,
  retailPrice,
  savings,
});

const offers = [offer('Steam', 20, 20, 0), offer('GOG', 5, 25, 80), offer('Fanatical', 5, 20, 75)];
const names = (sort) => sortOffers(offers, sort, 'en-GB').map((item) => item.storeName);

test('starts with the lowest price and settles a tie by the store name', () => {
  assert.deepEqual(names(DEFAULT_SORT), ['Fanatical', 'GOG', 'Steam']);
});

test('a new column starts in its natural direction, a second click turns it', () => {
  const saving = nextSort(DEFAULT_SORT, 'saving');
  assert.deepEqual(saving, { column: 'saving', direction: 'descending' });
  assert.deepEqual(names(saving), ['GOG', 'Fanatical', 'Steam']);
  assert.deepEqual(names(nextSort(saving, 'saving')), ['Steam', 'Fanatical', 'GOG']);
  assert.deepEqual(nextSort(saving, 'store'), { column: 'store', direction: 'ascending' });
});

test('equal values keep the cheaper offer first in both directions', () => {
  assert.deepEqual(names({ column: 'retail', direction: 'ascending' }), [
    'Fanatical',
    'Steam',
    'GOG',
  ]);
  assert.deepEqual(names({ column: 'retail', direction: 'descending' }), [
    'GOG',
    'Fanatical',
    'Steam',
  ]);
});

test('leaves the snapshot itself untouched', () => {
  names({ column: 'store', direction: 'ascending' });
  assert.equal(offers[0].storeName, 'Steam');
});
