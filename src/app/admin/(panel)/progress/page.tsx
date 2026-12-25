'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { Image as ImageIcon, Pencil, Plus, Trash2 } from 'lucide-react';
import { ErrorBanner, PageHeader, Spinner, adminFetch } from '@/components/admin/ui';

interface AdminProgress {
  id: string;
  month: string;
  title: string;
  description: string | null;
  imageUrl: string;
  isPublished: boolean;
  sortOrder: number;
  building: { id: string; name: string; project: { id: string; name: string } };
}

export default function AdminProgressPage() {
  const [updates, setUpdates] = useState<AdminProgress[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    adminFetch<{ updates: AdminProgress[] }>('/api/admin/progress')
      .then((data) => setUpdates(data.updates))
      .catch((err) => setError(err instanceof Error ? err.message : 'Ошибка загрузки'))
      .finally(() => setLoading(false));
  }, []);

  async function remove(item: AdminProgress) {
    if (!window.confirm(`Удалить фотоотчёт «${item.month}: ${item.title}»?`)) return;
    try {
      await adminFetch(`/api/admin/progress/${item.id}`, { method: 'DELETE' });
      setUpdates((list) => list.filter((u) => u.id !== item.id));
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Не удалось удалить');
    }
  }

  if (loading) return <Spinner />;

  return (
    <div>
      <PageHeader
        title="Ход строительства"
        subtitle="Ежемесячные фотоотчёты с площадки. Загружайте фото — они сразу появляются в таймлайне на сайте."
        actions={
          <Link href="/admin/progress/new" className="btn btn-dark btn-sm">
            <Plus size={16} />
            Добавить фотоотчёт
          </Link>
        }
      />
      <ErrorBanner message={error} />

      <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
        {updates.map((item) => (
          <div key={item.id} className="overflow-hidden rounded-3xl border border-line bg-white">
            <div className="relative aspect-[16/10] bg-paper-deep">
              <img src={item.imageUrl} alt={item.title} className="h-full w-full object-cover" />
              <span className="absolute left-3 top-3 rounded-full bg-ink/85 px-2.5 py-1 text-[10px] font-semibold uppercase tracking-wide text-white">
                {item.month}
              </span>
              {!item.isPublished ? (
                <span className="absolute right-3 top-3 rounded-full bg-white/90 px-2.5 py-1 text-[10px] font-semibold uppercase tracking-wide text-muted">
                  Скрыт
                </span>
              ) : null}
            </div>
            <div className="p-4">
              <div className="text-[11px] font-semibold uppercase tracking-[0.12em] text-sand-dark">
                {item.building.project.name} · {item.building.name}
              </div>
              <h3 className="mt-1.5 line-clamp-2 text-sm font-bold text-ink">{item.title}</h3>
              {item.description ? <p className="mt-1 line-clamp-2 text-xs leading-relaxed text-muted">{item.description}</p> : null}
              <div className="mt-3 flex items-center gap-2 border-t border-line pt-3">
                <Link href={`/admin/progress/${item.id}`} className="btn btn-outline btn-sm">
                  <Pencil size={13} />
                  Изменить
                </Link>
                <button
                  type="button"
                  onClick={() => remove(item)}
                  className="ml-auto flex h-8 w-8 items-center justify-center rounded-full text-muted transition hover:bg-red-50 hover:text-red-600"
                  title="Удалить"
                >
                  <Trash2 size={15} />
                </button>
              </div>
            </div>
          </div>
        ))}
      </div>

      {updates.length === 0 ? (
        <div className="rounded-3xl border border-dashed border-line bg-white px-6 py-16 text-center">
          <ImageIcon size={28} className="mx-auto text-sand-dark" />
          <div className="font-display mt-3 text-xl text-ink">Фотоотчётов пока нет</div>
          <Link href="/admin/progress/new" className="btn btn-dark btn-sm mt-4">
            <Plus size={15} /> Загрузить первый фотоотчёт
          </Link>
        </div>
      ) : null}
    </div>
  );
}
