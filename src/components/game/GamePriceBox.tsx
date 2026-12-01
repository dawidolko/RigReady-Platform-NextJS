'use client';

/*
 * The price panel at the top of a game page: the price in the chosen region,
 * the "buy now or wait" hint against the all-time low, the wishlist button and
 * the price the visitor wants to be told about.
 */

import { useId, useState } from 'react';
import { WishButton } from '@/components/common/WishButton';
import { useApp } from '@/components/state/AppState';
import { INTL_LOCALE } from '@/lib/i18n';
import { bestOffer, buyHint, formatDate, formatMoney, shownPrice } from '@/lib/price';
import type { Game } from '@/lib/types';

const HINT = { atl: 'hint.atl', near: 'hint.near', wait: 'hint.wait' } as const;

export function GamePriceBox({ game }: { game: Game }) {
  const { region, t, locale, wishlist, setWishTarget, ready } = useApp();
  const intl = INTL_LOCALE[locale];
  const price = shownPrice(game, region);
  const offer = bestOffer(game);
  const hint = buyHint(game);
  const saved = ready ? wishlist.find((item) => item.gameId === game.gameId) : undefined;
  const [draft, setDraft] = useState('');
  const [status, setStatus] = useState('');
  const inputId = useId();

  return (
    <div className="glass glass-strong space-y-4 p-5">
      {price ? (
        <div>
          <p className="flex flex-wrap items-baseline gap-x-3">
            <span className="num text-4xl font-bold">
              {formatMoney(intl, price.currency, price.amount)}
            </span>
            {price.original > price.amount ? (
              <span className="num faint strike">
                <span className="visually-hidden">{t('deal.was')} </span>
                {formatMoney(intl, price.currency, price.original)}
              </span>
            ) : null}
            {price.discount > 0 ? (
              <span className="num font-semibold text-[var(--great)]">-{price.discount}%</span>
            ) : null}
          </p>
          <p className="muted text-sm">
            {price.source === 'steam'
              ? t('deal.onSteam')
              : offer
                ? t('deal.atStore', { store: offer.storeName })
                : null}
          </p>
        </div>
      ) : null}
      {hint ? (
        <p className={hint.kind === 'wait' ? '' : 'font-semibold text-[var(--great)]'}>
          {t(HINT[hint.kind], {
            low: formatMoney(intl, 'USD', hint.low),
            date: formatDate(intl, hint.date),
          })}
        </p>
      ) : null}
      {offer ? (
        <a
          href={offer.dealUrl}
          className="btn btn-primary w-full"
          rel="nofollow noopener noreferrer"
          target="_blank"
        >
          {t('deal.goTo', { store: offer.storeName, price: formatMoney(intl, 'USD', offer.price) })}
          <span className="visually-hidden"> {t('a11y.newTab')}</span>
        </a>
      ) : null}
      <WishButton gameId={game.gameId} slug={game.slug} title={game.title} withLabel />
      {saved ? (
        <form
          className="space-y-2"
          onSubmit={(event) => {
            event.preventDefault();
            const value = Number(draft.replace(',', '.'));
            setWishTarget(game.gameId, Number.isFinite(value) && value > 0 ? value : null);
            setStatus(t('wishlist.targetSaved'));
          }}
        >
          <label htmlFor={inputId} className="field-label">
            {t('wishlist.targetLabel', { currency: region })}
          </label>
          <div className="flex gap-2">
            <input
              id={inputId}
              type="number"
              min="0"
              step="0.01"
              inputMode="decimal"
              className="control num w-full"
              placeholder={saved.target ? String(saved.target) : ''}
              value={draft}
              onChange={(event) => setDraft(event.target.value)}
            />
            <button type="submit" className="btn btn-ghost">
              {t('wishlist.targetSave')}
            </button>
          </div>
          <p role="status" aria-live="polite" className="text-sm text-[var(--accent)]">
            {status}
          </p>
        </form>
      ) : null}
    </div>
  );
}
