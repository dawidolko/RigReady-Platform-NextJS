/*
 * Builds the responsive hero images from one source photo.
 *
 *   node .tools/scripts/build-hero-images.mjs <source.jpg>
 *
 * Writes AVIF, WebP and JPEG at 640, 1024 and 1600 px wide into public/img/.
 * The source photo and its licence are listed in public/credits.json.
 */

import sharp from 'sharp';
import { mkdirSync } from 'node:fs';
import { join } from 'node:path';

const source = process.argv[2];
if (!source) {
  console.error('Usage: node .tools/scripts/build-hero-images.mjs <source.jpg>');
  process.exit(1);
}

const out = join(import.meta.dirname, '..', '..', 'public', 'img');
mkdirSync(out, { recursive: true });

for (const width of [640, 1024, 1600]) {
  const base = sharp(source).resize({ width, withoutEnlargement: true });
  await base
    .clone()
    .avif({ quality: 42, effort: 6 })
    .toFile(join(out, `hero-${width}.avif`));
  await base
    .clone()
    .webp({ quality: 66 })
    .toFile(join(out, `hero-${width}.webp`));
  await base
    .clone()
    .jpeg({ quality: 70, mozjpeg: true })
    .toFile(join(out, `hero-${width}.jpg`));
}
