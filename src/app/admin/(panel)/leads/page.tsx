'use client';

import { useEffect, useMemo, useState } from 'react';
import {
  Check,
  ChevronDown,
  ChevronUp,
  Inbox,
  Mail,
  MessageCircle,
  Phone,
  Send,
  Trash2,
  Webhook,
} from 'lucide-react';
import { ErrorBanner, PageHeader, Spinner, adminFetch } from '@/components/admin/ui';
import { LEAD_STATUS_LABELS, LEAD_TYPE_LABELS } from '@/lib/constants';
import { formatArea, formatPrice, unitTitle } from '@/lib/format';
import type { LeadDTO, LeadStatus, LeadType, UnitDTO, UnitType } from '@/lib/types';

const STATUS_STYLES: Record<LeadStatus, string> = {
  NEW: 'bg-[#9d7b4f] text-white',
  IN_PROGRESS: 'bg-[#c98a2e] text-white',
  DONE: 'bg-[#2f6b4f] text-white',
};

const STATUS_IDLE: Record<LeadStatus, string> = {
  NEW: 'border-[#9d7b4f]/35 text-[#7a5b34] hover:bg-[#9d7b4f]/10',
  IN_PROGRESS: 'border-[#c98a2e]/35 text-[#8a5a12] hover:bg-[#c98a2e]/10',
  DONE: 'border-[#2f6b4f]/30 text-[#2f6b4f] hover:bg-[#2f6b4f]/10',
};

const LEAD_STATUS_ORDER: LeadStatus[] = ['NEW', 'IN_PROGRESS', 'DONE'];
const LEAD_TYPE_FILTERS: Array<'all' | LeadType> = ['all', 'VIEWING', 'PLAN', 'BOOKING', 'CONTACT', 'MORTGAGE'];

