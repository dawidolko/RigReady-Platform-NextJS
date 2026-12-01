/*
 * Reads Steam requirement text and turns it into numbers the check can use.
 *
 * `matchTier` finds every part named in a processor or graphics line, longest
 * and most specific first, and returns the lowest score among them, because a
 * requirement written as "GTX 1060 or RX 580" is met by either card. Only when
 * no model is named does it fall back to the generic rows (dual core,
 * integrated graphics), and then it takes the most demanding one. Memory and
 * storage lines are read as gigabytes.
 */

import type { TierEntry } from './tiers.ts';

export type TierMatch = {
  score: number;
  matched: string[];
  generic: boolean;
};

export function normalise(text: string): string {
  return text
    .toLowerCase()
    .replace(/[®™©]|\(r\)|\(tm\)/g, '')
    .replace(/[‐-―−_/|,;()[\]]/g, ' ')
    .replace(/-/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

export function matchTier(
  text: string | undefined,
  table: TierEntry[],
  scoreOf: (entry: TierEntry) => number | undefined,
): TierMatch | null {
  if (!text) return null;
  let rest = ` ${normalise(text)} `;
  const specific: { entry: TierEntry; score: number }[] = [];
  for (const entry of table) {
    if (entry.generic) continue;
    const found = entry.pattern.exec(rest);
    if (!found) continue;
    const score = scoreOf(entry);
    rest =
      rest.slice(0, found.index) +
      ' '.repeat(found[0].length) +
      rest.slice(found.index + found[0].length);
    if (score !== undefined) specific.push({ entry, score });
  }
  if (specific.length > 0) {
    return {
      score: Math.min(...specific.map((hit) => hit.score)),
      matched: specific.map((hit) => hit.entry.label),
      generic: false,
    };
  }
  const generic = table
    .filter((entry) => entry.generic && entry.pattern.test(rest))
    .map((entry) => ({ entry, score: scoreOf(entry) }))
    .filter((hit): hit is { entry: TierEntry; score: number } => hit.score !== undefined);
  if (generic.length === 0) return null;
  const top = generic.reduce((best, hit) => (hit.score > best.score ? hit : best));
  return { score: top.score, matched: [top.entry.label], generic: true };
}

function toGb(amount: string, unit: string): number {
  const value = Number(amount.replace(',', '.'));
  const lower = unit.toLowerCase();
  if (lower.startsWith('t')) return value * 1024;
  if (lower.startsWith('m')) return Math.round((value / 1024) * 100) / 100;
  return value;
}

export function parseMemoryGb(memory?: string, notes?: string): number | null {
  const sources = [memory, notes?.match(/\bram\b[^.;]*/i)?.[0]].filter(Boolean) as string[];
  for (const source of sources) {
    const values = [...source.matchAll(/(\d+(?:[.,]\d+)?)\s*(gb|go|mb|g)\b/gi)].map((hit) =>
      toGb(hit[1]!, hit[2]!),
    );
    if (values.length > 0) return Math.max(...values);
  }
  return null;
}

export function parseStorageGb(storage?: string): number | null {
  if (!storage) return null;
  const hit = storage.match(/(\d+(?:[.,]\d+)?)\s*(?:ssd\s*)?(tb|gb|go|mb)\b/i);
  return hit ? toGb(hit[1]!, hit[2]!) : null;
}

export function mentionsSsd(...lines: (string | undefined)[]): boolean {
  return lines.some((line) => line !== undefined && /\bssd\b/i.test(line));
}
