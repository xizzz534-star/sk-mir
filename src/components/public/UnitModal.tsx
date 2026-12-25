'use client';

import { useEffect, useState } from 'react';
import {
  Bath,
  BedDouble,
  Building2,
  Calculator,
  CalendarCheck,
  ChevronRight,
  Eye,
  FileDown,
  Heart,
  Layers,
  Maximize2,
  Ruler,
  Share2,
  Sun,
  X,
} from 'lucide-react';
import { useLead } from './LeadProvider';
import { STATUS_STYLES, UNIT_STATUS_LABELS } from '@/lib/constants';
import {
  floorLabel,
  formatArea,
  formatPrice,
  mortgagePayment,
  unitRoomsLabel,
  unitTitle,
} from '@/lib/format';
import type { ProjectDTO, UnitDTO } from '@/lib/types';

interface UnitModalProps {
  unit: UnitDTO;
  project: ProjectDTO;
  buildingName: string;
  isFavorite?: boolean;
  onToggleFavorite?: () => void;
  onClose: () => void;
}

export default function UnitModal({
  unit,
  project,
  buildingName,
  isFavorite = false,
  onToggleFavorite,
  onClose,
}: UnitModalProps) {
  const { openLead } = useLead();
  const title = unitTitle(unit);
  const [downPercent, setDownPercent] = useState(20);
  const [years, setYears] = useState(20);
  const [rate, setRate] = useState(6);
  const [shareState, setShareState] = useState<'idle' | 'copied' | 'error'>('idle');
  const mortgage = mortgagePayment(unit.price, downPercent, years, rate);
  const showMortgage = unit.type === 'APARTMENT' && unit.status !== 'SOLD';

  function requestMortgage() {
    openLead({
      type: 'MORTGAGE',
      unit,
      title: 'Расчёт ипотеки',
      message: `Интересует ${title}: цена ${formatPrice(unit.price)}, первоначальный взнос ${downPercent}% (${formatPrice(
        mortgage.down,
      )}), срок ${years} лет, ставка ${String(rate).replace('.', ',')}%, платёж ${formatPrice(
        mortgage.monthly,
      )} в месяц. Рассчитайте, пожалуйста, точные условия и подберите программу.`,
    });
  }

  async function shareUnit() {
    const shareUrl = window.location.href;
    const shareData = {
      title: `${title} — ${project.name}`,
      text: `${title}, ${formatArea(unit.area)} — ${formatPrice(unit.price)}`,
      url: shareUrl,
    };
    try {
      if (typeof navigator.share === 'function') {
        await navigator.share(shareData);
        return;
      }
      if (navigator.clipboard?.writeText) {
        await navigator.clipboard.writeText(shareUrl);
      } else {
        const textarea = document.createElement('textarea');
        textarea.value = shareUrl;
        textarea.style.position = 'fixed';
        textarea.style.opacity = '0';
        document.body.appendChild(textarea);
        textarea.select();
        document.execCommand('copy');
        document.body.removeChild(textarea);
      }
      setShareState('copied');
      window.setTimeout(() => setShareState('idle'), 2400);
    } catch (error) {
      if (error instanceof DOMException && error.name === 'AbortError') return;
      setShareState('error');
      window.setTimeout(() => setShareState('idle'), 2400);
    }
  }

  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    const original = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      window.removeEventListener('keydown', onKey);
      document.body.style.overflow = original;
    };
  }, [onClose]);

  const specs: Array<{ icon: React.ReactNode; label: string; value: string }> = [
    { icon: <Maximize2 size={15} />, label: 'Площадь', value: formatArea(unit.area) },
    { icon: <Layers size={15} />, label: 'Этаж', value: floorLabel(unit.floor) },
  ];
  if (unit.type === 'APARTMENT') {
    specs.push({ icon: <BedDouble size={15} />, label: 'Комнатность', value: unitRoomsLabel(unit) });
  }
  if (unit.livingArea) specs.push({ icon: <Ruler size={15} />, label: 'Жилая', value: formatArea(unit.livingArea) });
  if (unit.kitchenArea) specs.push({ icon: <Ruler size={15} />, label: 'Кухня', value: formatArea(unit.kitchenArea) });
  if (unit.ceilingHeight)
    specs.push({
      icon: <Layers size={15} />,
      label: 'Потолки',
      value: `${String(unit.ceilingHeight).replace('.', ',')} м`,
    });
  if (unit.balcony) specs.push({ icon: <Sun size={15} />, label: 'Балкон', value: unit.balcony });
  if (unit.bathroom) specs.push({ icon: <Bath size={15} />, label: 'Санузел', value: unit.bathroom });
  if (unit.windowView) specs.push({ icon: <Eye size={15} />, label: 'Окна', value: unit.windowView });

  const isAvailable = unit.status === 'AVAILABLE';
  const isReserved = unit.status === 'RESERVED';

  return (
    <div
      className="modal-backdrop fixed inset-0 z-[90] flex items-end justify-center bg-black/55 p-0 backdrop-blur-sm sm:items-center sm:p-5"
      role="dialog"
      aria-modal="true"
      aria-label={title}
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) onClose();
      }}
    >
      <div className="modal-panel relative max-h-[94vh] w-full max-w-5xl overflow-y-auto rounded-t-[28px] border border-[var(--site-line)] bg-[var(--site-bg-elev)] text-[var(--site-text)] shadow-2xl sm:rounded-[16px]">
        <button
          type="button"
          onClick={onClose}
          className="absolute right-4 top-4 z-10 flex h-10 w-10 items-center justify-center rounded-full border border-[var(--site-line)] bg-[var(--site-bg-elev)] text-[var(--site-text)] transition hover:bg-[var(--site-soft)]"
          aria-label="Закрыть"
        >
          <X size={18} />
        </button>

        <div className="grid lg:grid-cols-[1.05fr_0.95fr]">
          {/* Left: plan */}
          <div className="p-4 sm:p-6">
            <div className="relative overflow-hidden rounded-[12px] border border-[var(--site-line)] bg-[var(--site-soft)] p-3">
              <div className="overflow-hidden rounded-[10px] bg-white">
                <img
                  src={unit.layoutImage || '/images/plans/plan-1.svg'}
                  alt={`Планировка: ${title}`}
                  className="aspect-[4/3] w-full object-contain p-3"
                />
              </div>
              <span
                className={`absolute left-6 top-6 rounded-full px-3 py-1.5 text-[10px] font-semibold uppercase tracking-[0.08em] ${STATUS_STYLES[unit.status]}`}
              >
                {UNIT_STATUS_LABELS[unit.status]}
              </span>
            </div>

            {unit.description ? (
              <p className="mt-5 px-1 text-[14px] leading-relaxed text-[var(--site-text-2)]">{unit.description}</p>
            ) : null}

            {unit.features.length ? (
              <div className="mt-4 flex flex-wrap gap-1.5 px-1">
                {unit.features.map((feature) => (
                  <span
                    key={feature}
                    className="rounded-full border border-[var(--site-line)] px-3 py-1.5 text-[12px] font-medium text-[var(--site-text-2)]"
                  >
                    {feature}
                  </span>
                ))}
              </div>
            ) : null}
          </div>

          {/* Right: details and actions */}
          <div className="flex flex-col border-t border-[var(--site-line)] p-5 sm:p-7 lg:border-l lg:border-t-0">
            <div className="font-mono text-[10px] font-medium uppercase tracking-[0.16em] text-[var(--site-accent)]">
              {project.name.replace(/^Жилой дом\s*/i, '')} · {buildingName}
            </div>
            <h2 className="font-display mt-2.5 pr-10 text-[30px] leading-[1.02] tracking-[-0.045em] text-[var(--site-text)]">
              {title}
            </h2>
            <p className="mt-2 text-[13px] text-[var(--site-text-3)]">
              {unitRoomsLabel(unit)} · {formatArea(unit.area)} · {floorLabel(unit.floor)}
            </p>

            <div className="mt-5 flex items-end justify-between gap-3 rounded-[10px] bg-[var(--site-soft)] px-5 py-4">
              <div>
                <div className="font-mono text-[10px] uppercase tracking-[0.16em] text-[var(--site-text-3)]">
                  Цена
                </div>
                <div className="font-display mt-1.5 text-[30px] leading-none tracking-[-0.05em] text-[var(--site-text)]">
                  {formatPrice(unit.price)}
                </div>
              </div>
              {unit.pricePerMeter ? (
                <div className="pb-0.5 text-right text-[11px] leading-relaxed text-[var(--site-text-3)]">
                  {formatPrice(unit.pricePerMeter)}
                  <br />
                  за м²
                </div>
              ) : null}
            </div>

            <div className="mt-5 grid grid-cols-2 gap-x-4 gap-y-3.5">
              {specs.map((spec) => (
                <div key={spec.label} className="flex items-start gap-2.5">
                  <span className="mt-0.5 text-[var(--site-accent)]">{spec.icon}</span>
                  <div>
                    <div className="text-[10px] uppercase tracking-wide text-[var(--site-text-3)]">{spec.label}</div>
                    <div className="mt-0.5 text-[13px] font-medium text-[var(--site-text)]">{spec.value}</div>
                  </div>
                </div>
              ))}
            </div>

            {showMortgage ? (
              <div className="mt-5 rounded-[12px] border border-[var(--site-line)] bg-[var(--site-soft)] p-4 sm:p-5">
                <div className="flex items-center justify-between gap-3">
                  <div className="flex items-center gap-2 font-mono text-[10px] uppercase tracking-[0.14em] text-[var(--site-text-3)]">
                    <Calculator size={13} className="text-[var(--site-accent)]" />
                    Ипотечный расчёт
                  </div>
                  <span className="text-[10px] text-[var(--site-text-3)]">предварительно</span>
                </div>

                <div className="mt-4 grid gap-3.5 sm:grid-cols-2">
                  <div className="sm:col-span-2">
                    <div className="mb-2 flex items-center justify-between gap-3 text-[12px] text-[var(--site-text-2)]">
                      <label htmlFor={`modal-down-${unit.id}`}>Первоначальный взнос</label>
                      <span className="font-semibold text-[var(--site-text)]">
                        {downPercent}% · {formatPrice(mortgage.down)}
                      </span>
                    </div>
                    <input
                      id={`modal-down-${unit.id}`}
                      type="range"
                      min={10}
                      max={90}
                      step={5}
                      value={downPercent}
                      onChange={(event) => setDownPercent(Number(event.target.value))}
                      className="w-full accent-[var(--site-accent)]"
                    />
                  </div>
                  <div>
                    <label htmlFor={`modal-years-${unit.id}`} className="mb-1.5 block text-[11px] text-[var(--site-text-2)]">
                      Срок, лет
                    </label>
                    <select
                      id={`modal-years-${unit.id}`}
                      value={years}
                      onChange={(event) => setYears(Number(event.target.value))}
                      className="input appearance-none !rounded-xl !py-2 text-[13px]"
                    >
                      {[5, 10, 15, 20, 25, 30].map((value) => (
                        <option key={value} value={value}>
                          {value} лет
                        </option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label htmlFor={`modal-rate-${unit.id}`} className="mb-1.5 block text-[11px] text-[var(--site-text-2)]">
                      Ставка, %
                    </label>
                    <input
                      id={`modal-rate-${unit.id}`}
                      type="number"
                      min={0}
                      max={40}
                      step={0.1}
                      value={rate}
                      onChange={(event) => {
                        const value = Number(event.target.value);
                        setRate(Number.isFinite(value) ? Math.max(0, Math.min(40, value)) : 0);
                      }}
                      className="input !rounded-xl !py-2 text-[13px]"
                    />
                  </div>
                </div>

                <div className="mt-4 border-t border-[var(--site-line)] pt-4">
                  <div className="text-[11px] text-[var(--site-text-2)]">Ежемесячный платёж</div>
                  <div className="font-display mt-1 text-[28px] leading-none tracking-[-0.04em] text-[var(--site-text)]">
                    {formatPrice(mortgage.monthly)}
                  </div>
                  <div className="mt-1.5 text-[10.5px] leading-relaxed text-[var(--site-text-3)]">
                    кредит {formatPrice(mortgage.principal)} · переплата {formatPrice(mortgage.interest)}
                  </div>
                </div>

                <button type="button" className="btn btn-outline btn-sm mt-4 w-full !text-[12px]" onClick={requestMortgage}>
                  Отправить расчёт менеджеру
                </button>
              </div>
            ) : null}

            <div className="mt-6 space-y-2.5">
              {isAvailable ? (
                <>
                  <button
                    type="button"
                    className="btn btn-dark w-full"
                    onClick={() => openLead({ type: 'BOOKING', unit })}
                  >
                    <CalendarCheck size={17} />
                    Забронировать
                  </button>
                  <div className="grid grid-cols-2 gap-2.5">
                    <button
                      type="button"
                      className="btn btn-outline w-full !px-3 text-[13px]"
                      onClick={() => openLead({ type: 'VIEWING', unit })}
                    >
                      На просмотр
                    </button>
                    <button
                      type="button"
                      className="btn btn-outline w-full !px-3 text-[13px]"
                      onClick={() => openLead({ type: 'PLAN', unit })}
                    >
                      <FileDown size={15} />
                      Планировка
                    </button>
                  </div>
                </>
              ) : isReserved ? (
                <>
                  <div className="rounded-[10px] border border-[color-mix(in_srgb,var(--site-warn)_35%,transparent)] bg-[color-mix(in_srgb,var(--site-warn)_9%,transparent)] px-4 py-3 text-[12px] leading-relaxed text-[var(--site-warn)]">
                    Помещение забронировано. Оставьте заявку — сообщим, если бронь снимется, и подберём похожий
                    вариант.
                  </div>
                  <button
                    type="button"
                    className="btn btn-dark w-full"
                    onClick={() => openLead({ type: 'BOOKING', unit })}
                  >
                    <CalendarCheck size={17} />
                    В лист ожидания
                  </button>
                  <div className="grid grid-cols-2 gap-2.5">
                    <button
                      type="button"
                      className="btn btn-outline w-full !px-3 text-[13px]"
                      onClick={() => openLead({ type: 'VIEWING', unit })}
                    >
                      На просмотр
                    </button>
                    <button
                      type="button"
                      className="btn btn-outline w-full !px-3 text-[13px]"
                      onClick={() => openLead({ type: 'PLAN', unit })}
                    >
                      <FileDown size={15} />
                      Планировка
                    </button>
                  </div>
                </>
              ) : (
                <>
                  <div className="rounded-[10px] bg-[var(--site-soft)] px-4 py-3 text-[12px] leading-relaxed text-[var(--site-text-2)]">
                    Этот лот продан. Если вам нужен похожий вариант, оставьте заявку — подберём помещение с близким метражом
                    или планировкой.
                  </div>
                  <button
                    type="button"
                    className="btn btn-dark w-full"
                    onClick={() =>
                      openLead({
                        type: 'PLAN',
                        title: 'Подобрать похожую квартиру',
                        message: `Интересует вариант, похожий на ${title} (${formatArea(unit.area)}). Подскажите, пожалуйста, есть ли похожие предложения.`,
                      })
                    }
                  >
                    <Building2 size={17} />
                    Подобрать похожую
                  </button>
                </>
              )}
            </div>

            <div className="mt-3 grid grid-cols-2 gap-2.5">
              <button
                type="button"
                onClick={onToggleFavorite}
                aria-pressed={isFavorite}
                className={`btn btn-outline w-full !px-3 text-[12px] ${isFavorite ? '!border-[var(--site-accent)] !text-[var(--site-accent)]' : ''}`}
              >
                <Heart size={14} fill={isFavorite ? 'currentColor' : 'none'} />
                {isFavorite ? 'В избранном' : 'В избранное'}
              </button>
              <button type="button" onClick={shareUnit} className="btn btn-outline w-full !px-3 text-[12px]">
                <Share2 size={14} />
                {shareState === 'copied' ? 'Ссылка скопирована' : shareState === 'error' ? 'Не удалось' : 'Поделиться'}
              </button>
            </div>

            <div className="mt-5 flex items-center justify-between gap-2 border-t border-[var(--site-line)] pt-4 text-[12px] text-[var(--site-text-2)]">
              <span>Поможем с выбором и ипотекой</span>
              <a
                href={`tel:${(project.phoneSales || project.phone).replace(/[^\d+]/g, '')}`}
                className="inline-flex items-center gap-1 font-semibold text-[var(--site-text)] hover:text-[var(--site-accent)]"
              >
                {project.phoneSales || project.phone}
                <ChevronRight size={14} />
              </a>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
