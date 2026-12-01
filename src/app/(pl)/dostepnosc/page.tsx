/*
 * Route: the Accessibility page in Polish.
 */

import { AccessibilityPage, accessibilityMetadata } from '@/components/pages/AccessibilityPage';

export const metadata = accessibilityMetadata('pl');

export default function Page() {
  return <AccessibilityPage locale="pl" />;
}
