'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { Building2, ExternalLink, Pencil, Plus, Star } from 'lucide-react';
import { ErrorBanner, PageHeader, Spinner, adminFetch } from '@/components/admin/ui';

interface AdminProject {
  id: string;
  name: string;
  slug: string;
  city: string;
  tagline: string;
  isPublished: boolean;
  isFeatured: boolean;
  heroImage: string;
  buildings: Array<{ id: string; name: string; _count: { units: number } }>;
}

export default function AdminProjectsPage() {
  const [projects, setProjects] = useState<AdminProject[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    adminFetch<{ projects: AdminProject[] }>('/api/admin/projects')
      .then((data) => setProjects(data.projects))
      .catch((err) => setError(err instanceof Error ? err.message : 'Ошибка загрузки'))
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <Spinner />;

  return (
    <div>
      <PageHeader
        title="Объекты"
        subtitle="Жилые комплексы и дома. Чтобы запустить новый объект, создайте его карточку, добавьте корпус и наполните помещениями."
        actions={
          <Link href="/admin/projects/new" className="btn btn-dark btn-sm">
            <Plus size={16} />
            Новый объект
          </Link>
        }
      />
      <ErrorBanner message={error} />

      <div className="grid gap-5 md:grid-cols-2">
        {projects.map((project) => {
          const unitsCount = project.buildings.reduce((sum, b) => sum + b._count.units, 0);
          return (
            <div key={project.id} className="overflow-hidden rounded-3xl border border-line bg-white">
              <div className="relative h-40 bg-ink">
                <img src={project.heroImage} alt="" className="h-full w-full object-cover opacity-85" />
                <div className="absolute inset-0 bg-gradient-to-t from-ink/85 to-transparent" />
                <div className="absolute bottom-3 left-4 right-4 flex items-end justify-between gap-2 text-white">
                  <div>
                    <div className="text-[10px] uppercase tracking-[0.14em] text-sand">{project.city}</div>
                    <div className="font-display text-2xl leading-tight">{project.name}</div>
                  </div>
                  <div className="flex gap-1.5">
                    {project.isFeatured ? (
                      <span className="inline-flex items-center gap-1 rounded-full bg-sand px-2 py-0.5 text-[10px] font-bold uppercase text-ink">
                        <Star size={10} /> На главной
                      </span>
                    ) : null}
                    <span
                      className={`rounded-full px-2 py-0.5 text-[10px] font-bold uppercase ${
                        project.isPublished ? 'bg-[#2f6b4f] text-white' : 'bg-white/20 text-white'
                      }`}
                    >
                      {project.isPublished ? 'Опубликован' : 'Черновик'}
                    </span>
                  </div>
                </div>
              </div>
              <div className="p-4 sm:p-5">
                <p className="line-clamp-2 text-sm text-muted">{project.tagline}</p>
                <div className="mt-3 flex flex-wrap gap-x-4 gap-y-1 text-xs text-muted">
                  <span className="inline-flex items-center gap-1.5">
                    <Building2 size={13} className="text-sand-dark" />
                    Корпусов: {project.buildings.length}
                  </span>
                  <span>Помещений: {unitsCount}</span>
                  <span className="font-mono text-[11px]">/objects/{project.slug}</span>
                </div>
                <div className="mt-4 flex flex-wrap items-center gap-2 border-t border-line pt-4">
                  <Link href={`/admin/projects/${project.id}`} className="btn btn-dark btn-sm">
                    <Pencil size={14} />
                    Редактировать
                  </Link>
                  <Link href={`/admin/buildings?projectId=${project.id}`} className="btn btn-outline btn-sm">
                    Корпуса
                  </Link>
                  {project.isPublished ? (
                    <a
                      href={`/objects/${project.slug}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="ml-auto inline-flex items-center gap-1 text-xs font-medium text-muted hover:text-ink"
                    >
                      Открыть <ExternalLink size={13} />
                    </a>
                  ) : null}
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {projects.length === 0 ? (
        <div className="rounded-3xl border border-dashed border-line bg-white px-6 py-16 text-center">
          <Building2 size={28} className="mx-auto text-sand-dark" />
          <div className="font-display mt-3 text-xl text-ink">Объектов пока нет</div>
          <Link href="/admin/projects/new" className="btn btn-dark btn-sm mt-4">
            <Plus size={15} /> Создать первый объект
          </Link>
        </div>
      ) : null}
    </div>
  );
}
