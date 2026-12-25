import Link from 'next/link';
import { ArrowRight, ArrowUpRight, Check, Phone } from 'lucide-react';
import LeadButton from '@/components/public/LeadButton';
import PageHeader from '@/components/public/PageHeader';
import Reveal from '@/components/public/Reveal';
import SectionHeading from '@/components/public/SectionHeading';
import {
  BUYER_CHECKLIST,
  BUYER_GLOSSARY,
  BUYER_GUIDE,
  REMOTE_BUYERS,
} from '@/lib/content';
import { formatPhoneHref } from '@/lib/format';
import { siteHref } from '@/lib/site';
import type { ProjectDTO } from '@/lib/types';

const QUICK_LINKS = [
  { href: '/finishing', label: 'Отделка под ключ', note: 'Комплектации, сроки и примеры цен' },
  { href: '/faq', label: 'Вопросы и ответы', note: 'ДДУ, ипотека, маткапитал, вычет' },
  { href: '/purchase', label: 'Покупка и калькулятор', note: 'Программы оплаты и платёж' },
  { href: '/documents', label: 'Документы объекта', note: 'Разрешение, декларация, экспертиза' },
];

export default function UsefulPageContent({
  project,
  basePath = '',
}: {
  project: ProjectDTO;
  basePath?: string;
}) {
  const phone = project.phoneSales || project.phone;

  return (
    <>
      <PageHeader
        basePath={basePath}
        eyebrow="Полезное"
        title={
          <>
            Гид <em>покупателя.</em>
          </>
        }
        description="Как выбрать квартиру в новостройке, что проверить в документах и как подготовиться к сделке. Коротко и по делу — без рекламных обещаний."
        crumbs={[{ label: 'Полезное' }]}
        aside={
          <div className="glass-panel p-6 sm:p-7">
            <div className="font-mono text-[10px] uppercase tracking-[0.16em] text-[var(--site-text-3)]">
              Быстрые переходы
            </div>
            <ul className="mt-4 space-y-3">
              {QUICK_LINKS.map((item) => (
                <li key={item.href}>
                  <Link
                    href={siteHref(basePath, item.href)}
                    className="group flex items-start justify-between gap-3 border-b border-[var(--site-line)] pb-3 text-[13px] last:border-b-0 last:pb-0"
                  >
                    <span>
                      <span className="block font-semibold text-[var(--site-text)] transition group-hover:text-[var(--site-accent)]">
                        {item.label}
                      </span>
                      <span className="mt-0.5 block text-[11.5px] text-[var(--site-text-3)]">{item.note}</span>
                    </span>
                    <ArrowUpRight size={15} className="mt-0.5 flex-none text-[var(--site-text-3)] transition group-hover:text-[var(--site-accent)]" />
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        }
      />

      <section>
        <div className="container-x section-pad">
          <SectionHeading
            eyebrow="01 — Выбор квартиры"
            title={
              <>
                На что смотреть <em>до покупки.</em>
              </>
            }
            description="Шесть критериев, которые сильнее всего влияют на комфорт жизни и будущую стоимость квартиры."
          />
          <div className="mt-10 grid gap-4 md:grid-cols-2 lg:grid-cols-3">
            {BUYER_GUIDE.map((item, index) => (
              <Reveal key={item.title} delay={index * 55} className="h-full">
                <div className="glass-panel glass-panel-hover flex h-full flex-col p-6 sm:p-7">
                  <span className="font-mono text-[11px] tracking-[0.16em] text-[var(--site-accent)]">
                    {String(index + 1).padStart(2, '0')}
                  </span>
                  <h3 className="font-display mt-4 text-[24px] leading-[1.08] text-[var(--site-text)]">{item.title}</h3>
                  <p className="mt-3 text-[13.5px] leading-relaxed text-[var(--site-text-2)]">{item.text}</p>
                </div>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      <section className="border-y border-[var(--site-line)] bg-[var(--site-bg-elev)]">
        <div className="container-x section-pad">
          <SectionHeading
            eyebrow="02 — Из других городов"
            title={
              <>
                Покупка <em>на расстоянии.</em>
              </>
            }
            description="Живёте в районе Карелии или другом городе? Большую часть вопросов можно решить дистанционно, а встречу в офисе — назначить на удобный день, включая субботу."
          />
          <div className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {REMOTE_BUYERS.map((item, index) => (
              <Reveal key={item.title} delay={index * 65} className="h-full">
                <div className="glass-panel flex h-full flex-col p-6">
                  <span className="flex h-9 w-9 items-center justify-center rounded-full border border-[var(--site-line)] font-mono text-[11px] text-[var(--site-accent)]">
                    0{index + 1}
                  </span>
                  <h3 className="mt-5 text-[15px] font-semibold leading-snug tracking-[-0.02em] text-[var(--site-text)]">
                    {item.title}
                  </h3>
                  <p className="mt-2.5 text-[13px] leading-relaxed text-[var(--site-text-2)]">{item.text}</p>
                </div>
              </Reveal>
            ))}
          </div>
          <p className="mt-6 max-w-3xl text-[12px] leading-relaxed text-[var(--site-text-3)]">
            Условия дистанционного оформления и специальной программы уточняйте у менеджера отдела продаж — они
            могут отличаться в зависимости от банка и состава сделки.
          </p>
        </div>
      </section>

      <section>
        <div className="container-x section-pad">
          <div className="grid gap-10 lg:grid-cols-12">
            <Reveal variant="left" className="lg:col-span-4">
              <div className="eyebrow">03 — Словарь</div>
              <h2 className="font-display mt-5 text-[clamp(2rem,3.6vw,3rem)] leading-[1.06] text-[var(--site-text)]">
                Понятно <em>о главном.</em>
              </h2>
              <p className="mt-4 max-w-sm text-[14px] leading-relaxed text-[var(--site-text-2)]">
                Шесть терминов, которые встретятся в договоре и разговоре с банком. Поясним каждый на простом
                языке.
              </p>
            </Reveal>
            <div className="grid gap-4 sm:grid-cols-2 lg:col-span-8">
              {BUYER_GLOSSARY.map((item, index) => (
                <Reveal key={item.term} delay={index * 45} className="h-full">
                  <div className="glass-panel h-full p-5 sm:p-6">
                    <div className="font-display text-[24px] leading-none text-[var(--site-accent)]">{item.term}</div>
                    <p className="mt-3 text-[13px] leading-relaxed text-[var(--site-text-2)]">{item.text}</p>
                  </div>
                </Reveal>
              ))}
            </div>
          </div>
        </div>
      </section>

      <section className="border-t border-[var(--site-line)] bg-[var(--site-bg-elev)]">
        <div className="container-x section-pad">
          <div className="grid gap-8 lg:grid-cols-12 lg:items-start">
            <Reveal variant="left" className="lg:col-span-6">
              <div className="surface-panel rounded-[16px] p-7 sm:p-10">
                <div className="font-mono text-[10px] uppercase tracking-[0.18em] opacity-55">04 — Чек-лист</div>
                <h2 className="font-display mt-4 text-[clamp(2rem,3.4vw,2.8rem)] leading-[1.06]">
                  Что взять <span className="text-[var(--site-panel-accent)]">в офис продаж.</span>
                </h2>
                <ul className="mt-6 space-y-3">
                  {BUYER_CHECKLIST.map((item) => (
                    <li key={item} className="flex items-start gap-3 text-[13.5px] leading-relaxed opacity-80">
                      <span className="mt-0.5 flex h-4 w-4 flex-none items-center justify-center rounded-full bg-white/10 text-[var(--site-panel-accent)]">
                        <Check size={11} strokeWidth={2.6} />
                      </span>
                      {item}
                    </li>
                  ))}
                </ul>
              </div>
            </Reveal>

            <Reveal variant="right" delay={120} className="lg:col-span-6">
              <div className="glass-panel p-7 sm:p-10">
                <div className="eyebrow">Нужна помощь?</div>
                <h2 className="font-display mt-4 text-[clamp(2rem,3.4vw,2.8rem)] leading-[1.06] text-[var(--site-text)]">
                  Подберём квартиру <em>под вас.</em>
                </h2>
                <p className="mt-4 max-w-md text-[14px] leading-relaxed text-[var(--site-text-2)]">
                  Расскажите о бюджете, составе семьи и желаемом сроке заселения — предложим подходящие лоты,
                  рассчитаем ипотеку и поможем с отделкой.
                </p>
                <div className="mt-6 flex flex-col gap-2.5 sm:max-w-xs">
                  <LeadButton
                    request={{
                      type: 'CONTACT',
                      title: 'Подбор квартиры',
                      message:
                        'Помогите, пожалуйста, подобрать квартиру: расскажу о бюджете и пожеланиях. Хочу получить планировки и цены.',
                    }}
                    className="btn btn-dark w-full"
                  >
                    Получить консультацию
                    <ArrowRight size={15} />
                  </LeadButton>
                  <a href={formatPhoneHref(phone)} className="btn btn-outline w-full">
                    <Phone size={15} />
                    {phone}
                  </a>
                </div>
                <div className="mt-6 flex flex-wrap gap-x-5 gap-y-2 border-t border-[var(--site-line)] pt-5 text-[12.5px]">
                  <Link href={siteHref(basePath, '/apartments')} className="font-semibold text-[var(--site-accent)] hover:opacity-75">
                    Открыть каталог
                  </Link>
                  <Link href={siteHref(basePath, '/contacts')} className="font-semibold text-[var(--site-accent)] hover:opacity-75">
                    Контакты и карта
                  </Link>
                </div>
              </div>
            </Reveal>
          </div>
        </div>
      </section>
    </>
  );
}
