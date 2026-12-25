import { ArrowUpRight } from 'lucide-react';
import LeadButton from './LeadButton';
import Reveal from './Reveal';
import { PAYMENT_PROGRAMS } from '@/lib/content';

export default function PaymentPrograms() {
  return (
    <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
      {PAYMENT_PROGRAMS.map((program, index) => (
        <Reveal key={program.id} delay={index * 70} className="h-full">
          <article
            className={`glass-panel glass-panel-hover group relative flex h-full flex-col overflow-hidden p-6 sm:p-7 ${
              program.featured ? 'ring-1 ring-[var(--site-accent)]' : ''
            }`}
          >
            <div className="flex items-start justify-between gap-3">
              <span className="font-mono text-[11px] tracking-[0.16em] text-[var(--site-text-3)]">
                {String(index + 1).padStart(2, '0')}
              </span>
              <span
                className={`rounded-full px-2.5 py-1 font-mono text-[10px] uppercase tracking-wide ${
                  program.featured
                    ? 'bg-[var(--site-accent)] text-[var(--site-accent-fg)]'
                    : 'border border-[var(--site-line)] text-[var(--site-accent)]'
                }`}
              >
                {program.badge}
              </span>
            </div>

            <h3 className="font-display mt-5 text-[25px] leading-[1.08] text-[var(--site-text)]">
              {program.title}
            </h3>
            <p className="mt-3 text-[13.5px] leading-relaxed text-[var(--site-text-2)]">{program.summary}</p>

            <ul className="mt-5 flex-1 space-y-2.5 border-t border-[var(--site-line)] pt-5">
              {program.points.map((point) => (
                <li key={point} className="flex items-start gap-2.5 text-[12.5px] leading-relaxed text-[var(--site-text-2)]">
                  <span className="mt-[7px] h-1 w-1 flex-none rounded-full bg-[var(--site-accent)]" />
                  {point}
                </li>
              ))}
            </ul>

            <LeadButton
              request={{
                type: 'MORTGAGE',
                title: program.title,
                message: `Интересует программа: ${program.title}. Расскажите, пожалуйста, об условиях и графике платежей.`,
              }}
              className="mt-6 inline-flex items-center gap-1.5 self-start text-left text-[13px] font-semibold text-[var(--site-accent)] transition hover:opacity-75"
            >
              Обсудить условия
              <ArrowUpRight size={15} className="transition group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
            </LeadButton>
          </article>
        </Reveal>
      ))}
    </div>
  );
}
