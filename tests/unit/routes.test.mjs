/*
 * Unit tests for the route map: every page has a partner in the other
 * language, and the language switch keeps the visitor on the same page.
 */

import { test } from 'node:test';
import assert from 'node:assert/strict';
import { alternatePath, PAGES, localeOf } from '../../src/lib/routes.ts';

test('every page maps to its partner and back', () => {
  for (const paths of Object.values(PAGES)) {
    assert.equal(alternatePath(paths.pl, 'en'), paths.en);
    assert.equal(alternatePath(paths.en, 'pl'), paths.pl);
  }
});

test('game pages keep their slug across languages', () => {
  assert.equal(alternatePath('/games/hades/', 'en'), '/en/games/hades/');
  assert.equal(alternatePath('/en/games/hades', 'pl'), '/games/hades/');
});

test('the locale is read from the path', () => {
  assert.equal(localeOf('/en/'), 'en');
  assert.equal(localeOf('/sources/'), 'pl');
  assert.equal(alternatePath('/unknown/', 'en'), '/en/');
});
