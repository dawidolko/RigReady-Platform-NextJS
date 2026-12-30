/*
 * Data job: the price log, built from the deals snapshots the site already
 * keeps. It asks no source for anything.
 *
 *   node scripts/fetch/history.mjs             adds the current data/deals.json
 *   node scripts/fetch/history.mjs --backfill  rebuilds the log from every
 *                                              committed data/deals.json
 *
 * The backfill reads the git history, so it needs a full clone. Output:
 * data/price-history.json.
 */

import { execFileSync } from 'node:child_process';
import { writeFile } from 'node:fs/promises';
import { join } from 'node:path';
import { DATA_DIR, log, readJson } from './lib.mjs';
import { addSnapshot, emptyLog, serialize } from './price-log.mjs';

const JOB = 'history';
const FILE = 'price-history.json';
const git = (...args) =>
  execFileSync('git', args, { cwd: join(DATA_DIR, '..'), maxBuffer: 2 ** 28 }).toString();

function committedSnapshots() {
  const commits = git('log', '--format=%h', '--reverse', '--', 'data/deals.json').trim();
  return commits
    .split('\n')
    .map((commit) => JSON.parse(git('show', `${commit}:data/deals.json`)))
    .sort((a, b) => a.fetchedAt.localeCompare(b.fetchedAt));
}

const snapshots = process.argv.includes('--backfill') ? committedSnapshots() : [];
const start = snapshots.length ? emptyLog() : await readJson(FILE, emptyLog());
const current = await readJson('deals.json');
const result = [...snapshots, current].reduce((all, deals) => addSnapshot(all, deals), {
  checks: start.checks,
  games: start.games,
});

await writeFile(join(DATA_DIR, FILE), serialize(result));
log(JOB, `${Object.keys(result.games).length} games over ${result.checks.length} checks.`);
