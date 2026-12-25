import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import DocumentsPageContent from '@/components/pages/DocumentsPageContent';
import ProjectShell from '@/components/public/ProjectShell';
import { getFeaturedProject } from '@/lib/data';

export const metadata: Metadata = {
  title: 'Документы',
  description:
    'Разрешение на строительство, проектная декларация и заключение экспертизы жилого дома «Виданский». Скачать PDF без регистрации.',
  alternates: { canonical: '/documents' },
};

export default async function DocumentsPage() {
  const project = await getFeaturedProject();
  if (!project) notFound();
  return (
    <ProjectShell project={project}>
      <DocumentsPageContent project={project} />
    </ProjectShell>
  );
}
