/*
 * Shape checks for the snapshots in data/: a source that changes its format
 * fails here before it can break the site.
 */

import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';

const root = join(import.meta.dirname, '..', '..');
const read = (name) => JSON.parse(readFileSync(join(root, 'data', name), 'utf8'));

test('deals.json has stores and priced games with Steam app ids', () => {
  const deals = read('deals.json');
  assert.equal(deals.currency, 'USD');
  assert.ok(!Number.isNaN(Date.parse(deals.fetchedAt)));
  assert.ok(deals.stores.length > 0);
  for (const game of deals.games) {
    assert.match(game.steamAppId, /^\d+$/);
    assert.ok(game.offers.length > 0);
    for (const offer of game.offers) {
      assert.equal(typeof offer.price, 'number');
      assert.ok(offer.price >= 0 && offer.price <= offer.retailPrice + 0.01);
      assert.ok(offer.dealId.length > 10);
    }
  }
});

test('price-history.json holds ordered runs that end in the current prices', () => {
  const history = read('price-history.json');
  const deals = read('deals.json');
  assert.deepEqual(history.checks, [...history.checks].sort());
  assert.equal(new Set(history.checks).size, history.checks.length);
  for (const [id, runs] of Object.entries(history.games)) {
    assert.match(id, /^\d+$/);
    let previous = -1;
    for (const [from, to, price] of runs) {
      assert.ok(from > previous && to >= from && to < history.checks.length, id);
      assert.ok(price >= 0, id);
      previous = to;
    }
  }
  if (history.checks.at(-1) !== deals.fetchedAt) return;
  for (const game of deals.games) {
    const last = history.games[game.steamAppId].at(-1);
    assert.equal(last[1], history.checks.length - 1, game.title);
    assert.ok(
      game.offers.some((offer) => offer.price === last[2]),
      game.title,
    );
  }
});

test('steam.json keeps requirement lines as text', () => {
  const steam = read('steam.json');
  const apps = Object.values(steam.apps);
  assert.ok(apps.length > 0);
  for (const app of apps) {
    assert.equal(typeof app.name, 'string');
    if (app.minimum) {
      for (const value of Object.values(app.minimum)) assert.equal(typeof value, 'string');
    }
  }
});

test('steam-prices.json holds prices in the four currencies', () => {
  const prices = read('steam-prices.json');
  for (const currency of ['PLN', 'EUR', 'GBP', 'USD']) {
    const table = prices.regions[currency];
    assert.ok(table && Object.keys(table).length > 0, currency);
    for (const price of Object.values(table)) assert.ok(price.final <= price.initial);
  }
});

test('zbudujkompa.json carries attribution, a commit and scored parts', () => {
  const zk = read('zbudujkompa.json');
  assert.match(zk.commit, /^[0-9a-f]{40}$/);
  assert.match(zk.attribution, /ZbudujKompa/);
  assert.ok(zk.cpus.every((cpu) => cpu.gamingScore > 0));
  assert.ok(zk.gpus.every((gpu) => gpu.performanceScore > 0));
});
