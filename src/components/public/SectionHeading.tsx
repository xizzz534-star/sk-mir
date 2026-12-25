import Link from 'next/link';
import { ArrowUpRight } from 'lucide-react';
import type { ReactNode } from 'react';
import Reveal from './Reveal';
import { siteHref } from '@/lib/site';

interface SectionHeadingProps {
  eyebrow: string;
  title: ReactNode;
  description?: string;
  basePath?: string;
  action?: { href: string; label: string };
}

export default function SectionHeading({
  eyebrow,
  title,
  description,
  basePath = '',
  action,
}: SectionHeadingProps) {
  return (
    <Reveal>
      <div className="flex flex-col justify-between gap-7 md:flex-row md:items-end">
        <div>
          <div className="eyebrow">{eyebrow}</div>
          <h2 className="font-display mt-6 max-w-3xl text-[clamp(2.2rem,4.5vw,3.9rem)] font-normal leading-[1.03] tracking-[-0.02em] text-[var(--site-text)]">
            {title}
          </h2>
        </div>
        {description || action ? (
          <div className="flex max-w-xs flex-col gap-4 md:items-start">
            {description ? (
              <p className="text-[14.5px] leading-relaxed text-[var(--site-text-2)]">{description}</p>
            ) : null}
            {action ? (
              <Link
                href={siteHref(basePath, action.href)}
                className="inline-flex items-center gap-1.5 text-[13px] font-semibold text-[var(--site-accent)] transition hover:opacity-75"
              >
                {action.label}
                <ArrowUpRight size={15} className="transition group-hover:translate-x-0.5" />
              </Link>
            ) : null}
          </div>
        ) : null}
      </div>
    </Reveal>
  );
}
