'use client';

/*
 * A number that counts up from zero the first time the page is shown. The
 * server renders the final value, so crawlers, no-script visitors and anyone
 * who prefers reduced motion see the real number at once.
 */

import { useEffect, useState } from 'react';

export function CountUp({
  value,
  prefix = '',
  suffix = '',
}: {
  value: number;
  prefix?: string;
  suffix?: string;
}) {
  const [shown, setShown] = useState(value);

  useEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    let frame = 0;
    const start = performance.now();
    const tick = (now: number) => {
      const progress = Math.min(1, (now - start) / 700);
      setShown(Math.round(value * (1 - (1 - progress) ** 3)));
      if (progress < 1) frame = requestAnimationFrame(tick);
    };
    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [value]);

  return (
    <>
      {prefix}
      {shown}
      {suffix}
    </>
  );
}
