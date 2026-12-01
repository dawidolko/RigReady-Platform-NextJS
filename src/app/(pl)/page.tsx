/*
 * Route: the Home page in Polish.
 */

import { HomePage, homeMetadata } from '@/components/pages/HomePage';

export const metadata = homeMetadata('pl');

export default function Page() {
  return <HomePage locale="pl" />;
}
