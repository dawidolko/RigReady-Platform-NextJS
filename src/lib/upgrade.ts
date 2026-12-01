/*
 * The upgrade path: the cheapest single part from ZbudujKompa's catalogue that
 * lifts a build to the next verdict.
 *
 * A build that falls below the minimum aims for the minimum; a build that only
 * meets the minimum aims for the recommended spec. When one part blocks the
 * game, the cheapest catalogue part that clears it is named with its Polish
 * price band. When several parts block it, each gets its own cheapest pick.
 * A processor stays on the build's socket when the build's processor is in the
 * catalogue; otherwise the result says a new motherboard may be needed.
 * Prices older than PRICE_STALE_DAYS are not shown.
 */

import type { CataloguePart } from './types.ts';
import type { Checkable, CheckResult, PartKey } from './verdict.ts';

export type UpgradePick = {
  part: PartKey;
  item: CataloguePart;
  price: { min: number; max: number; checkedAt: string | null } | null;
  socketUnknown: boolean;
};

export type UpgradePlan = {
  target: 'minimum' | 'recommended';
  picks: UpgradePick[];
  missing: PartKey[];
};

const DAY_MS = 24 * 60 * 60 * 1000;

function freshPrice(item: CataloguePart, now: number, staleDays: number) {
  if (!item.price?.checkedAt) return null;
  const age = now - Date.parse(item.price.checkedAt);
  return age <= staleDays * DAY_MS ? item.price : null;
}

function cheapest(
  list: CataloguePart[],
  now: number,
  staleDays: number,
): CataloguePart | undefined {
  return [...list].sort((a, b) => {
    const pa = freshPrice(a, now, staleDays)?.min ?? Number.POSITIVE_INFINITY;
    const pb = freshPrice(b, now, staleDays)?.min ?? Number.POSITIVE_INFINITY;
    if (pa !== pb) return pa - pb;
    return (a.score ?? a.capacity ?? 0) - (b.score ?? b.capacity ?? 0);
  })[0];
}

export function planUpgrade(
  game: Checkable,
  result: CheckResult,
  buildCpuId: string | null,
  parts: CataloguePart[],
  now: number,
  staleDays: number,
): UpgradePlan | null {
  let target: UpgradePlan['target'];
  if (result.verdict === 'no') target = 'minimum';
  else if (result.verdict === 'ok' && game.recommended) target = 'recommended';
  else return null;

  const blocking = result.parts.filter((check) =>
    target === 'minimum'
      ? check.status === 'below'
      : check.status === 'min' || check.status === 'below',
  );
  if (blocking.length === 0) return null;

  const buildCpu = parts.find((item) => item.kind === 'cpu' && item.id === buildCpuId);
  const picks: UpgradePick[] = [];
  const missing: PartKey[] = [];

  for (const check of blocking) {
    const need = target === 'minimum' ? check.minimum : (check.recommended ?? check.minimum);
    if (need === null || check.part === 'storage') {
      if (check.part !== 'storage') missing.push(check.part);
      continue;
    }
    let candidates: CataloguePart[] = [];
    if (check.part === 'gpu') {
      candidates = parts.filter((item) => item.kind === 'gpu' && (item.score ?? 0) >= need * 0.95);
    } else if (check.part === 'cpu') {
      candidates = parts.filter(
        (item) =>
          item.kind === 'cpu' &&
          (item.score ?? 0) >= need * 0.95 &&
          (!buildCpu || item.socket === buildCpu.socket),
      );
    } else {
      candidates = parts.filter(
        (item) =>
          item.kind === 'ram' &&
          (item.capacity ?? 0) >= need &&
          (!buildCpu?.memory || buildCpu.memory.includes(item.type ?? '')),
      );
    }
    const item = cheapest(candidates, now, staleDays);
    if (!item) {
      missing.push(check.part);
      continue;
    }
    picks.push({
      part: check.part,
      item,
      price: freshPrice(item, now, staleDays),
      socketUnknown: check.part === 'cpu' && !buildCpu,
    });
  }
  return { target, picks, missing };
}
