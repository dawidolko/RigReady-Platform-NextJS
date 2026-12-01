/*
 * Shared helpers for the data jobs in scripts/fetch.
 *
 * Every request carries the descriptive User-Agent the sources ask for, waits
 * between calls, and backs off on HTTP 429 and 5xx answers. Snapshots are
 * written as pretty JSON into data/ so a diff of a refresh stays readable.
 */

import { mkdir, readFile, writeFile } from 'node:fs/promises';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

export const USER_AGENT = 'RigReady/1.0 (+https://github.com/dawidolko/RigReady-Platform-NextJS)';

export const DATA_DIR = join(dirname(fileURLToPath(import.meta.url)), '..', '..', 'data');

export const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

export function log(job, message) {
  console.log(`[${job}] ${message}`);
}

export async function fetchJson(url, { retries = 4, headers = {}, method = 'GET', body } = {}) {
  let attempt = 0;
  for (;;) {
    const response = await fetch(url, {
      method,
      body,
      headers: { 'User-Agent': USER_AGENT, Accept: 'application/json', ...headers },
    });
    if (response.ok) return response.json();
    const retryable = response.status === 429 || response.status >= 500;
    if (!retryable || attempt >= retries) {
      throw new Error(`${method} ${new URL(url).pathname} answered ${response.status}`);
    }
    const retryAfter = Number(response.headers.get('retry-after'));
    const wait =
      Number.isFinite(retryAfter) && retryAfter > 0 ? retryAfter * 1000 : 2000 * 2 ** attempt;
    attempt += 1;
    await sleep(Math.min(wait, 60000));
  }
}

export async function readJson(name, fallback = null) {
  try {
    return JSON.parse(await readFile(join(DATA_DIR, name), 'utf8'));
  } catch {
    return fallback;
  }
}

export async function writeJson(name, value) {
  const path = join(DATA_DIR, name);
  await mkdir(dirname(path), { recursive: true });
  await writeFile(path, `${JSON.stringify(value, null, 2)}\n`);
}

export function chunk(list, size) {
  const out = [];
  for (let index = 0; index < list.length; index += size) out.push(list.slice(index, index + size));
  return out;
}
