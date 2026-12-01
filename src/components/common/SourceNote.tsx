/*
 * The source line every screen carries: who the data comes from and when the
 * snapshot was taken.
 */

import { INTL_LOCALE, translator } from '@/lib/i18n';
import { formatDateTime } from '@/lib/price';
import type { Locale } from '@/lib/routes';
import type { SourceStatus } from '@/lib/types';

export function SourceNote({ locale, items }: { locale: Locale; items: SourceStatus[] }) {
  const t = translator(locale);
  return (
    <ul className="faint flex flex-col gap-1 text-sm" role="list">
      {items.map((source) => (
        <li key={source.name}>
          {source.connected && source.updatedAt
            ? t('source.line', {
                name: source.name,
                date: formatDateTime(INTL_LOCALE[locale], source.updatedAt),
              })
            : t('source.notConnected', { name: source.name })}{' '}
          <a href={source.url} rel="noopener noreferrer">
            {new URL(source.url).hostname}
          </a>
        </li>
      ))}
    </ul>
  );
}
