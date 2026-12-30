/*
 * Price history in a real browser, on the game whose price moved most often:
 * the figures match the price log, the line draws one path per unbroken
 * stretch, the table opens from the keyboard with one row per period, nothing
 * overflows from 320 px up and axe finds nothing with the table open. Motion is
 * reduced, so axe reads the settled colours and not the fade on scroll.
 *
 *   npm run build && npm run serve
 *   node tests/history.spec.mjs
 */

import { chromium } from 'playwright';
import { AxeBuilder } from '@axe-core/playwright';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { slugify } from '../src/lib/assemble.ts';
import { chartLine, priceHistory } from '../src/lib/history.ts';

const BASE = process.env.TEST_BASE_URL ?? 'http://localhost:3000';
const read = (name) =>
  JSON.parse(readFileSync(join(import.meta.dirname, '..', 'data', name), 'utf8'));
const log = read('price-history.json');
const { slug, history } = read('deals.json')
  .games.map((game) => ({
    slug: slugify(game.title),
    history: priceHistory(log, game.steamAppId),
  }))
  .filter((game) => game.history)
  .sort((a, b) => b.history.changes - a.history.changes)[0];

let failed = 0;
function check(name, pass, detail = '') {
  if (!pass) failed += 1;
  console.log(`${pass ? 'PASS' : 'FAIL'}  ${name}${detail ? ` (${detail})` : ''}`);
}

const browser = await chromium.launch();
for (const [path, theme, width] of [
  [`/games/${slug}/`, 'light', 320],
  [`/games/${slug}/`, 'dark', 1440],
  [`/en/games/${slug}/`, 'dark', 390],
  [`/en/games/${slug}/`, 'light', 1440],
]) {
  const context = await browser.newContext({
    colorScheme: theme,
    reducedMotion: 'reduce',
    viewport: { width, height: 900 },
  });
  const page = await context.newPage();
  await page.goto(BASE + path);
  const section = page.locator('#history');
  const view = `${path} ${theme} ${width}`;
  if (history.changes === 0) {
    check(
      `${view}: a price that never moved is a sentence`,
      await section.locator('p').isVisible(),
    );
    await context.close();
    continue;
  }
  const low = await section.locator('dd').first().textContent();
  check(
    `${view}: the lowest price comes from the log`,
    Number(low.replace(/[^\d.,]/g, '').replace(',', '.')) === history.low,
    low,
  );
  const lines = await section.locator('path').count();
  check(`${view}: one line per stretch`, lines === chartLine(history).segments.length, `${lines}`);
  await section.locator('summary').focus();
  await page.keyboard.press('Enter');
  const rows = await section.locator('tbody tr:visible').count();
  check(`${view}: the table opens from the keyboard`, rows === history.periods.length, `${rows}`);
  const wide = await page.evaluate(() => document.documentElement.scrollWidth);
  check(`${view}: no sideways scroll`, wide <= width, `${wide}`);
  const { violations } = await new AxeBuilder({ page })
    .include('#history')
    .withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa'])
    .analyze();
  check(`${view}: axe`, violations.length === 0, violations.map((item) => item.id).join());
  await context.close();
}
await browser.close();
process.exit(failed ? 1 : 0);
