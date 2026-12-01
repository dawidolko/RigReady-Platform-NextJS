'use client';

/*
 * Price region: the currency the site shows Steam prices in. The choice is
 * kept on this device.
 */

import { useApp } from '@/components/state/AppState';
import { CURRENCIES, type Currency } from '@/lib/types';

export function RegionSelect() {
  const { region, setRegion, t } = useApp();
  return (
    <label className="inline-flex items-center gap-2">
      <span className="visually-hidden">{t('region.label')}</span>
      <select
        className="control num"
        value={region}
        onChange={(event) => setRegion(event.target.value as Currency)}
        title={t('region.label')}
      >
        {CURRENCIES.map((currency) => (
          <option key={currency} value={currency}>
            {currency}
          </option>
        ))}
      </select>
    </label>
  );
}
