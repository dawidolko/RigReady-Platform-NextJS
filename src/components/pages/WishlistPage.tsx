/*
 * Wishlist: the games saved on this device, with their price and alert state.
 */

import { SourceNote } from '@/components/common/SourceNote';
import { WishlistView } from '@/components/wishlist/WishlistView';
import { games, sources } from '@/lib/data';
import { translator } from '@/lib/i18n';
import { PAGES, type Locale } from '@/lib/routes';
import { pageMetadata } from '@/lib/seo';
import { toSummary } from '@/lib/summary';

export function wishlistMetadata(locale: Locale) {
  const t = translator(locale);
  return pageMetadata({
    locale,
    title: t('meta.wishlistTitle'),
    description: t('meta.wishlistDescription'),
    paths: PAGES.wishlist,
    noindex: true,
  });
}

export function WishlistPage({ locale }: { locale: Locale }) {
  const t = translator(locale);
  return (
    <div className="shell space-y-8 pt-8 sm:pt-12">
      <header className="space-y-3">
        <h1>{t('wishlist.title')}</h1>
        <p className="muted prose-measure text-lg">{t('wishlist.lead')}</p>
      </header>
      <WishlistView games={games.map(toSummary)} />
      <SourceNote locale={locale} items={[sources.cheapshark, sources.steam]} />
    </div>
  );
}
