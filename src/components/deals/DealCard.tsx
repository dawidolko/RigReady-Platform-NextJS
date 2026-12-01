'use client';

/*
 * One deal on a glass card: the Steam cover, the verdict light along the
 * left edge, the price in the chosen region, the cheapest store and the
 * "buy now or wait" hint. The whole card is one link to the game page; the
 * wishlist button sits above it. On devices with a fine pointer the card tilts
 * towards the cursor, unless the visitor prefers reduced motion.
 */

import Link from 'next/link';
import { useRef } from 'react';
import { VerdictBadge } from '@/components/common/VerdictBadge';
import { WishButton } from '@/components/common/WishButton';
import { useApp } from '@/components/state/AppState';
import { INTL_LOCALE } from '@/lib/i18n';
import { bestOffer, buyHint, formatMoney, shownPrice } from '@/lib/price';
import { gamePath } from '@/lib/routes';
import type { GameSummary } from '@/lib/summary';
import type { CheckResult } from '@/lib/verdict';

const HINT_SHORT = {
  atl: 'hint.atlShort',
  near: 'hint.nearShort',
  wait: 'hint.waitShort',
} as const;

export function DealCard({ game, check }: { game: GameSummary; check: CheckResult }) {
  const { locale, t, region } = useApp();
  const ref = useRef<HTMLElement>(null);
  const intl = INTL_LOCALE[locale];
  const price = shownPrice(game, region);
  const offer = bestOffer(game);
  const hint = buyHint(game);

  function onMove(event: React.PointerEvent<HTMLElement>) {
    const card = ref.current;
    if (!card || event.pointerType !== 'mouse') return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const box = card.getBoundingClientRect();
    const x = (event.clientX - box.left) / box.width - 0.5;
    const y = (event.clientY - box.top) / box.height - 0.5;
    card.style.setProperty('--ry', `${(x * 7).toFixed(2)}deg`);
    card.style.setProperty('--rx', `${(-y * 7).toFixed(2)}deg`);
  }

  function onLeave() {
    ref.current?.style.setProperty('--rx', '0deg');
    ref.current?.style.setProperty('--ry', '0deg');
  }

  return (
    <article
      ref={ref}
      className={`glass deal-card verdict-${check.verdict}`}
      onPointerMove={onMove}
      onPointerLeave={onLeave}
    >
      <div className="deal-cover">
        <img src={game.image} alt="" loading="lazy" decoding="async" width={460} height={215} />
        {price && price.discount > 0 ? (
          <span className="discount-tag">
            <span className="visually-hidden">{t('deal.discount')} </span>-{price.discount}%
          </span>
        ) : null}
      </div>
      <div className="flex flex-1 flex-col gap-3 p-4 pl-5">
        <div className="flex items-start justify-between gap-2">
          <h3 className="text-lg leading-snug">
            <Link href={gamePath(game.slug, locale)} className="card-link">
              {game.title}
            </Link>
          </h3>
          <div className="above-link -mr-1 -mt-1">
            <WishButton gameId={game.gameId} slug={game.slug} title={game.title} />
          </div>
        </div>
        <div>
          <VerdictBadge verdict={check.verdict} partial={check.partial} />
        </div>
        <div className="mt-auto flex flex-wrap items-end justify-between gap-x-3 gap-y-1">
          {price ? (
            <p className="flex items-baseline gap-2">
              <span className="num text-2xl font-bold">
                {formatMoney(intl, price.currency, price.amount)}
              </span>
              {price.original > price.amount ? (
                <span className="num faint strike text-sm">
                  <span className="visually-hidden">{t('deal.was')} </span>
                  {formatMoney(intl, price.currency, price.original)}
                </span>
              ) : null}
            </p>
          ) : null}
          {price?.source === 'steam' ? (
            <p className="muted text-sm">{t('deal.onSteam')}</p>
          ) : offer ? (
            <p className="muted text-sm">{t('deal.atStore', { store: offer.storeName })}</p>
          ) : null}
        </div>
        {price?.source === 'steam' && offer ? (
          <p className="muted text-sm">
            {t('deal.bestElsewhere', {
              price: formatMoney(intl, 'USD', offer.price),
              store: offer.storeName,
            })}
          </p>
        ) : null}
        {hint ? (
          <p
            className={`text-sm font-medium ${hint.kind === 'wait' ? 'muted' : 'text-[var(--great)]'}`}
          >
            {t(HINT_SHORT[hint.kind])}
          </p>
        ) : null}
      </div>
    </article>
  );
}
