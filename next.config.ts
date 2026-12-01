/*
 * Next.js configuration: a full static export for GitHub Pages.
 *
 * Trailing slashes make every route a directory with its own index.html, which
 * is what GitHub Pages serves. Images are plain <img> tags because a static
 * export has no image optimiser. NEXT_PUBLIC_BUILT_AT fixes the clock that
 * price ages are judged against, so the server render and hydration agree.
 */

import type { NextConfig } from 'next';

const nextConfig: NextConfig = {
  env: { NEXT_PUBLIC_BUILT_AT: process.env.NEXT_PUBLIC_BUILT_AT ?? String(Date.now()) },
  output: 'export',
  trailingSlash: true,
  experimental: { globalNotFound: true },
  images: { unoptimized: true },
  typescript: { ignoreBuildErrors: false },
  productionBrowserSourceMaps: false,
  reactStrictMode: true,
  poweredByHeader: false,
};

export default nextConfig;