function formatDateTime(value: string) {
  const date = new Date(value);
  return date.toLocaleString('ru-RU', {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
}

function unitDescription(lead: LeadDTO) {
  const unit = lead.unit;
  if (!unit) return null;
  const dto: Pick<UnitDTO, 'type' | 'rooms' | 'number'> = {
    type: unit.type as UnitType,
    rooms: unit.rooms,
    number: unit.number,
  };
  return `${unitTitle(dto)} · ${formatArea(unit.area)} · ${formatPrice(unit.price)}`;
}

export default function AdminLeadsPage() {
  const [leads, setLeads] = useState<LeadDTO[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [flash, setFlash] = useState<string | null>(null);
  const [statusFilter, setStatusFilter] = useState<'all' | LeadStatus>('all');
  const [typeFilter, setTypeFilter] = useState<'all' | LeadType>('all');
  const [expandedId, setExpandedId] = useState<string | null>(null);
  const [savingId, setSavingId] = useState<string | null>(null);

  useEffect(() => {
    adminFetch<{ leads: LeadDTO[] }>('/api/admin/leads')
      .then((data) => setLeads(data.leads))
      .catch((err) => setError(err instanceof Error ? err.message : 'Ошибка загрузки'))
      .finally(() => setLoading(false));
  }, []);

  const counts = useMemo(
    () => ({
      NEW: leads.filter((l) => l.status === 'NEW').length,
      IN_PROGRESS: leads.filter((l) => l.status === 'IN_PROGRESS').length,
      DONE: leads.filter((l) => l.status === 'DONE').length,
    }),
    [leads],
  );

  const filtered = useMemo(
    () =>
      leads.filter((lead) => {
        if (statusFilter !== 'all' && lead.status !== statusFilter) return false;
        if (typeFilter !== 'all' && lead.type !== typeFilter) return false;
        return true;
      }),
    [leads, statusFilter, typeFilter],
  );

  async function updateStatus(lead: LeadDTO, status: LeadStatus) {
    if (lead.status === status) return;
    const previous = lead.status;
    setSavingId(lead.id);
    setLeads((list) => list.map((l) => (l.id === lead.id ? { ...l, status } : l)));
    try {
      await adminFetch(`/api/admin/leads/${lead.id}`, {
        method: 'PATCH',
        body: JSON.stringify({ status }),
      });
      setFlash(`Заявка ${lead.name}: статус «${LEAD_STATUS_LABELS[status]}»`);
      window.setTimeout(() => setFlash(null), 2500);
    } catch (err) {
      setLeads((list) => list.map((l) => (l.id === lead.id ? { ...l, status: previous } : l)));
      setError(err instanceof Error ? err.message : 'Не удалось изменить статус');
    } finally {
      setSavingId(null);
    }
  }

  async function removeLead(lead: LeadDTO) {
    if (!window.confirm(`Удалить заявку от ${lead.name} (${lead.phone})?`)) return;
    try {
      await adminFetch(`/api/admin/leads/${lead.id}`, { method: 'DELETE' });
      setLeads((list) => list.filter((l) => l.id !== lead.id));
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Не удалось удалить заявку');
    }
  }

  if (loading) return <Spinner />;

  return (
    <div>
      <PageHeader
        title="Заявки"
        subtitle="Все заявки с сайта: с форм просмотра, планировок, брони, ипотеки и обратной связи. Отмечайте статус, чтобы не потерять клиента."
      />
      <ErrorBanner message={error} />
      {flash ? (
        <div className="mb-4 flex items-center gap-2 rounded-2xl border border-[#2f6b4f]/25 bg-[#eef6f1] px-4 py-3 text-sm text-[#24553e]">
          <Check size={16} />
          {flash}
        </div>
      ) : null}

      <div className="mb-5 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        {LEAD_STATUS_ORDER.map((status) => (
          <button
            key={status}
            type="button"
            onClick={() => setStatusFilter(statusFilter === status ? 'all' : status)}
            className={`rounded-2xl border px-4 py-3 text-left transition ${
              statusFilter === status ? 'border-ink bg-ink text-white' : 'border-line bg-white hover:border-ink/25'
            }`}
          >
            <div className={`text-[11px] font-semibold uppercase tracking-[0.12em] ${statusFilter === status ? 'text-sand' : 'text-muted'}`}>
              {LEAD_STATUS_LABELS[status]}
            </div>
            <div className="font-display mt-1 text-3xl">{counts[status]}</div>
          </button>
        ))}
        <div className="rounded-2xl border border-line bg-white px-4 py-3">
          <div className="text-[11px] font-semibold uppercase tracking-[0.12em] text-muted">Всего заявок</div>
          <div className="font-display mt-1 text-3xl text-ink">{leads.length}</div>
        </div>
      </div>

      <div className="mb-4 flex flex-wrap items-center gap-1.5">
        {LEAD_TYPE_FILTERS.map((type) => (
          <button
            key={type}
            type="button"
            onClick={() => setTypeFilter(type)}
            className={`rounded-full px-3 py-1.5 text-xs font-medium transition ${
              typeFilter === type ? 'bg-ink text-white' : 'border border-line bg-white text-ink/65 hover:text-ink'
            }`}
          >
            {type === 'all' ? 'Все типы' : LEAD_TYPE_LABELS[type]}
          </button>
        ))}
      </div>

      {filtered.length === 0 ? (
        <div className="rounded-3xl border border-dashed border-line bg-white px-6 py-16 text-center">
          <Inbox size={28} className="mx-auto text-sand-dark" />
          <div className="font-display mt-3 text-xl text-ink">Заявок нет</div>
          <p className="mt-1 text-sm text-muted">
            {leads.length === 0
              ? 'Как только посетитель отправит форму на сайте, заявка появится здесь.'
              : 'По выбранным фильтрам заявок не найдено.'}
          </p>
        </div>
      ) : (
        <div className="space-y-3">
          {filtered.map((lead) => {
            const expanded = expandedId === lead.id;
            const busy = savingId === lead.id;
            const unitText = unitDescription(lead);
            const typeStyle: Record<LeadType, string> = {
              VIEWING: 'bg-[#9d7b4f]/12 text-[#7a5b34]',
              PLAN: 'bg-[#2f6b4f]/12 text-[#24553e]',
              BOOKING: 'bg-[#c98a2e]/15 text-[#8a5a12]',
              CONTACT: 'bg-ink/10 text-ink/70',
              MORTGAGE: 'bg-[#3b5b8a]/12 text-[#2d466b]',
            };
            return (
              <div key={lead.id} className={`rounded-3xl border border-line bg-white transition ${busy ? 'opacity-60' : ''}`}>
                <div className="flex flex-col gap-3 p-4 sm:p-5 lg:flex-row lg:items-center">
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="text-base font-bold text-ink">{lead.name}</span>
                      <span className={`rounded-full px-2.5 py-0.5 text-[10px] font-semibold uppercase tracking-wide ${typeStyle[lead.type]}`}>
                        {LEAD_TYPE_LABELS[lead.type]}
                      </span>
                      <span className={`rounded-full px-2.5 py-0.5 text-[10px] font-semibold uppercase tracking-wide ${STATUS_STYLES[lead.status]}`}>
                        {LEAD_STATUS_LABELS[lead.status]}
                      </span>
                    </div>
                    <div className="mt-2 flex flex-wrap items-center gap-x-4 gap-y-1 text-sm">
                      <a href={`tel:${lead.phone.replace(/[^\d+]/g, '')}`} className="inline-flex items-center gap-1.5 font-semibold text-ink hover:text-sand-dark">
                        <Phone size={14} className="text-sand-dark" />
                        {lead.phone}
                      </a>
                      {lead.email ? (
                        <a href={`mailto:${lead.email}`} className="inline-flex items-center gap-1.5 text-xs text-muted hover:text-ink">
                          <Mail size={13} />
                          {lead.email}
                        </a>
                      ) : null}
                    </div>
                    <div className="mt-1.5 text-xs leading-relaxed text-muted">
                      {unitText ? <span className="font-medium text-ink/75">{unitText}</span> : null}
                      {unitText && (lead.project || lead.building) ? ' · ' : ''}
                      {lead.project ? lead.project.name : ''}
                      {lead.building ? ` · ${lead.building.name}` : ''}
                    </div>
                    <div className="mt-1.5 flex flex-wrap items-center gap-2 text-[11px] text-muted">
                      <span>{formatDateTime(lead.createdAt)}</span>
                      {lead.source ? <span>· источник: {lead.source}</span> : null}
                      <span className="inline-flex items-center gap-1" title={`Email: ${lead.emailSent ? 'отправлено' : 'не отправлено'}`}>
                        <Mail size={12} className={lead.emailSent ? 'text-[#2f6b4f]' : 'text-ink/25'} />
                        {lead.emailSent ? 'отправлено' : 'не отправлено'}
                      </span>
                      <span className="inline-flex items-center gap-1" title={`Telegram: ${lead.telegramSent ? 'отправлено' : 'не отправлено'}`}>
                        <MessageCircle size={12} className={lead.telegramSent ? 'text-[#2f6b4f]' : 'text-ink/25'} />
                        {lead.telegramSent ? 'отправлено' : 'не отправлено'}
                      </span>
                      <span className="inline-flex items-center gap-1" title={`n8n: ${lead.n8nSent ? 'отправлено' : 'не отправлено'}`}>
                        <Webhook size={12} className={lead.n8nSent ? 'text-[#2f6b4f]' : 'text-ink/25'} />
                        n8n: {lead.n8nSent ? 'отправлено' : 'не отправлено'}
                      </span>
                    </div>
                  </div>

                  <div className="flex flex-wrap items-center gap-1.5 lg:flex-col lg:items-end">
                    <div className="flex flex-wrap gap-1.5">
                      {LEAD_STATUS_ORDER.map((status) => {
                        const active = lead.status === status;
                        return (
                          <button
                            key={status}
                            type="button"
                            disabled={busy}
                            onClick={() => updateStatus(lead, status)}
                            className={`rounded-full border px-2.5 py-1.5 text-[11px] font-semibold transition disabled:cursor-wait ${
                              active ? STATUS_STYLES[status] + ' border-transparent' : `bg-white ${STATUS_IDLE[status]}`
                            }`}
                            aria-pressed={active}
                          >
                            {LEAD_STATUS_LABELS[status]}
                          </button>
                        );
                      })}
                    </div>
                    <div className="flex items-center gap-1">
                      <button
                        type="button"
                        onClick={() => setExpandedId(expanded ? null : lead.id)}
                        className="inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-xs font-medium text-muted transition hover:bg-paper hover:text-ink"
                      >
                        {expanded ? <ChevronUp size={14} /> : <ChevronDown size={14} />}
                        {expanded ? 'Свернуть' : 'Подробнее'}
                      </button>
                      <button
                        type="button"
                        onClick={() => removeLead(lead)}
                        className="flex h-8 w-8 items-center justify-center rounded-full text-muted transition hover:bg-red-50 hover:text-red-600"
                        title="Удалить заявку"
                      >
                        <Trash2 size={14} />
                      </button>
                    </div>
                  </div>
                </div>

                {expanded ? (
                  <div className="border-t border-line bg-paper/60 px-4 py-4 text-sm sm:px-5">
                    <div className="grid gap-4 sm:grid-cols-2">
                      <div>
                        <div className="text-[11px] font-semibold uppercase tracking-[0.12em] text-muted">Комментарий клиента</div>
                        <p className="mt-1.5 whitespace-pre-line rounded-2xl border border-line bg-white px-4 py-3 text-[13px] leading-relaxed text-ink/80">
                          {lead.message || 'Комментарий не указан'}
                        </p>
                      </div>
                      <div className="space-y-2 text-xs">
                        {lead.unit ? (
                          <div className="flex justify-between gap-3">
                            <span className="text-muted">Помещение</span>
                            <span className="text-right font-medium text-ink">
                              {lead.unit.type === 'APARTMENT' ? `№ ${lead.unit.number}` : lead.unit.number} · {formatArea(lead.unit.area)} · {formatPrice(lead.unit.price)}
                            </span>
                          </div>
                        ) : null}
                        {lead.pageUrl ? (
                          <div className="flex justify-between gap-3">
                            <span className="text-muted">Страница</span>
                            <a href={lead.pageUrl} target="_blank" rel="noopener noreferrer" className="max-w-[70%] truncate text-right text-sand-dark hover:underline">
                              {lead.pageUrl}
                            </a>
                          </div>
                        ) : null}
                        {lead.notifyError ? (
                          <div className="rounded-2xl border border-[#c98a2e]/25 bg-[#fbf3e5] px-3.5 py-2.5 text-[11px] leading-relaxed text-[#7a5418]">
                            <b>Журнал уведомлений:</b> {lead.notifyError}
                          </div>
                        ) : null}
                        <div className="flex flex-wrap gap-2 pt-1">
                          <a href={`tel:${lead.phone.replace(/[^\d+]/g, '')}`} className="btn btn-outline btn-sm">
                            <Phone size={13} /> Позвонить
                          </a>
                          {lead.email ? (
                            <a href={`mailto:${lead.email}`} className="btn btn-outline btn-sm">
                              <Send size={13} /> Написать
                            </a>
                          ) : null}
                        </div>
                      </div>
                    </div>
                  </div>
                ) : null}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
