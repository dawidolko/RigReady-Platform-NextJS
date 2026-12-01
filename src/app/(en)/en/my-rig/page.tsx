/*
 * Route: the Rig page in English.
 */

import { RigPage, rigMetadata } from '@/components/pages/RigPage';

export const metadata = rigMetadata('en');

export default function Page() {
  return <RigPage locale="en" />;
}
