/*
 * Metadata shared by every page of one language: the title template, icons,
 * manifest, author and theme colours for the browser chrome.
 */

import type { Metadata, Viewport } from 'next';
import { translate } from './i18n.ts';
import type { Locale } from './routes.ts';
import { AUTHOR, AUTHOR_URL, SITE_NAME, SITE_URL } from './site.ts';

export function siteMetadata(locale: Locale): Metadata {
  return {
    metadataBase: new URL(SITE_URL),
    title: { default: translate(locale, 'meta.homeTitle'), template: `%s | ${SITE_NAME}` },
    description: translate(locale, 'meta.homeDescription'),
    applicationName: SITE_NAME,
    authors: [{ name: AUTHOR, url: AUTHOR_URL }],
    creator: AUTHOR,
    icons: {
      icon: [
        { url: '/favicon.svg', type: 'image/svg+xml' },
        { url: '/favicon-96.png', sizes: '96x96', type: 'image/png' },
      ],
      apple: [{ url: '/apple-touch-icon.png', sizes: '180x180' }],
    },
    manifest: locale === 'pl' ? '/manifest.webmanifest' : '/manifest-en.webmanifest',
    formatDetection: { telephone: false },
    referrer: 'strict-origin-when-cross-origin',
  };
}

export const siteViewport: Viewport = {
  themeColor: [
    { media: '(prefers-color-scheme: light)', color: '#e4ecee' },
    { media: '(prefers-color-scheme: dark)', color: '#0f1b20' },
  ],
  colorScheme: 'light dark',
  width: 'device-width',
  initialScale: 1,
};
