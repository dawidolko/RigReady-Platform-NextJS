'use client';

/*
 * Staleness label for a snapshot. The site is a static export, so the age of
 * the data is judged in the browser against the refresh interval: older than
 * three intervals shows a warning, otherwise nothing is rendered.
 */

import { useSyncExternalStore } from 'react';
import { useApp } from '@/components/state/AppState';

const REFRESH_HOURS = 6;
const STALE_AFTER_HOURS = REFRESH_HOURS * 3;

const subscribe = () => () => undefined;

export function Freshness({ updatedAt }: { updatedAt: string }) {
  const { t } = useApp();
  const stale = useSyncExternalStore(
    subscribe,
    () => Date.now() - new Date(updatedAt).getTime() > STALE_AFTER_HOURS * 3_600_000,
    () => false,
  );
  if (!stale) return null;
  return (
    <p className="notice glass" role="status">
      {t('fresh.stale', { hours: STALE_AFTER_HOURS })}
    </p>
  );
}
