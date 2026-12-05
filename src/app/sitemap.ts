/*
 * sitemap.xml: every page in both languages with its hreflang alternates,
 * including one page per game in the current snapshot.
 */

import type { MetadataRoute } from 'next';
import { games, sources } from '@/lib/data';
import { gamePath, PAGES, type PageKey } from '@/lib/routes';
import { absolute } from '@/lib/seo';

export const dynamic = 'force-static';

export default function sitemap(): MetadataRoute.Sitemap {
  const modified = sources.cheapshark.updatedAt ?? new Date().toISOString();
  const pages: { pl: string; en: string; priority: number }[] = [
    ...(Object.keys(PAGES) as PageKey[])
      .filter((key) => key !== 'wishlist')
      .map((key) => ({ ...PAGES[key], priority: key === 'home' ? 1 : 0.6 })),
    ...games.map((game) => ({
      pl: gamePath(game.slug, 'pl'),
      en: gamePath(game.slug, 'en'),
      priority: 0.5,
    })),
  ];
  return pages.flatMap((page) =>
    (['pl', 'en'] as const).map((locale) => ({
      url: absolute(page[locale]),
      lastModified: modified,
      changeFrequency: 'daily' as const,
      priority: page.priority,
      alternates: {
        languages: {
          'pl-PL': absolute(page.pl),
          'en-GB': absolute(page.en),
          'x-default': absolute(page.pl),
        },
      },
    })),
  );
}
