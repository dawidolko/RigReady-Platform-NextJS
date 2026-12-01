/*
 * The Content Security Policy, set through a <meta> tag because GitHub Pages
 * cannot send headers.
 *
 * In development the policy is rendered by the document and allows what the
 * dev server needs. In a production build .tools/scripts/harden-csp.mjs calls
 * `contentSecurityPolicy` with the SHA-256 hash of every inline script of each
 * exported page and inserts the tag, so scripts need neither 'unsafe-inline'
 * nor 'unsafe-eval'. Only style attributes stay inline (React sets a few
 * widths).
 */

export function contentSecurityPolicy(scriptSources: string): string {
  return [
    "default-src 'none'",
    `script-src 'self' ${scriptSources}`.trim(),
    "style-src 'self'",
    "style-src-attr 'unsafe-inline'",
    "img-src 'self' data: https://*.steamstatic.com https://www.cheapshark.com",
    "font-src 'self'",
    "connect-src 'self'",
    "manifest-src 'self'",
    "object-src 'none'",
    "base-uri 'none'",
    "form-action 'self'",
    'upgrade-insecure-requests',
  ].join('; ');
}

export const DEV_CSP =
  process.env.NODE_ENV === 'production'
    ? null
    : contentSecurityPolicy("'unsafe-inline' 'unsafe-eval'");
