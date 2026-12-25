'use client';

import { useEffect } from 'react';
import { X } from 'lucide-react';
import LeadForm, { buildDefaultMessage } from './LeadForm';
import { LEAD_TYPE_LABELS } from '@/lib/constants';
import { formatArea, formatPhoneHref, unitTitle } from '@/lib/format';
import type { LeadType, UnitDTO } from '@/lib/types';

export interface LeadRequest {
  type: LeadType;
  unit?: UnitDTO | null;
  title?: string;
  message?: string;
}

interface LeadModalProps {
  request: LeadRequest;
  projectId: string;
  projectName: string;
  managerPhone: string;
  onClose: () => void;
}

function getCopy(request: LeadRequest): { title: string; subtitle: string } {
  const unit = request.unit;
  if (request.title) {
    return {
      title: request.title,
      subtitle: unit
        ? `${unitTitle(unit)} · ${formatArea(unit.area)}`
        : 'Оставьте контакты — менеджер свяжется с вами и ответит на все вопросы.',
    };
  }
  switch (request.type) {
    case 'VIEWING':
      return {
        title: LEAD_TYPE_LABELS.VIEWING,
        subtitle: unit
          ? `Покажем ${unitTitle(unit)} и дом в удобное для вас время.`
          : 'Покажем дом, квартиру и двор в удобное для вас время.',
      };
    case 'PLAN':
      return {
        title: unit ? 'Получить планировку' : 'Получить планировки и цены',
        subtitle: unit
          ? `Пришлём PDF-планировку: ${unitTitle(unit)}.`
          : 'Пришлём актуальные планировки всех квартир, офиса и кладовых с ценами.',
      };
    case 'BOOKING':
      return {
        title: unit ? `Забронировать ${unitTitle(unit)}` : 'Забронировать помещение',
        subtitle: 'Зафиксируем цену и статус на 3 дня. Бронь бесплатная и ни к чему не обязывает.',
      };
    case 'MORTGAGE':
      return {
        title: LEAD_TYPE_LABELS.MORTGAGE,
        subtitle: 'Подберём банк и программу, рассчитаем платёж и поможем собрать документы.',
      };
    default:
      return {
        title: LEAD_TYPE_LABELS.CONTACT,
        subtitle: 'Оставьте контакты — менеджер свяжется с вами и ответит на все вопросы.',
      };
  }
}

export default function LeadModal({ request, projectId, projectName, managerPhone, onClose }: LeadModalProps) {
  const copy = getCopy(request);
  const defaultMessage = request.message || buildDefaultMessage(request.type, request.unit);

  useEffect(() => {
    const original = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    const onKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => {
      document.body.style.overflow = original;
      window.removeEventListener('keydown', onKey);
    };
  }, [onClose]);

  return (
    <div
      className="site-portal modal-backdrop fixed inset-0 z-[100] flex items-end justify-center bg-black/55 p-0 backdrop-blur-sm sm:items-center sm:p-5"
      role="dialog"
      aria-modal="true"
      aria-label={copy.title}
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) onClose();
      }}
    >
      <div className="modal-panel relative max-h-[94vh] w-full max-w-[600px] overflow-y-auto rounded-t-[32px] border border-[var(--site-line)] bg-[var(--site-bg-elev)] text-[var(--site-text)] shadow-[var(--site-shadow)] sm:rounded-[16px]">
        <div className="relative overflow-hidden border-b border-[var(--site-line)] px-6 py-8 sm:px-8">
          <button
            type="button"
            onClick={onClose}
            className="absolute right-4 top-4 z-10 flex h-9 w-9 items-center justify-center rounded-full border border-[var(--site-line)] bg-[var(--site-bg)] text-[var(--site-text-2)] transition hover:border-[var(--site-line-strong)] hover:text-[var(--site-text)]"
            aria-label="Закрыть"
          >
            <X size={18} />
          </button>
          <div className="relative font-mono text-[10px] font-medium uppercase tracking-[0.18em] text-[var(--site-accent)]">
            {projectName}
          </div>
          <h2 className="font-display relative mt-2.5 max-w-[90%] text-[26px] leading-tight tracking-[-0.04em] sm:text-[30px]">
            {copy.title}
          </h2>
          <p className="relative mt-2.5 max-w-md text-sm leading-relaxed text-[var(--site-text-2)]">{copy.subtitle}</p>
          {managerPhone ? (
            <p className="relative mt-3 text-xs text-[var(--site-text-3)]">
              Или позвоните:{' '}
              <a href={formatPhoneHref(managerPhone)} className="font-semibold text-[var(--site-accent)] hover:underline">
                {managerPhone}
              </a>
            </p>
          ) : null}
        </div>
        <div className="px-6 py-6 sm:px-8 sm:py-7">
          <LeadForm
            key={`${request.type}-${request.unit?.id || 'none'}`}
            type={request.type}
            projectId={projectId}
            unit={request.unit}
            source={`modal_${request.type.toLowerCase()}`}
            defaultMessage={defaultMessage}
            onClose={onClose}
          />
        </div>
      </div>
    </div>
  );
}
