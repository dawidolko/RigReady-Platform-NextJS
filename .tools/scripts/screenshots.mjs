/*
 * Takes the README screenshots from the served export with Playwright, at
 * desktop and mobile widths in both themes, converts them to WebP and builds
 * the README banner from the desktop dark home page. It also fails when any
 * page scrolls sideways at 360 px.
 *
 *   npm run build && npm run serve
 *   node .tools/scripts/screenshots.mjs
 */

import { chromium } from 'playwright';
import sharp from 'sharp';
import { mkdir } from 'node:fs/promises';
import { join } from 'node:path';

const BASE = process.env.TEST_BASE_URL ?? 'http://localhost:3000';
const OUT = join(import.meta.dirname, '..', '..', 'docs', 'readme');
const BUILD = JSON.stringify({ cpu: 'ryzen-5-3600', gpu: 'gtx-1060', ramGb: 16, storageGb: 200 });

const SHOTS = [
  { name: 'home', path: '/en/' },
  { name: 'game', path: null },
  { name: 'rig', path: '/en/my-rig/' },
  { name: 'sources', path: '/en/sources/' },
  { name: 'support', path: '/en/support/' },
  { name: 'home-pl', path: '/' },
];

const VIEWPORTS = [
  { name: 'desktop', width: 1440, height: 900, scale: 1 },
  { name: 'mobile', width: 390, height: 844, scale: 2 },
];

await mkdir(OUT, { recursive: true });
const browser = await chromium.launch();
let overflow = 0;

for (const theme of ['light', 'dark']) {
  for (const viewport of VIEWPORTS) {
    const context = await browser.newContext({
      colorScheme: theme,
      viewport: { width: viewport.width, height: viewport.height },
      deviceScaleFactor: viewport.scale,
      reducedMotion: 'reduce',
    });
    await context.addInitScript((build) => localStorage.setItem('rigready:build', build), BUILD);
    const page = await context.newPage();
    await page.goto(`${BASE}/en/`, { waitUntil: 'networkidle' });
    const gameHref = await page
      .locator('.deal-card.verdict-ok .card-link')
      .first()
      .getAttribute('href');
    for (const shot of SHOTS) {
      if (shot.name === 'home-pl' && viewport.name === 'mobile') continue;
      await page.goto(BASE + (shot.path ?? gameHref), { waitUntil: 'networkidle' });
      await page.waitForTimeout(400);
      const buffer = await page.screenshot({ fullPage: false });
      const file = join(OUT, `${shot.name}-${viewport.name}-${theme}.webp`);
      await sharp(buffer).webp({ quality: 82 }).toFile(file);
      if (theme === 'dark' && viewport.name === 'desktop' && shot.name === 'home') {
        await page
          .locator('.deal-card')
          .first()
          .evaluate((card) => {
            window.scrollTo(0, card.getBoundingClientRect().top + window.scrollY - 96);
          });
        await page.waitForLoadState('networkidle');
        await page.waitForTimeout(800);
        await sharp(await page.screenshot({ fullPage: false }))
          .extract({ left: 0, top: 72, width: 1440, height: 560 })
          .resize(1280)
          .webp({ quality: 84 })
          .toFile(join(OUT, 'banner.webp'));
      }
    }
    await context.close();
  }
}

const narrow = await browser.newContext({ viewport: { width: 360, height: 780 } });
await narrow.addInitScript((build) => localStorage.setItem('rigready:build', build), BUILD);
const page = await narrow.newPage();
for (const path of [
  '/',
  '/en/',
  '/my-rig/',
  '/en/sources/',
  '/wishlist/',
  '/support/',
  '/accessibility/',
]) {
  await page.goto(BASE + path, { waitUntil: 'networkidle' });
  const wide = await page.evaluate(
    () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
  );
  if (wide > 0) {
    overflow += 1;
    console.log(`${path} scrolls sideways by ${wide}px at 360 px`);
  }
}
await page.goto(`${BASE}/en/`, { waitUntil: 'networkidle' });
const href = await page.locator('.deal-card .card-link').first().getAttribute('href');
await page.goto(BASE + href, { waitUntil: 'networkidle' });
const wide = await page.evaluate(
  () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
);
if (wide > 0) {
  overflow += 1;
  console.log(`${href} scrolls sideways by ${wide}px at 360 px`);
}
await browser.close();
console.log(
  overflow
    ? `${overflow} page(s) overflow at 360 px.`
    : `Screenshots written to docs/readme; no page overflows at 360 px.`,
);
process.exit(overflow ? 1 : 0);
