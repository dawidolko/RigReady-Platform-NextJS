/*
 * One game: cover, price and the buy-or-wait hint, every store's offer through
 * CheapShark's redirect, Steam's regional prices, the price history state and
 * the requirement check with the upgrade path.
 */

import { JsonLd } from '@/components/common/JsonLd';
import { PageLayout } from '@/components/layout/PageLayout';
import { SourceNote } from '@/components/common/SourceNote';
import { PriceHistory } from '@/components/game/PriceHistory';
import { GameCheck } from '@/components/game/GameCheck';
import { GamePriceBox } from '@/components/game/GamePriceBox';
import { catalogue, historyOf, sources } from '@/lib/data';
import { INTL_LOCALE, translator, type MessageKey } from '@/lib/i18n';
import { ratingLabel } from '@/lib/labels';
import { formatDate, formatMoney } from '@/lib/price';
import { gamePath, type Locale } from '@/lib/routes';
import {
  absolute,
  DESCRIPTION_MAX,
  fitText,
  pageMetadata,
  TITLE_MAX,
  TITLE_SUFFIX,
} from '@/lib/seo';
import { CURRENCIES, type Game } from '@/lib/types';

const TITLE_KEYS: MessageKey[] = [
  'meta.gameTitle',
  'meta.gameTitle2',
  'meta.gameTitle3',
  'meta.gameTitle4',
  'meta.gameTitle5',
  'meta.gameTitle6',
];
const DESCRIPTION_KEYS: MessageKey[] = [
  'meta.gameDescription',
  'meta.gameDescription2',
  'meta.gameDescription3',
  'meta.gameDescription4',
];

export function gameMetadata(locale: Locale, game: Game) {
  const t = translator(locale);
  const fill = (key: MessageKey) => t(key, { title: game.title });
  const options = TITLE_KEYS.map(fill);
  const fits = (text: string, reserved: number) => text.length + reserved <= TITLE_MAX;
  const branded = options.find((text) => fits(text, TITLE_SUFFIX.length));
  const bare = fill('meta.gameTitle7');
  const title = branded ?? options.find((text) => fits(text, 0)) ?? bare;
  const metadata = pageMetadata({
    locale,
    title,
    description: fitText(DESCRIPTION_KEYS.map(fill), DESCRIPTION_MAX),
    paths: { pl: gamePath(game.slug, 'pl'), en: gamePath(game.slug, 'en') },
    image: game.image,
  });
  return branded ? metadata : { ...metadata, title: { absolute: title } };
}

export function GamePage({ locale, game }: { locale: Locale; game: Game }) {
  const t = translator(locale);
  const intl = INTL_LOCALE[locale];
  const parts = catalogue.parts.filter((part) => part.kind !== 'storage');
  const history = historyOf(game.steamAppId);
  const genres = locale === 'pl' && game.genresPl.length ? game.genresPl : game.genres;
  const description = locale === 'pl' ? (game.descriptionPl ?? game.description) : game.description;
  const descriptionInEnglish = locale === 'pl' && !game.descriptionPl && Boolean(game.description);
  const released = game.releasedIso ? formatDate(intl, game.releasedIso) : game.released;
  return (
    <PageLayout
      locale={locale}
      crumb={{ name: game.title, path: gamePath(game.slug, locale) }}
      updated={sources.cheapshark.updatedAt}
      next={['home', 'rig', 'wishlist']}
      sections={[
        { id: 'overview', label: t('section.overview') },
        ...(description ? [{ id: 'about', label: t('game.about') }] : []),
        { id: 'check', label: t('game.checkTitle') },
        { id: 'stores', label: t('game.storesTitle') },
        ...(history ? [{ id: 'history', label: t('history.title') }] : []),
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
          <section id="overview" tabIndex={-1} className="game-hero" aria-labelledby="page-title">
            <div className="game-hero-backdrop" aria-hidden="true">
              <img src={game.image} alt="" width={460} height={215} fetchPriority="high" />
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

      {history ? (
        <section id="history" tabIndex={-1} aria-labelledby="history-title" className="space-y-4">
          <h2 id="history-title">{t('history.title')}</h2>
          <PriceHistory locale={locale} title={game.title} history={history} />
        </section>
      ) : null}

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
              </tr>
            </thead>
            <tbody>
              {CURRENCIES.map((currency) => {
                const price = game.regional[currency];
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
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </section>

      <div id="sources" tabIndex={-1}>
        <SourceNote
          locale={locale}
          items={[sources.cheapshark, sources.steam, sources.zbudujkompa]}
        />
      </div>
    </PageLayout>
  );
}
