/*
 * Runs Lighthouse (mobile and desktop) on a list of pages and prints the four
 * category scores for each, failing when any is below the target.
 *
 *   node .tools/scripts/lighthouse.mjs [base-url] [--target=95]
 *
 * The base URL defaults to the local export on port 3000. Chrome is found
 * through CHROME_PATH or Playwright's Chromium.
 */

import { execFileSync } from 'node:child_process';
import { mkdtempSync, readFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';

const base = (
  process.argv.find((arg) => arg.startsWith('http')) ?? 'http://localhost:3000'
).replace(/\/$/, '');
const target = Number(process.argv.find((arg) => arg.startsWith('--target='))?.slice(9) ?? 95);
const PAGES = ['/', '/en/', '/my-rig/', '/sources/'];
const dir = mkdtempSync(join(tmpdir(), 'rigready-lh-'));
let failed = false;

for (const path of PAGES) {
  for (const form of ['mobile', 'desktop']) {
    const out = join(dir, `${form}.json`);
    const args = [
      '--yes',
      'lighthouse@12',
      `${base}${path}`,
      `--output-path=${out}`,
      '--output=json',
      '--quiet',
      '--chrome-flags=--headless=new',
    ];
    if (form === 'desktop') args.push('--preset=desktop');
    execFileSync('npx', args, { stdio: 'ignore' });
    const categories = JSON.parse(readFileSync(out, 'utf8')).categories;
    const scores = Object.values(categories).map((c) => [c.id, Math.round(c.score * 100)]);
    if (scores.some(([, score]) => score < target)) failed = true;
    console.log(
      `${form.padEnd(8)} ${path.padEnd(16)} ${scores.map(([id, s]) => `${id} ${s}`).join('  ')}`,
    );
  }
}

process.exit(failed ? 1 : 0);
