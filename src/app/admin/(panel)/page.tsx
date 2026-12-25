'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import {
  ArrowRight,
  BellRing,
  CheckCircle2,
  DoorOpen,
  Inbox,
  Mail,
  MessageCircle,
  TrendingUp,
} from 'lucide-react';
import { ErrorBanner, PageHeader, SectionCard, Spinner, adminFetch } from '@/components/admin/ui';
import { LEAD_STATUS_LABELS, LEAD_TYPE_LABELS } from '@/lib/constants';
import { formatArea, formatPrice } from '@/lib/format';
import type { LeadDTO, LeadStatus, LeadType } from '@/lib/types';

interface StatsResponse {
  counts: {
    projects: number;
    buildings: number;
    units: number;
    available: number;
    reserved: number;
    sold: number;
    apartments: number;
    office: number;
    storage: number;
    leadsNew: number;
    leadsTotal: number;
    availableValue: number;
  };
  channels: { email: boolean; telegram: boolean; emailProvider: string | null };
  recentLeads: LeadDTO[];
}

function leadTypeShort(type: LeadType) {
  switch (type) {
    case 'VIEWING':
      return 'Просмотр';
    case 'PLAN':
      return 'Планировка';
    case 'BOOKING':
      return 'Бронь';
    case 'MORTGAGE':
      return 'Ипотека';
    default:
      return 'Вопрос';
  }
}

function unitLabel(lead: LeadDTO) {
  const unit = lead.unit;
  if (!unit) return null;
  const number = unit.type === 'APARTMENT' ? `№ ${unit.number}` : unit.number;
  return `${number} · ${formatArea(unit.area)}`;
}

const LEAD_STATUS_STYLES: Record<LeadStatus, string> = {
  NEW: 'bg-[#9d7b4f]/12 text-[#7a5b34]',
  IN_PROGRESS: 'bg-[#c98a2e]/15 text-[#8a5a12]',
  DONE: 'bg-[#2f6b4f]/12 text-[#24553e]',
};

