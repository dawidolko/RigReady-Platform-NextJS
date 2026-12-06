/*
 * The document shell shared by both languages: <html lang>, the theme
 * script, the shared accessibility panel with the floating support button
 * above it, public/pwa.js (service worker, update notice and install
 * button), the Content Security Policy, the skip link, header, main landmark
 * and footer. Each language links its own web app manifest through the
 * metadata in lib/site-metadata.ts.
 *
 * GitHub Pages cannot send response headers, so the Content Security Policy is
 * a meta tag (see lib/csp.ts). Covers come from the Steam CDN and store icons from CheapShark;
 * nothing else is loaded from another origin.
 */

import { Barlow, Chakra_Petch } from 'next/font/google';
import { AppStateProvider } from '@/components/state/AppState';
import { catalogue } from '@/lib/data';
import { DEV_CSP } from '@/lib/csp';
import { translator } from '@/lib/i18n';
import type { Locale } from '@/lib/routes';
import { Motion } from './Motion';
import { Footer } from './Footer';
import { Header } from './Header';
import { THEME_INIT_SCRIPT } from './ThemeToggle';

const display = Chakra_Petch({
  subsets: ['latin', 'latin-ext'],
  weight: ['600', '700'],
  display: 'swap',
  preload: false,
  variable: '--font-chakra',
});

const text = Barlow({
  subsets: ['latin', 'latin-ext'],
  weight: ['400', '500', '600'],
  display: 'swap',
  preload: false,
  variable: '--font-barlow',
});

export function SiteDocument({ locale, children }: { locale: Locale; children: React.ReactNode }) {
  const t = translator(locale);
  return (
    <html lang={locale} className={`${display.variable} ${text.variable}`} suppressHydrationWarning>
      <head>
        {DEV_CSP ? <meta httpEquiv="Content-Security-Policy" content={DEV_CSP} /> : null}
        <meta name="referrer" content="strict-origin-when-cross-origin" />
        <script dangerouslySetInnerHTML={{ __html: THEME_INIT_SCRIPT }} />
        <script src="/a11y/a11y-panel.js" data-accent="#006d66" defer></script>
        <script src="/support/support-button.js" defer></script>
        <script src="/pwa.js" defer></script>
      </head>
      <body>
        <a href="#main" className="skip-link">
          {t('a11y.skip')}
        </a>
        <AppStateProvider
          locale={locale}
          cpuOptions={catalogue.cpuOptions}
          gpuOptions={catalogue.gpuOptions}
        >
          <Header locale={locale} />
          <main id="main" tabIndex={-1} className="outline-none">
            {children}
          </main>
          <Footer locale={locale} />
          <Motion />
        </AppStateProvider>
      </body>
    </html>
  );
}
