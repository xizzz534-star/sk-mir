'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { Download, FileText, Pencil, Plus, Trash2 } from 'lucide-react';
import { ErrorBanner, PageHeader, Spinner, adminFetch } from '@/components/admin/ui';
import { DOCUMENT_CATEGORY_LABELS } from '@/lib/constants';
import type { DocumentCategory } from '@/lib/types';

interface AdminDocument {
  id: string;
  title: string;
  category: DocumentCategory;
  fileUrl: string;
  fileName: string | null;
  fileSize: string | null;
  building: { id: string; name: string; project: { id: string; name: string } };
}

export default function AdminDocumentsPage() {
  const [documents, setDocuments] = useState<AdminDocument[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    adminFetch<{ documents: AdminDocument[] }>('/api/admin/documents')
      .then((data) => setDocuments(data.documents))
      .catch((err) => setError(err instanceof Error ? err.message : 'Ошибка загрузки'))
      .finally(() => setLoading(false));
  }, []);

  async function remove(doc: AdminDocument) {
    if (!window.confirm(`Удалить документ «${doc.title}»?`)) return;
    try {
      await adminFetch(`/api/admin/documents/${doc.id}`, { method: 'DELETE' });
      setDocuments((list) => list.filter((d) => d.id !== doc.id));
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Не удалось удалить');
    }
  }

  if (loading) return <Spinner />;

  return (
    <div>
      <PageHeader
        title="Документы"
        subtitle="PDF-файлы, доступные для скачивания на сайте: разрешение на строительство, проектная декларация, экспертиза."
        actions={
          <Link href="/admin/documents/new" className="btn btn-dark btn-sm">
            <Plus size={16} />
            Добавить документ
          </Link>
        }
      />
      <ErrorBanner message={error} />

      <div className="space-y-3">
        {documents.map((doc) => (
          <div key={doc.id} className="flex flex-col gap-3 rounded-3xl border border-line bg-white p-4 sm:flex-row sm:items-center sm:p-5">
            <span className="flex h-12 w-12 flex-none items-center justify-center rounded-2xl bg-paper text-sand-dark">
              <FileText size={22} />
            </span>
            <div className="min-w-0 flex-1">
              <div className="text-[11px] font-semibold uppercase tracking-[0.12em] text-sand-dark">
                {DOCUMENT_CATEGORY_LABELS[doc.category]} · {doc.building.project.name} · {doc.building.name}
              </div>
              <div className="mt-0.5 truncate text-sm font-semibold text-ink sm:text-base">{doc.title}</div>
              <div className="mt-0.5 truncate text-xs text-muted">
                {doc.fileUrl} {doc.fileSize ? `· ${doc.fileSize}` : ''}
              </div>
            </div>
            <div className="flex flex-none items-center gap-1.5">
              <a
                href={doc.fileUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="flex h-9 w-9 items-center justify-center rounded-full text-muted transition hover:bg-paper hover:text-ink"
                title="Открыть файл"
              >
                <Download size={16} />
              </a>
              <Link
                href={`/admin/documents/${doc.id}`}
                className="btn btn-outline btn-sm"
              >
                <Pencil size={13} />
                Изменить
              </Link>
              <button
                type="button"
                onClick={() => remove(doc)}
                className="flex h-9 w-9 items-center justify-center rounded-full text-muted transition hover:bg-red-50 hover:text-red-600"
                title="Удалить"
              >
                <Trash2 size={16} />
              </button>
            </div>
          </div>
        ))}
      </div>

      {documents.length === 0 ? (
        <div className="rounded-3xl border border-dashed border-line bg-white px-6 py-16 text-center">
          <FileText size={28} className="mx-auto text-sand-dark" />
          <div className="font-display mt-3 text-xl text-ink">Документов пока нет</div>
          <Link href="/admin/documents/new" className="btn btn-dark btn-sm mt-4">
            <Plus size={15} /> Загрузить первый документ
          </Link>
        </div>
      ) : null}
    </div>
  );
}
