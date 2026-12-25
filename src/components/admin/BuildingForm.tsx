'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { ArrowLeft, Save, Trash2 } from 'lucide-react';
import { ErrorBanner, FormField, PageHeader, SectionCard, SuccessBanner, adminFetch } from './ui';

interface ProjectOption {
  id: string;
  name: string;
}

interface BuildingFormState {
  projectId: string;
  name: string;
  slug: string;
  floors: string;
  completionDate: string;
  description: string;
  progress: string;
  sortOrder: string;
}

const EMPTY: BuildingFormState = {
  projectId: '',
  name: 'Корпус 1',
  slug: '',
  floors: '5',
  completionDate: '6 декабря 2021',
  description: '',
  progress: '0',
  sortOrder: '0',
};

function toForm(b: Record<string, unknown>): BuildingFormState {
  const str = (v: unknown) => (v === null || v === undefined ? '' : String(v));
  return {
    projectId: str(b.projectId),
    name: str(b.name),
    slug: str(b.slug),
    floors: str(b.floors ?? 5),
    completionDate: str(b.completionDate),
    description: str(b.description),
    progress: str(b.progress ?? 0),
    sortOrder: str(b.sortOrder ?? 0),
  };
}

export default function BuildingForm({ buildingId }: { buildingId?: string }) {
  const router = useRouter();
  const isEdit = Boolean(buildingId);
  const [form, setForm] = useState<BuildingFormState>(EMPTY);
  const [projects, setProjects] = useState<ProjectOption[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;
    async function load() {
      try {
        const projectsData = await adminFetch<{ projects: ProjectOption[] }>('/api/admin/projects');
        if (cancelled) return;
        setProjects(projectsData.projects.map((p) => ({ id: p.id, name: p.name })));
        if (buildingId) {
          const data = await adminFetch<{ building: Record<string, unknown> }>(`/api/admin/buildings/${buildingId}`);
          if (!cancelled) setForm(toForm(data.building));
        } else {
          setForm((prev) => ({ ...prev, projectId: projectsData.projects[0]?.id || '' }));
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
  }, [buildingId]);

  function set<K extends keyof BuildingFormState>(key: K, value: BuildingFormState[K]) {
    setForm((prev) => ({ ...prev, [key]: value }));
  }

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError(null);
    setSuccess(null);
    if (!form.projectId) return setError('Выберите объект');
    if (!form.name.trim()) return setError('Укажите название корпуса');
    const payload = {
      ...form,
      floors: Number(form.floors) || 1,
      progress: Math.max(0, Math.min(100, Number(form.progress) || 0)),
      sortOrder: Number(form.sortOrder) || 0,
    };
    setSaving(true);
    try {
      if (isEdit) {
        await adminFetch(`/api/admin/buildings/${buildingId}`, { method: 'PATCH', body: JSON.stringify(payload) });
        setSuccess('Изменения сохранены. На сайте уже обновлено.');
      } else {
        const data = await adminFetch<{ id: string }>('/api/admin/buildings', { method: 'POST', body: JSON.stringify(payload) });
        router.push(`/admin/buildings/${data.id}`);
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Не удалось сохранить');
    } finally {
      setSaving(false);
    }
  }

  async function handleDelete() {
    if (!buildingId) return;
    if (!window.confirm('Удалить корпус? Возможно только если в нём нет помещений.')) return;
    try {
      await adminFetch(`/api/admin/buildings/${buildingId}`, { method: 'DELETE' });
      router.push('/admin/buildings');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Не удалось удалить');
    }
  }

  if (loading) return <div className="flex items-center justify-center py-20 text-sm text-muted">Загрузка…</div>;

  return (
    <div>
      <Link href="/admin/buildings" className="mb-4 inline-flex items-center gap-1.5 text-sm text-muted transition hover:text-ink">
        <ArrowLeft size={15} />
        К списку корпусов
      </Link>
      <PageHeader
        title={isEdit ? `Корпус: ${form.name}` : 'Новый корпус'}
        subtitle="Корпус — это отдельный дом или этап строительства внутри объекта. У каждого корпуса своя шахматка, фотоотчёты и документы."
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
        <SectionCard title="Параметры корпуса">
          <div className="grid gap-4 sm:grid-cols-2">
            <FormField label="Объект *" className="sm:col-span-2">
              <select className="input" value={form.projectId} onChange={(e) => set('projectId', e.target.value)}>
                <option value="">— выберите объект —</option>
                {projects.map((p) => (
                  <option key={p.id} value={p.id}>
                    {p.name}
                  </option>
                ))}
              </select>
            </FormField>
            <FormField label="Название корпуса *">
              <input className="input" value={form.name} onChange={(e) => set('name', e.target.value)} placeholder="Корпус 1" />
            </FormField>
            <FormField label="Адрес (slug)" hint="Латиницей, необязательно — сгенерируется сам">
              <input className="input" value={form.slug} onChange={(e) => set('slug', e.target.value)} placeholder="korpus-1" />
            </FormField>
            <FormField label="Этажность">
              <input className="input" type="number" value={form.floors} onChange={(e) => set('floors', e.target.value)} />
            </FormField>
            <FormField label="Срок сдачи">
              <input className="input" value={form.completionDate} onChange={(e) => set('completionDate', e.target.value)} placeholder="6 декабря 2021" />
            </FormField>
            <FormField label="Готовность, %">
              <input className="input" type="number" min={0} max={100} value={form.progress} onChange={(e) => set('progress', e.target.value)} />
            </FormField>
            <FormField label="Порядок вывода">
              <input className="input" type="number" value={form.sortOrder} onChange={(e) => set('sortOrder', e.target.value)} />
            </FormField>
            <FormField label="Описание корпуса" className="sm:col-span-2">
              <textarea className="input min-h-[90px] resize-y" value={form.description} onChange={(e) => set('description', e.target.value)} />
            </FormField>
          </div>
        </SectionCard>

        <div className="flex flex-wrap gap-2">
          <button type="submit" className="btn btn-dark" disabled={saving}>
            <Save size={16} />
            {saving ? 'Сохраняем…' : isEdit ? 'Сохранить изменения' : 'Создать корпус'}
          </button>
          <Link href="/admin/buildings" className="btn btn-outline">
            Отмена
          </Link>
        </div>
      </form>
    </div>
  );
}
