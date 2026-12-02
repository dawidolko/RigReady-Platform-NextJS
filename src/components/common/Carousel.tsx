'use client';

/*
 * A horizontal slider built on native scrolling: the track snaps to each
 * item, scrolls with touch, trackpad, the keyboard (the track is focusable,
 * so arrow keys work) and the two buttons in the header, which move by one
 * screenful and switch off at either end. Smooth scrolling is dropped when
 * the visitor prefers reduced motion. Nothing is positioned outside the
 * track, so the page never scrolls sideways.
 */

import { Children, useEffect, useRef, useState } from 'react';
import { Icon } from './Icon';

export function Carousel({
  label,
  prevLabel,
  nextLabel,
  header,
  children,
}: {
  label: string;
  prevLabel: string;
  nextLabel: string;
  header: React.ReactNode;
  children: React.ReactNode;
}) {
  const track = useRef<HTMLDivElement>(null);
  const [atStart, setAtStart] = useState(true);
  const [atEnd, setAtEnd] = useState(false);

  useEffect(() => {
    const element = track.current;
    if (!element) return;
    const update = () => {
      setAtStart(element.scrollLeft <= 4);
      setAtEnd(element.scrollLeft + element.clientWidth >= element.scrollWidth - 4);
    };
    update();
    element.addEventListener('scroll', update, { passive: true });
    window.addEventListener('resize', update);
    return () => {
      element.removeEventListener('scroll', update);
      window.removeEventListener('resize', update);
    };
  }, []);

  function move(direction: number) {
    const element = track.current;
    if (!element) return;
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    element.scrollBy({
      left: direction * element.clientWidth * 0.85,
      behavior: reduce ? 'auto' : 'smooth',
    });
  }

  return (
    <div className="carousel">
      <div className="carousel-head">
        <div className="min-w-0">{header}</div>
        <div className="carousel-buttons">
          <button
            type="button"
            className="icon-btn"
            onClick={() => move(-1)}
            disabled={atStart}
            aria-label={prevLabel}
            title={prevLabel}
          >
            <Icon name="chevronLeft" />
          </button>
          <button
            type="button"
            className="icon-btn"
            onClick={() => move(1)}
            disabled={atEnd}
            aria-label={nextLabel}
            title={nextLabel}
          >
            <Icon name="chevronRight" />
          </button>
        </div>
      </div>
      <div ref={track} className="carousel-track" role="region" aria-label={label} tabIndex={0}>
        <ul role="list">
          {Children.map(children, (child) => (
            <li className="carousel-item">{child}</li>
          ))}
        </ul>
      </div>
    </div>
  );
}
