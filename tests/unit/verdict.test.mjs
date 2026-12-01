/*
 * Unit tests for the verdict and the upgrade path, on hand-made specs and on
 * the real snapshot in data/.
 */

import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { checkGame, scoreLookup } from '../../src/lib/verdict.ts';
import { planUpgrade } from '../../src/lib/upgrade.ts';
import { createCatalogue } from '../../src/lib/hardware/catalogue.ts';
import { assembleGames } from '../../src/lib/assemble.ts';

const root = join(import.meta.dirname, '..', '..');
const read = (name) => JSON.parse(readFileSync(join(root, 'data', name), 'utf8'));
const catalogue = createCatalogue(read('zbudujkompa.json'));
const scores = scoreLookup(catalogue.cpuOptions, catalogue.gpuOptions);

const spec = (cpu, gpu, ramGb) => ({
  cpu: { score: cpu },
  gpu: { score: gpu },
  ramGb,
  storageGb: 50,
});

const game = { minimum: spec(30, 14, 8), recommended: spec(45, 30, 16) };

test('a strong build runs well', () => {
  const result = checkGame(
    game,
    { cpu: 'ryzen-5-7600', gpu: 'rtx-5060', ramGb: 32, storageGb: null },
    scores,
  );
  assert.equal(result.verdict, 'great');
  assert.equal(result.parts.find((part) => part.part === 'storage').status, 'unknown');
});

test('a build between minimum and recommended runs', () => {
  const result = checkGame(
    game,
    { cpu: 'ryzen-5-3600', gpu: 'gtx-1060', ramGb: 16, storageGb: 100 },
    scores,
  );
  assert.equal(result.verdict, 'ok');
});

test('one weak part puts the game below minimum', () => {
  const result = checkGame(
    game,
    { cpu: 'ryzen-5-7600', gpu: 'gtx-750-ti', ramGb: 16, storageGb: null },
    scores,
  );
  assert.equal(result.verdict, 'no');
  assert.equal(result.parts.find((part) => part.part === 'gpu').status, 'below');
});

test('no build gives the "set your rig" state', () => {
  const result = checkGame(game, { cpu: null, gpu: null, ramGb: null, storageGb: null }, scores);
  assert.equal(result.verdict, 'nobuild');
});

test('the upgrade path names the cheapest catalogue card that clears the minimum', () => {
  const build = { cpu: 'ryzen-5-7600', gpu: 'gtx-750-ti', ramGb: 16, storageGb: null };
  const result = checkGame(game, build, scores);
  const now = Date.parse('2026-12-01');
  const plan = planUpgrade(game, result, build.cpu, catalogue.parts, now, 45);
  assert.equal(plan.target, 'minimum');
  assert.equal(plan.picks.length, 1);
  const pick = plan.picks[0];
  assert.equal(pick.part, 'gpu');
  const cheaper = catalogue.parts.filter(
    (part) =>
      part.kind === 'gpu' &&
      part.score >= 14 * 0.95 &&
      part.price &&
      part.price.min < pick.price.min,
  );
  assert.equal(cheaper.length, 0);
});

test('a processor upgrade stays on the socket of a catalogue processor', () => {
  const heavy = { minimum: spec(80, 10, 8), recommended: null };
  const build = { cpu: 'ryzen-5-5500', gpu: 'rtx-5060', ramGb: 16, storageGb: null };
  const result = checkGame(heavy, build, scores);
  const plan = planUpgrade(heavy, result, build.cpu, catalogue.parts, Date.parse('2026-12-01'), 45);
  assert.ok(plan.picks.every((pick) => pick.item.socket === 'am4'));
});

test('the real snapshot assembles into games with requirements and CheapShark redirect links', () => {
  const games = assembleGames(
    read('deals.json'),
    read('steam.json'),
    read('steam-prices.json'),
    read('itad.json'),
    catalogue,
  );
  assert.ok(games.length > 20);
  const slugs = new Set(games.map((item) => item.slug));
  assert.equal(slugs.size, games.length);
  for (const item of games) {
    for (const offer of item.offers)
      assert.match(offer.dealUrl, /^https:\/\/www\.cheapshark\.com\/redirect\?dealID=/);
  }
  const withRequirements = games.filter((item) => item.minimum?.gpu?.score != null);
  assert.ok(withRequirements.length / games.length > 0.6);
});
