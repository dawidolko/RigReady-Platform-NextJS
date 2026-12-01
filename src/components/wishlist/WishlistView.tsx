'use client';

/*
 * The wishlist kept on this device.
 *
 * Each saved game shows its current price in the chosen region, the price the
 * visitor set, and whether the deal is now under it. Prices change with each
 * snapshot (every six hours), so the alert is what the visitor sees on the next
 * visit, not a notification.
 */

import Link from 'next/link';
import { Icon } from '@/components/common/Icon';
import { Pagination } from '@/components/common/Pagination';
import { useApp } from '@/components/state/AppState';
import { INTL_LOCALE } from '@/lib/i18n';
import { formatMoney, shownPrice } from '@/lib/price';
import { gamePath, pagePath } from '@/lib/routes';
import type { GameSummary } from '@/lib/summary';
import { useQueryParam } from '@/lib/url-state';

const SIZES = [10, 25, 50];

export function WishlistView({ games }: { games: GameSummary[] }) {
  const { wishlist, removeWish, region, t, locale, ready } = useApp();
  const intl = INTL_LOCALE[locale];
  const [pageParam, setPageParam] = useQueryParam('page', '1');
  const [sizeParam, setSizeParam] = useQueryParam('size', '10');
  const size = SIZES.includes(Number(sizeParam)) ? Number(sizeParam) : 10;

  if (!ready) return <p className="muted">{t('wishlist.loading')}</p>;
  if (wishlist.length === 0) {
    return (
      <div className="glass space-y-3 p-6">
        <p>{t('wishlist.empty')}</p>
        <Link href={pagePath('home', locale)} className="btn btn-primary">
          {t('wishlist.browse')}
        </Link>
      </div>
    );
  }

  const rows = wishlist.map((item) => {
    const game = games.find((entry) => entry.gameId === item.gameId);
    const price = game ? shownPrice(game, region) : null;
    const comparable = price && item.target !== null && price.currency === item.currency;
    const under = Boolean(comparable && price.amount <= (item.target ?? 0));
    return { item, game, price, under, comparable };
  });
  const hits = rows.filter((row) => row.under).length;
  const lastPage = Math.max(1, Math.ceil(rows.length / size));
  const page = Math.min(Math.max(1, Number(pageParam) || 1), lastPage);

  return (
    <div className="space-y-5">
      <p role="status" className={hits > 0 ? 'font-semibold text-[var(--great)]' : 'muted'}>
        {hits > 0 ? t('wishlist.hits', { count: hits }) : t('wishlist.noHits')}
      </p>
      <ul className="space-y-3" role="list">
        {rows
          .slice((page - 1) * size, page * size)
          .map(({ item, game, price, under, comparable }) => (
            <li
              key={item.gameId}
              className={`glass flex flex-wrap items-center gap-4 p-4 ${under ? 'verdict-great deal-card' : ''}`}
            >
              {game ? (
                <img
                  src={game.image}
                  alt=""
                  width={138}
                  height={64}
                  className="h-16 w-[138px] rounded-md object-cover"
                />
              ) : null}
              <div className="min-w-0 flex-1 space-y-1">
                <p className="font-semibold">
                  {game ? <Link href={gamePath(item.slug, locale)}>{item.title}</Link> : item.title}
                </p>
                {price ? (
                  <p className="num">{formatMoney(intl, price.currency, price.amount)}</p>
                ) : (
                  <p className="muted text-sm">{t('wishlist.notInSnapshot')}</p>
                )}
                {item.target !== null ? (
                  <p className="muted text-sm">
                    {t('wishlist.target', { price: formatMoney(intl, item.currency, item.target) })}
                    {item.target !== null && !comparable && price
                      ? ` ${t('wishlist.otherCurrency')}`
                      : ''}
                  </p>
                ) : (
                  <p className="faint text-sm">{t('wishlist.noTarget')}</p>
                )}
                {under ? (
                  <p className="inline-flex items-center gap-2 font-semibold text-[var(--great)]">
                    <Icon name="check" size={16} />
                    {t('wishlist.under')}
                  </p>
                ) : null}
              </div>
              <button
                type="button"
                className="btn btn-ghost"
                onClick={() => removeWish(item.gameId)}
                aria-label={t('wishlist.remove', { title: item.title })}
              >
                {t('wishlist.removeShort')}
              </button>
            </li>
          ))}
      </ul>
      <Pagination
        idPrefix="wishlist"
        total={rows.length}
        page={page}
        size={size}
        sizes={SIZES}
        onPage={(next) => setPageParam(String(next))}
        onSize={(next) => {
          setSizeParam(String(next));
          setPageParam('1');
        }}
      />
    </div>
  );
}
