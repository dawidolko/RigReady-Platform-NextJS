'use client';

/*
 * Section reveals. After the page is first painted, elements that are below
 * the fold get a subtle fade and slide (opacity and transform only, 300 ms)
 * the first time they scroll into view. Elements already in view are left
 * alone, so nothing that matters for the first paint is ever hidden, and
 * nothing moves when the visitor prefers reduced motion.
 */

import { useEffect } from 'react';

const SELECTOR = [
  '.page-content > *',
  '.widget-grid > *',
  '.steps > li',
  '.who > li',
  '.faq > details',
  '.cta',
  '.next-steps li',
].join(', ');

export function Motion() {
  useEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const root = document.documentElement;
    const targets = [...document.querySelectorAll<HTMLElement>(SELECTOR)];
    const below = targets.filter(
      (element) => element.getBoundingClientRect().top > window.innerHeight,
    );
    for (const element of below) element.setAttribute('data-reveal', '');
    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (!entry.isIntersecting) continue;
          entry.target.setAttribute('data-revealed', '');
          observer.unobserve(entry.target);
        }
      },
      { rootMargin: '0px 0px -8% 0px' },
    );
    for (const element of below) observer.observe(element);
    root.classList.add('reveal-ready');
    return () => {
      observer.disconnect();
      root.classList.remove('reveal-ready');
      for (const element of below) element.removeAttribute('data-reveal');
    };
  }, []);
  return null;
}
