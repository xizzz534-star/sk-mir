'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { ArrowLeft, Save, Trash2 } from 'lucide-react';
import { ErrorBanner, FormField, PageHeader, SectionCard, SuccessBanner, adminFetch } from './ui';
import { FAQ_CATEGORIES } from '@/lib/content';

interface ProjectOption {
  id: string;
  name: string;
}

interface FaqFormState {
  projectId: string;
  question: string;
  answer: string;
  category: string;
  sortOrder: string;
  isPublished: boolean;
}

const EMPTY: FaqFormState = {
  projectId: '',
  question: '',
  answer: '',
  category: 'Покупка',
  sortOrder: '0',
  isPublished: true,
};

function toForm(item: Record<string, unknown>): FaqFormState {
  const str = (value: unknown) => (value === null || value === undefined ? '' : String(value));
  return {
    projectId: str(item.projectId),
    question: str(item.question),
    answer: str(item.answer),
    category: str(item.category) || 'Покупка',
    sortOrder: str(item.sortOrder ?? 0),
    isPublished: item.isPublished !== false,
  };
}

export default function FaqForm({ faqId }: { faqId?: string }) {
  const router = useRouter();
  const isEdit = Boolean(faqId);
  const [form, setForm] = useState<FaqFormState>(EMPTY);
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
        setProjects(projectsData.projects);
        if (faqId) {
          const data = await adminFetch<{ faq: Record<string, unknown> }>(`/api/admin/faqs/${faqId}`);
          if (!cancelled) setForm(toForm(data.faq));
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
  }, [faqId]);

  function set<K extends keyof FaqFormState>(key: K, value: FaqFormState[K]) {
    setForm((prev) => ({ ...prev, [key]: value }));
  }

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError(null);
    setSuccess(null);
    if (!form.projectId) return setError('Выберите объект');
    if (!form.question.trim()) return setError('Укажите вопрос');
    if (!form.answer.trim()) return setError('Укажите ответ');

    const payload = { ...form, sortOrder: Number(form.sortOrder) || 0 };
    setSaving(true);
    try {
      if (isEdit) {
        await adminFetch(`/api/admin/faqs/${faqId}`, { method: 'PATCH', body: JSON.stringify(payload) });
        setSuccess('Вопрос обновлён. На сайте изменения уже доступны.');
      } else {
        await adminFetch('/api/admin/faqs', { method: 'POST', body: JSON.stringify(payload) });
        router.push('/admin/faqs');
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Не удалось сохранить');
    } finally {
      setSaving(false);
    }
  }

  async function handleDelete() {
    if (!faqId) return;
    if (!window.confirm('Удалить вопрос?')) return;
    try {
      await adminFetch(`/api/admin/faqs/${faqId}`, { method: 'DELETE' });
      router.push('/admin/faqs');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Не удалось удалить');
    }
  }

  if (loading) return <div className="flex items-center justify-center py-20 text-sm text-muted">Загрузка…</div>;

  return (
    <div>
      <Link href="/admin/faqs" className="mb-4 inline-flex items-center gap-1.5 text-sm text-muted transition hover:text-ink">
        <ArrowLeft size={15} />
        К списку вопросов
      </Link>
      <PageHeader
        title={isEdit ? 'Редактирование вопроса' : 'Новый вопрос'}
        subtitle="Вопросы и ответы показываются на странице «Вопросы и ответы» и в блоке на странице покупки. Пишите простым языком — как для покупателя."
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
        <SectionCard title="Вопрос и ответ">
          <div className="grid gap-4 sm:grid-cols-2">
            <FormField label="Объект *">
              <select className="input" value={form.projectId} onChange={(e) => set('projectId', e.target.value)}>
                <option value="">— выберите объект —</option>
                {projects.map((project) => (
                  <option key={project.id} value={project.id}>
                    {project.name}
                  </option>
                ))}
              </select>
            </FormField>
            <FormField label="Категория">
              <select className="input" value={form.category} onChange={(e) => set('category', e.target.value)}>
                {FAQ_CATEGORIES.map((category) => (
                  <option key={category} value={category}>
                    {category}
                  </option>
                ))}
              </select>
            </FormField>
            <FormField label="Вопрос *" className="sm:col-span-2">
              <input
                className="input"
                value={form.question}
                onChange={(e) => set('question', e.target.value)}
                placeholder="Как забронировать квартиру и на какой срок?"
              />
            </FormField>
            <FormField label="Ответ *" className="sm:col-span-2" hint="Можно использовать несколько абзацев — они сохранятся как текст.">
              <textarea
                className="input min-h-[160px] resize-y"
                value={form.answer}
                onChange={(e) => set('answer', e.target.value)}
                placeholder="Бесплатное бронирование осуществляется на срок до 7 календарных дней…"
                rows={7}
              />
            </FormField>
            <FormField label="Порядок вывода" hint="Меньшее число — выше в списке.">
              <input
                className="input"
                type="number"
                value={form.sortOrder}
                onChange={(e) => set('sortOrder', e.target.value)}
              />
            </FormField>
            <div className="flex items-end">
              <label className="flex cursor-pointer items-center gap-2.5 rounded-2xl border border-line bg-paper px-4 py-3 text-sm text-ink">
                <input
                  type="checkbox"
                  checked={form.isPublished}
                  onChange={(e) => set('isPublished', e.target.checked)}
                  className="h-4 w-4 accent-ink"
                />
                Опубликовать на сайте
              </label>
            </div>
          </div>
        </SectionCard>

        <div className="flex flex-wrap gap-2">
          <button type="submit" className="btn btn-dark" disabled={saving}>
            <Save size={16} />
            {saving ? 'Сохраняем…' : isEdit ? 'Сохранить изменения' : 'Добавить вопрос'}
          </button>
          <Link href="/admin/faqs" className="btn btn-outline">
            Отмена
          </Link>
        </div>
      </form>
    </div>
  );
}
