'use client';

import Link from 'next/link';
import { ArrowRight, ArrowUpRight, Check } from 'lucide-react';
import { useLead } from './LeadProvider';
import StatValue from './StatValue';
import { siteHref } from '@/lib/site';
import type { ProjectDTO } from '@/lib/types';

const STRIP = [
  { title: 'Кирпич + монолит', text: 'Стены из керамического кирпича, монолитный каркас' },
  { title: 'Двор без машин', text: 'Закрытая территория с местом для отдыха' },
  { title: 'Эскроу · 214-ФЗ', text: 'Деньги защищены до ввода дома в эксплуатацию' },
  { title: '17 квартир', text: 'Камерный дом: от студии до пентхауса' },
];

function splitHeroTitle(title: string): [string, string] {
  const words = title.trim().split(/\s+/);
  if (words.length <= 1) return ['', title];
  return [words.slice(0, -1).join(' '), words[words.length - 1]];
}

export default function Hero({ project, basePath = '' }: { project: ProjectDTO; basePath?: string }) {
  const { openLead } = useLead();
  const units = project.buildings.flatMap((b) => b.units);
  const apartments = units.filter((u) => u.type === 'APARTMENT').length;
  const offices = units.filter((u) => u.type === 'OFFICE').length;
  const storages = units.filter((u) => u.type === 'STORAGE').length;
  const building = project.buildings[0];
  const available = units.filter((u) => u.status === 'AVAILABLE').length;
  const [titleLead, titleAccent] = splitHeroTitle(project.heroTitle);
  const progress = Math.max(0, Math.min(100, building?.progress ?? 0));

  const stats = [
    { value: String(apartments), label: 'квартир' },
    { value: String(offices), label: 'офис' },
    { value: String(storages), label: 'кладовых' },
    { value: `${progress}%`, label: 'готовность' },
  ];

  return (
    <section className="relative overflow-hidden">
      <div className="container-x pb-14 pt-9 md:pb-20 md:pt-14">
        <div className="grid gap-10 lg:grid-cols-12 lg:gap-12">
          <div className="flex flex-col justify-between lg:col-span-6">
            <div>
              <div className="animate-fade-up flex flex-wrap items-center gap-x-3 gap-y-1 font-mono text-[9.5px] uppercase tracking-[0.2em] text-[var(--site-text-3)]">
                <span className="text-[var(--site-accent)]">{project.city}</span>
                <span className="h-px w-6 bg-[var(--site-line-strong)]" />
                <span>{project.address.replace(/^.*?,\s*/, '')}</span>
                <span className="h-px w-6 bg-[var(--site-line-strong)]" />
                <span>{available > 0 ? `${available} в продаже` : 'Все помещения реализованы'}</span>
              </div>

              <h1 className="font-display animate-fade-up delay-100 mt-7 text-[clamp(2.8rem,5.2vw,4.8rem)] font-normal leading-[0.96] tracking-[-0.02em] text-[var(--site-text)]">
                {titleLead ? `${titleLead} ` : ''}
                <em>{titleAccent}</em>
              </h1>

              <p className="animate-fade-up delay-200 mt-7 max-w-[30rem] text-[15.5px] leading-[1.8] text-[var(--site-text-2)]">
                {project.heroSubtitle}
              </p>

              <div className="animate-fade-up delay-300 mt-8 flex flex-wrap items-center gap-3">
                <Link href={siteHref(basePath, '/apartments')} className="btn btn-dark">
                  Выбрать квартиру
                  <ArrowRight size={15} />
                </Link>
                <button type="button" className="btn btn-outline" onClick={() => openLead({ type: 'VIEWING' })}>
                  Записаться на просмотр
                </button>
                <Link
                  href={siteHref(basePath, '/purchase')}
                  className="inline-flex items-center gap-1.5 px-2 py-2 text-[11px] font-semibold uppercase tracking-[0.12em] text-[var(--site-accent)] transition hover:opacity-70"
                >
                  Способы покупки
                  <ArrowUpRight size={14} />
                </Link>
              </div>

              <ul className="animate-fade-up delay-300 mt-10 grid gap-x-7 gap-y-3 border-t border-[var(--site-line)] pt-7 sm:grid-cols-2">
                {project.usp.slice(0, 4).map((item) => (
                  <li key={item} className="flex items-start gap-2.5 text-[12.5px] leading-relaxed text-[var(--site-text-2)]">
                    <span className="mt-1 flex h-3.5 w-3.5 flex-none items-center justify-center text-[var(--site-accent)]">
                      <Check size={12} strokeWidth={2.2} />
                    </span>
                    {item}
                  </li>
                ))}
              </ul>
            </div>

            <div className="animate-fade-up delay-300 mt-11 grid grid-cols-2 gap-y-6 border-t border-[var(--site-line)] pt-7 sm:grid-cols-4">
              {stats.map((item, index) => (
                <div
                  key={item.label}
                  className={`${
                    index === 1 || index === 3 ? 'border-l border-[var(--site-line)] pl-4' : ''
                  } ${
                    index === 2
                      ? 'border-t border-[var(--site-line)] pt-5 sm:border-t-0 sm:border-l sm:pl-4 sm:pt-0'
                      : ''
                  } ${index === 3 ? 'border-t border-[var(--site-line)] pt-5 sm:border-t-0 sm:pt-0' : ''}`}
                >
                  <div className="font-display text-[30px] leading-none text-[var(--site-text)]">
                    <StatValue value={item.value} />
                  </div>
                  <div className="mt-2 font-mono text-[9.5px] font-medium uppercase tracking-[0.16em] text-[var(--site-text-3)]">
                    {item.label}
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="animate-fade-up delay-200 relative min-h-[440px] overflow-hidden rounded-[10px] border border-[var(--site-line)] bg-[var(--site-soft)] lg:col-span-6 lg:min-h-[660px]">
            <img
              src={project.heroImage}
              alt={`${project.name} — визуализация дома`}
              className="photo-editorial animate-hero-image absolute inset-0 h-full w-full object-cover object-[56%_55%]"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/5 to-black/20" />

            <div className="absolute left-5 top-5 flex items-center gap-2 border border-white/25 bg-black/30 px-3.5 py-2 font-mono text-[9px] uppercase tracking-[0.18em] text-white backdrop-blur-sm">
              <span className="h-1 w-1 rounded-full bg-[var(--site-panel-accent)]" />
              {available > 0 ? `${available} помещений в продаже` : 'Дом введён в эксплуатацию'}
            </div>

            <div className="absolute right-5 top-5 hidden text-right text-white sm:block">
              <div className="font-mono text-[8.5px] uppercase tracking-[0.2em] text-white/70">Формат дома</div>
              <div className="font-display mt-1 text-[22px] leading-none">
                {building?.floors ?? 5} этажей
              </div>
            </div>

            <div className="absolute bottom-4 left-4 right-4 flex flex-wrap items-center justify-between gap-4 rounded-[8px] bg-[var(--site-panel)]/95 px-5 py-4 text-[var(--site-panel-fg)] backdrop-blur-sm">
              <div>
                <div className="font-mono text-[8.5px] uppercase tracking-[0.2em] opacity-60">Ход строительства</div>
                <div className="font-display mt-1.5 text-[24px] leading-none">
                  <StatValue value={`${progress}%`} /> <span className="text-[0.6em] opacity-70">готово</span>
                </div>
              </div>
              <div className="min-w-[140px] flex-1 sm:max-w-[210px]">
                <div className="h-[3px] overflow-hidden rounded-full bg-white/15">
                  <div
                    className="progress-fill h-full rounded-full bg-[var(--site-panel-accent)]"
                    style={{ width: `${progress}%` }}
                  />
                </div>
                <div className="mt-2.5 flex items-center justify-between gap-2 font-mono text-[9.5px] uppercase tracking-[0.12em] opacity-65">
                  <span>ввод в эксплуатацию</span>
                  <span className="font-medium opacity-100">{building?.completionDate || 'по графику'}</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      <div className="border-y border-[var(--site-line)] bg-[var(--site-bg-elev)]">
        <div className="container-x grid gap-px sm:grid-cols-2 lg:grid-cols-4">
          {STRIP.map((item, index) => (
            <div
              key={item.title}
              className={`flex items-start gap-4 py-6 sm:px-6 ${
                index > 0 ? 'border-t border-[var(--site-line)] sm:border-t-0 sm:border-l' : ''
              } ${index === 2 ? 'sm:border-l-0 lg:border-l' : ''} ${index === 1 ? 'sm:border-l-0 lg:border-l' : ''}`}
            >
              <span className="mt-0.5 font-mono text-[10px] tracking-[0.16em] text-[var(--site-accent)]">
                0{index + 1}
              </span>
              <div>
                <div className="text-[13px] font-semibold tracking-[-0.01em] text-[var(--site-text)]">{item.title}</div>
                <div className="mt-1 text-[12px] leading-relaxed text-[var(--site-text-3)]">{item.text}</div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
