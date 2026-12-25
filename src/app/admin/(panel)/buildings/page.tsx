'use client';

import { useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import { Building2, Pencil, Plus } from 'lucide-react';
import { ErrorBanner, PageHeader, Spinner, adminFetch } from '@/components/admin/ui';

interface AdminBuilding {
  id: string;
  name: string;
  slug: string;
  floors: number;
  completionDate: string;
  progress: number;
  project: { id: string; name: string; slug: string };
  _count: { units: number; progressUpdates: number; documents: number };
}

export default function AdminBuildingsPage() {
  const [buildings, setBuildings] = useState<AdminBuilding[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    adminFetch<{ buildings: AdminBuilding[] }>('/api/admin/buildings')
      .then((data) => setBuildings(data.buildings))
      .catch((err) => setError(err instanceof Error ? err.message : 'Ошибка загрузки'))
      .finally(() => setLoading(false));
  }, []);

  const grouped = useMemo(() => {
    const map = new Map<string, { name: string; items: AdminBuilding[] }>();
    for (const b of buildings) {
      const entry = map.get(b.project.id) || { name: b.project.name, items: [] };
      entry.items.push(b);
      map.set(b.project.id, entry);
    }
    return Array.from(map.values());
  }, [buildings]);

  if (loading) return <Spinner />;

  return (
    <div>
      <PageHeader
        title="Корпуса"
        subtitle="Отдельные дома и этапы внутри объектов. В корпусе настраиваются этажность, готовность и срок сдачи."
        actions={
          <Link href="/admin/buildings/new" className="btn btn-dark btn-sm">
            <Plus size={16} />
            Новый корпус
          </Link>
        }
      />
      <ErrorBanner message={error} />

      {grouped.map((group) => (
        <div key={group.name} className="mb-8">
          <h2 className="mb-3 text-xs font-semibold uppercase tracking-[0.14em] text-muted">{group.name}</h2>
          <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
            {group.items.map((b) => (
              <div key={b.id} className="rounded-3xl border border-line bg-white p-5">
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <div className="font-display text-2xl text-ink">{b.name}</div>
                    <div className="mt-0.5 text-xs text-muted">
                      {b.floors} этажей · сдача {b.completionDate}
                    </div>
                  </div>
                  <span className="flex h-10 w-10 items-center justify-center rounded-2xl bg-paper text-sand-dark">
                    <Building2 size={18} />
                  </span>
                </div>
                <div className="mt-4">
                  <div className="flex justify-between text-xs text-muted">
                    <span>Готовность</span>
                    <span className="font-semibold text-ink">{b.progress}%</span>
                  </div>
                  <div className="mt-1.5 h-2 overflow-hidden rounded-full bg-paper-deep">
                    <div className="h-full rounded-full bg-gradient-to-r from-[#9d7b4f] to-[#c8a97e]" style={{ width: `${b.progress}%` }} />
                  </div>
                </div>
                <div className="mt-4 flex gap-4 border-t border-line pt-4 text-xs text-muted">
                  <span>Помещений: <b className="text-ink">{b._count.units}</b></span>
                  <span>Фото: <b className="text-ink">{b._count.progressUpdates}</b></span>
                  <span>Документов: <b className="text-ink">{b._count.documents}</b></span>
                </div>
                <div className="mt-4 flex gap-2">
                  <Link href={`/admin/buildings/${b.id}`} className="btn btn-outline btn-sm">
                    <Pencil size={13} />
                    Настроить
                  </Link>
                  <Link href="/admin/units" className="btn btn-outline btn-sm">
                    Помещения
                  </Link>
                </div>
              </div>
            ))}
          </div>
        </div>
      ))}

      {buildings.length === 0 ? (
        <div className="rounded-3xl border border-dashed border-line bg-white px-6 py-16 text-center">
          <Building2 size={28} className="mx-auto text-sand-dark" />
          <div className="font-display mt-3 text-xl text-ink">Корпусов пока нет</div>
          <Link href="/admin/buildings/new" className="btn btn-dark btn-sm mt-4">
            <Plus size={15} /> Добавить корпус
          </Link>
        </div>
      ) : null}
    </div>
  );
}
