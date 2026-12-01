/*
 * Route: the Wishlist page in Polish.
 */

import { WishlistPage, wishlistMetadata } from '@/components/pages/WishlistPage';

export const metadata = wishlistMetadata('pl');

export default function Page() {
  return <WishlistPage locale="pl" />;
}
