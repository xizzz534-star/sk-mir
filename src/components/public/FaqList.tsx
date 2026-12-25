'use client';

import { useMemo, useState } from 'react';
import Reveal from './Reveal';
import type { FaqDTO } from '@/lib/types';

interface FaqListProps {
  items: FaqDTO[];
  showFilters?: boolean;
}

export default function FaqList({ items, showFilters = false }: FaqListProps) {
  const categories = useMemo(() => {
    const seen: string[] = [];
    for (const item of items) {
      if (item.category && !seen.includes(item.category)) seen.push(item.category);
    }
    return seen;
  }, [items]);

  const [active, setActive] = useState('all');
  const filtered = active === 'all' ? items : items.filter((item) => item.category === active);

  if (items.length === 0) {
    return (
      <div className="glass-panel px-6 py-12 text-center text-sm text-[var(--site-text-2)]">
        Вопросы и ответы скоро появятся. А пока позвоните или оставьте заявку — менеджер всё расскажет.
      </div>
    );
  }

  return (
    <div>
      {showFilters && categories.length > 1 ? (
        <div className="mb-7 flex flex-wrap gap-2">
          {['all', ...categories].map((category) => {
            const isActive = active === category;
            const count = category === 'all' ? items.length : items.filter((item) => item.category === category).length;
            return (
              <button
                key={category}
                type="button"
                onClick={() => setActive(category)}
                className={`inline-flex items-center gap-1.5 rounded-full px-4 py-2 text-[12.5px] font-medium transition ${
                  isActive
                    ? 'bg-[var(--site-text)] text-[var(--site-bg)]'
                    : 'border border-[var(--site-line)] bg-[var(--site-bg-elev)] text-[var(--site-text-2)] hover:text-[var(--site-text)]'
                }`}
                aria-pressed={isActive}
              >
                {category === 'all' ? 'Все вопросы' : category}
                <span className={`font-mono text-[10px] tabular-nums ${isActive ? 'opacity-60' : 'text-[var(--site-text-3)]'}`}>
                  {count}
                </span>
              </button>
            );
          })}
        </div>
      ) : null}

      <div className="border-t border-[var(--site-line)]">
        {filtered.map((item, index) => (
          <Reveal key={item.id} delay={Math.min(index * 30, 240)}>
            <details className="group border-b border-[var(--site-line)]">
              <summary className="flex cursor-pointer list-none items-start justify-between gap-6 py-5 text-[16px] font-semibold tracking-[-0.02em] text-[var(--site-text)] [&::-webkit-details-marker]:hidden">
                <span className="flex gap-4">
                  <span className="font-mono text-[11px] font-normal tracking-[0.12em] text-[var(--site-text-3)]">
                    {String(index + 1).padStart(2, '0')}
                  </span>
                  <span>
                    {showFilters && item.category ? (
                      <span className="mb-1.5 block font-mono text-[10px] font-normal uppercase tracking-[0.14em] text-[var(--site-accent)]">
                        {item.category}
                      </span>
                    ) : null}
                    {item.question}
                  </span>
                </span>
                <span className="mt-0.5 flex-none text-[18px] font-normal leading-none text-[var(--site-accent)] transition group-open:rotate-45">
                  +
                </span>
              </summary>
              <p className="max-w-3xl pb-6 pl-9 text-[14px] leading-relaxed text-[var(--site-text-2)]">{item.answer}</p>
            </details>
          </Reveal>
        ))}
      </div>
    </div>
  );
}
