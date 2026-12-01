/*
 * Root layout for the English side of the site. Each language has its own
 * root layout so the served HTML carries the right <html lang>.
 */

import type { Metadata, Viewport } from 'next';
import '../globals.css';
import { SiteDocument } from '@/components/layout/SiteDocument';
import { siteMetadata, siteViewport } from '@/lib/site-metadata';

export const metadata: Metadata = siteMetadata('en');
export const viewport: Viewport = siteViewport;

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return <SiteDocument locale="en">{children}</SiteDocument>;
}