export default function AdminDashboardPage() {
  const [data, setData] = useState<StatsResponse | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    adminFetch<StatsResponse>('/api/admin/stats')
      .then(setData)
      .catch((err) => setError(err instanceof Error ? err.message : 'Ошибка загрузки'));
  }, []);

  if (error) return <ErrorBanner message={error} />;
  if (!data) return <Spinner />;

  const { counts, channels, recentLeads } = data;

  const cards = [
    { label: 'В продаже', value: counts.available, hint: `на ${formatPrice(counts.availableValue)}`, icon: DoorOpen, accent: true },
    { label: 'Забронировано', value: counts.reserved, hint: 'ожидают сделку', icon: TrendingUp },
    { label: 'Продано', value: counts.sold, hint: `всего ${counts.units} помещений`, icon: CheckCircle2 },
    { label: 'Новые заявки', value: counts.leadsNew, hint: `всего ${counts.leadsTotal}`, icon: Inbox },
  ];

  return (
    <div>
      <PageHeader
        title="Обзор"
        subtitle="Коротко о том, что происходит на объекте: наличие помещений, новые заявки и каналы уведомлений."
        actions={
          <>
            <Link href="/admin/units" className="btn btn-outline btn-sm">
              <DoorOpen size={15} />
              К шахматке
            </Link>
            <Link href="/admin/leads" className="btn btn-dark btn-sm">
              <Inbox size={15} />
              Все заявки
            </Link>
          </>
        }
      />

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {cards.map((card) => {
          const Icon = card.icon;
          return (
            <div
              key={card.label}
              className={`rounded-3xl border p-5 ${
                card.accent ? 'border-ink bg-ink text-white' : 'border-line bg-white'
              }`}
            >
              <div className="flex items-center justify-between">
                <span className={`text-xs font-semibold uppercase tracking-[0.12em] ${card.accent ? 'text-sand' : 'text-muted'}`}>
                  {card.label}
                </span>
                <Icon size={18} className={card.accent ? 'text-sand' : 'text-sand-dark'} />
              </div>
              <div className="font-display mt-3 text-4xl leading-none">{card.value}</div>
              <div className={`mt-2 text-xs ${card.accent ? 'text-white/55' : 'text-muted'}`}>{card.hint}</div>
            </div>
          );
        })}
      </div>

      <div className="mt-5 grid gap-5 lg:grid-cols-[1.35fr_0.65fr]">
        <SectionCard
          title="Последние заявки"
          description="Заявки с сайта сохраняются мгновенно и дублируются в выбранные каналы."
        >
          {recentLeads.length === 0 ? (
            <div className="rounded-2xl border border-dashed border-line bg-paper px-5 py-10 text-center text-sm text-muted">
              Заявок пока нет. Как только посетитель отправит форму, она появится здесь.
            </div>
          ) : (
            <div className="divide-y divide-line">
              {recentLeads.map((lead) => (
                <div key={lead.id} className="flex flex-col gap-2 py-3.5 first:pt-0 last:pb-0 sm:flex-row sm:items-center sm:justify-between">
                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="text-sm font-semibold text-ink">{lead.name}</span>
                      <a href={`tel:${lead.phone}`} className="text-sm text-sand-dark hover:underline">
                        {lead.phone}
                      </a>
                      <span className="rounded-full bg-paper px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wide text-muted">
                        {leadTypeShort(lead.type)}
                      </span>
                    </div>
                    <div className="mt-1 text-xs text-muted">
                      {LEAD_TYPE_LABELS[lead.type]}
                      {lead.unit ? ` · ${unitLabel(lead)}` : ''}
                      {lead.project ? ` · ${lead.project.name}` : ''}
                    </div>
                  </div>
                  <div className="flex flex-none items-center gap-2">
                    <span className="text-[11px] text-muted">
                      {new Date(lead.createdAt).toLocaleString('ru-RU', { day: '2-digit', month: '2-digit', hour: '2-digit', minute: '2-digit' })}
                    </span>
                    <span className={`rounded-full px-2.5 py-1 text-[11px] font-semibold ${LEAD_STATUS_STYLES[lead.status]}`}>
                      {LEAD_STATUS_LABELS[lead.status]}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          )}
          <Link href="/admin/leads" className="mt-4 inline-flex items-center gap-1.5 text-xs font-semibold text-sand-dark hover:text-ink">
            Открыть журнал заявок <ArrowRight size={14} />
          </Link>
        </SectionCard>

        <div className="space-y-5">
          <SectionCard title="Структура объекта">
            <div className="grid grid-cols-3 gap-2.5 text-center">
              {[
                { label: 'Квартиры', value: counts.apartments },
                { label: 'Офис', value: counts.office },
                { label: 'Кладовые', value: counts.storage },
              ].map((item) => (
                <div key={item.label} className="rounded-2xl bg-paper px-2 py-3">
                  <div className="font-display text-2xl text-ink">{item.value}</div>
                  <div className="mt-0.5 text-[11px] text-muted">{item.label}</div>
                </div>
              ))}
            </div>
            <div className="mt-4 space-y-2 border-t border-line pt-4 text-sm">
              <div className="flex items-center justify-between">
                <span className="text-muted">Объектов в базе</span>
                <span className="font-semibold text-ink">{counts.projects}</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-muted">Корпусов</span>
                <span className="font-semibold text-ink">{counts.buildings}</span>
              </div>
            </div>
            <Link href="/admin/projects" className="mt-4 inline-flex items-center gap-1.5 text-xs font-semibold text-sand-dark hover:text-ink">
              Управление объектами <ArrowRight size={14} />
            </Link>
          </SectionCard>

          <SectionCard title="Уведомления о заявках">
            <div className="space-y-2.5">
              <div className="flex items-center justify-between rounded-2xl bg-paper px-3.5 py-2.5">
                <span className="flex items-center gap-2 text-sm text-ink">
                  <Mail size={15} className="text-sand-dark" />
                  Email
                </span>
                <span className={`text-xs font-semibold ${channels.email ? 'text-[#2f6b4f]' : 'text-muted'}`}>
                  {channels.email ? 'подключён' : 'не настроен'}
                </span>
              </div>
              <div className="flex items-center justify-between rounded-2xl bg-paper px-3.5 py-2.5">
                <span className="flex items-center gap-2 text-sm text-ink">
                  <MessageCircle size={15} className="text-sand-dark" />
                  Telegram
                </span>
                <span className={`text-xs font-semibold ${channels.telegram ? 'text-[#2f6b4f]' : 'text-muted'}`}>
                  {channels.telegram ? 'подключён' : 'не настроен'}
                </span>
              </div>
            </div>
            {!channels.email || !channels.telegram ? (
              <div className="mt-3 flex items-start gap-2 rounded-2xl border border-[#c98a2e]/25 bg-[#fbf3e5] px-3.5 py-3 text-xs leading-relaxed text-[#7a5418]">
                <BellRing size={15} className="mt-0.5 flex-none" />
                <span>
                  Пока заявки видны только в админке. Настройте каналы в разделе{' '}
                  <Link href="/admin/settings" className="font-semibold underline">
                    Настройки
                  </Link>
                  , чтобы получать уведомления на email и в Telegram.
                </span>
              </div>
            ) : null}
          </SectionCard>
        </div>
      </div>
    </div>
  );
}
