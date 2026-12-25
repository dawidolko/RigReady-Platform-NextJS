/*
 * Generates the favicons and app icons from SVG with sharp, so they all come
 * from one drawing.
 *
 * The picture of shared links (public/og-default.png) is not drawn here: standard/share in
 * github.com/dawidolko/dawidolko photographs the site and adds the band.
 *
 *   node .tools/scripts/generate-brand-assets.mjs
 */

import { writeFile } from 'node:fs/promises';
import { join } from 'node:path';
import sharp from 'sharp';

const PUBLIC = join(import.meta.dirname, '..', '..', 'public');

const mark = (size, background = true) => `
<svg xmlns="http://www.w3.org/2000/svg" width="${size}" height="${size}" viewBox="0 0 32 32">
  ${background ? '<rect width="32" height="32" rx="7" fill="#0f1b20"/>' : ''}
  <rect x="3" y="8" width="26" height="16" rx="3.5" fill="none" stroke="#3ee8d8" stroke-width="2.2"/>
  <circle cx="12.5" cy="16" r="5" fill="none" stroke="#e8f2f3" stroke-width="1.9"/>
  <path d="M10.2 16.2l1.7 1.7 3.1-3.4" fill="none" stroke="#5be38f" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round"/>
  <path d="M21 13h5M21 16h5M21 19h5" stroke="#e8f2f3" stroke-width="1.8" stroke-linecap="round"/>
</svg>`;

async function png(svg, size, name) {
  await sharp(Buffer.from(svg)).resize(size, size).png().toFile(join(PUBLIC, name));
}

await writeFile(join(PUBLIC, 'favicon.svg'), mark(32).trim() + '\n');
await png(mark(512), 96, 'favicon-96.png');
await png(mark(512), 180, 'apple-touch-icon.png');
await png(mark(512), 192, 'icon-192.png');
await png(mark(512), 512, 'icon-512.png');
await sharp(Buffer.from(mark(512)))
  .resize(48, 48)
  .png()
  .toFile(join(PUBLIC, 'favicon-48.png'));
console.log('Brand assets written to public/.');
