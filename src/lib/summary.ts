/*
 * The slimmer game record sent to the browser for the deal grid: the cheapest
 * offer only, scores without the requirement text, and no per-store list.
 */

import { bestOffer } from './price.ts';
import type { Game, Spec } from './types.ts';

export type SpecScores = Pick<Spec, 'ramGb' | 'storageGb'> & {
  cpu: { score: number | null } | null;
  gpu: { score: number | null } | null;
};

export type GameSummary = Pick<
  Game,
  | 'slug'
  | 'gameId'
  | 'title'
  | 'image'
  | 'genres'
  | 'metacritic'
  | 'steamRating'
  | 'dealRating'
  | 'allTimeLow'
  | 'regional'
  | 'offers'
> & {
  storeCount: number;
  minimum: SpecScores | null;
  recommended: SpecScores | null;
};

function scores(spec: Spec | null): SpecScores | null {
  if (!spec) return null;
  return {
    cpu: spec.cpu ? { score: spec.cpu.score } : null,
    gpu: spec.gpu ? { score: spec.gpu.score } : null,
    ramGb: spec.ramGb,
    storageGb: spec.storageGb,
  };
}

export function toSummary(game: Game): GameSummary {
  const offer = bestOffer(game);
  return {
    slug: game.slug,
    gameId: game.gameId,
    title: game.title,
    image: game.image,
    genres: game.genres.slice(0, 3),
    metacritic: game.metacritic,
    steamRating: game.steamRating,
    dealRating: game.dealRating,
    allTimeLow: game.allTimeLow,
    regional: game.regional,
    offers: offer ? [offer] : [],
    storeCount: game.offers.length,
    minimum: scores(game.minimum),
    recommended: scores(game.recommended),
  };
}
