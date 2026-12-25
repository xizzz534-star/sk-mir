import type { Metadata } from 'next';
import Link from 'next/link';
import { ArrowRight, ArrowUpRight, MapPin } from 'lucide-react';
import IntroScreen from '@/components/public/IntroScreen';
import Reveal from '@/components/public/Reveal';
import ThemeToggle from '@/components/public/ThemeToggle';
import { getProjectCards } from '@/lib/data';

export const metadata: Metadata = {
  title: 'Наши объекты',
  description: 'Строящиеся объекты СК «МИР» в Петрозаводске и Республике Карелия.',
  alternates: { canonical: '/objects' },
};

export default async function ObjectsPage() {
  const projects = await getProjectCards();

  return (
    <div className="site-shell relative min-h-screen">
      <IntroScreen />
      <header className="glass sticky top-0 z-50 border-b border-[var(--site-line)]">
        <div className="container-x flex h-[76px] items-center justify-between gap-4">
          <Link href="/" className="flex flex-none items-center gap-3" aria-label="На главную">
            <span className="font-display flex h-9 w-9 items-center justify-center border border-[var(--site-line-strong)] text-[16px] leading-none text-[var(--site-text)]">
              М
            </span>
            <span className="flex flex-col leading-none">
              <span className="font-display text-[20px] font-medium tracking-[0.005em] text-[var(--site-text)]">
                СК «МИР»
              </span>
              <span className="mt-1 hidden font-mono text-[9px] uppercase tracking-[0.16em] text-[var(--site-text-3)] sm:block">
                объекты компании
              </span>
            </span>
          </Link>
          <div className="flex items-center gap-2">
            <Link
              href="/"
              className="rounded-lg px-3 py-2 text-[13px] font-medium text-[var(--site-text-2)] transition hover:bg-[var(--site-soft)] hover:text-[var(--site-text)]"
            >
              Главная
            </Link>
            <ThemeToggle />
          </div>
        </div>
      </header>

      <main className="page-enter">
        <section className="border-b border-[var(--site-line)]">
          <div className="container-x pb-12 pt-10 md:pb-16 md:pt-14">
            <div className="font-mono flex flex-wrap items-center gap-2 text-[10px] uppercase tracking-[0.14em] text-[var(--site-text-3)]">
              <Link href="/" className="transition hover:text-[var(--site-accent)]">
                Главная
              </Link>
              <span>/</span>
              <span className="text-[var(--site-text-2)]">Объекты</span>
            </div>
            <div className="mt-9 grid gap-8 lg:grid-cols-12 lg:items-end">
              <div className="animate-fade-up delay-100 lg:col-span-8">
                <div className="eyebrow">Портфель объектов</div>
                <h1 className="font-display mt-5 max-w-4xl text-[clamp(2.6rem,5.6vw,5rem)] leading-[0.98] text-[var(--site-text)]">
                  Новостройки <em>СК «МИР».</em>
                </h1>
              </div>
              <p className="animate-fade-up delay-200 max-w-sm text-[15px] leading-relaxed text-[var(--site-text-2)] lg:col-span-4">
                У каждого объекта — своя шахматка, планировки, ход строительства и документы. Выберите дом и
                изучите его изнутри.
              </p>
            </div>
          </div>
        </section>

        <section className="container-x pb-20 pt-10 md:pb-28 md:pt-14">
          <div className={projects.length === 1 ? 'grid gap-6' : 'grid gap-6 md:grid-cols-2'}>
            {projects.map((project, index) => (
              <Reveal key={project.id} delay={index * 80} variant="scale">
                <Link
                  href={`/objects/${project.slug}`}
                  className={`glass-panel glass-panel-hover group overflow-hidden ${
                    projects.length === 1 ? 'md:grid md:grid-cols-[1.35fr_1fr]' : 'block'
                  }`}
                >
                  <div
                    className={`relative overflow-hidden bg-[var(--site-soft)] ${
                      projects.length === 1
                        ? 'aspect-[16/10] md:aspect-auto md:min-h-[420px]'
                        : 'aspect-[16/10]'
                    }`}
                  >
                    <img
                      src={project.heroImage}
                      alt={project.name}
                      className="h-full w-full object-cover transition duration-700 group-hover:scale-[1.04]"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/15 to-transparent" />
                    <div className="absolute bottom-5 left-6 right-6 flex items-end justify-between gap-4 text-white">
                      <div>
                        <div className="font-mono text-[10px] font-medium uppercase tracking-[0.18em] text-white/70">
                          {project.city}
                        </div>
                        <div className="font-display mt-1.5 text-[clamp(1.7rem,3vw,2.5rem)] leading-none text-white">
                          {project.name}
                        </div>
                      </div>
                      <span className="flex h-11 w-11 flex-none items-center justify-center rounded-full border border-white/20 bg-black/25 text-white backdrop-blur transition group-hover:bg-white group-hover:text-black">
                        <ArrowUpRight size={19} />
                      </span>
                    </div>
                  </div>
                  <div
                    className={`p-6 sm:p-7 ${
                      projects.length === 1 ? 'flex flex-col justify-between md:p-9' : ''
                    }`}
                  >
                    <div>
                      <p className="text-[15px] leading-relaxed text-[var(--site-text-2)]">{project.tagline}</p>
                      <div className="mt-5 flex flex-wrap items-center gap-x-5 gap-y-2 text-[12px] text-[var(--site-text-3)]">
                        <span className="inline-flex items-center gap-1.5">
                          <MapPin size={13} className="text-[var(--site-accent)]" />
                          {project.address}
                        </span>
                      </div>
                    </div>
                    <div className="mt-5 flex items-center justify-between border-t border-[var(--site-line)] pt-5 md:mt-8">
                      <div className="flex gap-6 text-[13px]">
                        <span>
                          <b className="font-semibold text-[var(--site-text)]">{project.unitsAvailable}</b>{' '}
                          <span className="text-[var(--site-text-3)]">{project.unitsAvailable > 0 ? 'в продаже' : 'реализовано'}</span>
                        </span>
                        <span>
                          <b className="font-semibold text-[var(--site-text)]">{project.unitsTotal}</b>{' '}
                          <span className="text-[var(--site-text-3)]">помещений</span>
                        </span>
                        {project.completionDate ? (
                          <span className="hidden text-[var(--site-text-3)] sm:inline">
                            {project.completionDate?.includes('2021') || project.completionDate?.includes('2020') ? 'Введён в эксплуатацию' : 'Сдача'}: {project.completionDate}
                          </span>
                        ) : null}
                      </div>
                      <ArrowRight
                        size={17}
                        className="text-[var(--site-text-3)] transition group-hover:translate-x-1 group-hover:text-[var(--site-text)]"
                      />
                    </div>
                  </div>
                </Link>
              </Reveal>
            ))}
          </div>

          {projects.length === 0 ? (
            <div className="glass-panel mt-12 p-12 text-center text-[var(--site-text-2)]">
              Опубликованных объектов пока нет.
            </div>
          ) : null}
        </section>
      </main>
    </div>
  );
}
