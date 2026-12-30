'use client';

/*
 * The store offers of one game as a table the visitor can sort.
 *
 * Every column heading except the link is a button; the sorted column carries
 * `aria-sort`, so a screen reader hears the order and the arrow only repeats
 * it. The page is exported in the default order, lowest price first, and reads
 * the same without a script.
 */

import { useState } from 'react';
import { Icon } from '@/components/common/Icon';
import { useApp } from '@/components/state/AppState';
import { INTL_LOCALE, type MessageKey } from '@/lib/i18n';
import { DEFAULT_SORT, nextSort, sortOffers, type OfferColumn } from '@/lib/offers';
import { formatMoney } from '@/lib/price';
import type { Offer } from '@/lib/types';

const COLUMNS: { column: OfferColumn; label: MessageKey }[] = [
  { column: 'store', label: 'game.store' },
  { column: 'price', label: 'game.price' },
  { column: 'retail', label: 'game.retail' },
  { column: 'saving', label: 'game.saving' },
];

export function StoreOffers({ title, offers }: { title: string; offers: Offer[] }) {
  const { locale, t } = useApp();
  const [sort, setSort] = useState(DEFAULT_SORT);
  const intl = INTL_LOCALE[locale];
  const caption = t('game.storesCaption', { title });
  return (
    <div className="glass table-wrap" role="region" aria-label={caption} tabIndex={0}>
      <table className="data-table">
        <caption className="visually-hidden">
          {caption}. {t('game.sortHint')}
        </caption>
        <thead>
          <tr>
            {COLUMNS.map(({ column, label }) => {
              const active = sort.column === column;
              return (
                <th
                  key={column}
                  scope="col"
                  className="sort-head"
                  aria-sort={active ? sort.direction : undefined}
                >
                  <button
                    type="button"
                    className="sort-button"
                    onClick={() => setSort((current) => nextSort(current, column))}
                  >
                    {t(label)}
                    <Icon name={active ? 'chevronDown' : 'sort'} className="sort-mark" />
                  </button>
                </th>
              );
            })}
            <th scope="col">
              <span className="visually-hidden">{t('game.link')}</span>
            </th>
          </tr>
        </thead>
        <tbody>
          {sortOffers(offers, sort, intl).map((offer) => (
            <tr key={offer.storeId}>
              <th scope="row" className="font-medium">
                <span className="inline-flex items-center gap-2">
                  <img src={offer.storeIcon} alt="" width={16} height={16} />
                  {offer.storeName}
                </span>
              </th>
              <td className="num font-semibold">{formatMoney(intl, 'USD', offer.price)}</td>
              <td className="num faint">{formatMoney(intl, 'USD', offer.retailPrice)}</td>
              <td className="num">{offer.savings > 0 ? `-${offer.savings}%` : '0%'}</td>
              <td className="whitespace-nowrap">
                <a href={offer.dealUrl} rel="nofollow noopener" target="_blank">
                  {t('game.open')}
                  <span className="visually-hidden">
                    {' '}
                    {offer.storeName}, {t('a11y.newTab')}
                  </span>
                </a>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
