/*
 * The 404 page for any address the export does not have, in both languages.
 * A game drops out when its deal ends, so the page points back to the deals.
 * It links the Polish web app manifest and loads public/pwa.js like every
 * other page, so the service worker is registered from here too.
 */

import type { Metadata } from 'next';
import Link from 'next/link';
import './globals.css';
import { DEV_CSP } from '@/lib/csp';
import { translate } from '@/lib/i18n';

export const metadata: Metadata = {
  title: `${translate('pl', 'notFound.title')} / ${translate('en', 'notFound.title')} | RigReady`,
  robots: { index: false },
  manifest: '/manifest.webmanifest',
};

export default function GlobalNotFound() {
  return (
    <html lang="pl">
      <head>
        {DEV_CSP ? <meta httpEquiv="Content-Security-Policy" content={DEV_CSP} /> : null}
        <meta name="referrer" content="strict-origin-when-cross-origin" />
        <script src="/pwa.js" defer></script>
      </head>
      <body>
        <main id="main" className="shell space-y-6 py-20">
          <h1>{translate('pl', 'notFound.title')}</h1>
          <p className="muted prose-measure">{translate('pl', 'notFound.text')}</p>
          <p>
            <Link href="/" className="btn btn-primary">
              {translate('pl', 'notFound.back')}
            </Link>
          </p>
          <div lang="en" className="space-y-3 pt-6">
            <h2>{translate('en', 'notFound.title')}</h2>
            <p className="muted prose-measure">{translate('en', 'notFound.text')}</p>
            <p>
              <Link href="/en/">{translate('en', 'notFound.back')}</Link>
            </p>
          </div>
        </main>
      </body>
    </html>
  );
}
