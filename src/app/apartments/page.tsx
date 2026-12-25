import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import ApartmentsPageContent from '@/components/pages/ApartmentsPageContent';
import ProjectShell from '@/components/public/ProjectShell';
import { getFeaturedProject } from '@/lib/data';

export const metadata: Metadata = {
  title: 'Квартиры и помещения',
  description:
    'Каталог квартир, офиса и кладовых в жилом доме «Виданский»: интерактивная шахматка, планировки, фильтры по комнатности, площади, цене и статусу.',
  alternates: { canonical: '/apartments' },
};

export default async function ApartmentsPage() {
  const project = await getFeaturedProject();
  if (!project) notFound();
  return (
    <ProjectShell project={project}>
      <ApartmentsPageContent project={project} />
    </ProjectShell>
  );
}
