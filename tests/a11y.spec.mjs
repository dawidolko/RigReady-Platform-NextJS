/*
 * Accessibility audit with axe on the built site, in both themes, with and
 * without a build saved, because the verdict colours and the rig panels only
 * appear once a build is set.
 *
 * Automated checks catch a part of the problems only; keyboard order and the
 * sense of the wording still need a person. Run against a served export:
 *
 *   npm run build && npm run serve
 *   node tests/a11y.spec.mjs
 */

import { chromium } from 'playwright';
import { AxeBuilder } from '@axe-core/playwright';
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
  '/moj-komputer/',
  '/en/my-rig/',
  `/gry/${slug}/`,
  `/en/games/${slug}/`,
  '/lista-zyczen/',
  '/en/wishlist/',
  '/zrodla/',
  '/en/sources/',
  '/wsparcie/',
  '/en/support/',
  '/dostepnosc/',
  '/en/accessibility/',
];

const BUILD = JSON.stringify({ cpu: 'ryzen-5-3600', gpu: 'gtx-1060', ramGb: 16, storageGb: 200 });
const browser = await chromium.launch();
let violationCount = 0;

for (const theme of ['light', 'dark']) {
  for (const withBuild of [false, true]) {
    const context = await browser.newContext({ colorScheme: theme });
    if (withBuild) {
      await context.addInitScript((build) => {
        localStorage.setItem('rigready:build', build);
        localStorage.setItem('rigready:wishlist', JSON.stringify([]));
      }, BUILD);
    }
    for (const path of PAGES) {
      const page = await context.newPage();
      await page.goto(BASE + path, { waitUntil: 'networkidle' });
      const { violations } = await new AxeBuilder({ page })
        .withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa'])
        .exclude('.a11y-panel-root')
        .analyze();
      if (violations.length > 0) {
        violationCount += violations.length;
        console.log(`\n[${theme}${withBuild ? ', build set' : ''}] ${path}`);
        for (const violation of violations) {
          console.log(`  ${violation.impact?.toUpperCase()} ${violation.id}: ${violation.help}`);
          for (const node of violation.nodes.slice(0, 3))
            console.log(`     ${node.target.join(' ')}`);
        }
      }
      await page.close();
    }
    await context.close();
  }
}

await browser.close();
console.log(
  violationCount === 0
    ? `\nNo WCAG A/AA violations across ${PAGES.length} pages, both themes, with and without a build.`
    : `\n${violationCount} violation group(s) found.`,
);
process.exit(violationCount > 0 ? 1 : 0);
