/*
 * One game: cover, price and the buy-or-wait hint, every store's offer through
 * CheapShark's redirect, Steam's regional prices, the price history state and
 * the requirement check with the upgrade path.
 */

import Link from 'next/link';
import { JsonLd } from '@/components/common/JsonLd';
import { PageLayout } from '@/components/layout/PageLayout';
import { SourceNote } from '@/components/common/SourceNote';
import { GameCheck } from '@/components/game/GameCheck';
import { GamePriceBox } from '@/components/game/GamePriceBox';
import { catalogue, sources } from '@/lib/data';
import { INTL_LOCALE, translator } from '@/lib/i18n';
import { ratingLabel } from '@/lib/labels';
import { formatDate, formatMoney } from '@/lib/price';
import { gamePath, pagePath, type Locale } from '@/lib/routes';
import { absolute, pageMetadata } from '@/lib/seo';
import { CURRENCIES, type Game } from '@/lib/types';

export function gameMetadata(locale: Locale, game: Game) {
  const t = translator(locale);
  return pageMetadata({
    locale,
    title: t('meta.gameTitle', { title: game.title }),
    description: t('meta.gameDescription', { title: game.title }),
    paths: { pl: gamePath(game.slug, 'pl'), en: gamePath(game.slug, 'en') },
    image: game.image,
  });
}

