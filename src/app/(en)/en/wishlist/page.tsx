/*
 * Route: the Wishlist page in English.
 */

import { WishlistPage, wishlistMetadata } from '@/components/pages/WishlistPage';

export const metadata = wishlistMetadata('en');

export default function Page() {
  return <WishlistPage locale="en" />;
}
