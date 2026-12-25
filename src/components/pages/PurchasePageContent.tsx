import Link from 'next/link';
import { ArrowRight, ArrowUpRight, Check } from 'lucide-react';
import FaqList from '@/components/public/FaqList';
import LeadButton from '@/components/public/LeadButton';
import PageHeader from '@/components/public/PageHeader';
import PaymentPrograms from '@/components/public/PaymentPrograms';
import PurchaseSection from '@/components/public/PurchaseSection';
import Reveal from '@/components/public/Reveal';
import SectionHeading from '@/components/public/SectionHeading';
import StatValue from '@/components/public/StatValue';
import { resolveProjectFaqs } from '@/components/pages/FaqPageContent';
import {
  BANK_PARTNERS,
  DEAL_STEPS,
  MILITARY_MORTGAGE_FACTS,
  MORTGAGE_OFFICE_FACTS,
} from '@/lib/content';
import { siteHref } from '@/lib/site';
import type { ProjectDTO } from '@/lib/types';

export default function PurchasePageContent({
  project,
  basePath = '',
}: {
  project: ProjectDTO;
  basePath?: string;
}) {
  const faqs = resolveProjectFaqs(project);
  const previewFaqs = faqs.slice(0, 6);

  return (
    <>
      <PageHeader
        basePath={basePath}
        eyebrow="Покупка"
        title={
          <>
            Удобный способ <em>оплаты.</em>
          </>
        }
        description="Рассрочка от застройщика, ипотека, отсрочка платежа и материнский капитал. Подберём программу под ваш бюджет и поможем оформить сделку по 214-ФЗ."
        crumbs={[{ label: 'Покупка' }]}
        aside={
          <div className="glass-panel p-6 sm:p-7">
            <div className="font-mono text-[10px] uppercase tracking-[0.16em] text-[var(--site-text-3)]">
              Ипотека от банков-партнёров
            </div>
            <div className="font-display mt-3 text-[clamp(2.4rem,4vw,3.2rem)] leading-none text-[var(--site-text)]">
              от 6<span className="text-[0.5em] text-[var(--site-accent)]">%</span>
            </div>
            <p className="mt-3 text-[13px] leading-relaxed text-[var(--site-text-2)]">
              Семейная, IT, господдержка и военная ипотека. Сбербанк, ВТБ, Связь-банк и Россельхозбанк.
            </p>
            <div className="mt-4 flex items-center justify-between gap-3 border-t border-[var(--site-line)] pt-3 text-[11px] text-[var(--site-text-3)]">
              <span>{project.name}</span>
              <span className="text-[var(--site-accent)]">бронь до 7 дней бесплатно</span>
            </div>
          </div>
        }
      />

      <section>
        <div className="container-x section-pad">
          <SectionHeading
            eyebrow="01 — Программы оплаты"
            title={
              <>
                Шесть способов <em>оплатить.</em>
              </>
            }
            description="Стандартные условия — рассрочка на период строительства при взносе от 20% и равнозначных ежемесячных платежах. График оплаты составляется индивидуально и фиксируется в договоре."
          />
          <div className="mt-10">
            <PaymentPrograms />
          </div>
          <p className="mt-7 max-w-3xl text-[12px] leading-relaxed text-[var(--site-text-3)]">
            Условия программ носят информационный характер и не являются публичной офертой. Актуальные параметры,
            график платежей и требования банка менеджер отдела продаж подтвердит при бронировании.
          </p>
        </div>
      </section>

      <section className="border-y border-[var(--site-line)] bg-[var(--site-bg-elev)]">
        <div className="container-x section-pad">
          <PurchaseSection />
        </div>
      </section>

      <section>
        <div className="container-x section-pad">
          <SectionHeading
            eyebrow="02 — Ипотека"
            title={
              <>
                Ипотека <em>в отделе продаж.</em>
              </>
            }
            description="Группа компаний «МИР» аккредитована ведущими банками России. Кредит до 30 лет оформляется без дополнительного залога и поручителей — заявку можно подать прямо в офисе продаж."
          />

          <div className="mt-10 grid gap-4 md:grid-cols-2 lg:grid-cols-3">
            {MORTGAGE_OFFICE_FACTS.map((fact, index) => (
              <Reveal key={fact.title} delay={index * 60} className="h-full">
                <div className="glass-panel glass-panel-hover flex h-full flex-col p-6 sm:p-7">
                  <div className="font-display text-[34px] leading-none text-[var(--site-accent)]">
                    {/^\d/.test(fact.stat) ? <StatValue value={fact.stat} /> : fact.stat}
                  </div>
                  <h3 className="mt-4 text-[16px] font-semibold leading-snug tracking-[-0.02em] text-[var(--site-text)]">
                    {fact.title}
                  </h3>
                  <p className="mt-2 text-[13px] leading-relaxed text-[var(--site-text-2)]">{fact.text}</p>
                </div>
              </Reveal>
            ))}
          </div>

          <div className="mt-14">
            <div className="eyebrow">Банки-партнёры</div>
            <h3 className="font-display mt-4 max-w-2xl text-[clamp(1.8rem,3.2vw,2.6rem)] leading-[1.08] text-[var(--site-text)]">
              Проверенные банки <em>и программы.</em>
            </h3>
            <div className="mt-8 grid gap-4 md:grid-cols-2 lg:grid-cols-3">
              {BANK_PARTNERS.map((bank, index) => (
                <Reveal key={bank.name} delay={index * 60} variant="up" className="h-full">
                  <div className="glass-panel glass-panel-hover flex h-full flex-col p-6">
                    <div className="flex items-start justify-between gap-3">
                      <h4 className="font-display text-[22px] leading-tight text-[var(--site-text)]">{bank.name}</h4>
                      <Check size={16} className="mt-1 flex-none text-[var(--site-accent)]" />
                    </div>
                    <p className="mt-2.5 flex-1 text-[12.5px] leading-relaxed text-[var(--site-text-2)]">{bank.note}</p>
                    <div className="mt-4 flex flex-wrap gap-1.5 border-t border-[var(--site-line)] pt-4">
                      {bank.programs.map((program) => (
                        <span
                          key={program}
                          className="rounded-full border border-[var(--site-line)] px-2.5 py-1 text-[10.5px] text-[var(--site-text-2)]"
                        >
                          {program}
                        </span>
                      ))}
                    </div>
                  </div>
                </Reveal>
              ))}
            </div>
            <p className="mt-5 max-w-3xl text-[12px] leading-relaxed text-[var(--site-text-3)]">
              Аккредитация и перечень программ подтверждены банками. Процентные ставки, первоначальный взнос и
              требования к заёмщику меняются — актуальные условия назовёт менеджер.
            </p>
          </div>
        </div>
      </section>

      <section className="border-y border-[var(--site-line)] bg-[var(--site-bg-elev)]">
        <div className="container-x section-pad">
          <div className="surface-panel relative overflow-hidden rounded-[16px] p-8 sm:p-12">
            <div
              className="pointer-events-none absolute -right-24 -top-24 h-80 w-80 rounded-full opacity-[0.08] blur-3xl"
              style={{ background: 'var(--site-panel-accent)' }}
            />
            <div className="relative grid gap-10 lg:grid-cols-[0.9fr_1.1fr] lg:gap-14">
              <Reveal variant="left">
                <div className="font-mono text-[10px] uppercase tracking-[0.18em] opacity-55">
                  03 — Военная ипотека
                </div>
                <h2 className="font-display mt-6 text-[clamp(2.1rem,4vw,3.4rem)] leading-[1.02]">
                  Для военнослужащих — <span className="text-[var(--site-panel-accent)]">участников НИС.</span>
                </h2>
                <p className="mt-5 max-w-md text-[14.5px] leading-relaxed opacity-70">
                  Специальная программа по Федеральному закону №117-ФЗ: первоначальный взнос и обслуживание кредита
                  оплачивает ФГКУ «Росвоенипотека» за счёт именного накопительного счёта.
                </p>
                <LeadButton
                  request={{
                    type: 'MORTGAGE',
                    title: 'Военная ипотека',
                    message: 'Интересует военная ипотека для участников НИС. Расскажите об условиях и необходимых документах.',
                  }}
                  className="btn btn-sand mt-8"
                >
                  Проверить условия
                  <ArrowRight size={16} />
                </LeadButton>
              </Reveal>

              <Reveal variant="right" delay={120}>
                <ul className="space-y-0">
                  {MILITARY_MORTGAGE_FACTS.map((fact, index) => (
                    <li
                      key={fact}
                      className="flex items-start gap-4 border-t border-white/10 py-4 text-[13.5px] leading-relaxed opacity-80 last:border-b"
                    >
                      <span className="font-mono mt-0.5 flex-none text-[11px] tracking-[0.12em] text-[var(--site-panel-accent)]">
                        {String(index + 1).padStart(2, '0')}
                      </span>
                      {fact}
                    </li>
                  ))}
                </ul>
              </Reveal>
            </div>
          </div>
        </div>
      </section>

      <section>
        <div className="container-x section-pad">
          <SectionHeading
            eyebrow="04 — Схема покупки"
            title={
              <>
                Пять шагов <em>до ключей.</em>
              </>
            }
            description="Прозрачный путь от выбора квартиры до передачи ключей. Бронирование бесплатное и ни к чему не обязывает."
          />

          <ol className="mt-10 grid gap-px border-t border-[var(--site-line)] md:grid-cols-5">
            {DEAL_STEPS.map((step, index) => (
              <Reveal
                key={step.title}
                as="li"
                delay={index * 80}
                className="border-b border-[var(--site-line)] py-7 md:border-b-0 md:border-l md:border-[var(--site-line)] md:px-5 md:first:border-l-0 md:first:pl-0 md:last:pr-0"
              >
                <span className="font-mono text-[11px] tracking-[0.16em] text-[var(--site-accent)]">
                  0{index + 1}
                </span>
                <h3 className="font-display mt-4 text-[23px] leading-[1.1] text-[var(--site-text)]">
                  {step.title}
                </h3>
                <p className="mt-2.5 text-[13px] leading-relaxed text-[var(--site-text-2)]">{step.text}</p>
              </Reveal>
            ))}
          </ol>
        </div>
      </section>

      <section className="border-t border-[var(--site-line)] bg-[var(--site-bg-elev)]">
        <div className="container-x section-pad">
          <div className="grid gap-10 lg:grid-cols-12">
            <div className="lg:col-span-4">
              <div className="eyebrow">Вопросы и ответы</div>
              <h2 className="font-display mt-5 text-[clamp(2rem,3.6vw,3rem)] leading-[1.06] text-[var(--site-text)]">
                Частые <em>вопросы.</em>
              </h2>
              <p className="mt-4 max-w-xs text-[14px] leading-relaxed text-[var(--site-text-2)]">
                Не нашли ответ? Позвоните или оставьте заявку — менеджер отдела продаж перезвонит и всё расскажет.
              </p>
              <LeadButton request={{ type: 'MORTGAGE' }} className="btn btn-dark mt-6">
                Задать вопрос
                <ArrowRight size={15} />
              </LeadButton>
              <div className="mt-6 space-y-2.5 border-t border-[var(--site-line)] pt-5 text-[13px]">
                <Link
                  href={siteHref(basePath, '/faq')}
                  className="flex items-center gap-1.5 font-semibold text-[var(--site-accent)] transition hover:opacity-75"
                >
                  Все вопросы и ответы ({faqs.length})
                  <ArrowUpRight size={14} />
                </Link>
                <Link
                  href={siteHref(basePath, '/finishing')}
                  className="flex items-center gap-1.5 text-[var(--site-text-2)] transition hover:text-[var(--site-accent)]"
                >
                  Отделка под ключ
                  <ArrowUpRight size={13} />
                </Link>
                <Link
                  href={siteHref(basePath, '/useful')}
                  className="flex items-center gap-1.5 text-[var(--site-text-2)] transition hover:text-[var(--site-accent)]"
                >
                  Гид покупателя
                  <ArrowUpRight size={13} />
                </Link>
              </div>
            </div>
            <div className="lg:col-span-8">
              <FaqList items={previewFaqs} />
              <Link
                href={siteHref(basePath, '/faq')}
                className="btn btn-outline btn-sm mt-6"
              >
                Смотреть все вопросы
                <ArrowRight size={14} />
              </Link>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
