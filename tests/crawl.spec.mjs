/*
 * Crawl of the built export (the out/ directory, no server needed).
 *
 * Checks that every internal link and canonical address points at a page that
 * exists, that every old Polish path is a redirect to the right new page and
 * is kept out of the sitemap, and that hreflang pairs are reciprocal.
 *
 *   npm run build && node tests/crawl.spec.mjs
 */

import { existsSync, readFileSync, readdirSync, statSync } from 'node:fs';
import { join } from 'node:path';
import { LEGACY_PAGES } from '../src/lib/legacy-paths.ts';

const OUT = join(import.meta.dirname, '..', 'out');
const problems = [];

function htmlFiles(directory) {
  return readdirSync(directory).flatMap((name) => {
    const path = join(directory, name);
    if (statSync(path).isDirectory()) return htmlFiles(path);
    return name.endsWith('.html') ? [path] : [];
  });
}

function exists(urlPath) {
  const clean = urlPath.split('#')[0].split('?')[0];
  if (clean === '') return true;
  const file = join(OUT, clean);
  if (clean.endsWith('/')) return existsSync(join(file, 'index.html'));
  return existsSync(file) || existsSync(`${file}.html`) || existsSync(join(file, 'index.html'));
}

function internal(href) {
  if (/^(mailto:|tel:|javascript:|data:)/.test(href)) return null;
  if (href.startsWith('//')) return null;
  if (/^https?:/.test(href)) {
    const url = new URL(href);
    return url.hostname === 'rigready.dawidolko.pl' || url.hostname === 'localhost'
      ? url.pathname + url.hash
      : null;
  }
  return href.startsWith('/') ? href : null;
}

const pages = htmlFiles(OUT).filter((file) => !/\/(404|_not-found)\//.test(file));
const hreflang = new Map();
let links = 0;

for (const file of pages) {
  const html = readFileSync(file, 'utf8');
  const here = `/${file.slice(OUT.length + 1).replace(/index\.html$/, '')}`;
  for (const match of html.matchAll(/<a\b[^>]*?\shref="([^"]*)"/g)) {
    const target = internal(match[1].replace(/&amp;/g, '&'));
    if (target === null) continue;
    links += 1;
    if (!exists(target)) problems.push(`${here} links to missing ${target}`);
  }
  const canonical = html.match(/<link rel="canonical" href="([^"]+)"/)?.[1];
  if (canonical && !exists(new URL(canonical).pathname)) {
    problems.push(`${here} canonical points at missing ${canonical}`);
  }
  const alternates = [
    ...html.matchAll(/<link rel="alternate" hrefLang="([^"]+)" href="([^"]+)"/gi),
  ];
  if (alternates.length > 0) {
    hreflang.set(
      here,
      Object.fromEntries(alternates.map((hit) => [hit[1], new URL(hit[2]).pathname])),
    );
  }
}

for (const [here, map] of hreflang) {
  for (const [language, target] of Object.entries(map)) {
    if (language === 'x-default') continue;
    if (!exists(target)) problems.push(`${here} hreflang ${language} missing ${target}`);
    const back = hreflang.get(target);
    if (!back || !Object.values(back).includes(here)) {
      problems.push(`${here} hreflang to ${target} is not reciprocal`);
    }
  }
}

for (const [oldPath, target] of Object.entries(LEGACY_PAGES)) {
  const file = join(OUT, oldPath, 'index.html');
  const html = existsSync(file) ? readFileSync(file, 'utf8') : '';
  if (!html.includes(`url=${target}`) || !html.includes('noindex')) {
    problems.push(`old path ${oldPath} does not redirect to ${target}`);
  }
  if (!exists(target)) problems.push(`redirect target ${target} is missing`);
}

const games = existsSync(join(OUT, 'gry')) ? readdirSync(join(OUT, 'gry')) : [];
for (const slug of games) {
  const html = readFileSync(join(OUT, 'gry', slug, 'index.html'), 'utf8');
  if (!html.includes(`url=/games/${slug}/`) || !exists(`/games/${slug}/`)) {
    problems.push(`old game path /gry/${slug}/ does not redirect to an existing page`);
  }
}
if (games.length === 0) problems.push('no old /gry/<slug>/ redirect pages were written');

const sitemap = readFileSync(join(OUT, 'sitemap.xml'), 'utf8');
for (const oldPath of [...Object.keys(LEGACY_PAGES), '/gry/']) {
  if (sitemap.includes(oldPath)) problems.push(`sitemap lists the old path ${oldPath}`);
}

for (const problem of problems.slice(0, 40)) console.log(`FAIL  ${problem}`);
console.log(
  problems.length === 0
    ? `Crawl: ${pages.length} pages, ${links} internal links, ${Object.keys(LEGACY_PAGES).length + games.length} old paths redirect, hreflang reciprocal.`
    : `Crawl: ${problems.length} problem(s).`,
);
process.exit(problems.length === 0 ? 0 : 1);
