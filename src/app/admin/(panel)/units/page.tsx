'use client';

import { useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import { Check, DoorOpen, Pencil, Plus, Search, Trash2 } from 'lucide-react';
import { ErrorBanner, PageHeader, Spinner, adminFetch } from '@/components/admin/ui';
import {
  UNIT_STATUS_LABELS,
  UNIT_TYPE_LABELS,
  UNIT_TYPE_PLURALS,
} from '@/lib/constants';
import { floorLabel, formatArea, formatPrice } from '@/lib/format';
import type { UnitStatus, UnitType } from '@/lib/types';

interface AdminUnit {
  id: string;
  buildingId: string;
  number: string;
  type: UnitType;
  rooms: number | null;
  floor: number;
  area: number;
  price: number;
  status: UnitStatus;
  layoutImage: string | null;
  buildingName: string;
  projectName: string;
  projectId: string;
}

const STATUS_BUTTONS: Array<{ value: UnitStatus; active: string; idle: string }> = [
  {
    value: 'AVAILABLE',
    active: 'bg-[#2f6b4f] text-white border-[#2f6b4f]',
    idle: 'border-[#2f6b4f]/30 text-[#2f6b4f] hover:bg-[#2f6b4f]/10',
  },
  {
    value: 'RESERVED',
    active: 'bg-[#c98a2e] text-white border-[#c98a2e]',
    idle: 'border-[#c98a2e]/35 text-[#8a5a12] hover:bg-[#c98a2e]/10',
  },
  {
    value: 'SOLD',
    active: 'bg-[#5f5c56] text-white border-[#5f5c56]',
    idle: 'border-ink/20 text-ink/60 hover:bg-ink/5',
  },
];

export default function AdminUnitsPage() {
  const [units, setUnits] = useState<AdminUnit[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [savingId, setSavingId] = useState<string | null>(null);
  const [flash, setFlash] = useState<string | null>(null);

  const [projectFilter, setProjectFilter] = useState('all');
  const [buildingFilter, setBuildingFilter] = useState('all');
  const [typeFilter, setTypeFilter] = useState<'all' | UnitType>('all');
  const [statusFilter, setStatusFilter] = useState<'all' | UnitStatus>('all');
  const [query, setQuery] = useState('');

  useEffect(() => {
    adminFetch<{ units: AdminUnit[] }>('/api/admin/units')
      .then((data) => setUnits(data.units))
      .catch((err) => setError(err instanceof Error ? err.message : 'Ошибка загрузки'))
      .finally(() => setLoading(false));
  }, []);

  const projects = useMemo(() => {
    const map = new Map<string, string>();
    for (const unit of units) map.set(unit.projectId, unit.projectName);
    return Array.from(map.entries()).map(([id, name]) => ({ id, name }));
  }, [units]);

  const buildings = useMemo(() => {
    const map = new Map<string, { id: string; name: string; projectId: string }>();
    for (const unit of units) {
      if (projectFilter !== 'all' && unit.projectId !== projectFilter) continue;
      map.set(unit.buildingId, { id: unit.buildingId, name: unit.buildingName, projectId: unit.projectId });
    }
    return Array.from(map.values());
  }, [units, projectFilter]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return units.filter((unit) => {
      if (projectFilter !== 'all' && unit.projectId !== projectFilter) return false;
      if (buildingFilter !== 'all' && unit.buildingId !== buildingFilter) return false;
      if (typeFilter !== 'all' && unit.type !== typeFilter) return false;
      if (statusFilter !== 'all' && unit.status !== statusFilter) return false;
      if (q && !unit.number.toLowerCase().includes(q)) return false;
      return true;
    });
  }, [units, projectFilter, buildingFilter, typeFilter, statusFilter, query]);

  const counts = useMemo(
    () => ({
      AVAILABLE: units.filter((u) => u.status === 'AVAILABLE').length,
      RESERVED: units.filter((u) => u.status === 'RESERVED').length,
      SOLD: units.filter((u) => u.status === 'SOLD').length,
    }),
    [units],
  );

  async function updateStatus(unit: AdminUnit, status: UnitStatus) {
    if (unit.status === status) return;
    const previous = unit.status;
    setSavingId(unit.id);
    setError(null);
    setUnits((list) => list.map((u) => (u.id === unit.id ? { ...u, status } : u)));
    try {
      await adminFetch(`/api/admin/units/${unit.id}`, {
        method: 'PATCH',
        body: JSON.stringify({ status }),
      });
      const label = `${unit.type === 'APARTMENT' ? `№ ${unit.number}` : unit.number} — ${UNIT_STATUS_LABELS[status]}`;
      setFlash(`Статус обновлён: ${label}. На сайте уже актуально.`);
      window.setTimeout(() => setFlash(null), 3200);
    } catch (err) {
      setUnits((list) => list.map((u) => (u.id === unit.id ? { ...u, status: previous } : u)));
      setError(err instanceof Error ? err.message : 'Не удалось изменить статус');
    } finally {
      setSavingId(null);
    }
  }

  async function removeUnit(unit: AdminUnit) {
    const label = unit.type === 'APARTMENT' ? `№ ${unit.number}` : unit.number;
    if (!window.confirm(`Удалить помещение ${label}? Это действие нельзя отменить.`)) return;
    try {
      await adminFetch(`/api/admin/units/${unit.id}`, { method: 'DELETE' });
      setUnits((list) => list.filter((u) => u.id !== unit.id));
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Не удалось удалить помещение');
    }
  }

  if (loading) return <Spinner />;

  return (
    <div>
      <PageHeader
        title="Помещения"
        subtitle="Меняйте статус в один клик — «В продаже», «Забронировано» или «Продано». Изменения сразу отображаются на шахматке сайта."
        actions={
          <Link href="/admin/units/new" className="btn btn-dark btn-sm">
            <Plus size={16} />
            Добавить помещение
          </Link>
        }
      />

      <ErrorBanner message={error} />
      {flash ? (
        <div className="mb-4 flex items-center gap-2 rounded-2xl border border-[#2f6b4f]/25 bg-[#eef6f1] px-4 py-3 text-sm text-[#24553e]">
          <Check size={16} />
          {flash}
        </div>
      ) : null}

      <div className="mb-5 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        {(['AVAILABLE', 'RESERVED', 'SOLD'] as UnitStatus[]).map((status) => (
          <button
            key={status}
            type="button"
            onClick={() => setStatusFilter(statusFilter === status ? 'all' : status)}
            className={`rounded-2xl border px-4 py-3 text-left transition ${
              statusFilter === status ? 'border-ink bg-ink text-white' : 'border-line bg-white hover:border-ink/25'
            }`}
          >
            <div className={`text-[11px] font-semibold uppercase tracking-[0.12em] ${statusFilter === status ? 'text-sand' : 'text-muted'}`}>
              {UNIT_STATUS_LABELS[status]}
            </div>
            <div className="font-display mt-1 text-3xl">{counts[status]}</div>
          </button>
        ))}
        <div className="rounded-2xl border border-line bg-white px-4 py-3">
          <div className="text-[11px] font-semibold uppercase tracking-[0.12em] text-muted">Всего помещений</div>
          <div className="font-display mt-1 text-3xl text-ink">{units.length}</div>
        </div>
      </div>

      <div className="rounded-3xl border border-line bg-white">
        <div className="flex flex-col gap-3 border-b border-line p-4 lg:flex-row lg:items-center">
          <div className="relative flex-1">
            <Search size={16} className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-muted" />
            <input
              className="input !py-2.5 !pl-10 text-sm"
              placeholder="Поиск по номеру…"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
            />
          </div>
          <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
            <select
              className="input !py-2.5 text-sm"
              value={projectFilter}
              onChange={(e) => {
                setProjectFilter(e.target.value);
                setBuildingFilter('all');
              }}
              aria-label="Объект"
            >
              <option value="all">Все объекты</option>
              {projects.map((p) => (
                <option key={p.id} value={p.id}>
                  {p.name}
                </option>
              ))}
            </select>
            <select
              className="input !py-2.5 text-sm"
              value={buildingFilter}
              onChange={(e) => setBuildingFilter(e.target.value)}
              aria-label="Корпус"
            >
              <option value="all">Все корпуса</option>
              {buildings.map((b) => (
                <option key={b.id} value={b.id}>
                  {b.name}
                </option>
              ))}
            </select>
            <select
              className="input !py-2.5 text-sm"
              value={typeFilter}
              onChange={(e) => setTypeFilter(e.target.value as 'all' | UnitType)}
              aria-label="Тип помещения"
            >
              <option value="all">Все типы</option>
              <option value="APARTMENT">{UNIT_TYPE_PLURALS.APARTMENT}</option>
              <option value="OFFICE">Офис</option>
              <option value="STORAGE">Кладовые</option>
            </select>
            <select
              className="input !py-2.5 text-sm"
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value as 'all' | UnitStatus)}
              aria-label="Статус"
            >
              <option value="all">Все статусы</option>
              <option value="AVAILABLE">В продаже</option>
              <option value="RESERVED">Забронировано</option>
              <option value="SOLD">Продано</option>
            </select>
          </div>
        </div>

        {filtered.length === 0 ? (
          <div className="flex flex-col items-center px-6 py-16 text-center">
            <DoorOpen size={28} className="text-sand-dark" />
            <div className="font-display mt-3 text-xl text-ink">Помещения не найдены</div>
            <p className="mt-1 text-sm text-muted">Измените фильтры или добавьте первое помещение.</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[900px] text-left text-sm">
              <thead>
                <tr className="border-b border-line text-[11px] font-semibold uppercase tracking-[0.1em] text-muted">
                  <th className="px-4 py-3">Помещение</th>
                  <th className="px-4 py-3">Корпус</th>
                  <th className="px-4 py-3">Этаж</th>
                  <th className="px-4 py-3">Площадь</th>
                  <th className="px-4 py-3">Цена</th>
                  <th className="px-4 py-3">Статус (нажмите, чтобы сменить)</th>
                  <th className="px-4 py-3" />
                </tr>
              </thead>
              <tbody className="divide-y divide-line">
                {filtered.map((unit) => {
                  const busy = savingId === unit.id;
                  return (
                    <tr key={unit.id} className={busy ? 'opacity-60' : ''}>
                      <td className="px-4 py-3">
                        <div className="flex items-center gap-3">
                          {unit.layoutImage ? (
                            <img
                              src={unit.layoutImage}
                              alt=""
                              className="h-11 w-14 flex-none rounded-xl border border-line bg-paper object-contain"
                            />
                          ) : null}
                          <div>
                            <div className="font-semibold text-ink">
                              {unit.type === 'APARTMENT' ? `№ ${unit.number}` : unit.number}
                            </div>
                            <div className="text-xs text-muted">
                              {UNIT_TYPE_LABELS[unit.type]}
                              {unit.type === 'APARTMENT'
                                ? ` · ${unit.rooms === 0 ? 'студия' : `${unit.rooms} комн.`}`
                                : ''}
                            </div>
                          </div>
                        </div>
                      </td>
                      <td className="px-4 py-3 text-xs text-muted">
                        {unit.projectName}
                        <br />
                        <span className="text-ink/70">{unit.buildingName}</span>
                      </td>
                      <td className="px-4 py-3 text-xs text-ink/75">{floorLabel(unit.floor)}</td>
                      <td className="px-4 py-3 text-xs text-ink/75">{formatArea(unit.area)}</td>
                      <td className="px-4 py-3 font-semibold text-ink">{formatPrice(unit.price)}</td>
                      <td className="px-4 py-3">
                        <div className="flex flex-wrap gap-1.5">
                          {STATUS_BUTTONS.map((btn) => {
                            const active = unit.status === btn.value;
                            return (
                              <button
                                key={btn.value}
                                type="button"
                                disabled={busy}
                                onClick={() => updateStatus(unit, btn.value)}
                                className={`rounded-full border px-2.5 py-1.5 text-[11px] font-semibold transition disabled:cursor-wait ${
                                  active ? btn.active : `bg-white ${btn.idle}`
                                }`}
                                aria-pressed={active}
                                title={active ? 'Текущий статус' : `Перевести в «${UNIT_STATUS_LABELS[btn.value]}»`}
                              >
                                {UNIT_STATUS_LABELS[btn.value]}
                              </button>
                            );
                          })}
                        </div>
                      </td>
                      <td className="px-4 py-3">
                        <div className="flex items-center justify-end gap-1">
                          <Link
                            href={`/admin/units/${unit.id}`}
                            className="flex h-8 w-8 items-center justify-center rounded-full text-muted transition hover:bg-paper hover:text-ink"
                            title="Редактировать"
                          >
                            <Pencil size={15} />
                          </Link>
                          <button
                            type="button"
                            onClick={() => removeUnit(unit)}
                            className="flex h-8 w-8 items-center justify-center rounded-full text-muted transition hover:bg-red-50 hover:text-red-600"
                            title="Удалить"
                          >
                            <Trash2 size={15} />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
        <div className="border-t border-line px-4 py-3 text-xs text-muted">
          Показано {filtered.length} из {units.length} помещений
        </div>
      </div>
    </div>
  );
}
