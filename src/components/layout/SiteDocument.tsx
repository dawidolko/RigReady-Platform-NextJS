/*
 * The document shell shared by both languages: <html lang>, the theme and
 * accessibility panel scripts, the Content Security Policy, the skip link,
 * header, main landmark and footer.
 *
 * GitHub Pages cannot send response headers, so the Content Security Policy is
 * a meta tag. Covers come from the Steam CDN and store icons from CheapShark;
 * nothing else is loaded from another origin.
 */

import { Barlow, Chakra_Petch } from 'next/font/google';
import { AppStateProvider } from '@/components/state/AppState';
import { catalogue } from '@/lib/data';
import { translator } from '@/lib/i18n';
import type { Locale } from '@/lib/routes';
import { Footer } from './Footer';
import { Header } from './Header';
import { THEME_INIT_SCRIPT } from './ThemeToggle';

const display = Chakra_Petch({
  subsets: ['latin', 'latin-ext'],
  weight: ['500', '600', '700'],
  display: 'swap',
  variable: '--font-chakra',
});

const body = Barlow({
  subsets: ['latin', 'latin-ext'],
  weight: ['400', '500', '600'],
  display: 'swap',
  variable: '--font-barlow',
});

const CSP = [
  "default-src 'self'",
  "script-src 'self' 'unsafe-inline'",
  "style-src 'self' 'unsafe-inline'",
  "img-src 'self' data: https://*.steamstatic.com https://www.cheapshark.com",
  "font-src 'self'",
  "connect-src 'self'",
  "object-src 'none'",
  "base-uri 'self'",
  "form-action 'self'",
].join('; ');

export function SiteDocument({ locale, children }: { locale: Locale; children: React.ReactNode }) {
  const t = translator(locale);
  return (
    <html lang={locale} className={`${display.variable} ${body.variable}`} suppressHydrationWarning>
      <head>
        <meta httpEquiv="Content-Security-Policy" content={CSP} />
        <script dangerouslySetInnerHTML={{ __html: THEME_INIT_SCRIPT }} />
        <script src="/a11y/a11y-panel.js" data-accent="#006d66" defer></script>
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
        </AppStateProvider>
      </body>
    </html>
  );
}
