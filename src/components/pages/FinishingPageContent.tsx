import Link from 'next/link';
import { ArrowRight, ArrowUpRight, Check, ShieldCheck } from 'lucide-react';
import LeadButton from '@/components/public/LeadButton';
import PageHeader from '@/components/public/PageHeader';
import Reveal from '@/components/public/Reveal';
import SectionHeading from '@/components/public/SectionHeading';
import {
  FINISHING_EXAMPLES,
  FINISHING_INCLUDED,
  FINISHING_PACKAGES,
  FINISHING_STEPS,
} from '@/lib/content';
import { siteHref } from '@/lib/site';
import type { ProjectDTO } from '@/lib/types';

export default function FinishingPageContent({
  project,
  basePath = '',
}: {
  project: ProjectDTO;
  basePath?: string;
}) {
  return (
    <>
      <PageHeader
        basePath={basePath}
        eyebrow="Отделка"
        title={
          <>
            Отделка <em>под ключ.</em>
          </>
        }
        description="Берём на себя весь путь от выбора материалов и проекта до закупки, работ и приёмки. Вы получаете готовую квартиру, а не список подрядчиков."
        crumbs={[{ label: 'Отделка под ключ' }]}
        aside={
          <div className="surface-panel rounded-[12px] p-6 sm:p-7">
            <div className="font-mono text-[10px] uppercase tracking-[0.18em] opacity-55">Коротко</div>
            <ul className="mt-5 space-y-3 text-[13px]">
              <li className="flex items-start gap-2.5 border-b border-white/10 pb-3">
                <Check size={15} className="mt-0.5 flex-none text-[var(--site-panel-accent)]" />
                Бесплатный предварительный расчёт
              </li>
              <li className="flex items-start gap-2.5 border-b border-white/10 pb-3">
                <Check size={15} className="mt-0.5 flex-none text-[var(--site-panel-accent)]" />
                Фиксированная цена и сроки в договоре
              </li>
              <li className="flex items-start gap-2.5 border-b border-white/10 pb-3">
                <Check size={15} className="mt-0.5 flex-none text-[var(--site-panel-accent)]" />
                Срок: до 2 мес. для 1-комнатной, до 3,5 мес. для 3-комнатной
              </li>
              <li className="flex items-start gap-2.5">
                <ShieldCheck size={15} className="mt-0.5 flex-none text-[var(--site-panel-accent)]" />
                Гарантия на выполненные работы — 1 год
              </li>
            </ul>
          </div>
        }
      />

      <section>
        <div className="container-x section-pad">
          <SectionHeading
            eyebrow="01 — Что входит"
            title={
              <>
                Всё для <em>готовой квартиры.</em>
              </>
            }
            description="В стоимость входят работы, материалы и оборудование из согласованного перечня, их закупка, доставка и подъём. Обои и осветительные приборы поставляет заказчик — мы их клеим и устанавливаем."
          />
          <div className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {FINISHING_INCLUDED.map((item, index) => (
              <Reveal key={item.title} delay={index * 45} className="h-full">
                <div className="glass-panel glass-panel-hover flex h-full flex-col p-6">
                  <span className="font-mono text-[11px] tracking-[0.16em] text-[var(--site-accent)]">
                    {String(index + 1).padStart(2, '0')}
                  </span>
                  <h3 className="font-display mt-4 text-[22px] leading-[1.08] text-[var(--site-text)]">{item.title}</h3>
                  <p className="mt-2.5 text-[13px] leading-relaxed text-[var(--site-text-2)]">{item.text}</p>
                </div>
              </Reveal>
            ))}
          </div>
          <p className="mt-6 max-w-3xl text-[12px] leading-relaxed text-[var(--site-text-3)]">
            Дополнительное оборудование — водонагреватель, полотенцесушитель, полочки и держатели — не входит в
            базовую цену, но может быть добавлено по вашему желанию. Итоговый перечень фиксируется в ведомости и
            рабочем проекте.
          </p>
        </div>
      </section>

      <section className="border-y border-[var(--site-line)] bg-[var(--site-bg-elev)]">
        <div className="container-x section-pad">
          <SectionHeading
            eyebrow="02 — Комплектации"
            title={
              <>
                От базовой до <em>индивидуальной.</em>
              </>
            }
            description="Выбирайте готовый пакет или соберите отделку под себя — материалы из каталога можно заменить на свои по согласованию."
          />
          <div className="mt-10 grid gap-4 md:grid-cols-2 xl:grid-cols-4">
            {FINISHING_PACKAGES.map((pkg, index) => (
              <Reveal key={pkg.name} delay={index * 70} className="h-full">
                <div className="glass-panel glass-panel-hover flex h-full flex-col p-6 sm:p-7">
                  <span className="w-fit rounded-full border border-[var(--site-line)] px-2.5 py-1 font-mono text-[10px] uppercase tracking-wide text-[var(--site-accent)]">
                    {pkg.tag}
                  </span>
                  <h3 className="font-display mt-5 text-[30px] leading-none tracking-[-0.03em] text-[var(--site-text)]">
                    {pkg.name}
                  </h3>
                  <p className="mt-3 text-[13px] leading-relaxed text-[var(--site-text-2)]">{pkg.description}</p>
                  <ul className="mt-5 flex-1 space-y-2.5 border-t border-[var(--site-line)] pt-5">
                    {pkg.points.map((point) => (
                      <li key={point} className="flex items-start gap-2 text-[12.5px] leading-snug text-[var(--site-text-2)]">
                        <Check size={14} className="mt-0.5 flex-none text-[var(--site-accent)]" />
                        {point}
                      </li>
                    ))}
                  </ul>
                </div>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      <section>
        <div className="container-x section-pad">
          <SectionHeading
            eyebrow="03 — Как проходит работа"
            title={
              <>
                Шесть шагов <em>без рутины.</em>
              </>
            }
            description="Вам не нужно искать бригаду, обзванивать магазины и контролировать каждый этап. Мы ведём проект от замера до акта приёмки."
          />
          <ol className="mt-10 grid gap-px border-t border-[var(--site-line)] md:grid-cols-2 lg:grid-cols-3">
            {FINISHING_STEPS.map((step, index) => (
              <Reveal
                key={step.title}
                as="li"
                delay={index * 60}
                className="border-b border-[var(--site-line)] py-7 md:border-l md:border-[var(--site-line)] md:px-6 md:first:border-l-0 md:first:pl-0 lg:[&:nth-child(3n+1)]:border-l-0 lg:[&:nth-child(3n+1)]:pl-0"
              >
                <span className="font-mono text-[11px] tracking-[0.16em] text-[var(--site-accent)]">
                  0{index + 1}
                </span>
                <h3 className="font-display mt-4 text-[23px] leading-[1.1] text-[var(--site-text)]">{step.title}</h3>
                <p className="mt-2.5 text-[13px] leading-relaxed text-[var(--site-text-2)]">{step.text}</p>
              </Reveal>
            ))}
          </ol>
        </div>
      </section>

      <section className="border-y border-[var(--site-line)] bg-[var(--site-bg-elev)]">
        <div className="container-x section-pad">
          <SectionHeading
            eyebrow="04 — Ориентиры"
            title={
              <>
                Примеры <em>выполненных работ.</em>
              </>
            }
            description="Реальные объекты компании с финальными ценами и сроками. Это ориентир: точная стоимость зависит от выбранных материалов, оборудования и состава работ."
          />
          <div className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {FINISHING_EXAMPLES.map((example, index) => (
              <Reveal key={example.area} delay={index * 70} className="h-full">
                <div className="glass-panel flex h-full flex-col p-6">
                  <div className="font-mono text-[10px] uppercase tracking-[0.16em] text-[var(--site-text-3)]">
                    Площадь
                  </div>
                  <div className="font-display mt-2 text-[32px] leading-none text-[var(--site-text)]">{example.area}</div>
                  <div className="mt-5 border-t border-[var(--site-line)] pt-4">
                    <div className="text-[20px] font-semibold tracking-[-0.03em] text-[var(--site-text)]">
                      {example.price}
                    </div>
                    <div className="mt-1 text-[12px] text-[var(--site-text-3)]">срок — {example.term}</div>
                  </div>
                </div>
              </Reveal>
            ))}
          </div>
          <p className="mt-6 max-w-3xl text-[12px] leading-relaxed text-[var(--site-text-3)]">
            Цены на сайте приведены как примеры ранее выполненных работ и не являются публичной офертой. Актуальную
            смету под вашу квартиру менеджер подготовит бесплатно после выбора материалов и состава работ.
          </p>

          <Reveal variant="scale" className="mt-12">
            <div className="surface-panel grid gap-8 rounded-[16px] p-8 sm:p-12 lg:grid-cols-[1fr_auto] lg:items-center">
              <div>
                <div className="font-mono text-[10px] uppercase tracking-[0.18em] opacity-55">Отделка под ключ</div>
                <h3 className="font-display mt-4 max-w-2xl text-[clamp(2rem,3.8vw,3.2rem)] leading-[1.04]">
                  Рассчитаем отделку <span className="text-[var(--site-panel-accent)]">бесплатно.</span>
                </h3>
                <p className="mt-4 max-w-xl text-[14px] leading-relaxed opacity-65">
                  Оставьте заявку — специалист свяжется с вами, поможет выбрать комплектацию и подготовит
                  предварительный расчёт. Или позвоните в отдел продаж {project.phoneSales || project.phone}.
                </p>
              </div>
              <div className="flex flex-col gap-2.5 lg:min-w-[250px]">
                <LeadButton
                  request={{
                    type: 'CONTACT',
                    title: 'Расчёт отделки под ключ',
                    message:
                      'Хочу рассчитать стоимость отделки квартиры под ключ. Площадь и предпочтения по комплектации обсудим с менеджером.',
                  }}
                  className="btn btn-sand w-full"
                >
                  Рассчитать отделку
                  <ArrowRight size={16} />
                </LeadButton>
                <Link
                  href={siteHref(basePath, '/faq')}
                  className="btn w-full !border-white/20 !text-[var(--site-panel-fg)] hover:!border-white/50 hover:!bg-white/10"
                >
                  Вопросы об отделке
                  <ArrowUpRight size={15} />
                </Link>
              </div>
            </div>
          </Reveal>
        </div>
      </section>
    </>
  );
}
