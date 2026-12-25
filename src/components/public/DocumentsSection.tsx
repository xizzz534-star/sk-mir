import { ArrowUpRight, Download, FileCheck2, FileText, ShieldCheck } from 'lucide-react';
import { DOCUMENT_CATEGORY_LABELS } from '@/lib/constants';
import type { DocumentDTO } from '@/lib/types';

interface DocumentsSectionProps {
  documents: Array<DocumentDTO & { buildingName?: string }>;
}

export default function DocumentsSection({ documents }: DocumentsSectionProps) {
  return (
    <div className="grid gap-4 lg:grid-cols-[0.85fr_1.15fr] lg:gap-5">
      <div className="surface-accent flex flex-col justify-between rounded-[16px] p-8 sm:p-10">
        <div>
          <span className="flex h-12 w-12 items-center justify-center rounded-2xl border border-current/20">
            <ShieldCheck size={23} />
          </span>
          <h3 className="font-display mt-7 text-[clamp(1.9rem,3.4vw,3rem)] leading-[1.02] tracking-[-0.045em]">
            Сделка
            <br />
            по 214-ФЗ.
          </h3>
          <p className="mt-4 max-w-sm text-[14px] leading-relaxed opacity-75">
            Деньги покупателей хранятся на счёте эскроу и передаются застройщику только после ввода дома в
            эксплуатацию.
          </p>
        </div>
        <ul className="mt-8 space-y-2.5 text-[13px] opacity-85">
          {['Разрешение на строительство', 'Проектная декларация', 'Заключение экспертизы'].map((item) => (
            <li key={item} className="flex items-center gap-2.5">
              <FileCheck2 size={15} className="flex-none" />
              {item}
            </li>
          ))}
        </ul>
      </div>

      <div className="flex flex-col gap-2.5">
        {documents.length === 0 ? (
          <div className="glass-panel flex flex-1 flex-col items-center justify-center px-6 py-16 text-center">
            <FileText size={28} className="text-[var(--site-text-3)]" />
            <div className="font-display mt-3 text-2xl text-[var(--site-text)]">Документы скоро появятся</div>
            <p className="mt-1 text-sm text-[var(--site-text-2)]">Маркетолог загрузит файлы в админ-панели.</p>
          </div>
        ) : (
          documents.map((doc, index) => (
            <a
              key={doc.id}
              href={doc.fileUrl}
              target="_blank"
              rel="noopener noreferrer"
              download={doc.fileName || undefined}
              className="glass-panel glass-panel-hover group flex flex-1 items-center gap-4 !rounded-[12px] p-5 sm:gap-5 sm:p-6"
            >
              <span className="font-mono w-7 flex-none text-[11px] tracking-[0.12em] text-[var(--site-text-3)]">
                0{index + 1}
              </span>
              <span className="min-w-0 flex-1">
                <span className="block font-mono text-[10px] uppercase tracking-[0.14em] text-[var(--site-accent)]">
                  {DOCUMENT_CATEGORY_LABELS[doc.category] || 'Документ'}
                  {doc.buildingName ? ` · ${doc.buildingName}` : ''}
                </span>
                <span className="mt-1.5 block text-[16px] font-semibold tracking-[-0.02em] text-[var(--site-text)] sm:text-[17px]">
                  {doc.title}
                </span>
                <span className="mt-0.5 block text-[11px] text-[var(--site-text-3)]">
                  PDF{doc.fileSize ? ` · ${doc.fileSize}` : ''}
                </span>
              </span>
              <span className="flex h-10 w-10 flex-none items-center justify-center rounded-full border border-[var(--site-line)] text-[var(--site-text)] transition duration-300 group-hover:bg-[var(--site-text)] group-hover:text-[var(--site-bg)]">
                <Download size={17} />
              </span>
            </a>
          ))
        )}
        {documents.length > 0 ? (
          <div className="mt-1 flex items-center justify-end gap-1.5 text-[12px] text-[var(--site-text-3)]">
            Все файлы в PDF <ArrowUpRight size={13} />
          </div>
        ) : null}
      </div>
    </div>
  );
}
