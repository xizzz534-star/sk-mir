import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import ProgressPageContent from '@/components/pages/ProgressPageContent';
import ProjectShell from '@/components/public/ProjectShell';
import { getFeaturedProject } from '@/lib/data';

export const metadata: Metadata = {
  title: 'Ход строительства',
  description:
    'Ход строительства жилого дома «Виданский» в Петрозаводске: фотоотчёты с площадки, этапы работ и ввод в эксплуатацию 6 декабря 2021 года.',
  alternates: { canonical: '/progress' },
};

export default async function ProgressPage() {
  const project = await getFeaturedProject();
  if (!project) notFound();
  return (
    <ProjectShell project={project}>
      <ProgressPageContent project={project} />
    </ProjectShell>
  );
}