export function GamePage({ locale, game }: { locale: Locale; game: Game }) {
  const t = translator(locale);
  const intl = INTL_LOCALE[locale];
  const parts = catalogue.parts.filter((part) => part.kind !== 'storage');
  const genres = locale === 'pl' && game.genresPl.length ? game.genresPl : game.genres;
  const description = locale === 'pl' ? (game.descriptionPl ?? game.description) : game.description;
  const descriptionInEnglish = locale === 'pl' && !game.descriptionPl && Boolean(game.description);
  const released = game.releasedIso ? formatDate(intl, game.releasedIso) : game.released;
  return (
    <PageLayout
      locale={locale}
      updated={sources.cheapshark.updatedAt}
      next={['home', 'rig', 'wishlist']}
      sections={[
        { id: 'overview', label: t('section.overview') },
        ...(description ? [{ id: 'about', label: t('game.about') }] : []),
        { id: 'check', label: t('game.checkTitle') },
        { id: 'stores', label: t('game.storesTitle') },
        { id: 'regional', label: t('game.regionalTitle') },
        { id: 'sources', label: t('section.sources') },
      ]}
      before={
        <>
          <JsonLd
            data={{
              '@context': 'https://schema.org',
              '@type': 'VideoGame',
              name: game.title,
              url: absolute(gamePath(game.slug, locale)),
              image: game.image,
              gamePlatform: 'PC',
              genre: genres,
              inLanguage: locale,
              ...(game.developers.length
                ? { author: game.developers.map((name) => ({ '@type': 'Organization', name })) }
                : {}),
              offers: game.offers.slice(0, 5).map((offer) => ({
                '@type': 'Offer',
                price: offer.price.toFixed(2),
                priceCurrency: 'USD',
                seller: { '@type': 'Organization', name: offer.storeName },
              })),
            }}
          />
          <nav aria-label={t('breadcrumb.label')} className="text-sm">
            <ol className="flex flex-wrap gap-2" role="list">
              <li>
                <Link href={pagePath('home', locale)}>{t('nav.deals')}</Link>
                <span aria-hidden="true" className="faint ml-2">
                  /
                </span>
              </li>
              <li aria-current="page" className="muted">
                {game.title}
              </li>
            </ol>
          </nav>
          <section id="overview" tabIndex={-1} className="game-hero" aria-labelledby="page-title">
            <div className="game-hero-backdrop" aria-hidden="true">
              <img src={game.image} alt="" width={460} height={215} decoding="async" />
            </div>
            <div className="game-hero-main">
              <div className="game-cover">
                <img
                  src={game.image}
                  alt={t('game.coverAlt', { title: game.title })}
                  width={460}
                  height={215}
                  fetchPriority="high"
                  className="block aspect-[460/215] w-full object-cover"
                />
              </div>
              <div className="space-y-4">
                <h1 id="page-title">{game.title}</h1>
                {genres.length ? (
                  <ul className="chip-row" role="list" aria-label={t('game.genres')}>
                    {genres.map((genre) => (
                      <li key={genre} className="chip">
                        {genre}
                      </li>
                    ))}
                  </ul>
                ) : null}
                <dl className="fact-grid">
                  {released ? (
                    <div>
                      <dt>{t('game.released')}</dt>
                      <dd lang={game.releasedIso ? undefined : 'en'}>{released}</dd>
                    </div>
                  ) : null}
                  {game.metacritic ? (
                    <div>
                      <dt>{t('game.metacritic')}</dt>
                      <dd>
                        <span className="score-badge num">{game.metacritic}</span>
                      </dd>
                    </div>
                  ) : null}
                  {game.steamRating ? (
                    <div className="fact-wide">
                      <dt>{t('game.steamRating')}</dt>
                      <dd>
                        {ratingLabel(game.steamRating.text, t)}{' '}
                        <span className="num faint">
                          {game.steamRating.percent}% ·{' '}
                          {t('game.reviews', {
                            count: new Intl.NumberFormat(intl).format(game.steamRating.count),
                          })}
                        </span>
                      </dd>
                    </div>
                  ) : null}
                </dl>
              </div>
            </div>
            <div className="game-hero-side">
              <GamePriceBox game={game} />
            </div>
          </section>
        </>
      }
    >
      {description ? (
        <section id="about" tabIndex={-1} aria-labelledby="about-title" className="space-y-3">
          <h2 id="about-title">{t('game.about')}</h2>
          <p className="prose-measure text-lg" lang={descriptionInEnglish ? 'en' : undefined}>
            {description}
          </p>
          {descriptionInEnglish ? (
            <p className="faint flex items-start gap-2 text-sm">
              <span className="lang-badge" lang="en">
                {t('game.enBadge')}
              </span>
              <span>{t('game.enOnly')}</span>
            </p>
          ) : null}
        </section>
      ) : null}

      <section id="check" tabIndex={-1} aria-labelledby="check-title" className="space-y-4">
        <h2 id="check-title">{t('game.checkTitle')}</h2>
        <GameCheck game={game} parts={parts} />
      </section>

      <section id="stores" tabIndex={-1} aria-labelledby="stores-title" className="space-y-4">
        <h2 id="stores-title">{t('game.storesTitle')}</h2>
        <div
          className="glass table-wrap"
          role="region"
          aria-label={t('game.storesCaption', { title: game.title })}
          tabIndex={0}
        >
          <table className="data-table">
            <caption className="visually-hidden">
              {t('game.storesCaption', { title: game.title })}
            </caption>
            <thead>
              <tr>
                <th scope="col">{t('game.store')}</th>
                <th scope="col">{t('game.price')}</th>
                <th scope="col">{t('game.retail')}</th>
                <th scope="col">{t('game.saving')}</th>
                <th scope="col">
                  <span className="visually-hidden">{t('game.link')}</span>
                </th>
              </tr>
            </thead>
            <tbody>
              {game.offers.map((offer) => (
                <tr key={offer.storeId}>
                  <th scope="row" className="font-medium">
                    <span className="inline-flex items-center gap-2">
                      <img src={offer.storeIcon} alt="" width={16} height={16} />
                      {offer.storeName}
                    </span>
                  </th>
                  <td className="num font-semibold">{formatMoney(intl, 'USD', offer.price)}</td>
                  <td className="num faint">{formatMoney(intl, 'USD', offer.retailPrice)}</td>
                  <td className="num">{offer.savings > 0 ? `-${offer.savings}%` : '0%'}</td>
                  <td>
                    <a href={offer.dealUrl} rel="nofollow noopener" target="_blank">
                      {t('game.open')}
                      <span className="visually-hidden">
                        {' '}
                        {offer.storeName}, {t('a11y.newTab')}
                      </span>
                    </a>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        {game.allTimeLow ? (
          <p>
            {t('game.allTimeLow', {
              price: formatMoney(intl, 'USD', game.allTimeLow.price),
              date: formatDate(intl, game.allTimeLow.date),
            })}
          </p>
        ) : null}
        <p className="faint text-sm">{t('game.redirectNote')}</p>
      </section>

      <section id="regional" tabIndex={-1} aria-labelledby="regional-title" className="space-y-4">
        <h2 id="regional-title">{t('game.regionalTitle')}</h2>
        <div
          className="glass table-wrap"
          role="region"
          aria-label={t('game.regionalCaption', { title: game.title })}
          tabIndex={0}
        >
          <table className="data-table">
            <caption className="visually-hidden">
              {t('game.regionalCaption', { title: game.title })}
            </caption>
            <thead>
              <tr>
                <th scope="col">{t('game.currency')}</th>
                <th scope="col">{t('game.steamNow')}</th>
                <th scope="col">{t('game.retail')}</th>
                <th scope="col">{t('game.saving')}</th>
                <th scope="col">{t('game.historyLow')}</th>
              </tr>
            </thead>
            <tbody>
              {CURRENCIES.map((currency) => {
                const price = game.regional[currency];
                const low = game.itadLows?.[currency];
                return (
                  <tr key={currency}>
                    <th scope="row" className="num">
                      {currency}
                    </th>
                    <td className="num font-semibold">
                      {price ? formatMoney(intl, currency, price.final) : t('game.noPrice')}
                    </td>
                    <td className="num faint">
                      {price ? formatMoney(intl, currency, price.initial) : ''}
                    </td>
                    <td className="num">
                      {price ? (price.discount > 0 ? `-${price.discount}%` : '0%') : ''}
                    </td>
                    <td className="num">
                      {low ? (
                        formatMoney(intl, currency, low.price)
                      ) : (
                        <span className="faint">{t('game.itadMissing')}</span>
                      )}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
        {!sources.itad.connected ? <p className="faint text-sm">{t('game.itadNote')}</p> : null}
      </section>

      <div id="sources" tabIndex={-1}>
        <SourceNote
          locale={locale}
          items={[sources.cheapshark, sources.steam, sources.zbudujkompa, sources.itad]}
        />
      </div>
    </PageLayout>
  );
}
