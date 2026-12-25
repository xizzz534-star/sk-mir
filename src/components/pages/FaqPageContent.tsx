import Link from 'next/link';
import { ArrowRight, Phone } from 'lucide-react';
import FaqList from '@/components/public/FaqList';
import LeadButton from '@/components/public/LeadButton';
import PageHeader from '@/components/public/PageHeader';
import Reveal from '@/components/public/Reveal';
import { FAQ_ITEMS } from '@/lib/content';
import { formatPhoneHref } from '@/lib/format';
import { siteHref } from '@/lib/site';
import type { FaqDTO, ProjectDTO } from '@/lib/types';

export function resolveProjectFaqs(project: ProjectDTO): FaqDTO[] {
  if (project.faqs.length > 0) return project.faqs;
  return FAQ_ITEMS.map((item, index) => ({
    id: `fallback-${index}`,
    question: item.q,
    answer: item.a,
    category: 'Общее',
    sortOrder: index + 1,
    isPublished: true,
  }));
}

export default function FaqPageContent({
  project,
  basePath = '',
}: {
  project: ProjectDTO;
  basePath?: string;
}) {
  const faqs = resolveProjectFaqs(project);
  const phone = project.phoneSales || project.phone;

  return (
    <>
      <PageHeader
        basePath={basePath}
        eyebrow="Покупателям"
        title={
          <>
            Вопросы <em>и ответы.</em>
          </>
        }
        description="Собрали то, что чаще всего спрашивают о покупке квартиры, ипотеке, документах и отделке. Если не нашли свой вопрос — задайте его менеджеру."
        crumbs={[{ label: 'Вопросы и ответы' }]}
        aside={
          <div className="glass-panel p-6 sm:p-7">
            <div className="font-mono text-[10px] uppercase tracking-[0.16em] text-[var(--site-text-3)]">
              Всего вопросов
            </div>
            <div className="font-display mt-2.5 text-[48px] leading-none text-[var(--site-text)]">{faqs.length}</div>
            <p className="mt-3 text-[13px] leading-relaxed text-[var(--site-text-2)]">
              Не нашли ответ? Позвоните — подскажем, что выбрать и как оформить сделку.
            </p>
            <a
              href={formatPhoneHref(phone)}
              className="mt-4 inline-flex items-center gap-2 text-[13px] font-semibold text-[var(--site-accent)] transition hover:opacity-75"
            >
              <Phone size={15} />
              {phone}
            </a>
          </div>
        }
      />

      <section>
        <div className="container-x section-pad">
          <div className="grid gap-10 lg:grid-cols-12">
            <div className="lg:col-span-8">
              <FaqList items={faqs} showFilters />
            </div>
            <div className="lg:col-span-4">
              <Reveal variant="right" className="space-y-4">
                <div className="glass-panel p-6">
                  <div className="eyebrow">Ещё полезно</div>
                  <ul className="mt-5 space-y-3 text-[14px]">
                    <li>
                      <Link
                        href={siteHref(basePath, '/purchase')}
                        className="inline-flex items-center gap-1.5 font-medium text-[var(--site-text)] transition hover:text-[var(--site-accent)]"
                      >
                        Способы покупки и калькулятор
                        <ArrowRight size={14} />
                      </Link>
                    </li>
                    <li>
                      <Link
                        href={siteHref(basePath, '/finishing')}
                        className="inline-flex items-center gap-1.5 font-medium text-[var(--site-text)] transition hover:text-[var(--site-accent)]"
                      >
                        Отделка под ключ
                        <ArrowRight size={14} />
                      </Link>
                    </li>
                    <li>
                      <Link
                        href={siteHref(basePath, '/documents')}
                        className="inline-flex items-center gap-1.5 font-medium text-[var(--site-text)] transition hover:text-[var(--site-accent)]"
                      >
                        Документы объекта
                        <ArrowRight size={14} />
                      </Link>
                    </li>
                    <li>
                      <Link
                        href={siteHref(basePath, '/useful')}
                        className="inline-flex items-center gap-1.5 font-medium text-[var(--site-text)] transition hover:text-[var(--site-accent)]"
                      >
                        Гид покупателя и словарь
                        <ArrowRight size={14} />
                      </Link>
                    </li>
                  </ul>
                </div>
                <div className="surface-panel rounded-[12px] p-6">
                  <div className="font-mono text-[10px] uppercase tracking-[0.18em] opacity-55">Остались вопросы?</div>
                  <p className="font-display mt-3 text-[26px] leading-[1.08]">
                    Перезвоним и <span className="text-[var(--site-panel-accent)]">ответим.</span>
                  </p>
                  <LeadButton
                    request={{
                      type: 'CONTACT',
                      title: 'Задать вопрос менеджеру',
                      message: 'У меня есть вопрос по покупке квартиры в доме «Виданский». Перезвоните, пожалуйста.',
                    }}
                    className="btn btn-sand mt-5 w-full"
                  >
                    Задать вопрос
                    <ArrowRight size={15} />
                  </LeadButton>
                </div>
              </Reveal>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
