'use client';

import { useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import { Eye, EyeOff, MessageCircle, Pencil, Plus, Search, Trash2 } from 'lucide-react';
import { ErrorBanner, PageHeader, Spinner, adminFetch } from '@/components/admin/ui';
import { FAQ_CATEGORIES } from '@/lib/content';

interface AdminFaq {
  id: string;
  question: string;
  answer: string;
  category: string;
  sortOrder: number;
  isPublished: boolean;
  project: { id: string; name: string; slug: string } | null;
}

export default function AdminFaqsPage() {
  const [faqs, setFaqs] = useState<AdminFaq[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [query, setQuery] = useState('');
  const [category, setCategory] = useState('all');

  useEffect(() => {
    adminFetch<{ faqs: AdminFaq[] }>('/api/admin/faqs')
      .then((data) => setFaqs(data.faqs))
      .catch((err) => setError(err instanceof Error ? err.message : 'Ошибка загрузки'))
      .finally(() => setLoading(false));
  }, []);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return faqs.filter((faq) => {
      if (category !== 'all' && faq.category !== category) return false;
      if (q && !`${faq.question} ${faq.answer}`.toLowerCase().includes(q)) return false;
      return true;
    });
  }, [faqs, query, category]);

  async function remove(faq: AdminFaq) {
    if (!window.confirm(`Удалить вопрос «${faq.question}»?`)) return;
    try {
      await adminFetch(`/api/admin/faqs/${faq.id}`, { method: 'DELETE' });
      setFaqs((list) => list.filter((item) => item.id !== faq.id));
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Не удалось удалить');
    }
  }

  async function togglePublished(faq: AdminFaq) {
    const next = !faq.isPublished;
    setFaqs((list) => list.map((item) => (item.id === faq.id ? { ...item, isPublished: next } : item)));
    try {
      await adminFetch(`/api/admin/faqs/${faq.id}`, {
        method: 'PATCH',
        body: JSON.stringify({ isPublished: next }),
      });
    } catch (err) {
      setFaqs((list) => list.map((item) => (item.id === faq.id ? { ...item, isPublished: faq.isPublished } : item)));
      setError(err instanceof Error ? err.message : 'Не удалось изменить статус');
    }
  }

  if (loading) return <Spinner />;

  return (
    <div>
      <PageHeader
        title="Вопросы и ответы"
        subtitle="Частые вопросы покупателей. Опубликованные вопросы видны на странице «Вопросы и ответы» и в блоке на странице покупки."
        actions={
          <Link href="/admin/faqs/new" className="btn btn-dark btn-sm">
            <Plus size={16} />
            Добавить вопрос
          </Link>
        }
      />
      <ErrorBanner message={error} />

      <div className="mb-5 flex flex-col gap-3 rounded-3xl border border-line bg-white p-4 sm:flex-row sm:items-center">
        <div className="relative flex-1">
          <Search size={16} className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-muted" />
          <input
            className="input !py-2.5 !pl-10"
            placeholder="Поиск по вопросам и ответам"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
          />
        </div>
        <select className="input !w-auto !py-2.5" value={category} onChange={(e) => setCategory(e.target.value)}>
          <option value="all">Все категории</option>
          {FAQ_CATEGORIES.map((item) => (
            <option key={item} value={item}>
              {item}
            </option>
          ))}
        </select>
      </div>

      <div className="space-y-3">
        {filtered.map((faq) => (
          <div
            key={faq.id}
            className={`flex flex-col gap-3 rounded-3xl border border-line bg-white p-4 sm:flex-row sm:items-start sm:p-5 ${
              faq.isPublished ? '' : 'opacity-65'
            }`}
          >
            <span className="flex h-11 w-11 flex-none items-center justify-center rounded-2xl bg-paper text-sand-dark">
              <MessageCircle size={20} />
            </span>
            <div className="min-w-0 flex-1">
              <div className="flex flex-wrap items-center gap-2 text-[11px] font-semibold uppercase tracking-[0.12em] text-sand-dark">
                <span>{faq.category}</span>
                {faq.project ? <span className="text-muted">· {faq.project.name}</span> : null}
                {!faq.isPublished ? (
                  <span className="rounded-full bg-ink/10 px-2 py-0.5 text-[10px] text-muted">скрыт</span>
                ) : null}
              </div>
              <div className="mt-1 text-sm font-semibold text-ink sm:text-base">{faq.question}</div>
              <p className="mt-1 line-clamp-2 text-xs leading-relaxed text-muted">{faq.answer}</p>
            </div>
            <div className="flex flex-none items-center gap-1.5">
              <button
                type="button"
                onClick={() => togglePublished(faq)}
                className="flex h-9 w-9 items-center justify-center rounded-full text-muted transition hover:bg-paper hover:text-ink"
                title={faq.isPublished ? 'Скрыть с сайта' : 'Опубликовать'}
                aria-label={faq.isPublished ? 'Скрыть с сайта' : 'Опубликовать'}
              >
                {faq.isPublished ? <Eye size={16} /> : <EyeOff size={16} />}
              </button>
              <Link href={`/admin/faqs/${faq.id}`} className="btn btn-outline btn-sm">
                <Pencil size={13} />
                Изменить
              </Link>
              <button
                type="button"
                onClick={() => remove(faq)}
                className="flex h-9 w-9 items-center justify-center rounded-full text-muted transition hover:bg-red-50 hover:text-red-600"
                title="Удалить"
                aria-label="Удалить"
              >
                <Trash2 size={16} />
              </button>
            </div>
          </div>
        ))}
      </div>

      {filtered.length === 0 ? (
        <div className="rounded-3xl border border-dashed border-line bg-white px-6 py-16 text-center">
          <MessageCircle size={28} className="mx-auto text-sand-dark" />
          <div className="font-display mt-3 text-xl text-ink">
            {faqs.length === 0 ? 'Вопросов пока нет' : 'Ничего не найдено'}
          </div>
          {faqs.length === 0 ? (
            <Link href="/admin/faqs/new" className="btn btn-dark btn-sm mt-4">
              <Plus size={15} /> Добавить первый вопрос
            </Link>
          ) : null}
        </div>
      ) : null}
    </div>
  );
}
