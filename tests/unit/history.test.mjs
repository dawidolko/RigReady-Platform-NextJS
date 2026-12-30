/*
 * Unit tests for the price log and the chart line: runs grow and split at the
 * right checks, a missing game leaves a break, old checks are dropped, and the
 * line starts at zero and keeps the breaks.
 */

import { test } from 'node:test';
import assert from 'node:assert/strict';
import { addSnapshot, emptyLog, serialize } from '../../scripts/fetch/price-log.mjs';
import { chartLine, priceHistory } from '../../src/lib/history.ts';

const at = (day) => `2026-12-${String(day).padStart(2, '0')}T06:00:00.000Z`;
const snapshot = (day, prices) => ({
  fetchedAt: at(day),
  games: Object.entries(prices).map(([steamAppId, list]) => ({
    steamAppId,
    offers: list.map((price) => ({ price })),
  })),
});
const build = (...snapshots) => snapshots.reduce((log, item) => addSnapshot(log, item), emptyLog());

test('a run grows while the lowest price stays and a new price starts a new run', () => {
  const log = build(
    snapshot(1, { 10: [9, 5] }),
    snapshot(2, { 10: [5, 7] }),
    snapshot(3, { 10: [4] }),
  );
  assert.deepEqual(log.games['10'], [
    [0, 1, 5],
    [2, 2, 4],
  ]);
});

test('a game missing from a snapshot gets a new run even at the same price', () => {
  const log = build(
    snapshot(1, { 10: [5] }),
    snapshot(2, { 20: [1] }),
    snapshot(3, { 10: [5], 20: [1] }),
  );
  assert.deepEqual(log.games['10'], [
    [0, 0, 5],
    [2, 2, 5],
  ]);
  const history = priceHistory(log, '10');
  assert.equal(history.gaps, true);
  assert.equal(history.changes, 0);
  assert.equal(history.checks, 2);
  assert.equal(chartLine(history).segments.length, 2);
});

test('the same snapshot is not added twice', () => {
  const log = build(snapshot(1, { 10: [5] }));
  assert.equal(addSnapshot(log, snapshot(1, { 10: [3] })), log);
});

test('checks older than the limit are dropped and runs move with them', () => {
  const log = [1, 2, 10, 11].reduce(
    (all, day) => addSnapshot(all, snapshot(day, { 10: [day < 10 ? 5 : 6] }), 5),
    emptyLog(),
  );
  assert.deepEqual(log.checks, [at(10), at(11)]);
  assert.deepEqual(log.games['10'], [[0, 1, 6]]);
});

test('a price lasts until the check that found the next one', () => {
  const history = priceHistory(
    build(snapshot(1, { 10: [8] }), snapshot(3, { 10: [4] }), snapshot(5, { 10: [4] })),
    '10',
  );
  assert.deepEqual(
    history.periods.map(({ from, to, price }) => [from, to, price]),
    [
      [at(1), at(3), 8],
      [at(3), at(5), 4],
    ],
  );
  assert.equal(history.low, 4);
  assert.equal(history.high, 8);
  const chart = chartLine(history);
  assert.deepEqual(chart.ticks, [0, 2, 4, 6, 8]);
  assert.deepEqual(chart.segments, ['M0.00 0.00 H50.00 V50.00 H100.00']);
});

test('a free game still has a scale', () => {
  const history = priceHistory(build(snapshot(1, { 10: [0] })), '10');
  assert.equal(chartLine(history).top, 0.5);
  assert.equal(priceHistory(emptyLog(), '10'), null);
});

test('the file reads back as the same log', () => {
  const log = build(snapshot(1, { 10: [5] }), snapshot(2, { 10: [4], 20: [1] }));
  const { checks, games } = JSON.parse(serialize(log));
  assert.deepEqual({ checks, games }, log);
});
