import Link from 'next/link';
import { ArrowUpRight, Mail, MapPin, Phone } from 'lucide-react';
import { getCurrentYear } from '@/lib/data';
import { formatPhoneHref } from '@/lib/format';
import { NAV_ITEMS, siteHref } from '@/lib/site';
import type { ProjectDTO } from '@/lib/types';

export default async function SiteFooter({ project, basePath = '' }: { project: ProjectDTO; basePath?: string }) {
  const year = await getCurrentYear();
  const building = project.buildings[0];
  const phone = project.phoneSales || project.phone;

  return (
    <footer className="border-t border-[var(--site-line)] bg-[var(--site-bg-elev)]">
      <div className="container-x pb-10 pt-16 md:pt-20">
        <div className="grid gap-10 md:grid-cols-2 lg:grid-cols-12 lg:gap-8">
          <div className="lg:col-span-3">
            <Link href={siteHref(basePath, '/')} className="inline-flex items-center gap-3">
              <span className="font-display flex h-10 w-10 items-center justify-center border border-[var(--site-line-strong)] text-[18px] leading-none text-[var(--site-text)]">
                М
              </span>
              <span className="flex flex-col leading-none">
                <span className="font-display text-[22px] font-medium text-[var(--site-text)]">
                  {project.shortName || 'СК «МИР»'}
                </span>
                <span className="mt-1 font-mono text-[9px] uppercase tracking-[0.16em] text-[var(--site-text-3)]">
                  строительная компания · {project.city}
                </span>
              </span>
            </Link>
            <p className="mt-5 max-w-xs text-[14px] leading-relaxed text-[var(--site-text-2)]">{project.tagline}</p>
            <div className="mt-6 inline-flex items-center gap-2 rounded-full border border-[var(--site-line)] px-3.5 py-2 text-[12px] text-[var(--site-text-2)]">
              <span className="h-1.5 w-1.5 rounded-full bg-[var(--site-ok)]" />
              {building?.progress ?? 0}% готовности · введён в эксплуатацию {building?.completionDate || 'по графику'}
            </div>
          </div>

          <div className="lg:col-span-2">
            <div className="font-mono text-[10px] font-medium uppercase tracking-[0.18em] text-[var(--site-text-3)]">
              Разделы
            </div>
            <ul className="mt-5 grid gap-2.5 text-[14px] text-[var(--site-text-2)]">
              {NAV_ITEMS.map((item) => (
                <li key={item.path}>
                  <Link href={siteHref(basePath, item.path)} className="transition hover:text-[var(--site-accent)]">
                    {item.label}
                  </Link>
                </li>
              ))}
              <li>
                <Link href="/objects" className="transition hover:text-[var(--site-accent)]">
                  Все объекты
                </Link>
              </li>
            </ul>
          </div>

          <div className="lg:col-span-2">
            <div className="font-mono text-[10px] font-medium uppercase tracking-[0.18em] text-[var(--site-text-3)]">
              Покупателям
            </div>
            <ul className="mt-5 grid gap-2.5 text-[14px] text-[var(--site-text-2)]">
              <li>
                <Link href={siteHref(basePath, '/finishing')} className="transition hover:text-[var(--site-accent)]">
                  Отделка под ключ
                </Link>
              </li>
              <li>
                <Link href={siteHref(basePath, '/faq')} className="transition hover:text-[var(--site-accent)]">
                  Вопросы и ответы
                </Link>
              </li>
              <li>
                <Link href={siteHref(basePath, '/useful')} className="transition hover:text-[var(--site-accent)]">
                  Полезное покупателю
                </Link>
              </li>
              <li>
                <Link href="/privacy" className="transition hover:text-[var(--site-accent)]">
                  Политика конфиденциальности
                </Link>
              </li>
            </ul>
          </div>

          <div className="lg:col-span-3">
            <div className="font-mono text-[10px] font-medium uppercase tracking-[0.18em] text-[var(--site-text-3)]">
              Контакты
            </div>
            <ul className="mt-5 space-y-3.5 text-[14px] text-[var(--site-text-2)]">
              <li className="flex items-start gap-2.5">
                <MapPin size={15} className="mt-0.5 flex-none text-[var(--site-accent)]" />
                <span>{project.address}</span>
              </li>
              <li className="flex items-start gap-2.5">
                <Phone size={15} className="mt-0.5 flex-none text-[var(--site-accent)]" />
                <span>
                  <a href={formatPhoneHref(phone)} className="font-medium text-[var(--site-text)] hover:text-[var(--site-accent)]">
                    {phone}
                  </a>
                  <br />
                  <a href={formatPhoneHref(project.phone)} className="transition hover:text-[var(--site-accent)]">
                    {project.phone}
                  </a>
                </span>
              </li>
              <li className="flex items-start gap-2.5">
                <Mail size={15} className="mt-0.5 flex-none text-[var(--site-accent)]" />
                <a href={`mailto:${project.email}`} className="break-all transition hover:text-[var(--site-accent)]">
                  {project.email}
                </a>
              </li>
            </ul>
          </div>

          <div className="lg:col-span-2">
            <div className="font-mono text-[10px] font-medium uppercase tracking-[0.18em] text-[var(--site-text-3)]">
              Отдел продаж
            </div>
            <p className="mt-5 text-[13px] leading-relaxed text-[var(--site-text-2)]">
              Пн–Пт: 9:00–17:00
              <br />
              перерыв 12:00–13:00
              <br />
              с 17:00 до 19:00 — по записи
              <br />
              Сб — по записи · Вс — выходной
            </p>
            <Link
              href={siteHref(basePath, '/contacts')}
              className="mt-5 inline-flex items-center gap-1.5 text-[13px] font-semibold text-[var(--site-accent)] transition hover:opacity-75"
            >
              Связаться с нами
              <ArrowUpRight size={14} />
            </Link>
          </div>
        </div>

        <div className="mt-14 overflow-hidden border-t border-[var(--site-line)] pt-8">
          <div className="flex flex-col justify-between gap-4 text-[12px] leading-relaxed text-[var(--site-text-3)] md:flex-row md:items-start">
            <p className="max-w-2xl">
              Информация на сайте не является публичной офертой. Планировки и визуализации носят ознакомительный
              характер. Актуальные цены, наличие и условия покупки уточняйте у менеджеров отдела продаж.
            </p>
            <div className="flex flex-none flex-col gap-2 md:items-end">
              <span>© {year} {project.shortName || 'СК «МИР»'}. Все права защищены.</span>
              <span className="flex flex-wrap gap-x-4 gap-y-1 md:justify-end">
                <Link href="/privacy" className="text-[var(--site-text-3)] transition hover:text-[var(--site-text)]">
                  Политика конфиденциальности
                </Link>
                <Link href="/admin" className="text-[var(--site-text-3)] transition hover:text-[var(--site-text)]">
                  Кабинет сотрудника
                </Link>
              </span>
            </div>
          </div>
        </div>
      </div>
    </footer>
  );
}
