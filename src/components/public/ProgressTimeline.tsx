'use client';

import { useState } from 'react';
import { CalendarDays, Image as ImageIcon } from 'lucide-react';
import StatValue from './StatValue';
import type { ProgressUpdateDTO } from '@/lib/types';

interface ProgressTimelineProps {
  updates: ProgressUpdateDTO[];
  progress: number;
  completionDate: string;
}

export default function ProgressTimeline({ updates, progress, completionDate }: ProgressTimelineProps) {
  const [activeIndex, setActiveIndex] = useState(0);
  const active = updates[Math.min(activeIndex, Math.max(updates.length - 1, 0))];

  return (
    <div>
      <div className="grid gap-4 lg:grid-cols-[1.2fr_0.8fr]">
        <div className="glass-panel p-7 sm:p-9">
          <div className="font-mono text-[10px] font-medium uppercase tracking-[0.18em] text-[var(--site-text-3)]">
            Готовность дома
          </div>
          <div className="mt-3 flex flex-wrap items-end gap-x-5 gap-y-2">
            <div className="font-display text-[clamp(4.5rem,11vw,9rem)] leading-[0.8] tracking-[-0.06em] text-[var(--site-text)]">
              <StatValue value={`${progress}%`} duration={1800} />
            </div>
            <div className="pb-2 text-[13px] leading-relaxed text-[var(--site-text-2)]">
              введён в эксплуатацию
              <br />
              <span className="font-medium text-[var(--site-text)]">{completionDate}</span>
            </div>
          </div>
          <div className="mt-8 h-1.5 w-full overflow-hidden rounded-full bg-[var(--site-soft)]">
            <div
              className="progress-fill h-full rounded-full bg-[var(--site-accent)]"
              style={{ width: `${Math.max(0, Math.min(100, progress))}%` }}
            />
          </div>
          <div className="mt-2.5 flex justify-between font-mono text-[10px] uppercase tracking-[0.14em] text-[var(--site-text-3)]">
            <span>Старт стройки</span>
            <span>Ввод в эксплуатацию</span>
          </div>
        </div>

        <div className="glass-panel flex flex-col justify-between p-7 sm:p-9">
          <p className="text-[15px] leading-relaxed text-[var(--site-text-2)]">
            Фото с площадки по этапам строительства — от фундамента до готового фасада. Дом введён в эксплуатацию 6 декабря 2021 года.
          </p>
          <div className="mt-8 flex items-end justify-between gap-4">
            <div>
              <div className="font-display text-4xl text-[var(--site-text)]">
                <StatValue value={String(updates.length)} />
              </div>
              <div className="mt-1 text-[12px] text-[var(--site-text-3)]">фотоотчётов опубликовано</div>
            </div>
            <CalendarDays size={22} className="text-[var(--site-accent)]" />
          </div>
        </div>
      </div>

      {updates.length === 0 ? (
        <div className="mt-4 flex flex-col items-center justify-center rounded-[16px] border border-dashed border-[var(--site-line-strong)] px-6 py-16 text-center">
          <ImageIcon size={28} className="text-[var(--site-text-3)]" />
          <div className="font-display mt-3 text-2xl text-[var(--site-text)]">Фотоотчёты скоро появятся</div>
          <p className="mt-1 text-sm text-[var(--site-text-2)]">
            Маркетолог загружает свежие фото хода строительства каждый месяц.
          </p>
        </div>
      ) : (
        <div className="mt-4 grid gap-4 lg:grid-cols-[300px_1fr]">
          <div className="no-scrollbar flex gap-2 overflow-x-auto pb-1 lg:flex-col lg:gap-1 lg:overflow-visible lg:pb-0">
            {updates.map((update, index) => {
              const isActive = index === Math.min(activeIndex, updates.length - 1);
              return (
                <button
                  key={update.id}
                  type="button"
                  onClick={() => setActiveIndex(index)}
                  className={`group relative flex min-w-[200px] items-center gap-3 rounded-[10px] px-4 py-3.5 text-left transition lg:min-w-0 ${
                    isActive ? 'bg-[var(--site-soft)]' : 'hover:bg-[var(--site-bg)]'
                  }`}
                >
                  <span
                    className={`h-1.5 w-1.5 flex-none rounded-full transition ${
                      isActive ? 'bg-[var(--site-accent)]' : 'bg-[var(--site-line-strong)] group-hover:bg-[var(--site-text-3)]'
                    }`}
                  />
                  <span className="min-w-0">
                    <span
                      className={`block font-mono text-[10px] font-semibold uppercase tracking-[0.14em] ${
                        isActive ? 'text-[var(--site-accent)]' : 'text-[var(--site-text-3)]'
                      }`}
                    >
                      {update.month}
                    </span>
                    <span
                      className={`mt-0.5 block truncate text-[13px] ${
                        isActive ? 'font-medium text-[var(--site-text)]' : 'text-[var(--site-text-2)]'
                      }`}
                    >
                      {update.title}
                    </span>
                  </span>
                </button>
              );
            })}
          </div>

          {active ? (
            <div key={active.id} className="glass-panel catalog-cell overflow-hidden">
              <div className="relative overflow-hidden bg-[var(--site-soft)]">
                <img
                  src={active.imageUrl}
                  alt={`${active.month}: ${active.title}`}
                  className="aspect-[16/9] w-full object-cover transition duration-700 hover:scale-[1.03]"
                />
                <span className="absolute left-4 top-4 inline-flex items-center gap-1.5 rounded-full bg-black/60 px-3 py-1.5 text-[10px] font-semibold uppercase tracking-wide text-white backdrop-blur">
                  <span className="h-1.5 w-1.5 rounded-full bg-[var(--site-panel-accent)]" />
                  {active.month}
                </span>
              </div>
              <div className="p-6 sm:p-8">
                <h3 className="font-display text-[28px] leading-[1.05] tracking-[-0.03em] text-[var(--site-text)]">
                  {active.title}
                </h3>
                {active.description ? (
                  <p className="mt-2.5 max-w-2xl text-[14px] leading-relaxed text-[var(--site-text-2)]">
                    {active.description}
                  </p>
                ) : null}
              </div>
            </div>
          ) : null}
        </div>
      )}
    </div>
  );
}
