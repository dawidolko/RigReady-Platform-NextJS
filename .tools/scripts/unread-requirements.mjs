/*
 * Lists the processor and graphics lines of the current snapshot that no row
 * of the tier table can read, and with `--vague` also those read only as a
 * general class. Run it when new games arrive, then add the named parts to
 * src/lib/hardware/tiers.ts.
 *
 *   npm run report:unread
 *   npm run report:unread -- --vague
 */

import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { assembleGames } from '../../src/lib/assemble.ts';
import { createCatalogue } from '../../src/lib/hardware/catalogue.ts';

const root = join(import.meta.dirname, '..', '..');
const read = (name) => JSON.parse(readFileSync(join(root, 'data', name), 'utf8'));
const games = assembleGames(
  read('deals.json'),
  read('steam.json'),
  read('steam-prices.json'),
  createCatalogue(read('zbudujkompa.json')),
);
const showVague = process.argv.includes('--vague');
const count = { all: 0, vague: 0, unread: 0 };

for (const game of games) {
  for (const level of ['minimum', 'recommended']) {
    for (const kind of ['cpu', 'gpu']) {
      const part = game[level]?.[kind];
      if (!part) continue;
      count.all += 1;
      const unread = part.score == null;
      if (unread) count.unread += 1;
      else if (part.generic) count.vague += 1;
      if (unread || (showVague && part.generic)) {
        const read = unread ? 'unread' : part.matched.join(', ');
        console.log(`${kind}  ${read}  |  ${part.text}  |  ${game.title}`);
      }
    }
  }
}

console.log(`${count.all} lines, ${count.unread} unread, ${count.vague} read as a general class.`);
