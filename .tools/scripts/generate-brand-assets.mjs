/*
 * Generates the favicons, app icons and the 1200x630 sharing image from SVG
 * with sharp, so every brand asset comes from one drawing.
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

const chip = (x, color, label, width) => `
  <g transform="translate(${x} 470)">
    <rect width="${width}" height="64" rx="32" fill="${color}" fill-opacity="0.14" stroke="${color}" stroke-width="2"/>
    <circle cx="34" cy="32" r="9" fill="${color}"/>
    <text x="56" y="42" font-family="Arial, Helvetica, sans-serif" font-size="28" font-weight="700" fill="${color}">${label}</text>
  </g>`;

const og = `
<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="630" viewBox="0 0 1200 630">
  <defs>
    <filter id="blur" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="80"/></filter>
  </defs>
  <rect width="1200" height="630" fill="#0f1b20"/>
  <ellipse cx="1050" cy="80" rx="360" ry="220" fill="#3ee8d8" fill-opacity="0.28" filter="url(#blur)"/>
  <ellipse cx="120" cy="620" rx="320" ry="200" fill="#ff8a3d" fill-opacity="0.22" filter="url(#blur)"/>
  <rect x="60" y="60" width="1080" height="510" rx="34" fill="#c8ecf5" fill-opacity="0.06" stroke="#bfeaf5" stroke-opacity="0.22" stroke-width="2"/>
  <g transform="translate(110 110) scale(3.2)">
    <rect x="3" y="8" width="26" height="16" rx="3.5" fill="none" stroke="#3ee8d8" stroke-width="2"/>
    <circle cx="12.5" cy="16" r="5" fill="none" stroke="#e8f2f3" stroke-width="1.8"/>
    <path d="M10.2 16.2l1.7 1.7 3.1-3.4" fill="none" stroke="#5be38f" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
    <path d="M21 13h5M21 16h5M21 19h5" stroke="#e8f2f3" stroke-width="1.7" stroke-linecap="round"/>
  </g>
  <text x="230" y="188" font-family="Arial, Helvetica, sans-serif" font-size="64" font-weight="700" fill="#e8f2f3">RigReady</text>
  <text x="110" y="310" font-family="Arial, Helvetica, sans-serif" font-size="58" font-weight="700" fill="#e8f2f3">Game deals your PC can actually run</text>
  <text x="110" y="380" font-family="Arial, Helvetica, sans-serif" font-size="32" fill="#a7bcc1">Promocje na gry sprawdzone z Twoim komputerem</text>
  ${chip(110, '#5be38f', 'Runs well', 230)}
  ${chip(366, '#ffc14d', 'Runs', 160)}
  ${chip(552, '#ff8a82', 'Below minimum', 300)}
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
await sharp(Buffer.from(og)).png().toFile(join(PUBLIC, 'og-default.png'));
console.log('Brand assets written to public/.');
