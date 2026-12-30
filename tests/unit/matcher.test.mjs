/*
 * Unit tests for reading Steam requirement text: model matching, the
 * "either part is enough" rule, generic fallbacks, and memory and storage
 * parsing.
 */

import { test } from 'node:test';
import assert from 'node:assert/strict';
import {
  matchTier,
  parseMemoryGb,
  parseStorageGb,
  mentionsSsd,
} from '../../src/lib/hardware/match.ts';
import { cpuTiers, gpuTiers } from '../../src/lib/hardware/tiers.ts';

const scoreOf = (entry) => entry.score ?? 50;

test('reads two alternative graphics cards and keeps the easier one', () => {
  const result = matchTier(
    'NVIDIA GeForce GTX 1060 6GB / AMD Radeon RX 580 8GB',
    gpuTiers,
    scoreOf,
  );
  assert.deepEqual(result.matched.sort(), ['GeForce GTX 1060', 'Radeon RX 580']);
  assert.equal(result.score, 13);
  assert.equal(result.generic, false);
});

test('tells a Ti and Super apart from the base card', () => {
  assert.deepEqual(matchTier('GeForce GTX 1660 Ti', gpuTiers, scoreOf).matched, [
    'GeForce GTX 1660 Ti',
  ]);
  assert.deepEqual(matchTier('RTX 2070 SUPER', gpuTiers, scoreOf).matched, [
    'GeForce RTX 2070 Super',
  ]);
  assert.deepEqual(matchTier('Radeon RX 6800-XT (16GiB)', gpuTiers, scoreOf).matched, [
    'Radeon RX 6800 XT',
  ]);
});

test('reads Intel and Ryzen model numbers with suffixes and odd dashes', () => {
  assert.deepEqual(matchTier('Intel Core i5‑7500', cpuTiers, scoreOf).matched, [
    'Core i5-7400 / 7500',
  ]);
  assert.deepEqual(matchTier('AMD Ryzen 7 5800 X3D', cpuTiers, scoreOf).matched, [
    'Ryzen 7 5800X3D',
  ]);
  assert.deepEqual(matchTier('Ryzen 5 1600X', cpuTiers, scoreOf).matched, ['Ryzen 5 1600 / 1600X']);
});

test('keeps Radeon and Intel model numbers apart from the GeForce ones', () => {
  const card = (text) => matchTier(text, gpuTiers, scoreOf)?.matched;
  assert.deepEqual(card('AMD Radeon RX 460'), ['Radeon RX 460']);
  assert.deepEqual(card('NVIDIA GTX 470'), ['GeForce GTX 460 / 470 / 480']);
  assert.deepEqual(card('Radeon 380'), ['Radeon R9 380']);
  assert.deepEqual(card('Intel HD Graphics 4000'), ['Intel HD Graphics 4000 / 4400 / 4600']);
  assert.equal(card('AMD Radeon HD 5000 series'), undefined);
});

test('reads laptop parts as laptop parts', () => {
  const processor = (text) => matchTier(text, cpuTiers, scoreOf).matched;
  assert.deepEqual(processor('Intel i7-7700HQ or equivalent'), ['Core i7-7700HQ']);
  assert.deepEqual(processor('Intel Core i5-8300H, 2.30 GHz'), ['Core i5-8300H']);
  assert.deepEqual(processor('AMD Ryzen 5 2500U'), ['Ryzen 2000 / 3000 U series (laptop)']);
  assert.deepEqual(matchTier('GeForce GTX 1050M', gpuTiers, scoreOf).matched, [
    'GeForce GTX 1050 (laptop)',
  ]);
});

test('does not take "not onboard" for integrated graphics', () => {
  const result = matchTier('DirectX 9 compatible video card (not onboard)', gpuTiers, scoreOf);
  assert.deepEqual(result.matched, ['Any DirectX 9-12 or OpenGL card']);
});

test('falls back to a generic class only when no model is named', () => {
  const vague = matchTier('2.4 GHz Dual Core Processor', cpuTiers, scoreOf);
  assert.equal(vague.generic, true);
  assert.deepEqual(vague.matched, ['Dual core']);
  const named = matchTier('Intel Core i5-8400 3.2 GHz', cpuTiers, scoreOf);
  assert.equal(named.generic, false);
});

test('returns null when nothing can be read', () => {
  assert.equal(matchTier('1280 x 720 or Greater Resolution', gpuTiers, scoreOf), null);
  assert.equal(matchTier(undefined, gpuTiers, scoreOf), null);
});

test('parses memory from the memory line or the notes', () => {
  assert.equal(parseMemoryGb('8 GB RAM'), 8);
  assert.equal(parseMemoryGb('512 MB RAM'), 0.5);
  assert.equal(parseMemoryGb(undefined, 'RAM: 16 GB (2x8); SSD Recommended'), 16);
  assert.equal(parseMemoryGb(undefined, undefined), null);
});

test('parses storage and spots an SSD requirement', () => {
  assert.equal(parseStorageGb('65 GB available space'), 65);
  assert.equal(parseStorageGb('60 SSD GB available space'), 60);
  assert.equal(parseStorageGb('1500 MB available space'), 1.46);
  assert.equal(mentionsSsd('50 GB', 'SSD required'), true);
});
