'use client';

/*
 * Price region: the currency the site shows Steam prices in, kept on this
 * device. A toolbar cell: the code and a chevron are drawn, and the native
 * select lies transparent over the whole cell, so the list, the keyboard and
 * screen readers all work as with any select.
 */

import { Icon } from '@/components/common/Icon';
import { useApp } from '@/components/state/AppState';
import { CURRENCIES, type Currency } from '@/lib/types';

export function RegionSelect() {
  const { region, setRegion, t } = useApp();
  return (
    <div className="tool tool-select" title={t('region.label')}>
      <span className="num" aria-hidden="true">
        {region}
      </span>
      <Icon name="chevronDown" size={16} className="tool-chevron" />
      <select
        aria-label={t('region.label')}
        value={region}
        onChange={(event) => setRegion(event.target.value as Currency)}
      >
        {CURRENCIES.map((currency) => (
          <option key={currency} value={currency}>
            {currency}
          </option>
        ))}
      </select>
    </div>
  );
}
