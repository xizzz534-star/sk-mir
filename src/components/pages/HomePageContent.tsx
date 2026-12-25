import Link from 'next/link';
import { ArrowRight, ArrowUpRight, Phone } from 'lucide-react';
import Hero from '@/components/public/Hero';
import HouseGallery from '@/components/public/HouseGallery';
import LeadButton from '@/components/public/LeadButton';
import Reveal from '@/components/public/Reveal';
import SectionHeading from '@/components/public/SectionHeading';
import StatValue from '@/components/public/StatValue';
import { COMPANY_FACTS, PURCHASE_METHODS } from '@/lib/content';
import { UNIT_STATUS_LABELS } from '@/lib/constants';
import { floorLabel, formatArea, formatPrice, formatPhoneHref, unitRoomsLabel, unitTitle } from '@/lib/format';
import { siteHref } from '@/lib/site';
import type { ProjectDTO, UnitDTO } from '@/lib/types';

function pickFeaturedUnits(units: UnitDTO[], limit = 3): UnitDTO[] {
  const available = units
    .filter((unit) => unit.type === 'APARTMENT' && unit.status === 'AVAILABLE')
    .sort((a, b) => a.price - b.price);
  const picks: UnitDTO[] = [];
  const seenRooms = new Set<number | null>();
  for (const unit of available) {
    if (picks.length >= limit) break;
    if (seenRooms.has(unit.rooms)) continue;
    seenRooms.add(unit.rooms);
    picks.push(unit);
  }
  for (const unit of available) {
    if (picks.length >= limit) break;
    if (!picks.includes(unit)) picks.push(unit);
  }
  return picks;
}

