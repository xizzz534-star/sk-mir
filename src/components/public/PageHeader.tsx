import Link from 'next/link';
import type { ReactNode } from 'react';
import { siteHref } from '@/lib/site';

interface Crumb {
  label: string;
  path?: string;
}

interface PageHeaderProps {
  basePath?: string;
  eyebrow: string;
  title: ReactNode;
  description?: string;
  crumbs: Crumb[];
  aside?: ReactNode;
}

export default function PageHeader({ basePath = '', eyebrow, title, description, crumbs, aside }: PageHeaderProps) {
  return (
    <section className="relative overflow-hidden border-b border-[var(--site-line)]">
      <div className="container-x pb-12 pt-8 md:pb-16 md:pt-10">
        <nav className="flex flex-wrap items-center gap-2 font-mono text-[10px] uppercase tracking-[0.14em] text-[var(--site-text-3)]" aria-label="Хлебные крошки">
          <Link href={siteHref(basePath, '/')} className="transition hover:text-[var(--site-accent)]">
            Главная
          </Link>
          {crumbs.map((crumb) => (
            <span key={crumb.label} className="flex items-center gap-2">
              <span className="text-[var(--site-line-strong)]">/</span>
              {crumb.path ? (
                <Link href={siteHref(basePath, crumb.path)} className="transition hover:text-[var(--site-accent)]">
                  {crumb.label}
                </Link>
              ) : (
                <span className="text-[var(--site-text-2)]">{crumb.label}</span>
              )}
            </span>
          ))}
        </nav>

        <div className="mt-9 grid gap-8 lg:grid-cols-12 lg:items-end">
          <div className={aside ? 'lg:col-span-7' : 'lg:col-span-10'}>
            <div className="eyebrow animate-fade-up">{eyebrow}</div>
            <h1 className="font-display animate-fade-up delay-100 mt-6 max-w-4xl text-[clamp(2.5rem,5.3vw,4.7rem)] font-normal leading-[0.99] tracking-[-0.02em] text-[var(--site-text)]">
              {title}
            </h1>
            {description ? (
              <p className="animate-fade-up delay-200 mt-6 max-w-2xl text-[15.5px] leading-[1.8] text-[var(--site-text-2)]">
                {description}
              </p>
            ) : null}
          </div>
          {aside ? (
            <div className="animate-fade-up delay-300 lg:col-span-5">{aside}</div>
          ) : null}
        </div>
      </div>
    </section>
  );
}
