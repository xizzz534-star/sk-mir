import Link from 'next/link';
import { ArrowRight, ArrowUpRight, CalendarClock, MapPin } from 'lucide-react';
import HouseGallery from '@/components/public/HouseGallery';
import PageHeader from '@/components/public/PageHeader';
import Reveal from '@/components/public/Reveal';
import SectionHeading from '@/components/public/SectionHeading';
import StatValue from '@/components/public/StatValue';
import { COMPANY_FACTS } from '@/lib/content';
import { formatPrice } from '@/lib/format';
import { siteHref } from '@/lib/site';
import type { ProjectDTO } from '@/lib/types';

export default function AboutPageContent({
  project,
  basePath = '',
}: {
  project: ProjectDTO;
  basePath?: string;
}) {
  const building = project.buildings[0];
  const units = project.buildings.flatMap((b) => b.units);
  const apartments = units.filter((u) => u.type === 'APARTMENT');
  const offices = units.filter((u) => u.type === 'OFFICE');
  const storages = units.filter((u) => u.type === 'STORAGE');
  const minPrice = apartments.length ? Math.min(...apartments.map((u) => u.price)) : 0;
  const maxPrice = apartments.length ? Math.max(...apartments.map((u) => u.price)) : 0;
  const minArea = apartments.length ? Math.min(...apartments.map((u) => u.area)) : 0;
  const maxArea = apartments.length ? Math.max(...apartments.map((u) => u.area)) : 0;
  const formatM2 = (value: number) => `${String(value).replace('.', ',')} м²`;

  return (
    <>
      <PageHeader
        basePath={basePath}
        eyebrow="О доме"
        title={
          <>
            Дом, в котором <em>хочется остаться.</em>
          </>
        }
        description={project.tagline}
        crumbs={[{ label: 'О доме' }]}
        aside={
          <div className="surface-panel rounded-[12px] p-6 sm:p-7">
            <div className="font-mono text-[10px] uppercase tracking-[0.18em] opacity-55">Карточка объекта</div>
            <dl className="mt-5 space-y-3.5 text-[13px]">
              <div className="flex justify-between gap-5 border-b border-white/10 pb-3.5">
                <dt className="opacity-55">Адрес</dt>
                <dd className="text-right font-medium">{project.address.replace(/^.*?,\s*/, '')}</dd>
              </div>
              <div className="flex justify-between gap-5 border-b border-white/10 pb-3.5">
                <dt className="opacity-55">Формат</dt>
                <dd className="text-right font-medium">
                  {building?.floors ?? 5} этажей · {apartments.length} квартир
                </dd>
              </div>
              <div className="flex justify-between gap-5 border-b border-white/10 pb-3.5">
                <dt className="opacity-55">Офис и кладовые</dt>
                <dd className="text-right font-medium">
                  {offices.length} офис · {storages.length} кладовых
                </dd>
              </div>
              <div className="flex justify-between gap-5">
                <dt className="opacity-55">Ввод в эксплуатацию</dt>
                <dd className="text-right font-medium text-[var(--site-panel-accent)]">
                  {building?.completionDate || 'по графику'}
                </dd>
              </div>
            </dl>
          </div>
        }
      />

      <section>
        <div className="container-x section-pad">
          <div className="grid gap-10 lg:grid-cols-12 lg:gap-12">
            <Reveal variant="left" className="lg:col-span-4">
              <div className="eyebrow">01 — Компания</div>
              <h2 className="font-display mt-5 text-[clamp(2rem,3.6vw,3rem)] leading-[1.06] text-[var(--site-text)]">
                СК «МИР» строит
                <br />
                <em>с 2008 года.</em>
              </h2>
              <div className="mt-6 space-y-3 text-[13.5px] text-[var(--site-text-2)]">
                <div className="flex items-center gap-2.5">
                  <MapPin size={15} className="flex-none text-[var(--site-accent)]" />
                  {project.address}
                </div>
                {building ? (
                  <div className="flex items-center gap-2.5">
                    <CalendarClock size={15} className="flex-none text-[var(--site-accent)]" />
                    Введён в эксплуатацию — {building.completionDate}
                  </div>
                ) : null}
              </div>
            </Reveal>
            <Reveal variant="right" delay={120} className="lg:col-span-8">
              <p className="font-display text-[clamp(1.6rem,2.8vw,2.4rem)] leading-[1.18] text-[var(--site-text)]">
                {project.description}
              </p>
              <div className="mt-6 grid gap-5 text-[15px] leading-relaxed text-[var(--site-text-2)] md:grid-cols-2">
                <p>
                  Специализированный застройщик «Строительная компания «МИР» работает в Петрозаводске и Республике
                  Карелия с 2008 года. Мы строим малоквартирные монолитные жилые дома комфорт-класса: не сотни
                  одинаковых окон, а камерные дома, где продумана каждая деталь.
                </p>
                <p>
                  «Виданский» — наш новый проект в тихом центре города. Всего пять этажей, семнадцать квартир,
                  коммерческий офис на первой линии и десять кладовых в подвале. Наружные стены — керамический
                  кирпич, каркас — монолит: тепло зимой, прохладно летом и тихо в любой час.
                </p>
              </div>
              <Reveal
                variant="scale"
                className="mt-9 overflow-hidden rounded-[12px] border border-[var(--site-line)] bg-[var(--site-soft)]"
              >
                <img
                  src={project.heroImage}
                  alt={`${project.name} — визуализация дома`}
                  className="aspect-[16/9] w-full object-cover transition duration-700 hover:scale-[1.03]"
                />
              </Reveal>
            </Reveal>
          </div>

          <div className="mt-14 grid grid-cols-2 gap-x-6 gap-y-8 border-t border-[var(--site-line)] pt-9 md:grid-cols-4">
            {COMPANY_FACTS.map((fact, index) => (
              <Reveal key={fact.label} delay={index * 90}>
                <div className="font-display text-[clamp(2.4rem,4.4vw,3.6rem)] leading-none text-[var(--site-text)]">
                  {/^\d{4}$/.test(fact.value) ? fact.value : <StatValue value={fact.value} />}
                </div>
                <div className="mt-2.5 max-w-[190px] text-[12.5px] leading-snug text-[var(--site-text-2)]">
                  {fact.label}
                </div>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      <HouseGallery basePath={basePath} />

      <section className="border-y border-[var(--site-line)] bg-[var(--site-bg-elev)]">
        <div className="container-x section-pad">
          <SectionHeading
            eyebrow="02 — Преимущества"
            title={
              <>
                Почему <em>«Виданский».</em>
              </>
            }
            description="Шесть причин, по которым жильцы выбирают именно этот дом — и остаются в нём надолго."
          />

          <div className="mt-10 grid gap-x-12 md:grid-cols-2">
            {project.advantages.map((advantage, index) => (
              <Reveal
                key={advantage.title}
                delay={index * 50}
                variant={index % 2 === 0 ? 'left' : 'right'}
              >
                <div className="flex gap-5 border-t border-[var(--site-line)] py-7">
                  <span className="font-mono text-[11px] tracking-[0.16em] text-[var(--site-accent)]">
                    0{index + 1}
                  </span>
                  <div>
                    <h3 className="font-display text-[24px] leading-[1.1] text-[var(--site-text)]">
                      {advantage.title}
                    </h3>
                    <p className="mt-2 text-[14px] leading-relaxed text-[var(--site-text-2)]">{advantage.text}</p>
                  </div>
                </div>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      <section>
        <div className="container-x section-pad">
          <div className="grid gap-10 lg:grid-cols-12 lg:items-start">
            <Reveal variant="left" className="lg:col-span-5">
              <div className="eyebrow">03 — Формат дома</div>
              <h2 className="font-display mt-5 text-[clamp(2.1rem,4vw,3.4rem)] leading-[1.04] text-[var(--site-text)]">
                Пять этажей,
                <br />
                <em>семнадцать квартир.</em>
              </h2>
              <p className="mt-5 max-w-md text-[15px] leading-relaxed text-[var(--site-text-2)]">
                {building?.description ||
                  'Малоквартирный кирпично-монолитный дом с закрытым двором и собственными кладовыми.'}
              </p>
              <div className="mt-8 flex flex-wrap gap-2.5">
                <Link href={siteHref(basePath, '/apartments')} className="btn btn-dark">
                  Смотреть квартиры
                  <ArrowRight size={15} />
                </Link>
                <Link href={siteHref(basePath, '/progress')} className="btn btn-outline">
                  Ход строительства
                </Link>
              </div>
            </Reveal>

            <Reveal variant="right" delay={120} className="grid gap-4 sm:grid-cols-2 lg:col-span-7">
              <div className="glass-panel glass-panel-hover p-6 sm:p-7">
                <div className="font-mono text-[10px] uppercase tracking-[0.16em] text-[var(--site-text-3)]">
                  Квартиры
                </div>
                <div className="font-display mt-4 text-[clamp(1.8rem,3vw,2.6rem)] leading-none text-[var(--site-text)]">
                  от {formatPrice(minPrice).replace(' ₽', '')}{' '}
                  <span className="text-[0.5em] font-medium text-[var(--site-text-2)]">₽</span>
                </div>
                <div className="mt-3 text-[12.5px] leading-relaxed text-[var(--site-text-2)]">
                  до {formatPrice(maxPrice)} · площади {formatM2(minArea)} — {formatM2(maxArea)}
                </div>
              </div>
              <div className="glass-panel glass-panel-hover p-6 sm:p-7">
                <div className="flex items-center justify-between gap-3">
                  <div className="font-mono text-[10px] uppercase tracking-[0.16em] text-[var(--site-text-3)]">
                    Готовность
                  </div>
                  <div className="text-[11px] text-[var(--site-text-3)]">{building?.floors ?? 5} этажей</div>
                </div>
                <div className="font-display mt-4 text-[clamp(2.2rem,4vw,3.2rem)] leading-none text-[var(--site-text)]">
                  <StatValue value={String(building?.progress ?? 0)} duration={1800} />
                  <span className="text-[0.5em] text-[var(--site-accent)]">%</span>
                </div>
                <div className="mt-4 h-1.5 overflow-hidden rounded-full bg-[var(--site-soft)]">
                  <div
                    className="progress-fill h-full rounded-full bg-[var(--site-accent)]"
                    style={{ width: `${Math.max(0, Math.min(100, building?.progress ?? 0))}%` }}
                  />
                </div>
                <div className="mt-3 text-[12px] text-[var(--site-text-3)]">
                  строительство завершено · {building?.completionDate || 'по графику'}
                </div>
              </div>
              <div className="glass-panel glass-panel-hover p-6 sm:p-7">
                <div className="font-mono text-[10px] uppercase tracking-[0.16em] text-[var(--site-text-3)]">
                  В доме
                </div>
                <ul className="mt-4 space-y-2.5 text-[14px] text-[var(--site-text-2)]">
                  <li className="flex justify-between gap-3 border-b border-[var(--site-line)] pb-2.5">
                    <span>Квартиры</span>
                    <b className="font-semibold text-[var(--site-text)]">{apartments.length}</b>
                  </li>
                  <li className="flex justify-between gap-3 border-b border-[var(--site-line)] pb-2.5">
                    <span>Коммерческий офис</span>
                    <b className="font-semibold text-[var(--site-text)]">{offices.length}</b>
                  </li>
                  <li className="flex justify-between gap-3">
                    <span>Кладовые</span>
                    <b className="font-semibold text-[var(--site-text)]">{storages.length}</b>
                  </li>
                </ul>
              </div>
              <div className="surface-accent glass-panel-hover flex flex-col justify-between rounded-[12px] p-6 sm:p-7">
                <div className="font-mono text-[10px] uppercase tracking-[0.16em] opacity-70">Технология</div>
                <div className="font-display mt-6 text-[clamp(1.6rem,2.6vw,2.2rem)] leading-[1.05]">
                  Кирпич
                  <br />
                  и монолит.
                </div>
                <p className="mt-3 text-[13px] leading-relaxed opacity-80">
                  Срок службы здания — более 100 лет. Закрытый двор без машин.
                </p>
                <Link
                  href={siteHref(basePath, '/documents')}
                  className="mt-6 inline-flex items-center gap-1.5 text-[12.5px] font-semibold"
                >
                  Документы объекта
                  <ArrowUpRight size={14} />
                </Link>
              </div>
            </Reveal>
          </div>
        </div>
      </section>
    </>
  );
}