export default function HomePageContent({
  project,
  basePath = '',
}: {
  project: ProjectDTO;
  basePath?: string;
}) {
  const units = project.buildings.flatMap((building) => building.units);
  const building = project.buildings[0];
  const apartments = units.filter((unit) => unit.type === 'APARTMENT');
  const featured = pickFeaturedUnits(units);
  const offices = units.filter((unit) => unit.type === 'OFFICE').length;
  const storages = units.filter((unit) => unit.type === 'STORAGE').length;
  const available = units.filter((unit) => unit.status === 'AVAILABLE').length;
  const latestUpdate = building?.progressUpdates[0];
  const phone = project.phoneSales || project.phone;

  return (
    <>
      <Hero project={project} basePath={basePath} />

      <section className="border-t border-[var(--site-line)]">
        <div className="container-x section-pad">
          <div className="grid gap-10 lg:grid-cols-12">
            <Reveal variant="left" className="lg:col-span-4">
              <div className="eyebrow">Манифест</div>
              <div className="font-display mt-5 max-w-xs text-[clamp(1.8rem,3vw,2.5rem)] leading-[1.08] text-[var(--site-text)]">
                Небольшой дом
                <br />
                <em>больших решений.</em>
              </div>
            </Reveal>
            <Reveal variant="right" delay={120} className="lg:col-span-8">
              <p className="font-display text-[clamp(1.6rem,3.2vw,2.7rem)] leading-[1.18] text-[var(--site-text)]">
                {project.tagline}.
              </p>
              <p className="mt-6 max-w-2xl text-[16px] leading-relaxed text-[var(--site-text-2)]">
                {project.description}
              </p>
              <Link
                href={siteHref(basePath, '/about')}
                className="mt-7 inline-flex items-center gap-2 text-[13px] font-semibold text-[var(--site-accent)] transition hover:opacity-75"
              >
                Подробнее о доме и компании
                <ArrowUpRight size={15} className="transition group-hover:translate-x-0.5" />
              </Link>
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

      <section className="border-t border-[var(--site-line)] bg-[var(--site-bg-elev)]">
        <div className="container-x section-pad">
          <SectionHeading
            eyebrow="01 — Квартиры"
            title={
              <>
                Планировки <em>и помещения.</em>
              </>
            }
            description={available > 0
              ? `${available} помещений в продаже: квартиры от студии до пентхауса, коммерческий офис и кладовые. Полная шахматка — в каталоге.`
              : `Все ${units.length} помещений реализованы. Планировки, площади и параметры квартир, офиса и кладовых сохранены в каталоге.`}
            basePath={basePath}
            action={{ href: '/apartments', label: 'Открыть каталог и шахматку' }}
          />

          <div className="mt-10 grid gap-4 md:grid-cols-3">
            {featured.map((unit, index) => (
              <Reveal key={unit.id} delay={index * 70}>
                <Link
                  href={`${siteHref(basePath, '/apartments')}?unit=${encodeURIComponent(unit.number)}`}
                  className="glass-panel glass-panel-hover group flex h-full flex-col overflow-hidden"
                >
                  <div className="relative bg-[var(--site-soft)] p-3">
                    <div className="overflow-hidden rounded-[10px] bg-white">
                      <img
                        src={unit.layoutImage || '/images/plans/plan-1.svg'}
                        alt={`Планировка: ${unitTitle(unit)}`}
                        className="aspect-[16/10] w-full object-contain p-4 transition duration-500 group-hover:scale-[1.04]"
                      />
                    </div>
                    <span className="absolute left-6 top-6 inline-flex items-center gap-1.5 rounded-full bg-black/75 px-2.5 py-1 text-[10px] font-semibold uppercase tracking-wide text-white">
                      <span
                        className={`h-1.5 w-1.5 rounded-full ${
                          unit.status === 'AVAILABLE'
                            ? 'bg-[var(--site-ok)]'
                            : unit.status === 'RESERVED'
                              ? 'bg-[var(--site-warn)]'
                              : 'bg-[var(--site-sold)]'
                        }`}
                      />
                      {UNIT_STATUS_LABELS[unit.status]}
                    </span>
                  </div>
                  <div className="flex flex-1 flex-col p-5 pt-3">
                    <div className="flex items-start justify-between gap-3">
                      <div>
                        <div className="font-display text-[24px] leading-none text-[var(--site-text)]">
                          {unitTitle(unit)}
                        </div>
                        <div className="mt-1.5 text-[12px] text-[var(--site-text-2)]">
                          {unitRoomsLabel(unit)} · {formatArea(unit.area)} · {floorLabel(unit.floor)}
                        </div>
                      </div>
                      <ArrowUpRight
                        size={17}
                        className="mt-1 flex-none text-[var(--site-text-3)] transition group-hover:text-[var(--site-accent)]"
                      />
                    </div>
                    <div className="mt-auto pt-6">
                      <div className="text-[20px] font-semibold tracking-[-0.03em] text-[var(--site-text)]">
                        {formatPrice(unit.price)}
                      </div>
                      <div className="mt-0.5 text-[11px] text-[var(--site-text-3)]">
                        {unit.pricePerMeter ? `${formatPrice(unit.pricePerMeter)} за м²` : 'Цена от застройщика'}
                      </div>
                    </div>
                  </div>
                </Link>
              </Reveal>
            ))}
          </div>

          <div className="mt-8 flex flex-wrap items-center justify-between gap-4 border-t border-[var(--site-line)] pt-6 text-[13px] text-[var(--site-text-2)]">
            <span>
              В доме {apartments.length} квартир, {offices} офис и {storages} кладовых.
            </span>
            <Link
              href={siteHref(basePath, '/apartments')}
              className="inline-flex items-center gap-2 font-semibold text-[var(--site-text)] transition hover:text-[var(--site-accent)]"
            >
              Смотреть все помещения
              <ArrowRight size={15} />
            </Link>
          </div>
        </div>
      </section>

      <section className="border-t border-[var(--site-line)]">
        <div className="container-x section-pad">
          <Reveal variant="scale">
          <div className="surface-panel overflow-hidden rounded-[14px] border border-[var(--site-line)]">
            <div className="grid lg:grid-cols-[0.95fr_1.05fr]">
              <div className="flex flex-col justify-between gap-10 p-8 sm:p-12">
                <div>
                  <div className="font-mono text-[10px] uppercase tracking-[0.18em] opacity-55">
                    02 — Ход строительства
                  </div>
                  <div className="font-display mt-6 text-[clamp(2.2rem,4.2vw,3.6rem)] leading-[1.02]">
                    Дом построен.
                    <br />
                    <span className="text-[var(--site-panel-accent)]">Хронология работ.</span>
                  </div>
                  <p className="mt-5 max-w-md text-[14.5px] leading-relaxed opacity-70">
                    Фото с площадки по этапам строительства — от фундамента до готового фасада и благоустройства. Дом введён в эксплуатацию 6 декабря 2021 года.
                  </p>
                </div>
                <div>
                  <div className="flex items-end gap-4">
                    <div className="font-display text-[clamp(4rem,8vw,6.5rem)] leading-[0.8]">
                      <StatValue value={String(building?.progress ?? 0)} duration={1800} />
                      <span className="text-[0.45em] text-[var(--site-panel-accent)]">%</span>
                    </div>
                    <div className="pb-2 text-[12px] leading-relaxed opacity-65">
                      готовность дома
                      <br />
                      введён в эксплуатацию — {building?.completionDate || 'по графику'}
                    </div>
                  </div>
                  <div className="mt-6 h-1.5 overflow-hidden rounded-full bg-white/15">
                    <div
                      className="progress-fill h-full rounded-full bg-[var(--site-panel-accent)]"
                      style={{ width: `${Math.max(0, Math.min(100, building?.progress ?? 0))}%` }}
                    />
                  </div>
                  <Link
                    href={siteHref(basePath, '/progress')}
                    className="mt-7 inline-flex items-center gap-2 text-[13px] font-semibold text-[var(--site-panel-accent)] transition hover:opacity-75"
                  >
                    Смотреть все фотоотчёты
                    <ArrowUpRight size={15} />
                  </Link>
                </div>
              </div>

              <div className="relative min-h-[300px] lg:min-h-[520px]">
                {latestUpdate ? (
                  <>
                    <img
                      src={latestUpdate.imageUrl}
                      alt={`${latestUpdate.month}: ${latestUpdate.title}`}
                      className="animate-hero-image absolute inset-0 h-full w-full object-cover"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-black/75 via-black/10 to-transparent" />
                    <div className="absolute bottom-6 left-6 right-6 text-white">
                      <div className="font-mono text-[10px] uppercase tracking-[0.16em] text-white/70">
                        {latestUpdate.month}
                      </div>
                      <div className="font-display mt-1.5 text-[clamp(1.5rem,2.6vw,2.2rem)] leading-tight">
                        {latestUpdate.title}
                      </div>
                    </div>
                  </>
                ) : (
                  <div className="flex h-full items-center justify-center p-8 text-[14px] opacity-60">
                    Фотоотчёты скоро появятся
                  </div>
                )}
              </div>
            </div>
          </div>
          </Reveal>
        </div>
      </section>

      <section className="border-t border-[var(--site-line)] bg-[var(--site-bg-elev)]">
        <div className="container-x section-pad">
          <SectionHeading
            eyebrow="03 — Покупка"
            title={
              <>
                Удобный способ <em>оплаты.</em>
              </>
            }
            description="Рассрочка от застройщика, ипотека, отсрочка и материнский капитал. В разделе «Покупка» — программы, калькулятор платежа и схема сделки."
            basePath={basePath}
            action={{ href: '/purchase', label: 'Рассчитать платёж и условия' }}
          />

          <div className="mt-10 grid gap-px border-t border-[var(--site-line)] sm:grid-cols-2 lg:grid-cols-4">
            {PURCHASE_METHODS.map((method, index) => (
              <Link
                key={method.title}
                href={siteHref(basePath, '/purchase')}
                className="group flex flex-col border-b border-[var(--site-line)] py-7 transition lg:border-b-0 lg:border-l lg:border-[var(--site-line)] lg:px-6 lg:first:border-l-0 lg:first:pl-0"
              >
                <div className="flex items-center justify-between gap-3">
                  <span className="font-mono text-[11px] tracking-[0.16em] text-[var(--site-text-3)]">
                    0{index + 1}
                  </span>
                  <span className="rounded-full border border-[var(--site-line)] px-2.5 py-1 font-mono text-[10px] uppercase tracking-wide text-[var(--site-accent)]">
                    {method.badge}
                  </span>
                </div>
                <h3 className="font-display mt-5 text-[24px] leading-[1.08] text-[var(--site-text)]">
                  {method.title}
                </h3>
                <p className="mt-2.5 flex-1 text-[13.5px] leading-relaxed text-[var(--site-text-2)]">{method.text}</p>
                <span className="mt-5 inline-flex items-center gap-1.5 text-[12.5px] font-semibold text-[var(--site-accent)]">
                  {method.cta}
                  <ArrowUpRight size={14} className="transition group-hover:translate-x-0.5" />
                </span>
              </Link>
            ))}
          </div>
        </div>
      </section>

      <section className="border-t border-[var(--site-line)]">
        <div className="container-x section-pad">
          <SectionHeading
            eyebrow="04 — Покупателям"
            title={
              <>
                Полезное <em>до сделки.</em>
              </>
            }
            description="Отделка под ключ, ответы на частые вопросы и гид по покупке новостройки — чтобы принимать решения спокойно."
          />

          <div className="mt-10 grid gap-4 md:grid-cols-3">
            {[
              {
                href: '/finishing',
                label: 'Отделка под ключ',
                text: 'Четыре комплектации, полный цикл работ, бесплатный предварительный расчёт и гарантия 1 год.',
                meta: 'срок от 1,5 месяцев',
              },
              {
                href: '/faq',
                label: 'Вопросы и ответы',
                text: 'Бронирование, ДДУ и эскроу, рассрочка, ипотека, материнский капитал, налоговый вычет и не только.',
                meta: `${project.faqs.length || 16} ответов`,
              },
              {
                href: '/useful',
                label: 'Гид покупателя',
                text: 'Как выбрать квартиру, что учесть при покупке из другого города, словарь терминов и чек-лист.',
                meta: 'чек-лист и словарь',
              },
            ].map((item, index) => (
              <Reveal key={item.href} delay={index * 70} className="h-full">
                <Link
                  href={siteHref(basePath, item.href)}
                  className="glass-panel glass-panel-hover group flex h-full flex-col p-6 sm:p-7"
                >
                  <div className="flex items-center justify-between gap-3">
                    <span className="font-mono text-[11px] tracking-[0.16em] text-[var(--site-accent)]">
                      0{index + 1}
                    </span>
                    <span className="rounded-full border border-[var(--site-line)] px-2.5 py-1 font-mono text-[10px] uppercase tracking-wide text-[var(--site-text-3)]">
                      {item.meta}
                    </span>
                  </div>
                  <h3 className="font-display mt-5 text-[26px] leading-[1.08] text-[var(--site-text)]">{item.label}</h3>
                  <p className="mt-2.5 flex-1 text-[13.5px] leading-relaxed text-[var(--site-text-2)]">{item.text}</p>
                  <span className="mt-5 inline-flex items-center gap-1.5 text-[12.5px] font-semibold text-[var(--site-accent)]">
                    Подробнее
                    <ArrowUpRight size={14} className="transition group-hover:translate-x-0.5" />
                  </span>
                </Link>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      <section className="border-t border-[var(--site-line)]">
        <div className="container-x section-pad">
          <div className="grid gap-9 lg:grid-cols-12 lg:items-end">
            <Reveal variant="left" className="lg:col-span-8">
              <div className="eyebrow">Визит</div>
              <h2 className="font-display mt-5 max-w-3xl text-[clamp(2.4rem,5vw,4.4rem)] leading-[1.0] text-[var(--site-text)]">
                Приезжайте <em>смотреть дом.</em>
              </h2>
              <p className="mt-5 max-w-xl text-[15.5px] leading-relaxed text-[var(--site-text-2)]">
                Офис продаж — ул. Гоголя, 23. Покажем свободные квартиры, двор и виды из окон, ответим на вопросы и
                подберём программу покупки.
              </p>
            </Reveal>
            <Reveal variant="right" delay={120} className="flex flex-col gap-2.5 lg:col-span-4">
              <LeadButton
                request={{ type: 'VIEWING' }}
                className="btn btn-dark w-full"
              >
                Записаться на просмотр
                <ArrowRight size={16} />
              </LeadButton>
              <a href={formatPhoneHref(phone)} className="btn btn-outline w-full">
                <Phone size={15} />
                {phone}
              </a>
              <Link
                href={siteHref(basePath, '/contacts')}
                className="mt-1 inline-flex items-center justify-center gap-1.5 text-[12.5px] text-[var(--site-text-3)] transition hover:text-[var(--site-accent)]"
              >
                {project.address} · карта и контакты
                <ArrowUpRight size={13} />
              </Link>
            </Reveal>
          </div>
        </div>
      </section>
    </>
  );
}
