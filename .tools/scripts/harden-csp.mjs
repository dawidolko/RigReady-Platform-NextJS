/*
 * Post-build step that gives the static export its Content Security Policy.
 *
 * GitHub Pages cannot send headers, so the policy is a <meta> tag. The Next.js
 * export carries inline scripts (the page payload and the theme bootstrap)
 * whose text differs per page. This script reads every exported HTML file,
 * hashes each executable inline script with SHA-256 and inserts a policy whose
 * script-src lists exactly those hashes: no 'unsafe-inline', no 'unsafe-eval'.
 * The policy itself is defined in src/lib/csp.ts.
 *
 *   node .tools/scripts/harden-csp.mjs [out-directory]
 */

import { createHash } from 'node:crypto';
import { readFileSync, readdirSync, statSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { contentSecurityPolicy } from '../../src/lib/csp.ts';
import { insertAfter } from './lib/inject.mjs';

const root = process.argv[2] ?? join(import.meta.dirname, '..', '..', 'out');
const SCRIPT = /<script(?<attrs>[^>]*)>(?<body>[\s\S]*?)<\/script>/g;

function htmlFiles(directory) {
  return readdirSync(directory).flatMap((name) => {
    const path = join(directory, name);
    if (statSync(path).isDirectory()) return htmlFiles(path);
    return name.endsWith('.html') ? [path] : [];
  });
}

let patched = 0;
for (const file of htmlFiles(root)) {
  const html = readFileSync(file, 'utf8');
  if (!html.includes('<head>')) continue;
  const hashes = new Set();
  for (const match of html.matchAll(SCRIPT)) {
    const { attrs, body } = match.groups;
    if (/\bsrc=/.test(attrs) || /type="application\/ld\+json"/.test(attrs) || !body.trim())
      continue;
    hashes.add(`'sha256-${createHash('sha256').update(body).digest('base64')}'`);
  }
  const policy = contentSecurityPolicy([...hashes].join(' '));
  const tag = `<meta http-equiv="Content-Security-Policy" content="${policy}"/>`;
  writeFileSync(file, insertAfter(html, '<head>', tag));
  patched += 1;
}

if (patched === 0) {
  console.error(`No exported HTML file found in ${root}.`);
  process.exit(1);
}
console.log(`Content Security Policy written into ${patched} HTML files.`);
