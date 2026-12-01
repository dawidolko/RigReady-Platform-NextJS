/*
 * Language file check: lang/pl.json and lang/en.json must have the same keys,
 * no empty values, the same {placeholders} per key, and every key the source
 * code asks for.
 *
 *   node tests/lang.spec.mjs
 */

import { readFileSync, readdirSync, statSync } from 'node:fs';
import { join } from 'node:path';

const root = join(import.meta.dirname, '..');
const en = JSON.parse(readFileSync(join(root, 'lang/en.json'), 'utf8'));
const pl = JSON.parse(readFileSync(join(root, 'lang/pl.json'), 'utf8'));
const problems = [];

for (const key of new Set([...Object.keys(en), ...Object.keys(pl)])) {
  if (!(key in en)) problems.push(`missing in en.json: ${key}`);
  if (!(key in pl)) problems.push(`missing in pl.json: ${key}`);
  if (key in en && key in pl) {
    if (!en[key].trim() || !pl[key].trim()) problems.push(`empty value: ${key}`);
    const holes = (text) =>
      [...text.matchAll(/\{(\w+)\}/g)]
        .map((hit) => hit[1])
        .sort()
        .join(',');
    if (holes(en[key]) !== holes(pl[key])) problems.push(`placeholders differ: ${key}`);
  }
}

function sources(dir) {
  return readdirSync(dir).flatMap((name) => {
    const path = join(dir, name);
    if (statSync(path).isDirectory()) return sources(path);
    return /\.(ts|tsx)$/.test(name) ? [path] : [];
  });
}

const prefixes = new Set(Object.keys(en).map((key) => key.split('.')[0]));
for (const file of sources(join(root, 'src'))) {
  const text = readFileSync(file, 'utf8');
  for (const hit of text.matchAll(/'([a-zA-Z0-9]+\.[a-zA-Z0-9]+)'/g)) {
    const key = hit[1];
    if (
      prefixes.has(key.split('.')[0]) &&
      !(key in en) &&
      !/\.(ts|tsx|json|css|png|svg|com|pl)$/.test(key)
    ) {
      problems.push(`used in ${file.slice(root.length + 1)} but not defined: ${key}`);
    }
  }
}

if (problems.length) {
  console.error(problems.join('\n'));
  process.exit(1);
}
console.log(
  `Language files match: ${Object.keys(en).length} keys in both, every key used in src defined.`,
);
