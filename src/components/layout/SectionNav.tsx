'use client';

/*
 * "On this page": a sticky list of section links on wide screens and a
 * collapsible bar on narrow ones. A scroll-spy marks the section being read
 * with aria-current="location"; when no section crosses the reading band (a
 * jump to the end of the page, above a tall footer) it marks the last section
 * already scrolled past, checked once per frame while scrolling. Choosing a link scrolls smoothly (instantly under reduced
 * motion) and puts the section in the address.
 */

import { useEffect, useId, useState } from 'react';
import { useApp } from '@/components/state/AppState';

export type SectionLink = { id: string; label: string };

export function SectionNav({ items }: { items: SectionLink[] }) {
  const { t } = useApp();
  const [active, setActive] = useState(items[0]?.id ?? '');
  const [open, setOpen] = useState(false);
  const panelId = useId();

  useEffect(() => {
    const visible = new Map<string, number>();
    let frame = 0;
    const settle = () => {
      const first =
        items.find((item) => visible.has(item.id)) ??
        items.findLast(
          (item) => (document.getElementById(item.id)?.getBoundingClientRect().top ?? 88) < 88,
        );
      if (first) setActive(first.id);
    };
    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) visible.set(entry.target.id, entry.boundingClientRect.top);
          else visible.delete(entry.target.id);
        }
        settle();
      },
      { rootMargin: '-88px 0px -55% 0px' },
    );
    for (const item of items) {
      const element = document.getElementById(item.id);
      if (element) observer.observe(element);
    }
    const onScroll = () => {
      window.cancelAnimationFrame(frame);
      frame = window.requestAnimationFrame(settle);
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => {
      observer.disconnect();
      window.removeEventListener('scroll', onScroll);
      window.cancelAnimationFrame(frame);
    };
  }, [items]);

  function go(event: React.MouseEvent<HTMLAnchorElement>, id: string) {
    const target = document.getElementById(id);
    if (!target) return;
    event.preventDefault();
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    target.scrollIntoView({ behavior: reduced ? 'auto' : 'smooth', block: 'start' });
    window.history.replaceState(window.history.state, '', `#${id}`);
    target.focus({ preventScroll: true });
    setActive(id);
    setOpen(false);
  }

  return (
    <aside className="section-nav" aria-label={t('toc.label')}>
      <button
        type="button"
        className="btn btn-ghost section-nav-toggle"
        aria-expanded={open}
        aria-controls={panelId}
        onClick={() => setOpen((value) => !value)}
      >
        {t('toc.toggle')}
      </button>
      <div id={panelId} className="section-nav-panel" data-open={open}>
        <p className="section-nav-title">{t('toc.title')}</p>
        <ul role="list">
          {items.map((item) => (
            <li key={item.id}>
              <a
                href={`#${item.id}`}
                aria-current={active === item.id ? 'location' : undefined}
                onClick={(event) => go(event, item.id)}
              >
                {item.label}
              </a>
            </li>
          ))}
        </ul>
      </div>
    </aside>
  );
}
