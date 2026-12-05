/*
 * Wishlist: the games saved on this device, with their price and alert state.
 */

import { PageLayout } from '@/components/layout/PageLayout';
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
    <PageLayout
      locale={locale}
      page="wishlist"
      title={t('wishlist.title')}
      eyebrow={t('wishlist.eyebrow')}
      lead={t('wishlist.lead')}
      updated={sources.cheapshark.updatedAt}
      next={['home', 'rig', 'sources']}
      sections={[
        { id: 'list', label: t('section.list') },
        { id: 'sources', label: t('section.sources') },
      ]}
    >
      <div id="list" tabIndex={-1}>
        <WishlistView games={games.map(toSummary)} />
      </div>
      <div id="sources" tabIndex={-1}>
        <SourceNote locale={locale} items={[sources.cheapshark, sources.steam]} />
      </div>
    </PageLayout>
  );
}
