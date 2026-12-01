/*
 * Home hero: the one question the site answers, the two actions that follow,
 * live numbers from the latest snapshot with their date, and the deal of the
 * moment. The rig panel beside it is the visitor's own build.
 */

import Link from 'next/link';
import { preload } from 'react-dom';
import { CountUp } from '@/components/common/CountUp';
import { Freshness } from '@/components/common/Freshness';
import { RigSummary } from '@/components/rig/RigSummary';
import { HeroDeal } from './HeroDeal';
import { games, snapshotStats, sources } from '@/lib/data';
import { INTL_LOCALE, translator } from '@/lib/i18n';
import { bestOffer, formatDateTime } from '@/lib/price';
import { pagePath, type Locale } from '@/lib/routes';
import { toSummary } from '@/lib/summary';

const HERO_AVIF = '/img/hero-640.avif 640w, /img/hero-1024.avif 1024w, /img/hero-1600.avif 1600w';
const HERO_SIZES = '(min-width: 1216px) 1216px, 100vw';

function featuredGame() {
  const rated = games.filter((game) => (game.steamRating?.percent ?? 0) >= 80 && bestOffer(game));
  const pool = rated.length > 0 ? rated : games.filter((game) => bestOffer(game));
  return pool.reduce((best, game) =>
    (bestOffer(game)?.savings ?? 0) > (bestOffer(best)?.savings ?? 0) ? game : best,
  );
}

export function Hero({ locale }: { locale: Locale }) {
  preload('/img/hero-1024.avif', {
    as: 'image',
    type: 'image/avif',
    imageSrcSet: HERO_AVIF,
    imageSizes: HERO_SIZES,
    fetchPriority: 'high',
  });
  const t = translator(locale);
  const updated = sources.cheapshark.updatedAt;
  const featured = games.length > 0 ? featuredGame() : null;
  const biggest = Math.max(
    0,
    ...games.map((game) => {
      const offer = bestOffer(game);
      return offer && offer.price > 0 ? Math.round(offer.savings) : 0;
    }),
  );
  const stats = [
    { value: <CountUp value={snapshotStats.games} />, label: t('hero.statGames') },
    { value: <CountUp value={snapshotStats.stores} />, label: t('hero.statStores') },
    { value: <CountUp value={biggest} prefix="-" suffix="%" />, label: t('hero.statBest') },
  ];
  return (
    <section className="hero" aria-labelledby="page-title">
      <picture className="hero-photo">
        <source
          type="image/avif"
          srcSet="/img/hero-640.avif 640w, /img/hero-1024.avif 1024w, /img/hero-1600.avif 1600w"
          sizes="(min-width: 1216px) 1216px, 100vw"
        />
        <source
          type="image/webp"
          srcSet="/img/hero-640.webp 640w, /img/hero-1024.webp 1024w, /img/hero-1600.webp 1600w"
          sizes="(min-width: 1216px) 1216px, 100vw"
        />
        <img
          src="/img/hero-1024.jpg"
          srcSet="/img/hero-640.jpg 640w, /img/hero-1024.jpg 1024w, /img/hero-1600.jpg 1600w"
          sizes="(min-width: 1216px) 1216px, 100vw"
          alt=""
          width={1600}
          height={1068}
          fetchPriority="high"
          decoding="async"
        />
      </picture>
      <div className="hero-copy space-y-5">
        {updated ? (
          <p className="hero-eyebrow">
            <span className="live-dot" aria-hidden="true" />
            {t('hero.eyebrow', { date: formatDateTime(INTL_LOCALE[locale], updated) })}
          </p>
        ) : null}
        <h1 id="page-title">{t('home.title')}</h1>
        <p className="prose-measure text-lg hero-lead">{t('home.lead')}</p>
        <div className="flex flex-wrap gap-3">
          <Link href={pagePath('rig', locale)} className="btn btn-primary">
            {t('hero.setRig')}
          </Link>
          <a href="#deals" className="btn btn-ghost">
            {t('hero.browse')}
          </a>
        </div>
        <dl className="hero-stats">
          {stats.map((stat) => (
            <div key={stat.label}>
              <dt>{stat.label}</dt>
              <dd className="num">{stat.value}</dd>
            </div>
          ))}
        </dl>
        {updated ? <Freshness updatedAt={updated} /> : null}
      </div>
      <div className="hero-side">
        {featured ? <HeroDeal game={toSummary(featured)} /> : null}
        <RigSummary />
      </div>
    </section>
  );
}
