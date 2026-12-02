/*
 * Layout test in a real browser: nothing may overflow the screen.
 *
 * For each page, theme and width from 320 to 1440 px it checks that the page
 * has no horizontal scroll and that every absolutely or fixed positioned
 * element lies inside the viewport horizontally (items inside a slider track
 * are clipped by the track, which itself must fit). It also opens the mobile
 * drawer and checks that Escape closes it and returns focus to its button.
 *
 *   npm run build && npm run serve
 *   node tests/layout.spec.mjs
 */

import { chromium } from 'playwright';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';

const BASE = process.env.TEST_BASE_URL ?? 'http://localhost:3000';
const deals = JSON.parse(
  readFileSync(join(import.meta.dirname, '..', 'data', 'deals.json'), 'utf8'),
);
const slug = deals.games[0].title
  .normalize('NFKD')
  .replace(/[̀-ͯ]/g, '')
  .toLowerCase()
  .replace(/&/g, ' and ')
  .replace(/[^a-z0-9]+/g, '-')
  .replace(/^-+|-+$/g, '');

const PAGES = [
  '/',
  '/en/',
  '/my-rig/',
  `/games/${slug}/`,
  `/en/games/${slug}/`,
  '/wishlist/',
  '/sources/',
  '/support/',
  '/en/accessibility/',
];
const WIDTHS = [320, 360, 390, 768, 1024, 1440];

const measure = () => {
  const width = window.innerWidth;
  const problems = [];
  if (document.documentElement.scrollWidth > width) {
    problems.push(`scrollWidth ${document.documentElement.scrollWidth} > ${width}`);
  }
  for (const element of document.querySelectorAll('body *')) {
    const style = getComputedStyle(element);
    if (style.position !== 'absolute' && style.position !== 'fixed') continue;
    if (style.display === 'none' || style.visibility === 'hidden') continue;
    const box = element.getBoundingClientRect();
    if (box.width <= 1 || box.height <= 1) continue;
    if (element.closest('.visually-hidden, .skip-link, [aria-hidden="true"]')) continue;
    if (element.closest('.carousel-track')) continue;
    if (box.left < -1 || box.right > width + 1) {
      problems.push(
        `${element.tagName.toLowerCase()}.${String(element.className).slice(0, 40)} ${Math.round(box.left)}..${Math.round(box.right)}`,
      );
    }
  }
  return problems;
};

const browser = await chromium.launch();
let failures = 0;
const cspErrors = [];

function report(name, pass, detail = '') {
  if (!pass) failures += 1;
  console.log(`${pass ? 'PASS' : 'FAIL'}  ${name}${detail ? ` (${detail})` : ''}`);
}

for (const theme of ['light', 'dark']) {
  const context = await browser.newContext({ colorScheme: theme });
  const page = await context.newPage();
  page.on('console', (message) => {
    if (/Content Security Policy|Refused to/i.test(message.text())) cspErrors.push(message.text());
  });
  for (const width of WIDTHS) {
    await page.setViewportSize({ width, height: 800 });
    for (const path of PAGES) {
      await page.goto(`${BASE}${path}`, { waitUntil: 'networkidle' });
      const problems = await page.evaluate(measure);
      if (problems.length > 0) {
        failures += 1;
        console.log(`FAIL  ${theme} ${width}px ${path}: ${problems.slice(0, 4).join('; ')}`);
      }
    }
  }
  await context.close();
}

{
  const context = await browser.newContext();
  const page = await context.newPage();
  await page.setViewportSize({ width: 360, height: 740 });
  await page.goto(`${BASE}/`, { waitUntil: 'networkidle' });
  const button = page.locator('header button[aria-haspopup="dialog"]');
  await button.click();
  const open = await page.locator('dialog.drawer[open]').count();
  const problems = await page.evaluate(measure);
  await page.keyboard.press('Escape');
  const closed = (await page.locator('dialog.drawer[open]').count()) === 0;
  const focused = await button.evaluate((node) => node === document.activeElement);
  const checks = {
    opens: open === 1,
    noOverflowOpen: problems.length === 0,
    escapeCloses: closed,
    focusReturns: focused,
  };
  for (const [name, pass] of Object.entries(checks)) {
    if (!pass) failures += 1;
    console.log(
      `${pass ? 'PASS' : 'FAIL'}  drawer ${name}${name === 'noOverflowOpen' && !pass ? ` ${problems.join('; ')}` : ''}`,
    );
  }
  await page.locator('footer button', { hasText: /top|górę/i }).click();
  await page.waitForFunction(() => window.scrollY === 0, null, { timeout: 5000 }).catch(() => null);
  const top = await page.evaluate(() => window.scrollY);
  if (top !== 0) failures += 1;
  console.log(`${top === 0 ? 'PASS' : 'FAIL'}  footer back to top (scrollY ${top})`);
  await context.close();
}

{
  const context = await browser.newContext();
  const page = await context.newPage();
  await page.setViewportSize({ width: 1280, height: 800 });
  await page.goto(`${BASE}/en/`, { waitUntil: 'networkidle' });
  await page.getByRole('button', { name: 'Next page' }).click();
  const paged = page.url().includes('page=2');
  const cards = await page.locator('#deals .deal-card').count();
  report('pagination moves to page 2 and keeps it in the address', paged && cards === 12);
  await page.goto(`${BASE}/en/sources/`, { waitUntil: 'networkidle' });
  await page.locator('#credits').scrollIntoViewIfNeeded();
  await page.evaluate(() => window.scrollTo(0, document.body.scrollHeight));
  await page.waitForTimeout(500);
  const spy = await page.locator('.section-nav a[aria-current="location"]').first().textContent();
  report(
    'scroll-spy marks the section being read',
    Boolean(spy) && spy !== 'Data sources',
    String(spy),
  );
  await context.close();
}

await browser.close();
if (cspErrors.length > 0) {
  failures += 1;
  console.log(`FAIL  CSP violations: ${[...new Set(cspErrors)].slice(0, 3).join(' | ')}`);
}
console.log(failures === 0 ? 'Layout: no overflow found.' : `Layout: ${failures} problem(s).`);
process.exit(failures === 0 ? 0 : 1);
