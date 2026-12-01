/*
 * Data job: the parts catalogue of ZbudujKompa.
 *
 * ZbudujKompa (https://zbudujkompa.dawidolko.pl, MIT, by the same author) keeps
 * its CPU, GPU, memory and storage catalogue with checked Polish prices as
 * TypeScript modules. This job downloads those modules from the public GitHub
 * repository at the current main commit, loads them with Node's built-in type
 * stripping and writes the fields RigReady needs into data/zbudujkompa.json,
 * with the commit and the attribution. When the commit has not moved, the
 * snapshot is left as it is. ZbudujKompa itself is never modified.
 *
 *   node scripts/fetch/zbudujkompa.mjs
 */

import { mkdtemp, rm, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { pathToFileURL } from 'node:url';
import { USER_AGENT, fetchJson, log, readJson, writeJson } from './lib.mjs';

const JOB = 'zbudujkompa';
const REPO = 'dawidolko/ZbudujKompa';
const FILES = ['cpus.ts', 'gpus.ts', 'ram.ts', 'storage.ts', 'pricing.ts', 'prices.ts'];

function price(range) {
  if (!range || range.unavailable) return null;
  return { min: range.min, max: range.max, checkedAt: range.checkedAt ?? null };
}

async function main() {
  const commit = await fetchJson(`https://api.github.com/repos/${REPO}/commits/main`, {
    headers: { Accept: 'application/vnd.github+json' },
  });
  const sha = commit.sha;
  const previous = await readJson('zbudujkompa.json');
  if (previous?.commit === sha) {
    log(JOB, `catalogue unchanged at ${sha.slice(0, 7)}, snapshot kept.`);
    return;
  }
  const dir = await mkdtemp(join(tmpdir(), 'rigready-zk-'));
  try {
    for (const file of FILES) {
      const url = `https://raw.githubusercontent.com/${REPO}/${sha}/src/lib/parts/${file}`;
      const response = await fetch(url, { headers: { 'User-Agent': USER_AGENT } });
      if (!response.ok) throw new Error(`${file} answered ${response.status}`);
      await writeFile(join(dir, file), await response.text());
    }
    const load = (file) => import(pathToFileURL(join(dir, file)).href);
    const [{ cpus }, { gpus }, { ramKits }, { storage }] = await Promise.all([
      load('cpus.ts'),
      load('gpus.ts'),
      load('ram.ts'),
      load('storage.ts'),
    ]);

    const snapshot = {
      source: 'ZbudujKompa',
      sourceUrl: 'https://zbudujkompa.dawidolko.pl',
      repository: `https://github.com/${REPO}`,
      license: 'MIT',
      attribution:
        'Parts, performance scores and Polish price bands from ZbudujKompa by Dawid Olko.',
      commit: sha,
      fetchedAt: new Date().toISOString(),
      currency: 'PLN',
      cpus: cpus.map((cpu) => ({
        id: cpu.id,
        name: cpu.name,
        brand: cpu.brand,
        socket: cpu.socket,
        cores: cpu.cores,
        threads: cpu.threads,
        memory: cpu.memory,
        gamingScore: cpu.gamingScore,
        price: price(cpu.price),
      })),
      gpus: gpus.map((gpu) => ({
        id: gpu.id,
        name: gpu.name,
        brand: gpu.brand,
        vram: gpu.vram,
        performanceScore: gpu.performanceScore,
        targetResolution: gpu.targetResolution,
        price: price(gpu.price),
      })),
      ram: ramKits.map((kit) => ({
        id: kit.id,
        name: kit.name,
        brand: kit.brand,
        type: kit.type,
        capacity: kit.capacity,
        speed: kit.speed,
        price: price(kit.price),
      })),
      storage: storage.map((drive) => ({
        id: drive.id,
        name: drive.name,
        brand: drive.brand,
        kind: drive.kind,
        capacity: drive.capacity,
        price: price(drive.price),
      })),
    };

    await writeJson('zbudujkompa.json', snapshot);
    log(
      JOB,
      `${snapshot.cpus.length} CPUs, ${snapshot.gpus.length} GPUs, ${snapshot.ram.length} memory kits, ${snapshot.storage.length} drives at ${sha.slice(0, 7)}.`,
    );
  } finally {
    await rm(dir, { recursive: true, force: true });
  }
}

main().catch((error) => {
  console.error(`[${JOB}] failed: ${error.message}`);
  process.exit(1);
});
