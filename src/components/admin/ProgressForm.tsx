'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { ArrowLeft, Save, Trash2 } from 'lucide-react';
import UploadField from './UploadField';
import { ErrorBanner, FormField, PageHeader, SectionCard, SuccessBanner, adminFetch } from './ui';

interface BuildingOption {
  id: string;
  name: string;
  project: { name: string };
}

interface ProgressFormState {
  buildingId: string;
  month: string;
  title: string;
  description: string;
  imageUrl: string;
  isPublished: boolean;
  sortOrder: string;
}

const MONTHS = [
  'Январь', 'Февраль', 'Март', 'Апрель', 'Май', 'Июнь',
  'Июль', 'Август', 'Сентябрь', 'Октябрь', 'Ноябрь', 'Декабрь',
];

function currentMonthLabel() {
  const now = new Date();
  return `${MONTHS[now.getMonth()]} ${now.getFullYear()}`;
}

const EMPTY: ProgressFormState = {
  buildingId: '',
  month: currentMonthLabel(),
  title: '',
  description: '',
  imageUrl: '',
  isPublished: true,
  sortOrder: '0',
};

function toForm(u: Record<string, unknown>): ProgressFormState {
  const str = (v: unknown) => (v === null || v === undefined ? '' : String(v));
  return {
    buildingId: str(u.buildingId),
    month: str(u.month),
    title: str(u.title),
    description: str(u.description),
    imageUrl: str(u.imageUrl),
    isPublished: Boolean(u.isPublished),
    sortOrder: str(u.sortOrder ?? 0),
  };
}

export default function ProgressForm({ updateId }: { updateId?: string }) {
  const router = useRouter();
  const isEdit = Boolean(updateId);
  const [form, setForm] = useState<ProgressFormState>(EMPTY);
  const [buildings, setBuildings] = useState<BuildingOption[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;
    async function load() {
      try {
        const buildingsData = await adminFetch<{ buildings: BuildingOption[] }>('/api/admin/buildings');
        if (cancelled) return;
        setBuildings(buildingsData.buildings);
        if (updateId) {
          const data = await adminFetch<{ update: Record<string, unknown> }>(`/api/admin/progress/${updateId}`);
          if (!cancelled) setForm(toForm(data.update));
        } else {
          setForm((prev) => ({ ...prev, buildingId: buildingsData.buildings[0]?.id || '', sortOrder: '-1' }));
        }
      } catch (err) {
        if (!cancelled) setError(err instanceof Error ? err.message : 'Ошибка загрузки');
      } finally {
        if (!cancelled) setLoading(false);
      }
    }
    load();
    return () => {
      cancelled = true;
    };
  }, [updateId]);

  function set<K extends keyof ProgressFormState>(key: K, value: ProgressFormState[K]) {
    setForm((prev) => ({ ...prev, [key]: value }));
  }

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError(null);
    setSuccess(null);
    if (!form.buildingId) return setError('Выберите корпус');
    if (!form.month.trim()) return setError('Укажите месяц');
    if (!form.title.trim()) return setError('Укажите заголовок');
    if (!form.imageUrl.trim()) return setError('Загрузите фотографию или вставьте ссылку');

    const payload = { ...form, sortOrder: Number(form.sortOrder) || 0 };
    setSaving(true);
    try {
      if (isEdit) {
        await adminFetch(`/api/admin/progress/${updateId}`, { method: 'PATCH', body: JSON.stringify(payload) });
        setSuccess('Фотоотчёт обновлён. На сайте уже видно.');
      } else {
        await adminFetch('/api/admin/progress', { method: 'POST', body: JSON.stringify(payload) });
        router.push('/admin/progress');
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Не удалось сохранить');
    } finally {
      setSaving(false);
    }
  }

  async function handleDelete() {
    if (!updateId) return;
    if (!window.confirm('Удалить фотоотчёт?')) return;
    try {
      await adminFetch(`/api/admin/progress/${updateId}`, { method: 'DELETE' });
      router.push('/admin/progress');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Не удалось удалить');
    }
  }

  if (loading) return <div className="flex items-center justify-center py-20 text-sm text-muted">Загрузка…</div>;

  return (
    <div>
      <Link href="/admin/progress" className="mb-4 inline-flex items-center gap-1.5 text-sm text-muted transition hover:text-ink">
        <ArrowLeft size={15} />
        К списку фотоотчётов
      </Link>
      <PageHeader
        title={isEdit ? 'Редактирование фотоотчёта' : 'Новый фотоотчёт'}
        subtitle="Загружайте свежие фото строительства раз в месяц. Первый в списке отчёт показывается на сайте первым."
        actions={
          isEdit ? (
            <button type="button" onClick={handleDelete} className="btn btn-outline btn-sm !text-red-600">
              <Trash2 size={15} />
              Удалить
            </button>
          ) : null
        }
      />
      <ErrorBanner message={error} />
      <SuccessBanner message={success} />

      <form onSubmit={handleSubmit} className="max-w-3xl space-y-5">
        <SectionCard title="Фотоотчёт">
          <div className="grid gap-4 sm:grid-cols-2">
            <FormField label="Корпус *">
              <select className="input" value={form.buildingId} onChange={(e) => set('buildingId', e.target.value)}>
                <option value="">— выберите корпус —</option>
                {buildings.map((b) => (
                  <option key={b.id} value={b.id}>
                    {b.project.name} · {b.name}
                  </option>
                ))}
              </select>
            </FormField>
            <FormField label="Месяц *" hint="Например: Декабрь 2026">
              <input className="input" value={form.month} onChange={(e) => set('month', e.target.value)} list="progress-months" />
              <datalist id="progress-months">
                {MONTHS.map((m) => (
                  <option key={m} value={`${m} ${new Date().getFullYear()}`} />
                ))}
              </datalist>
            </FormField>
            <FormField label="Заголовок *" className="sm:col-span-2">
              <input className="input" value={form.title} onChange={(e) => set('title', e.target.value)} placeholder="Возведены 4 этажа, начата кладка пятого" />
            </FormField>
            <FormField label="Что сделано за месяц" className="sm:col-span-2">
              <textarea className="input min-h-[110px] resize-y" value={form.description} onChange={(e) => set('description', e.target.value)} />
            </FormField>
            <div className="sm:col-span-2">
              <UploadField
                label="Фотография *"
                value={form.imageUrl}
                onChange={(url) => set('imageUrl', url)}
                hint="Горизонтальное фото или рендер. Допустимы JPG, PNG, WebP, SVG до 20 МБ."
              />
            </div>
            <FormField label="Порядок вывода" hint="Меньшее число — выше в списке">
              <input className="input" type="number" value={form.sortOrder} onChange={(e) => set('sortOrder', e.target.value)} />
            </FormField>
            <div className="flex items-end pb-2">
              <label className="flex items-center gap-2.5 text-sm text-ink">
                <input type="checkbox" className="h-4 w-4 accent-[#9d7b4f]" checked={form.isPublished} onChange={(e) => set('isPublished', e.target.checked)} />
                Показывать на сайте
              </label>
            </div>
          </div>
        </SectionCard>

        <div className="flex flex-wrap gap-2">
          <button type="submit" className="btn btn-dark" disabled={saving}>
            <Save size={16} />
            {saving ? 'Сохраняем…' : isEdit ? 'Сохранить изменения' : 'Опубликовать фотоотчёт'}
          </button>
          <Link href="/admin/progress" className="btn btn-outline">
            Отмена
          </Link>
        </div>
      </form>
    </div>
  );
}
