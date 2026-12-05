/*
 * robots.txt: everything may be crawled. The wishlist only shows what one
 * visitor saved in their own browser, so it carries a noindex tag instead of
 * a Disallow line: a crawler has to fetch the page to see that tag.
 */

import type { MetadataRoute } from 'next';
import { SITE_URL } from '@/lib/site';

export const dynamic = 'force-static';

export default function robots(): MetadataRoute.Robots {
  return {
    rules: [{ userAgent: '*', allow: '/' }],
    sitemap: `${SITE_URL}/sitemap.xml`,
    host: SITE_URL,
  };
}
