'use client';

import { useEffect, useState } from 'react';

const SEEN_KEY = 'mir-intro-seen';

export default function IntroScreen({ projectName, city }: { projectName?: string; city?: string }) {
  const [phase, setPhase] = useState<'visible' | 'leaving' | 'done'>('visible');

  useEffect(() => {
    const reduced =
      typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    let seen = false;
    try {
      seen = sessionStorage.getItem(SEEN_KEY) === '1';
    } catch {
      seen = false;
    }
    if (seen || reduced) {
      const t = window.setTimeout(() => setPhase('done'), 0);
      return () => window.clearTimeout(t);
    }
    document.body.style.overflow = 'hidden';
    const leaveTimer = window.setTimeout(() => {
      try {
        sessionStorage.setItem(SEEN_KEY, '1');
      } catch {
        // ignore
      }
      setPhase('leaving');
    }, 1750);
    const doneTimer = window.setTimeout(() => setPhase('done'), 2750);
    return () => {
      window.clearTimeout(leaveTimer);
      window.clearTimeout(doneTimer);
      document.body.style.overflow = '';
    };
  }, []);

  useEffect(() => {
    if (phase === 'done') document.body.style.overflow = '';
  }, [phase]);

  if (phase === 'done') return null;

  return (
    <div
      className={`intro-screen ${phase === 'leaving' ? 'is-leaving' : ''}`}
      aria-hidden="true"
    >
      <div className="flex flex-col items-center px-6">
        <div className="intro-mark font-display mb-7 flex h-14 w-14 items-center justify-center border border-[var(--site-line-strong)] text-[24px] leading-none text-[var(--site-text)]">
          М
        </div>
        <div className="overflow-hidden">
          <div className="font-display flex gap-[0.22em] text-[clamp(2.4rem,7vw,4.6rem)] font-normal leading-none tracking-[-0.03em]">
            <span className="intro-word">СК</span>
            <span className="intro-word">«МИР»</span>
          </div>
        </div>
        <div className="intro-line mt-6 h-px w-[min(320px,70vw)] bg-[var(--site-line-strong)]" />
        <div className="intro-sub mt-5 max-w-sm text-center font-mono text-[10px] uppercase tracking-[0.22em] text-[var(--site-text-3)]">
          {projectName ? projectName.replace(/^Жилой дом\s*/i, 'Жилой дом ') : 'Жилой дом «Виданский»'} ·{' '}
          {city || 'Петрозаводск'}
        </div>
      </div>
    </div>
  );
}
