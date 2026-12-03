'use client';

/*
 * The deal of the moment in the hero: the biggest discount among well-rated
 * games in the latest snapshot, shown with the visitor's price region and
 * checked against their build.
 */

import Link from 'next/link';
import { VerdictBadge } from '@/components/common/VerdictBadge';
import { useApp } from '@/components/state/AppState';
import { INTL_LOCALE } from '@/lib/i18n';
import { bestOffer, formatMoney, shownPrice } from '@/lib/price';
import { gamePath } from '@/lib/routes';
import type { GameSummary } from '@/lib/summary';
import { checkGame } from '@/lib/verdict';

export function HeroDeal({ game }: { game: GameSummary }) {
  const { t, locale, region, build, scores } = useApp();
  const intl = INTL_LOCALE[locale];
  const price = shownPrice(game, region);
  const offer = bestOffer(game);
  const check = checkGame(game, build, scores);
  const low = game.allTimeLow;
  return (
    <article className="hero-deal glass glass-strong" aria-labelledby="hero-deal-title">
      <p className="hero-deal-label">{t('hero.featured')}</p>
      <div className="hero-deal-cover">
        <img
          src={game.image}
          alt=""
          width={460}
          height={215}
          decoding="async"
          fetchPriority="low"
        />
        {price && price.discount > 0 ? (
          <span className="discount-tag">
            <span className="visually-hidden">{t('deal.discount')} </span>-{price.discount}%
          </span>
        ) : null}
      </div>
      <div className="space-y-2 p-4">
        <h2 id="hero-deal-title" className="text-xl">
          <Link href={gamePath(game.slug, locale)} className="card-link">
            {game.title}
          </Link>
        </h2>
        <VerdictBadge verdict={check.verdict} partial={check.partial} />
        {price ? (
          <p className="num text-3xl font-bold">
            {formatMoney(intl, price.currency, price.amount)}
          </p>
        ) : null}
        {price?.source === 'steam' ? <p className="muted text-sm">{t('deal.onSteam')}</p> : null}
        {offer ? (
          <p className="muted text-sm">
            {t('hero.featuredAt', {
              store: offer.storeName,
              price: formatMoney(intl, 'USD', offer.price),
              percent: `${offer.savings}%`,
            })}
          </p>
        ) : null}
        {low ? (
          <p className="faint text-sm">
            {t('hero.featuredLow', { price: formatMoney(intl, 'USD', low.price) })}
          </p>
        ) : null}
      </div>
    </article>
  );
}
