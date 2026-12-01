/*
 * Route: the Support page in Polish.
 */

import { SupportPage, supportMetadata } from '@/components/pages/SupportPage';

export const metadata = supportMetadata('pl');

export default function Page() {
  return <SupportPage locale="pl" />;
}
