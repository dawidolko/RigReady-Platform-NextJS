/*
 * Live widgets under the hero, all computed from the latest snapshot at build
 * time: the five biggest discounts, where the cheapest offers are, how the
 * discounts spread, and the state of every data source.
 */

import Link from 'next/link';
import { Icon } from '@/components/common/Icon';
import { games, sources, stores } from '@/lib/data';
import { INTL_LOCALE, translator } from '@/lib/i18n';
import { bestOffer, formatDateTime, formatMoney } from '@/lib/price';
import { gamePath, pagePath, type Locale } from '@/lib/routes';

const BUCKETS = [
  { from: 0, to: 24 },
  { from: 25, to: 49 },
  { from: 50, to: 74 },
  { from: 75, to: 100 },
];

export function HomeWidgets({ locale }: { locale: Locale }) {
  const t = translator(locale);
  const intl = INTL_LOCALE[locale];
  const offers = games.flatMap((game) => {
    const offer = bestOffer(game);
    return offer ? [{ game, offer }] : [];
  });
  const top = offers
    .filter((item) => item.offer.price > 0)
    .sort((a, b) => b.offer.savings - a.offer.savings)
    .slice(0, 5);

  const byStore = stores
    .map((store) => ({
      name: store.name,
      count: offers.filter((item) => item.offer.storeId === store.id).length,
    }))
    .filter((item) => item.count > 0)
    .sort((a, b) => b.count - a.count)
    .slice(0, 5);
  const maxStore = Math.max(1, ...byStore.map((item) => item.count));

  const spread = BUCKETS.map((bucket) => ({
    ...bucket,
    count: offers.filter(
      (item) =>
        Math.round(item.offer.savings) >= bucket.from &&
        Math.round(item.offer.savings) <= bucket.to,
    ).length,
  }));
  const maxSpread = Math.max(1, ...spread.map((item) => item.count));

  const status = Object.values(sources);

  return (
    <section aria-labelledby="widgets-title" className="space-y-6">
      <div className="section-head">
        <p className="eyebrow">{t('widgets.eyebrow')}</p>
        <h2 id="widgets-title">{t('widgets.title')}</h2>
        <p className="muted prose-measure">{t('widgets.lead')}</p>
      </div>
      <div className="widget-grid">
        <article className="glass widget" aria-labelledby="w-top">
          <h3 id="w-top">{t('widgets.top')}</h3>
          <p className="faint text-sm">{t('widgets.topNote')}</p>
          <ol className="top-list" role="list">
            {top.map(({ game, offer }) => (
              <li key={game.gameId}>
                <Link href={gamePath(game.slug, locale)} className="top-title">
                  {game.title}
                </Link>
                <span className="num top-off">
                  <span className="visually-hidden">{t('deal.discount')} </span>-
                  {Math.round(offer.savings)}%
                </span>
                <span className="num muted top-price">{formatMoney(intl, 'USD', offer.price)}</span>
              </li>
            ))}
          </ol>
        </article>

        <article className="glass widget" aria-labelledby="w-stores">
          <h3 id="w-stores">{t('widgets.stores')}</h3>
          <p className="faint text-sm">{t('widgets.storesNote')}</p>
          <ul className="bars" role="list">
            {byStore.map((item) => (
              <li key={item.name}>
                <span className="bars-label">{item.name}</span>
                <span className="bars-track" aria-hidden="true">
                  <span style={{ width: `${(item.count / maxStore) * 100}%` }} />
                </span>
                <span className="num bars-count">
                  <span className="visually-hidden">
                    {t('widgets.games', { count: item.count })}
                  </span>
                  <span aria-hidden="true">{item.count}</span>
                </span>
              </li>
            ))}
          </ul>
        </article>

        <article className="glass widget" aria-labelledby="w-spread">
          <h3 id="w-spread">{t('widgets.spread')}</h3>
          <p className="faint text-sm">{t('widgets.spreadNote')}</p>
          <ul className="columns" role="list">
            {spread.map((item) => (
              <li key={item.from}>
                <span className="num columns-count">{item.count}</span>
                <span className="columns-bar" aria-hidden="true">
                  <span style={{ height: `${(item.count / maxSpread) * 100}%` }} />
                </span>
                <span className="columns-label">
                  <span aria-hidden="true">
                    {item.from === 75 ? '75%+' : `${item.from}-${item.to}%`}
                  </span>
                  <span className="visually-hidden">
                    {item.from === 75
                      ? t('widgets.bucketOpen', { from: item.from })
                      : t('widgets.bucket', { from: item.from, to: item.to })}
                    , {t('widgets.games', { count: item.count })}
                  </span>
                </span>
              </li>
            ))}
          </ul>
        </article>

        <article className="glass widget" aria-labelledby="w-status">
          <h3 id="w-status">{t('widgets.status')}</h3>
          <ul className="status-list" role="list">
            {status.map((source) => (
              <li key={source.name}>
                <span
                  className={`status-dot ${source.connected ? 'verdict-great' : 'verdict-unknown'}`}
                  aria-hidden="true"
                />
                <span className="font-semibold">{source.name}</span>
                <span className="muted text-sm">
                  {source.connected && source.updatedAt
                    ? t('widgets.statusOk', { date: formatDateTime(intl, source.updatedAt) })
                    : t('widgets.statusOff')}
                </span>
              </li>
            ))}
          </ul>
          <p className="mt-3 text-sm">
            <Icon name="clock" className="mr-1 inline align-text-bottom" />
            <Link href={pagePath('sources', locale)}>{t('nav.sources')}</Link>
          </p>
        </article>
      </div>
    </section>
  );
}
