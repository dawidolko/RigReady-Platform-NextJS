/*
 * Structured data for search engines, rendered as a JSON-LD script tag.
 * serializeJsonLd escapes <, >, & and the Unicode line separators, so no
 * value (a game title, a store name) can close the script element.
 */

import { serializeJsonLd } from '@/lib/json-ld';

export function JsonLd({ data }: { data: Record<string, unknown> }) {
  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{ __html: serializeJsonLd(data) }}
    />
  );
}
