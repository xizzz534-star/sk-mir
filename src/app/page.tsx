import type { Metadata } from 'next';
import Link from 'next/link';
import HomePageContent from '@/components/pages/HomePageContent';
import ProjectShell from '@/components/public/ProjectShell';
import { getFeaturedProject } from '@/lib/data';

export async function generateMetadata(): Promise<Metadata> {
  const project = await getFeaturedProject();
  if (!project) {
    return { title: 'Квартиры от застройщика' };
  }
  const title = `${project.name} — ${project.tagline}`;
  const description = project.heroSubtitle || project.tagline;
  return {
    title,
    description,
    alternates: { canonical: '/' },
    openGraph: {
      title,
      description,
      url: '/',
      images: [{ url: project.ogImage || '/og-image.jpg', width: 1200, height: 630, alt: project.name }],
    },
    twitter: {
      card: 'summary_large_image',
      title,
      description,
      images: [project.ogImage || '/og-image.jpg'],
    },
  };
}

export default async function HomePage() {
  const project = await getFeaturedProject();

  if (!project) {
    return (
      <div className="site-shell flex min-h-screen flex-col items-center justify-center px-6 text-center">
        <div className="font-display text-4xl text-[var(--site-text)]">Объект ещё не опубликован</div>
        <p className="mt-3 max-w-md text-sm text-[var(--site-text-2)]">
          Запустите заполнение базы командой{' '}
          <code className="rounded bg-[var(--site-soft)] px-1.5 py-0.5">npm run db:seed</code> или добавьте проект в
          админ-панели.
        </p>
        <Link href="/admin" className="btn btn-dark mt-6">
          Перейти в админ-панель
        </Link>
      </div>
    );
  }

  return (
    <ProjectShell project={project}>
      <HomePageContent project={project} />
    </ProjectShell>
  );
}
