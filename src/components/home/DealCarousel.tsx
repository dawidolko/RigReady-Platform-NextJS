'use client';

/*
 * The home page slider of the best deals for the visitor's build: games the
 * build runs (green first, then amber) with the deepest discounts, or the
 * deepest discounts overall when no build is set yet.
 */

import { useMemo } from 'react';
import { Carousel } from '@/components/common/Carousel';
import { DealCard } from '@/components/deals/DealCard';
import { useApp } from '@/components/state/AppState';
import { bestOffer } from '@/lib/price';
import type { GameSummary } from '@/lib/summary';
import { checkGame } from '@/lib/verdict';

const RANK = { great: 0, ok: 1, unknown: 2, no: 3, nobuild: 2 } as const;

export function DealCarousel({ games }: { games: GameSummary[] }) {
  const { build, scores, t, ready } = useApp();
  const picks = useMemo(() => {
    const checked = games
      .filter((game) => (bestOffer(game)?.price ?? 0) > 0)
      .map((game) => ({ game, check: checkGame(game, build, scores) }));
    const runs = checked.filter(({ check }) => check.verdict === 'great' || check.verdict === 'ok');
    const pool = ready && runs.length >= 4 ? runs : checked;
    return [...pool]
      .sort(
        (a, b) =>
          RANK[a.check.verdict] - RANK[b.check.verdict] ||
          (bestOffer(b.game)?.savings ?? 0) - (bestOffer(a.game)?.savings ?? 0),
      )
      .slice(0, 12);
  }, [games, build, scores, ready]);

  return (
    <section aria-labelledby="picks-title">
      <Carousel
        label={t('picks.label')}
        prevLabel={t('carousel.prev')}
        nextLabel={t('carousel.next')}
        header={
          <div className="section-head">
            <p className="eyebrow">{t('picks.eyebrow')}</p>
            <h2 id="picks-title">{t('picks.title')}</h2>
            <p className="muted prose-measure">{t('picks.lead')}</p>
          </div>
        }
      >
        {picks.map(({ game, check }) => (
          <DealCard key={game.gameId} game={game} check={check} />
        ))}
      </Carousel>
    </section>
  );
}
