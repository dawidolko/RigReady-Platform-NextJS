'use client';

/*
 * Back-to-top button for the footer. It scrolls smoothly unless the visitor
 * prefers reduced motion, then moves focus to the page's main landmark so a
 * keyboard user continues from the top.
 */

import { Icon } from '@/components/common/Icon';
import { useApp } from '@/components/state/AppState';

export function BackToTop() {
  const { t } = useApp();

  function goTop() {
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    window.scrollTo({ top: 0, behavior: reduced ? 'auto' : 'smooth' });
    document.getElementById('main')?.focus({ preventScroll: true });
  }

  return (
    <button type="button" className="btn btn-ghost" onClick={goTop}>
      <Icon name="arrow-up" />
      {t('footer.top')}
    </button>
  );
}
