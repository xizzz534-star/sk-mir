'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { ArrowUpRight, Menu, Phone, X } from 'lucide-react';
import { useLead } from './LeadProvider';
import ThemeToggle from './ThemeToggle';
import { formatPhoneHref } from '@/lib/format';
import { NAV_ITEMS, isNavActive, siteHref } from '@/lib/site';
import type { ProjectDTO } from '@/lib/types';

export default function SiteHeader({ project, basePath = '' }: { project: ProjectDTO; basePath?: string }) {
  const { openLead } = useLead();
  const pathname = usePathname();
  const [open, setOpen] = useState(false);

  useEffect(() => {
    if (!open) return;
    const onKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setOpen(false);
    };
    window.addEventListener('keydown', onKey);
    const previous = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      window.removeEventListener('keydown', onKey);
      document.body.style.overflow = previous;
    };
  }, [open]);

  const close = () => setOpen(false);
  const phone = project.phoneSales || project.phone;
  const homeHref = siteHref(basePath, '/');

  return (
    <>
      <header className="glass sticky top-0 z-50 border-b border-[var(--site-line)]">
        <div className="container-x flex h-[76px] items-center justify-between gap-3">
          <Link href={homeHref} className="flex flex-none items-center gap-3" onClick={close} aria-label="На главную">
            <span className="font-display flex h-9 w-9 items-center justify-center border border-[var(--site-line-strong)] text-[16px] leading-none text-[var(--site-text)]">
              М
            </span>
            <span className="flex flex-col leading-none">
              <span className="font-display whitespace-nowrap text-[20px] font-medium tracking-[0.005em] text-[var(--site-text)]">
                {project.shortName || 'СК «МИР»'}
              </span>
              <span className="mt-1 hidden whitespace-nowrap font-mono text-[9px] uppercase tracking-[0.16em] text-[var(--site-text-3)] sm:block">
                {project.name}
              </span>
            </span>
          </Link>

          <nav className="hidden items-center gap-0.5 lg:flex" aria-label="Основная навигация">
            {NAV_ITEMS.map((item) => {
              const active = isNavActive(pathname, basePath, item.path);
              return (
                <Link
                  key={item.path}
                  href={siteHref(basePath, item.path)}
                  className={`relative whitespace-nowrap px-3 py-2 text-[10.5px] font-semibold uppercase tracking-[0.13em] transition ${
                    active
                      ? 'text-[var(--site-text)]'
                      : 'text-[var(--site-text-3)] hover:text-[var(--site-text)]'
                  }`}
                >
                  {item.label}
                  {active ? (
                    <span className="absolute inset-x-3 -bottom-[2px] h-px bg-[var(--site-accent)]" />
                  ) : null}
                </Link>
              );
            })}
          </nav>

          <div className="flex flex-none items-center gap-2">
            <a
              href={formatPhoneHref(phone)}
              className="hidden whitespace-nowrap text-[12.5px] font-medium text-[var(--site-text)] transition hover:text-[var(--site-accent)] 2xl:block"
            >
              {phone}
            </a>
            <ThemeToggle />
            <Link
              href={siteHref(basePath, '/apartments')}
              className="btn btn-dark btn-sm hidden whitespace-nowrap xl:inline-flex"
            >
              Выбрать квартиру
              <ArrowUpRight size={14} />
            </Link>
            <button
              type="button"
              className="flex h-9 w-9 items-center justify-center rounded-[8px] border border-[var(--site-line)] bg-[var(--site-bg-elev)] text-[var(--site-text)] transition hover:border-[var(--site-line-strong)] lg:hidden"
              onClick={() => setOpen(true)}
              aria-label="Открыть меню"
              aria-expanded={open}
            >
              <Menu size={18} />
            </button>
          </div>
        </div>
      </header>

      {open ? (
        <div className="animate-fade-in fixed inset-0 z-[80] flex flex-col bg-[var(--site-bg)] lg:hidden">
          <div className="container-x flex h-[76px] flex-none items-center justify-between border-b border-[var(--site-line)]">
            <span className="font-display text-[19px] font-semibold text-[var(--site-text)]">
              {project.shortName || 'СК «МИР»'}
            </span>
            <button
              type="button"
              className="flex h-9 w-9 items-center justify-center rounded-[8px] border border-[var(--site-line)] text-[var(--site-text)]"
              onClick={close}
              aria-label="Закрыть меню"
            >
              <X size={19} />
            </button>
          </div>
          <nav className="container-x flex flex-1 flex-col justify-between overflow-y-auto py-6" aria-label="Мобильная навигация">
            <div className="flex flex-col">
              {NAV_ITEMS.map((item, index) => {
                const active = isNavActive(pathname, basePath, item.path);
                return (
                  <Link
                    key={item.path}
                    href={siteHref(basePath, item.path)}
                    onClick={close}
                    style={{ animationDelay: `${index * 45 + 60}ms` }}
                    className={`font-display animate-fade-up flex items-center justify-between border-b border-[var(--site-line)] py-4 text-[28px] leading-none transition ${
                      active ? 'text-[var(--site-accent)]' : 'text-[var(--site-text)]'
                    }`}
                  >
                    {item.label}
                    <span className="font-sans text-[11px] font-medium tracking-normal text-[var(--site-text-3)]">
                      0{index + 1}
                    </span>
                  </Link>
                );
              })}
            </div>
            <div className="animate-fade-up delay-300 mt-8 flex flex-col gap-2.5">
              <a href={formatPhoneHref(phone)} className="btn btn-outline w-full">
                <Phone size={16} />
                {phone}
              </a>
              <Link
                href={siteHref(basePath, '/apartments')}
                onClick={close}
                className="btn btn-dark w-full"
              >
                Выбрать квартиру
              </Link>
              <button
                type="button"
                className="btn btn-outline w-full"
                onClick={() => {
                  close();
                  openLead({ type: 'VIEWING' });
                }}
              >
                Записаться на просмотр
              </button>
            </div>
          </nav>
        </div>
      ) : null}
    </>
  );
}
