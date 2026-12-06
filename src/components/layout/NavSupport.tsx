'use client';

/*
 * The support entry of the header: a heart pill before the settings toolbar
 * that opens a small panel with GitHub Sponsors and Buy Coffee. A mouse opens
 * it after a short hover and closes it a moment after leaving; keyboard focus
 * and a click or tap open it too. Escape, a click elsewhere or focus leaving
 * the widget close it, and Escape returns focus to the pill. From 900 to
 * 1099 px the pill shows only the heart, with the label kept for screen
 * readers and in the title. Below 900 px the navigation folds into the menu
 * drawer and MenuSupport ends the drawer with the same two options as
 * full-width buttons.
 */

import { useEffect, useRef, useState } from 'react';
import { SupportIcon, type SupportIconName } from '@/components/common/SupportIcon';
import { useApp } from '@/components/state/AppState';
import type { MessageKey } from '@/lib/i18n';
import { COFFEE_URL, SPONSORS_URL } from '@/lib/site';

const OPTIONS: {
  key: string;
  href: string;
  icon: SupportIconName;
  name: string;
  note: MessageKey;
}[] = [
  {
    key: 'sponsors',
    href: SPONSORS_URL,
    icon: 'github',
    name: 'GitHub Sponsors',
    note: 'navSupport.sponsorsNote',
  },
  {
    key: 'coffee',
    href: COFFEE_URL,
    icon: 'cup',
    name: 'Buy Coffee',
    note: 'navSupport.coffeeNote',
  },
];

function SupportOptions() {
  const { t } = useApp();
  return (
    <>
      <p className="support-panel-pitch">{t('navSupport.pitch')}</p>
      {OPTIONS.map((option) => (
        <a
          key={option.key}
          className="support-option"
          href={option.href}
          target="_blank"
          rel="noopener noreferrer"
        >
          <SupportIcon name={option.icon} size={22} />
          <span className="support-option-text">
            <strong>{option.name}</strong>
            <small>{t(option.note)}</small>
          </span>
          <span className="visually-hidden"> {t('a11y.newTab')}</span>
        </a>
      ))}
    </>
  );
}

export function NavSupport() {
  const { t } = useApp();
  const [open, setOpen] = useState(false);
  const root = useRef<HTMLDivElement>(null);
  const button = useRef<HTMLButtonElement>(null);
  const timer = useRef<number | undefined>(undefined);
  const returning = useRef(false);

  function set(next: boolean) {
    window.clearTimeout(timer.current);
    setOpen(next);
  }

  function later(next: boolean) {
    window.clearTimeout(timer.current);
    timer.current = window.setTimeout(() => setOpen(next), next ? 150 : 250);
  }

  useEffect(() => {
    if (!open) return;
    function onKey(event: KeyboardEvent) {
      if (event.key !== 'Escape') return;
      set(false);
      returning.current = true;
      button.current?.focus();
      returning.current = false;
    }
    function onClick(event: MouseEvent) {
      if (event.target instanceof Node && !root.current?.contains(event.target)) set(false);
    }
    document.addEventListener('keydown', onKey);
    document.addEventListener('click', onClick);
    return () => {
      document.removeEventListener('keydown', onKey);
      document.removeEventListener('click', onClick);
    };
  }, [open]);

  useEffect(() => () => window.clearTimeout(timer.current), []);

  return (
    <div
      ref={root}
      className="nav-support"
      onPointerEnter={(event) => {
        if (event.pointerType === 'mouse') later(true);
      }}
      onPointerLeave={(event) => {
        if (event.pointerType === 'mouse') later(false);
      }}
      onFocus={(event) => {
        const from = event.relatedTarget instanceof Node ? event.relatedTarget : null;
        const pill = button.current;
        if (
          pill &&
          !returning.current &&
          (event.target as Node) === pill &&
          !root.current?.contains(from) &&
          pill.matches(':focus-visible')
        ) {
          set(true);
        }
      }}
      onBlur={(event) => {
        const to = event.relatedTarget instanceof Node ? event.relatedTarget : null;
        if (!root.current?.contains(to)) set(false);
      }}
    >
      <button
        ref={button}
        type="button"
        className="support-pill"
        aria-expanded={open}
        aria-controls="nav-support-panel"
        title={t('navSupport.title')}
        onClick={() => set(!open)}
      >
        <span className="support-heart">
          <SupportIcon name="heart" size={16} />
        </span>
        <span className="support-pill-label">{t('navSupport.label')}</span>
      </button>
      <div id="nav-support-panel" className="support-panel" hidden={!open}>
        <SupportOptions />
      </div>
    </div>
  );
}

export function MenuSupport() {
  const { t } = useApp();
  return (
    <div className="menu-support" role="group" aria-labelledby="menu-support-title">
      <p className="menu-support-title" id="menu-support-title">
        <span className="support-heart">
          <SupportIcon name="heart" size={16} />
        </span>
        {t('navSupport.label')}
      </p>
      <SupportOptions />
    </div>
  );
}
