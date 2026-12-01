/*
 * Route: the Rig page in Polish.
 */

import { RigPage, rigMetadata } from '@/components/pages/RigPage';

export const metadata = rigMetadata('pl');

export default function Page() {
  return <RigPage locale="pl" />;
}
