import { ArrowUpRight, CalendarClock, MapPin } from 'lucide-react';
import Reveal from './Reveal';
import { formatPrice } from '@/lib/format';
import type { ProjectDTO } from '@/lib/types';

export default function AboutSection({ project }: { project: ProjectDTO }) {
  const building = project.buildings[0];
  const units = project.buildings.flatMap((b) => b.units);
  const apartments = units.filter((u) => u.type === 'APARTMENT');
  const minPrice = apartments.length ? Math.min(...apartments.map((u) => u.price)) : 0;
  const maxPrice = apartments.length ? Math.max(...apartments.map((u) => u.price)) : 0;
  const minArea = apartments.length ? Math.min(...apartments.map((u) => u.area)) : 0;
  const maxArea = apartments.length ? Math.max(...apartments.map((u) => u.area)) : 0;
  const formatM2 = (v: number) => `${String(v).replace('.', ',')} м²`;

  return (
    <section id="about" className="site-section">
      <div className="container-x section-pad">
        <Reveal>
          <div className="eyebrow">01 — О проекте</div>
          <div className="mt-6 grid gap-8 lg:grid-cols-[1.4fr_0.6fr] lg:items-end">
            <h2 className="font-display max-w-4xl text-[clamp(2.2rem,4.8vw,4.4rem)] font-semibold leading-[1.02] tracking-[-0.055em] text-[var(--site-text)]">
              Дом, который <span style={{ color: 'var(--site-accent)' }}>выбирают</span> один раз.
            </h2>
            <div>
              <p className="text-[15px] leading-relaxed text-[var(--site-text-2)]">{project.description}</p>
              <div className="mt-5 flex flex-wrap gap-x-5 gap-y-2 text-[12.5px] text-[var(--site-text-2)]">
                <span className="inline-flex items-center gap-1.5">
                  <MapPin size={14} className="text-[var(--site-accent)]" />
                  {project.address}
                </span>
                {building ? (
                  <span className="inline-flex items-center gap-1.5">
                    <CalendarClock size={14} className="text-[var(--site-accent)]" />
                    Введён в эксплуатацию — {building.completionDate}
                  </span>
                ) : null}
              </div>
            </div>
          </div>
        </Reveal>

        <div className="mt-12 grid gap-4 md:grid-cols-12 md:gap-5">
          <Reveal className="md:col-span-7" delay={60}>
            <div className="surface-accent flex h-full min-h-[320px] flex-col justify-between rounded-[16px] p-7 sm:p-10">
              <div className="flex items-center justify-between">
                <span className="font-mono text-[10px] uppercase tracking-[0.18em] opacity-70">Формат дома</span>
                <span className="flex h-9 w-9 items-center justify-center rounded-full border border-current/20 opacity-70">
                  <ArrowUpRight size={17} />
                </span>
              </div>
              <div className="mt-10">
                <div className="flex items-end gap-4">
                  <div className="font-display text-[clamp(4.4rem,10vw,8rem)] leading-[0.8] tracking-[-0.06em]">
                    {apartments.length}
                  </div>
                  <div className="pb-2 font-mono text-[11px] uppercase tracking-[0.18em] opacity-70">квартир</div>
                </div>
                <div className="mt-5 max-w-md text-[15px] leading-relaxed opacity-80">
                  от студии до пентхауса. Плюс офис на первой линии и кладовые в подвале — всё в одном камерном
                  доме.
                </div>
                <div className="mt-6 flex flex-wrap gap-2">
                  {['Кирпич + монолит', 'Закрытый двор', 'Своя кладовая'].map((tag) => (
                    <span
                      key={tag}
                      className="rounded-full border border-current/20 px-3 py-1.5 text-[11.5px] opacity-85"
                    >
                      {tag}
                    </span>
                  ))}
                </div>
              </div>
            </div>
          </Reveal>

          <div className="grid gap-4 md:col-span-5 md:gap-5">
            <Reveal delay={120}>
              <div className="glass-panel glass-panel-hover h-full p-7 sm:p-8">
                <div className="font-mono text-[10px] uppercase tracking-[0.18em] text-[var(--site-text-3)]">
                  Квартиры
                </div>
                <div className="font-display mt-4 text-[clamp(1.9rem,3.6vw,2.9rem)] leading-none tracking-[-0.05em] text-[var(--site-text)]">
                  от {formatPrice(minPrice).replace(' ₽', '')}{' '}
                  <span className="text-[0.55em] font-medium text-[var(--site-text-2)]">₽</span>
                </div>
                <div className="mt-3 text-[12.5px] text-[var(--site-text-2)]">
                  до {formatPrice(maxPrice)} · площади {formatM2(minArea)} — {formatM2(maxArea)}
                </div>
                <div className="mt-6 h-px bg-[var(--site-line)]" />
                <div className="mt-4 flex items-center gap-2 text-[12px] text-[var(--site-text-2)]">
                  <span className="h-1.5 w-1.5 rounded-full bg-[var(--site-ok)]" />
                  Ипотека от 6% · рассрочка · маткапитал
                </div>
              </div>
            </Reveal>
            <Reveal delay={180}>
              <div className="glass-panel glass-panel-hover h-full p-7 sm:p-8">
                <div className="flex items-center justify-between gap-3">
                  <div className="font-mono text-[10px] uppercase tracking-[0.18em] text-[var(--site-text-3)]">
                    Готовность
                  </div>
                  <div className="text-[11px] text-[var(--site-text-3)]">
                    {building?.floors ?? 5} этажей
                  </div>
                </div>
                <div className="mt-4 flex items-end justify-between gap-4">
                  <div className="font-display text-[clamp(2.6rem,4.8vw,3.8rem)] leading-none tracking-[-0.06em] text-[var(--site-text)]">
                    {building?.progress ?? 0}
                    <span className="text-[0.5em] text-[var(--site-accent)]">%</span>
                  </div>
                  <div className="pb-2 text-right text-[11px] leading-relaxed text-[var(--site-text-3)]">
                    строим по графику
                    <br />
                    введён в эксплуатацию {building?.completionDate || ''}
                  </div>
                </div>
                <div className="mt-5 h-1.5 overflow-hidden rounded-full bg-[var(--site-soft)]">
                  <div
                    className="h-full rounded-full bg-[var(--site-accent)]"
                    style={{ width: `${Math.max(0, Math.min(100, building?.progress ?? 0))}%` }}
                  />
                </div>
              </div>
            </Reveal>
          </div>
        </div>

        <div className="mt-4 grid gap-4 sm:grid-cols-2 md:mt-5 md:grid-cols-4 md:gap-5">
          {project.advantages.slice(0, 4).map((advantage, index) => (
            <Reveal key={advantage.title} delay={80 + index * 60}>
              <div className="glass-panel glass-panel-hover flex h-full flex-col p-6">
                <span className="font-mono text-[11px] tracking-[0.16em] text-[var(--site-accent)]">
                  0{index + 1}
                </span>
                <h3 className="mt-6 text-[16px] font-semibold tracking-[-0.02em] text-[var(--site-text)]">
                  {advantage.title}
                </h3>
                <p className="mt-2 text-[13px] leading-relaxed text-[var(--site-text-2)]">{advantage.text}</p>
              </div>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}
