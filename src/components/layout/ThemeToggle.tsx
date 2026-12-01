'use client';

/*
 * Light and dark theme switch.
 *
 * THEME_INIT_SCRIPT runs in <head> before the first paint, so the stored
 * choice (or the system preference when there is none) is applied without a
 * flash. The button stores an explicit choice, which then wins over the system
 * setting on every page and in both languages. The pressed state follows the
 * data-theme attribute itself, so it can never disagree with what is painted.
 */

import { useSyncExternalStore } from 'react';
import { Icon } from '@/components/common/Icon';
import { useApp } from '@/components/state/AppState';

const KEY = 'rigready:theme';

export const THEME_INIT_SCRIPT = `(function(){try{var t=localStorage.getItem('${KEY}');if(t!=='light'&&t!=='dark'){t=window.matchMedia('(prefers-color-scheme: dark)').matches?'dark':'light'}document.documentElement.setAttribute('data-theme',t)}catch(e){document.documentElement.setAttribute('data-theme','light')}})();`;

function subscribe(onChange: () => void) {
  const observer = new MutationObserver(onChange);
  observer.observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] });
  return () => observer.disconnect();
}

const isDark = () => document.documentElement.getAttribute('data-theme') === 'dark';

export function ThemeToggle() {
  const { t } = useApp();
  const dark = useSyncExternalStore(subscribe, isDark, () => false);

  function toggle() {
    const next = dark ? 'light' : 'dark';
    document.documentElement.setAttribute('data-theme', next);
    try {
      localStorage.setItem(KEY, next);
    } catch {
      return;
    }
  }

  return (
    <button
      type="button"
      className="icon-btn"
      aria-pressed={dark}
      onClick={toggle}
      title={t('theme.dark')}
    >
      <Icon name={dark ? 'moon' : 'sun'} />
      <span className="visually-hidden">{t('theme.dark')}</span>
    </button>
  );
}
