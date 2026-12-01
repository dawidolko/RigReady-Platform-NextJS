/*
 * The "will it run" check: a build against a game's minimum and recommended
 * requirements, part by part.
 *
 * Each part is `rec` (meets the recommended spec), `min` (meets the minimum),
 * `below` or `unknown` (the requirement or the build does not say). Scores
 * within five per cent count as met, because the tiers are approximate. The
 * overall verdict is `great` when every known part meets the recommended spec,
 * `ok` when every known part meets the minimum, `no` when any part falls below
 * it, and `unknown` when nothing could be compared.
 */

import type { Build, HardwareOption } from './types.ts';

export type SpecLike = {
  cpu: { score: number | null } | null;
  gpu: { score: number | null } | null;
  ramGb: number | null;
  storageGb: number | null;
};

export type Checkable = { minimum: SpecLike | null; recommended: SpecLike | null };

export type PartKey = 'cpu' | 'gpu' | 'ram' | 'storage';
export type PartStatus = 'rec' | 'min' | 'below' | 'unknown';
export type Verdict = 'great' | 'ok' | 'no' | 'unknown' | 'nobuild';

export type PartCheck = {
  part: PartKey;
  status: PartStatus;
  have: number | null;
  minimum: number | null;
  recommended: number | null;
};

export type CheckResult = {
  verdict: Verdict;
  parts: PartCheck[];
  partial: boolean;
};

const TOLERANCE = 0.95;

export type ScoreLookup = { cpu: Map<string, number>; gpu: Map<string, number> };

export function scoreLookup(cpus: HardwareOption[], gpus: HardwareOption[]): ScoreLookup {
  return {
    cpu: new Map(cpus.map((option) => [option.id, option.score])),
    gpu: new Map(gpus.map((option) => [option.id, option.score])),
  };
}

function requirement(spec: SpecLike | null, part: PartKey): number | null {
  if (!spec) return null;
  if (part === 'cpu') return spec.cpu?.score ?? null;
  if (part === 'gpu') return spec.gpu?.score ?? null;
  if (part === 'ram') return spec.ramGb;
  return spec.storageGb;
}

function meets(have: number, need: number, part: PartKey): boolean {
  return part === 'cpu' || part === 'gpu' ? have >= need * TOLERANCE : have >= need;
}

export function buildHas(build: Build, scores: ScoreLookup, part: PartKey): number | null {
  if (part === 'cpu') return build.cpu ? (scores.cpu.get(build.cpu) ?? null) : null;
  if (part === 'gpu') return build.gpu ? (scores.gpu.get(build.gpu) ?? null) : null;
  if (part === 'ram') return build.ramGb;
  return build.storageGb;
}

export function isBuildEmpty(build: Build): boolean {
  return !build.cpu && !build.gpu && build.ramGb === null;
}

export function checkGame(game: Checkable, build: Build, scores: ScoreLookup): CheckResult {
  const parts: PartCheck[] = (['cpu', 'gpu', 'ram', 'storage'] as PartKey[]).map((part) => {
    const have = buildHas(build, scores, part);
    const minimum = requirement(game.minimum, part);
    const recommended = requirement(game.recommended, part);
    let status: PartStatus = 'unknown';
    if (have !== null && (minimum !== null || recommended !== null)) {
      if (recommended !== null && meets(have, recommended, part)) status = 'rec';
      else if (minimum !== null && meets(have, minimum, part)) status = 'min';
      else if (minimum === null && recommended !== null) status = 'min';
      else status = 'below';
      if (
        status === 'min' &&
        minimum === null &&
        recommended !== null &&
        !meets(have, recommended, part)
      ) {
        status = 'unknown';
      }
    }
    return { part, status, have, minimum, recommended };
  });

  if (isBuildEmpty(build)) return { verdict: 'nobuild', parts, partial: true };

  const known = parts.filter((check) => check.status !== 'unknown');
  const core = parts.filter((check) => check.part !== 'storage');
  const partial = core.some((check) => check.status === 'unknown');
  let verdict: Verdict;
  if (known.length === 0) verdict = 'unknown';
  else if (known.some((check) => check.status === 'below')) verdict = 'no';
  else if (known.every((check) => check.status === 'rec') && game.recommended) verdict = 'great';
  else verdict = 'ok';
  return { verdict, parts, partial };
}
