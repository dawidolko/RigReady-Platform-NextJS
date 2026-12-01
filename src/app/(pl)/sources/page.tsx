/*
 * Route: the Sources page in Polish.
 */

import { SourcesPage, sourcesMetadata } from '@/components/pages/SourcesPage';

export const metadata = sourcesMetadata('pl');

export default function Page() {
  return <SourcesPage locale="pl" />;
}
