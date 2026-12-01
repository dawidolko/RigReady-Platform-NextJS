'use client';

/*
 * Adds a game to the wishlist on this device, or removes it. A toggle button
 * with aria-pressed, labelled with the game's title.
 */

import { Icon } from './Icon';
import { useApp } from '@/components/state/AppState';

export function WishButton({
  gameId,
  slug,
  title,
  withLabel = false,
}: {
  gameId: string;
  slug: string;
  title: string;
  withLabel?: boolean;
}) {
  const { wishlist, toggleWish, t, ready } = useApp();
  const saved = ready && wishlist.some((item) => item.gameId === gameId);
  const label = t(saved ? 'wishlist.remove' : 'wishlist.add', { title });
  return (
    <button
      type="button"
      className={withLabel ? 'btn btn-ghost' : 'icon-btn'}
      aria-pressed={saved}
      onClick={() => toggleWish({ gameId, slug, title })}
      title={withLabel ? undefined : label}
    >
      <Icon name="heart" filled={saved} size={withLabel ? 18 : 20} />
      {withLabel ? (
        <span>{t(saved ? 'wishlist.saved' : 'wishlist.save')}</span>
      ) : (
        <span className="visually-hidden">{label}</span>
      )}
    </button>
  );
}
