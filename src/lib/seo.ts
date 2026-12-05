/*
 * Page metadata: title, description, canonical address, hreflang alternates,
 * Open Graph and Twitter cards. Every page passes its path in both languages,
 * so the alternates always point at the matching page, not at the home page.
 * `fitText` picks the longest wording that still fits a search snippet, and
 * `breadcrumbData` turns a breadcrumb trail into a BreadcrumbList.
 */

import type { Metadata } from 'next';
import { translate } from './i18n.ts';
import type { Locale } from './routes.ts';
import { SITE_NAME, SITE_URL } from './site.ts';

export type Alternates = Record<Locale, string>;

export const TITLE_MAX = 60;
export const DESCRIPTION_MAX = 160;
export const TITLE_SUFFIX = ` | ${SITE_NAME}`;

export interface Crumb {
  name: string;
  path: string;
}

export function absolute(path: string): string {
  return `${SITE_URL}${path}`;
}

export function fitText(options: string[], max: number, reserved = 0): string {
  return options.find((text) => text.length + reserved <= max) ?? options.at(-1) ?? '';
}

export function breadcrumbData(trail: Crumb[]): Record<string, unknown> {
  return {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: trail.map((crumb, index) => ({
      '@type': 'ListItem',
      position: index + 1,
      name: crumb.name,
      item: absolute(crumb.path),
    })),
  };
}

export function pageMetadata({
  locale,
  title,
  description,
  paths,
  image,
  noindex = false,
}: {
  locale: Locale;
  title: string;
  description: string;
  paths: Alternates;
  image?: string;
  noindex?: boolean;
}): Metadata {
  const url = absolute(paths[locale]);
  const og = image ?? absolute('/og-default.png');
  const ogAlt = translate(locale, 'meta.ogAlt');
  return {
    metadataBase: new URL(SITE_URL),
    title,
    description,
    alternates: {
      canonical: url,
      languages: {
        'pl-PL': absolute(paths.pl),
        'en-GB': absolute(paths.en),
        'x-default': absolute(paths.pl),
      },
    },
    openGraph: {
      type: 'website',
      url,
      siteName: SITE_NAME,
      title,
      description,
      locale: locale === 'pl' ? 'pl_PL' : 'en_GB',
      alternateLocale: locale === 'pl' ? 'en_GB' : 'pl_PL',
      images: [{ url: og, width: image ? 460 : 1200, height: image ? 215 : 630, alt: ogAlt }],
    },
    twitter: { card: 'summary_large_image', title, description, images: [og] },
    robots: noindex ? { index: false, follow: true } : { index: true, follow: true },
  };
}
