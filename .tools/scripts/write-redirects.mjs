/*
 * Post-build step that writes the redirect pages for the old Polish paths.
 *
 * GitHub Pages cannot send redirect headers, so each old address gets a tiny
 * static HTML page with a meta refresh, a canonical link to the new address,
 * noindex and a visible link. The table lives in src/lib/legacy-paths.ts; game
 * pages are redirected one by one from the games the build exported.
 *
 *   node .tools/scripts/write-redirects.mjs [out-directory]
 */

import { existsSync, mkdirSync, readdirSync, statSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { contentSecurityPolicy } from '../../src/lib/csp.ts';
import { GAME_BASE_PL, LEGACY_GAME_BASE, LEGACY_PAGES } from '../../src/lib/legacy-paths.ts';
import { SITE_URL } from '../../src/lib/site.ts';

const root = process.argv[2] ?? join(import.meta.dirname, '..', '..', 'out');

function page(target) {
  const url = `${SITE_URL}${target}`;
  return `<!DOCTYPE html>
<html lang="pl">
<head>
<meta charset="utf-8"/>
<meta http-equiv="Content-Security-Policy" content="${contentSecurityPolicy('')}"/>
<meta name="viewport" content="width=device-width, initial-scale=1"/>
<meta http-equiv="refresh" content="0; url=${target}"/>
<meta name="robots" content="noindex, follow"/>
<link rel="canonical" href="${url}"/>
<title>RigReady: strona przeniesiona / page moved</title>
</head>
<body>
<p>Ta strona jest teraz tutaj / This page has moved: <a href="${target}">${url}</a></p>
</body>
</html>
`;
}

function write(oldPath, target) {
  const directory = join(root, oldPath);
  mkdirSync(directory, { recursive: true });
  writeFileSync(join(directory, 'index.html'), page(target));
}

for (const [oldPath, target] of Object.entries(LEGACY_PAGES)) write(oldPath, target);

const games = join(root, GAME_BASE_PL);
let count = Object.keys(LEGACY_PAGES).length;
if (existsSync(games)) {
  for (const slug of readdirSync(games)) {
    if (!statSync(join(games, slug)).isDirectory()) continue;
    write(`${LEGACY_GAME_BASE}${slug}/`, `${GAME_BASE_PL}${slug}/`);
    count += 1;
  }
}
console.log(`Wrote ${count} redirect pages for the old Polish paths.`);
