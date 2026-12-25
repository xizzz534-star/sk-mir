'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { ArrowLeft, Save, Trash2 } from 'lucide-react';
import UploadField from './UploadField';
import { ErrorBanner, FormField, PageHeader, SectionCard, SuccessBanner, adminFetch } from './ui';
import { DOCUMENT_CATEGORY_LABELS } from '@/lib/constants';
import type { DocumentCategory } from '@/lib/types';

interface BuildingOption {
  id: string;
  name: string;
  project: { name: string };
}

interface DocFormState {
  buildingId: string;
  title: string;
  category: DocumentCategory;
  fileUrl: string;
  fileName: string;
  fileSize: string;
  sortOrder: string;
}

const EMPTY: DocFormState = {
  buildingId: '',
  title: '',
  category: 'OTHER',
  fileUrl: '',
  fileName: '',
  fileSize: '',
  sortOrder: '0',
};

function toForm(d: Record<string, unknown>): DocFormState {
  const str = (v: unknown) => (v === null || v === undefined ? '' : String(v));
  return {
    buildingId: str(d.buildingId),
    title: str(d.title),
    category: (d.category as DocumentCategory) || 'OTHER',
    fileUrl: str(d.fileUrl),
    fileName: str(d.fileName),
    fileSize: str(d.fileSize),
    sortOrder: str(d.sortOrder ?? 0),
  };
}

export default function DocumentForm({ documentId }: { documentId?: string }) {
  const router = useRouter();
  const isEdit = Boolean(documentId);
  const [form, setForm] = useState<DocFormState>(EMPTY);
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
        if (documentId) {
          const data = await adminFetch<{ document: Record<string, unknown> }>(`/api/admin/documents/${documentId}`);
          if (!cancelled) setForm(toForm(data.document));
        } else {
          setForm((prev) => ({ ...prev, buildingId: buildingsData.buildings[0]?.id || '' }));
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
  }, [documentId]);

  function set<K extends keyof DocFormState>(key: K, value: DocFormState[K]) {
    setForm((prev) => ({ ...prev, [key]: value }));
  }

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError(null);
    setSuccess(null);
    if (!form.buildingId) return setError('Выберите корпус');
    if (!form.title.trim()) return setError('Укажите название документа');
    if (!form.fileUrl.trim()) return setError('Загрузите PDF или вставьте ссылку');

    const payload = { ...form, sortOrder: Number(form.sortOrder) || 0 };
    setSaving(true);
    try {
      if (isEdit) {
        await adminFetch(`/api/admin/documents/${documentId}`, { method: 'PATCH', body: JSON.stringify(payload) });
        setSuccess('Документ обновлён. На сайте уже доступен.');
      } else {
        await adminFetch('/api/admin/documents', { method: 'POST', body: JSON.stringify(payload) });
        router.push('/admin/documents');
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Не удалось сохранить');
    } finally {
      setSaving(false);
    }
  }

  async function handleDelete() {
    if (!documentId) return;
    if (!window.confirm('Удалить документ?')) return;
    try {
      await adminFetch(`/api/admin/documents/${documentId}`, { method: 'DELETE' });
      router.push('/admin/documents');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Не удалось удалить');
    }
  }

  if (loading) return <div className="flex items-center justify-center py-20 text-sm text-muted">Загрузка…</div>;

  return (
    <div>
      <Link href="/admin/documents" className="mb-4 inline-flex items-center gap-1.5 text-sm text-muted transition hover:text-ink">
        <ArrowLeft size={15} />
        К списку документов
      </Link>
      <PageHeader
        title={isEdit ? 'Редактирование документа' : 'Новый документ'}
        subtitle="PDF-файлы для скачивания в блоке «Документация»: разрешение, проектная декларация, экспертиза."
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
        <SectionCard title="Документ">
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
            <FormField label="Категория">
              <select className="input" value={form.category} onChange={(e) => set('category', e.target.value as DocumentCategory)}>
                {(Object.keys(DOCUMENT_CATEGORY_LABELS) as DocumentCategory[]).map((category) => (
                  <option key={category} value={category}>
                    {DOCUMENT_CATEGORY_LABELS[category]}
                  </option>
                ))}
              </select>
            </FormField>
            <FormField label="Название документа *" className="sm:col-span-2">
              <input className="input" value={form.title} onChange={(e) => set('title', e.target.value)} placeholder="Разрешение на строительство № 10-27" />
            </FormField>
            <div className="sm:col-span-2">
              <UploadField
                kind="document"
                label="Файл PDF *"
                value={form.fileUrl}
                onChange={(url, meta) => {
                  setForm((prev) => ({
                    ...prev,
                    fileUrl: url,
                    fileName: meta?.fileName || prev.fileName,
                    fileSize: meta?.sizeLabel || prev.fileSize,
                  }));
                }}
                hint="Загрузите PDF до 20 МБ. Файл сохранится в /public/uploads."
              />
            </div>
            <FormField label="Имя файла для скачивания">
              <input className="input" value={form.fileName} onChange={(e) => set('fileName', e.target.value)} placeholder="razreshenie-na-stroitelstvo.pdf" />
            </FormField>
            <FormField label="Размер файла (подпись)">
              <input className="input" value={form.fileSize} onChange={(e) => set('fileSize', e.target.value)} placeholder="1,2 МБ" />
            </FormField>
            <FormField label="Порядок вывода">
              <input className="input" type="number" value={form.sortOrder} onChange={(e) => set('sortOrder', e.target.value)} />
            </FormField>
          </div>
        </SectionCard>

        <div className="flex flex-wrap gap-2">
          <button type="submit" className="btn btn-dark" disabled={saving}>
            <Save size={16} />
            {saving ? 'Сохраняем…' : isEdit ? 'Сохранить изменения' : 'Добавить документ'}
          </button>
          <Link href="/admin/documents" className="btn btn-outline">
            Отмена
          </Link>
        </div>
      </form>
    </div>
  );
}
