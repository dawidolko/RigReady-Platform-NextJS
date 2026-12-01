/*
 * Theme and state tests in a real browser: the theme survives the language
 * switch and is painted at first paint, a build set on "My rig" gives the deal
 * cards verdicts, and the wishlist button saves a game.
 *
 *   npm run build && npm run serve
 *   node tests/theme.spec.mjs
 */

import { chromium } from 'playwright';

const BASE = process.env.TEST_BASE_URL ?? 'http://localhost:3000';
const results = [];

function check(name, pass, detail = '') {
  results.push(pass);
  console.log(`${pass ? 'PASS' : 'FAIL'}  ${name}${detail ? ` (${detail})` : ''}`);
}

const browser = await chromium.launch();

{
  const context = await browser.newContext({ colorScheme: 'dark' });
  const page = await context.newPage();
  await page.goto(`${BASE}/`, { waitUntil: 'domcontentloaded' });
  const theme = await page.getAttribute('html', 'data-theme');
  const background = await page.evaluate(() => getComputedStyle(document.body).backgroundColor);
  check(
    'dark system preference is painted at first paint',
    theme === 'dark' && background === 'rgb(15, 27, 32)',
    `${theme} / ${background}`,
  );
  await context.close();
}

{
  const context = await browser.newContext({ colorScheme: 'dark' });
  const page = await context.newPage();
  await page.goto(`${BASE}/zrodla/`);
  await page.click('button[aria-pressed]');
  const before = await page.getAttribute('html', 'data-theme');
  await page.click('a[hreflang="en"]');
  await page.waitForURL('**/en/sources/');
  await page.waitForSelector('html[lang="en"][data-theme]', { state: 'attached' });
  const after = await page.getAttribute('html', 'data-theme');
  check(
    'an explicit light choice survives the switch to English on the same page',
    before === 'light' && after === 'light',
    `${before} -> ${after}`,
  );
  await context.close();
}

{
  const context = await browser.newContext({ colorScheme: 'light' });
  const page = await context.newPage();
  await page.goto(`${BASE}/en/my-rig/`);
  await page.selectOption('#rig-cpu', 'ryzen-5-7600');
  await page.selectOption('#rig-gpu', 'rtx-5060');
  await page.selectOption('#rig-ram', '32');
  await page.goto(`${BASE}/en/`);
  await page.waitForSelector('#fit-title');
  const verdicts = await page.locator('.deal-card.verdict-great').count();
  check('a saved build gives deal cards a verdict', verdicts > 0, `${verdicts} cards run well`);
  const first = page.locator('.deal-card button[aria-pressed]').first();
  await first.click();
  const pressed = await first.getAttribute('aria-pressed');
  const stored = await page.evaluate(
    () => JSON.parse(localStorage.getItem('rigready:wishlist') ?? '[]').length,
  );
  check('the wishlist button saves a game', pressed === 'true' && stored === 1);
  await page.goto(`${BASE}/en/wishlist/`);
  const items = await page.locator('main li.glass').count();
  check('the wishlist page lists the saved game', items === 1);
  await context.close();
}

{
  const context = await browser.newContext();
  const page = await context.newPage();
  await page.goto(
    `${BASE}/moj-komputer/?cpu=ryzen-7-7800x3d&gpu=rx-9070-xt&ram=fury-beast-32-6000`,
  );
  await page.waitForFunction(() => localStorage.getItem('rigready:build') !== null);
  const build = await page.evaluate(() => JSON.parse(localStorage.getItem('rigready:build')));
  check(
    'a ZbudujKompa build arrives through the link',
    build.cpu === 'ryzen-7-7800x3d' && build.gpu === 'rx-9070-xt' && build.ramGb === 32,
    JSON.stringify(build),
  );
  await context.close();
}

await browser.close();
const failed = results.filter((pass) => !pass).length;
console.log(`\n${results.length - failed}/${results.length} passed`);
process.exit(failed ? 1 : 0);
