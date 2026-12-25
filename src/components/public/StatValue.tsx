'use client';

import { useEffect, useRef, useState } from 'react';

interface StatValueProps {
  value: string;
  className?: string;
  duration?: number;
}

function parseNumeric(value: string): { prefix: string; target: number; suffix: string; decimals: number } | null {
  const match = value.match(/^(\D*)(\d+(?:[.,]\d+)?)(.*)$/);
  if (!match) return null;
  const [, prefix, numStr, suffix] = match;
  return {
    prefix,
    target: Number(numStr.replace(',', '.')),
    suffix,
    decimals: numStr.includes(',') ? 1 : 0,
  };
}

export default function StatValue({ value, className, duration = 1300 }: StatValueProps) {
  const ref = useRef<HTMLSpanElement>(null);
  const [display, setDisplay] = useState(value);

  useEffect(() => {
    const parsed = parseNumeric(value);
    const node = ref.current;
    if (!parsed || !node) return;

    if (window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) {
      return;
    }

    const { prefix, target, suffix, decimals } = parsed;
    const format = (n: number) =>
      `${prefix}${decimals ? n.toFixed(decimals).replace('.', ',') : Math.round(n)}${suffix}`;

    let raf = 0;
    let started = false;

    const run = () => {
      if (started) return;
      started = true;
      const start = performance.now();
      const tick = (now: number) => {
        const t = Math.min(1, (now - start) / duration);
        const eased = 1 - Math.pow(1 - t, 3);
        setDisplay(format(target * eased));
        if (t < 1) {
          raf = requestAnimationFrame(tick);
        } else {
          setDisplay(value);
        }
      };
      raf = requestAnimationFrame(tick);
    };

    if (typeof IntersectionObserver === 'undefined') {
      run();
      return () => cancelAnimationFrame(raf);
    }

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((entry) => entry.isIntersecting)) {
          run();
          observer.disconnect();
        }
      },
      { threshold: 0.4 },
    );
    observer.observe(node);

    return () => {
      observer.disconnect();
      cancelAnimationFrame(raf);
    };
  }, [value, duration]);

  return (
    <span ref={ref} className={className}>
      {display}
    </span>
  );
}
