/*
 * robots.txt: everything may be crawled except the wishlist, which only shows
 * what one visitor saved in their own browser.
 */

import type { MetadataRoute } from 'next';
import { PAGES } from '@/lib/routes';
import { SITE_URL } from '@/lib/site';

export const dynamic = 'force-static';

export default function robots(): MetadataRoute.Robots {
  return {
    rules: [{ userAgent: '*', allow: '/', disallow: [PAGES.wishlist.pl, PAGES.wishlist.en] }],
    sitemap: `${SITE_URL}/sitemap.xml`,
    host: SITE_URL,
  };
}
